import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/controle_parental.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<ControleParental> nouveau([Map<String, Object> valeurs = const {}]) async {
  SharedPreferences.setMockInitialValues(valeurs);
  final progres = Progres(await SharedPreferences.getInstance());
  return ControleParental(progres);
}

void main() {
  test('pas de code au départ, pas de limite, pas de blocage', () async {
    final c = await nouveau();
    expect(c.codeDefini, isFalse);
    expect(c.limiteMinutes, 0);
    expect(c.limiteAtteinte, isFalse);
  });

  test('le code est accepté seulement s\'il est juste, et n\'est pas gardé en clair', () async {
    final c = await nouveau();
    await c.definirCode('4821');
    expect(c.codeDefini, isTrue);
    expect(await c.verifier('4821'), isTrue);
    expect(await c.verifier('1234'), isFalse);
    expect(c.progres.prefs.getKeys().any((k) => c.progres.prefs.getString(k) == '4821'), isFalse);
  });

  test('trois erreurs bloquent les essais pendant cinq minutes', () async {
    final c = await nouveau();
    await c.definirCode('1111');
    for (var i = 0; i < 3; i++) {
      expect(await c.verifier('0000'), isFalse);
    }
    expect(c.attenteRestante > Duration.zero, isTrue);
    expect(await c.verifier('1111'), isFalse, reason: 'même le bon code est refusé pendant l\'attente');
  });

  test('la limite se déclenche au temps choisi, et un adulte peut la lever pour la journée', () async {
    final c = await nouveau();
    await c.changerLimite(30);
    await c.ajouterTemps(29 * 60);
    expect(c.limiteAtteinte, isFalse);
    await c.ajouterTemps(60);
    expect(c.limiteAtteinte, isTrue);
    await c.leverAujourdhui();
    expect(c.limiteAtteinte, isFalse);
  });

  test('pas de limite Libre : jamais de blocage', () async {
    final c = await nouveau();
    await c.ajouterTemps(10 * 3600);
    expect(c.limiteAtteinte, isFalse);
  });

  test('le temps enregistré un autre jour ne compte pas', () async {
    final c = await nouveau({'parental_temps_v1': '2001-01-01|9999'});
    expect(c.tempsAujourdhuiSec, 0);
  });

  test('quinze minutes de plus comptent à partir de maintenant', () async {
    final c = await nouveau();
    await c.changerLimite(30);
    await c.ajouterTemps(31 * 60);
    await c.prolonger(15);
    expect(c.limiteAtteinte, isFalse);
    expect(c.resteSec, 15 * 60);
    await c.ajouterTemps(15 * 60);
    expect(c.limiteAtteinte, isTrue);
  });

  test('code oublié : un nouveau code seulement 24 heures après, et l\'ancien annule la demande', () async {
    final depart = DateTime(2026, 12, 23, 18);
    addTearDown(() => Progres.maintenant = DateTime.now);
    Progres.maintenant = () => depart;
    final c = await nouveau();
    await c.definirCode('4821');
    await c.demanderReinitialisation();
    Progres.maintenant = () => depart.add(const Duration(hours: 23));
    expect(c.reinitialisationPrete, isFalse);
    Progres.maintenant = () => depart.add(const Duration(hours: 24));
    expect(c.reinitialisationPrete, isTrue);
    expect(await c.verifier('4821'), isTrue);
    expect(c.reinitialisation, isNull);
  });

  test('chaque enfant a sa limite et son temps ; le code est commun', () async {
    final c = await nouveau();
    await c.definirCode('4821');
    await c.changerLimite(15);
    await c.ajouterTemps(15 * 60);
    expect(c.limiteAtteinte, isTrue);
    await c.progres.ajouterProfil('Zoé');
    await c.progres.choisirProfil('p2');
    expect(c.limiteAtteinte, isFalse);
    expect(c.tempsAujourdhuiSec, 0);
    expect(c.codeDefini, isTrue);
  });
}
