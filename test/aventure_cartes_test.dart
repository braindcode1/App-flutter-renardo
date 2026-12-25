import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/aventure.dart';
import 'package:renardeau/data/aventure_cartes.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/jeux/serveur.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;

  setUpAll(() {
    String lire(String f) => File('assets/data/$f').readAsStringSync();
    contenu = Contenu.depuisJson(lire('ia-enfants.json'));
    Album.catalogue = jsonDecode(lire('cartes.json')) as Map<String, dynamic>;
    CarteDevoir.lire(lire('cartes-devoirs.json'));
  });

  Future<Progres> avec([Map<String, Object> valeurs = const {}]) {
    SharedPreferences.setMockInitialValues(valeurs);
    return Progres.charger();
  }

  Map<String, int> affinite(Progres p, String id) {
    final d = donneesCartesAventure(contenu, p);
    return (d['affinites'] as Map<String, Map<String, int>>)[id]!;
  }

  Future<void> familleComplete(Progres p, int n) async {
    await p.noter(n, 3);
    await p.terminerDevoir(n);
    if (jeuxDesCours(contenu)[n] case final j?) {
      await p.noterJeu(j.id, etoiles: 1, score: 5);
    }
  }

  List<int> duMonde(String monde) {
    final m = lieuxElements.firstWhere((m) => m.id == monde);
    return leconsDuMonde(m, contenu).map((a) => a.num).toList();
  }

  test('les six affinités existent sans récompense en l’absence de cartes', () async {
    final p = await avec();
    final d = donneesCartesAventure(contenu, p);
    final valeurs = d['affinites'] as Map<String, Map<String, int>>;
    expect(valeurs.keys.toSet(), {'terre', 'eau', 'feu', 'vent', 'air', 'harmonie'});
    expect(valeurs.values.every((a) => a['rang'] == 0 && a['cartes'] == 0), isTrue);
    expect(d['galerie'], isEmpty);
  });

  test('une famille réelle par élément, puis trois familles et dix familles', () async {
    final p = await avec(), lecons = duMonde('terre');
    await familleComplete(p, lecons.first);
    expect(affinite(p, 'terre')['rang'], 1);
    expect(affinite(p, 'terre')['cartes'], 5);
    for (final n in lecons.skip(1).take(2)) {
      await familleComplete(p, n);
    }
    expect(affinite(p, 'terre')['rang'], 2);
    expect(affinite(p, 'terre')['familles'], 3);
    expect(affinite(p, 'feu')['rang'], 0);
    for (final n in lecons.skip(3).take(7)) {
      await familleComplete(p, n);
    }
    expect(affinite(p, 'terre')['rang'], 3);
    expect(affinite(p, 'terre')['familles'], 10);
    final avant = jsonEncode(donneesCartesAventure(contenu, p));
    expect(jsonEncode(donneesCartesAventure(contenu, p)), avant);
  });

  test('l’Air, l’Éther et le Jardin ont des affinités séparées, pas de nouveau pouvoir de duel', () async {
    final p = await avec();
    for (final monde in ['vent', 'air', 'harmonie']) {
      await familleComplete(p, duMonde(monde).first);
    }
    expect(affinite(p, 'vent')['familles'], 1);
    expect(affinite(p, 'air')['familles'], 1);
    expect(affinite(p, 'harmonie')['familles'], 1);
    expect(ElementCarte.values, hasLength(5));
    expect(ElementCarte.deMatiere(jardinAmour.matieres.first), ElementCarte.ether);
  });

  test('un devoir seul apparaît dans la vitrine et les crédits ne sont pas modifiés', () async {
    final p = await avec(), num = duMonde('terre').first;
    await p.terminerDevoir(num);
    final avant = p.creditsAventure;
    final galerie = donneesCartesAventure(contenu, p)['galerie'] as List<Map<String, String>>;
    expect(galerie.single['forme'], 'Carte devoir');
    expect(affinite(p, 'terre')['rang'], 0);
    expect(p.creditsAventure, avant);
    expect(p.cartesDevoirs, hasLength(1));
  });

  test('les images des vitrines sont des actifs locaux officiels', () {
    expect(ServeurJeux.fichier('/cartes/ultra/eleve-lina.webp'), 'assets/cartes/ultra/eleve-lina.webp');
    expect(ServeurJeux.fichier('/cartes/ultra/magie-biologie.webp'), 'assets/cartes/ultra/magie-biologie.webp');
    expect(ServeurJeux.fichier('/cartes/devoirs/fleur-marguerite.webp'), 'assets/cartes/devoirs/fleur-marguerite.webp');
    expect(ServeurJeux.fichier('/cartes/devoirs/../cartes.json'), isNull);
    expect(ServeurJeux.fichier('/cartes/ultra/inconnu.json'), isNull);
  });
}
