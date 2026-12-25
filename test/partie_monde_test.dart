import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/data/personnages.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/amis.dart';
import 'package:renardeau/jeux/partie_en_ligne.dart';
import 'package:renardeau/jeux/partie_monde.dart';
import 'package:shared_preferences/shared_preferences.dart';

Personnage qui(String id) => personnages.followedBy(eleves).firstWhere((p) => p.id == id);
const place = {'m': 'terre', 'x': 1.5, 'z': -4, 'h': 0, 'a': 3.1, 'v': 9, 'k': null};

void main() {
  final ici = InternetAddress.loopbackIPv4;
  Future<void> attendre(bool Function() f) async {
    for (var i = 0; i < 200 && !f(); i++) {
      await Future<void>.delayed(const Duration(milliseconds: 20));
    }
    expect(f(), isTrue);
  }

  test('une place : un monde connu et des nombres raisonnables, rien d\'autre', () {
    expect(PartieMonde.lirePlace({...place, 'prenom': 'Zoé'}), place);
    for (final faux in <Object?>[null, 3, {...place, 'm': 'ailleurs'}, {...place, 'x': 1e9}, {...place, 'x': double.nan}, {...place, 'v': 'vite'}, {...place, 'k': '<b>'}, {...place, 'k': 4}]) {
      expect(PartieMonde.lirePlace(faux), isNull, reason: '$faux');
    }
  });

  test('tous les mondes de la scène sont acceptés', () {
    final plan = File('jeux-src/aventure-plan.js').readAsStringSync().split('export const MONDES = {')[1].split('\n};')[0];
    final ids = [for (final m in RegExp(r'^  (\w+): \{', multiLine: true).allMatches(plan)) m[1]!];
    expect(ids.length, greaterThan(8));
    for (final id in ids) {
      expect(PartieMonde.lirePlace({...place, 'm': id}), isNotNull, reason: id);
    }
  });

  test('trois téléphones se voient, se parlent en mots tout faits, puis se quittent', () async {
    final a = await PartieMonde.creer(qui('riko'), '', sur: ici, hasard: Random(4));
    addTearDown(a.fermer);
    final b = await PartieMonde.rejoindre(a.code, qui('lina'), '3||0', depuis: ici);
    final c = await PartieMonde.rejoindre(a.code, qui('wei'), 'n\'importe quoi', depuis: ici);
    final vus = {for (final p in [a, b, c]) p: <Map<String, Object?>>[]};
    vus.forEach((p, l) => p.nouvelles.listen(l.add));
    await attendre(() => [a, b, c].every((p) => p.amis.length == 2));
    expect({for (final x in c.amis) x.perso.id}, {'riko', 'lina'});
    expect({for (final x in b.amis) x.n}, {0, 2});
    b.place(place);
    b.place({...place, 'x': 'tricheur'});
    a.place({...place, 'm': 'feu'});
    c.dire('salut');
    c.dire('un gros mot');
    await attendre(() => vus[a]!.length >= 2 && vus[b]!.length >= 2 && vus[c]!.length >= 2);
    expect(vus[c]!.where((m) => m['t'] == 'e').map((m) => (m['n'], (m['e']! as Map)['m'])), unorderedEquals([(1, 'terre'), (0, 'feu')]));
    expect(vus[b]!.where((m) => m['t'] == 'mot').single, containsPair('id', 'salut'));
    expect(vus[a]!.where((m) => m['t'] == 'e'), hasLength(1));
    c.dispose();
    await attendre(() => a.amis.length == 1 && b.amis.length == 1);
    a.dispose();
    await attendre(() => b.finie);
    b.dispose();
  });

  test('six au plus ; un mauvais code, un site web et un bavard restent dehors', () async {
    final a = await PartieMonde.creer(qui('riko'), '', sur: ici, hasard: Random(4));
    addTearDown(a.fermer);
    final faux = PartieEnLigne.coder(ici, (PartieEnLigne.decoder(a.code, ici)!.secret + 1) % 512);
    await expectLater(PartieMonde.rejoindre(faux, qui('lina'), '', depuis: ici), throwsA(isA<SocketException>()));
    await expectLater(PartieMonde.rejoindre('AB', qui('lina'), '', depuis: ici), throwsA(isA<FormatException>()));
    final url = 'ws://${ici.address}:${PartieMonde.port}/monde?code=${a.code}';
    await expectLater(WebSocket.connect(url, headers: {'origin': 'http://site'}), throwsA(isA<WebSocketException>()));
    final bavard = await WebSocket.connect(url), inconnu = await WebSocket.connect(url);
    for (var i = 0; i < 60; i++) {
      bavard.add(jsonEncode({'t': 'e', 'e': place}));
    }
    inconnu.add(jsonEncode({'t': 'bonjour', 'p': 'personne'}));
    await Future.wait([bavard.drain<void>(), inconnu.drain<void>()]).timeout(const Duration(seconds: 5));
    expect(a.amis, isEmpty);
    final tous = [for (var i = 1; i < PartieMonde.places; i++) await PartieMonde.rejoindre(a.code, qui('lina'), '', depuis: ici)];
    await attendre(() => a.amis.length == 5);
    await expectLater(PartieMonde.rejoindre(a.code, qui('wei'), '', depuis: ici), throwsA(isA<SocketException>()));
    for (final p in [...tous, a]) {
      p.dispose();
    }
  });

  test('les réglages du monde : la voix ne dépend plus des bruitages, les valeurs folles sont ignorées', () async {
    SharedPreferences.setMockInitialValues({'sons_circuit_v1': false});
    final p = await Progres.charger();
    expect(p.reglagesAventure, {'voix': 1, 'musique': 0, 'fond': 0});
    await p.garderReglagesAventure({'voix': .5, 'musique': 7, 'fond': 'fort', 'pencher': true, 'autre': 1});
    expect(p.reglagesAventure, {'voix': .5, 'musique': 0, 'fond': 0, 'pencher': true});
    await p.prefs.setString('aventure_reglages_v1', '{cassé');
    expect(p.reglagesAventure['voix'], 1);
  });

  testWidgets('la page des codes tient sur un petit téléphone et montre la partie', (t) async {
    t.view.physicalSize = const Size(320, 560);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    await t.pumpWidget(MaterialApp(home: EcranAmis(partie: null, onPartie: (_) {})));
    expect(find.byKey(const Key('amis-creer')), findsOneWidget);
    await t.enterText(find.byKey(const Key('amis-champ')), 'ab');
    await t.tap(find.byKey(const Key('amis-champ')));
    expect(t.takeException(), isNull);
    final p = (await t.runAsync(() => PartieMonde.creer(qui('riko'), '', sur: ici)))!;
    PartieMonde? garde = p;
    await t.pumpWidget(MaterialApp(home: EcranAmis(key: UniqueKey(), partie: p, onPartie: (x) => garde = x)));
    expect(find.text(p.code), findsOneWidget);
    await t.ensureVisible(find.byKey(const Key('amis-quitter')));
    await t.tap(find.byKey(const Key('amis-quitter')));
    await t.pump();
    expect(garde, isNull);
    expect(find.byKey(const Key('amis-creer')), findsOneWidget);
    await t.runAsync(() async => p.dispose());
  });
}
