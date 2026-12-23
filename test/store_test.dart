import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/atelier.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/store.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/jeux/circuit.dart';
import 'package:renardeau/jeux/logiques.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  setUpAll(() {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    EcranJeu.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
  });
  Future<Progres> neuf() {
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true});
    return Progres.charger();
  }

  Future<void> ouvrir(WidgetTester t, Progres p) async {
    t.view.physicalSize = const Size(1080, 2400);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    await t.pumpWidget(MaterialApp(home: Scaffold(body: SafeArea(child: SalleDeJeux(contenu: contenu, progres: p, versActivites: () {})))));
    await t.pumpAndSettle();
  }

  test('chaque jeu a sa logique et son icône, chaque logique a des jeux', () {
    for (final j in jeux) {
      expect(logiqueConnue(j.id), isTrue, reason: j.id);
      expect(File(j.image).existsSync(), isTrue, reason: j.image);
    }
    for (final l in Logique.values) {
      expect(jeux.where((j) => logiqueDuJeu(j.id) == l), isNotEmpty, reason: l.nom);
    }
  });

  test('les filtres se combinent et la recherche ignore les accents', () async {
    final p = await neuf();
    final histoire = iles.firstWhere((i) => nomMatiere(i) == "L'histoire");
    final l = FiltresStore(ile: histoire, logique: Logique.construire).appliquer(contenu, p);
    expect(l.map((j) => j.id), containsAll(['chateau', 'voie', 'pyramide-pharaon']));
    expect(l.every((j) => ileDuJeu(j, contenu) == histoire && logiqueDuJeu(j.id) == Logique.construire), isTrue);
    expect(const FiltresStore(mots: 'CHATEAU').appliquer(contenu, p).map((j) => j.id), contains('chateau'));
    expect(const FiltresStore(mots: 'memoire').appliquer(contenu, p).map((j) => j.id), contains('gobelet'), reason: 'on cherche aussi par logique');
    expect(const FiltresStore(ouverts: true).appliquer(contenu, p).every((j) => p.ouvert(j, contenu)), isTrue);
    expect(FiltresStore(classe: classes.first).appliquer(contenu, p).every((j) => contenu.activites.firstWhere((a) => a.num == j.activite).ageMin == 6), isTrue);
  });

  test('chaque écran de jeu annoncé existe', () {
    final avec = jeux.where((j) => j.ecrans.isNotEmpty).toList();
    expect(avec, isNotEmpty);
    for (final c in avec.expand((j) => j.ecrans)) {
      expect(File(c).existsSync(), isTrue, reason: c);
    }
  });

  testWidgets('la vitrine met le formulaire de création en avant', (t) async {
    await ouvrir(t, await neuf());
    await t.tap(find.byKey(const Key('creer-mon-jeu')));
    await t.pumpAndSettle();
    expect(find.byType(CreerJeu), findsOneWidget);
  });

  testWidgets('filtrer par logique, puis ouvrir la page d\'un jeu fermé', (t) async {
    await ouvrir(t, await neuf());
    await t.ensureVisible(find.byKey(const Key('store-tous')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('store-tous')));
    await t.pumpAndSettle();
    expect(find.text('${jeux.length} jeux'), findsOneWidget);
    await t.ensureVisible(find.byKey(const Key('logique-memoriser')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('logique-memoriser')));
    await t.pumpAndSettle();
    expect(find.text('${jeux.where((j) => logiqueDuJeu(j.id) == Logique.memoriser).length} jeux'), findsOneWidget);
    await t.tap(find.byKey(const Key('store-jeu-paires')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('ecrans-jeu')), jeux.firstWhere((j) => j.id == 'paires').ecrans.isEmpty ? findsNothing : findsOneWidget);
    expect(find.byKey(const Key('jouer')), findsNothing);
    await t.tap(find.byKey(const Key('retour-store')));
    await t.pumpAndSettle();
    await t.ensureVisible(find.byKey(const Key('filtres-effacer')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('filtres-effacer')));
    await t.pumpAndSettle();
    expect(find.text('${jeux.length} jeux'), findsOneWidget);
    await t.tap(find.byKey(const Key('vers-circuit')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('vers-store')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('store')), findsOneWidget);
  });

  testWidgets('le store tient sur un petit téléphone, en grands caractères', (t) async {
    final p = await neuf();
    t.view.physicalSize = const Size(320, 640);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    await t.pumpWidget(MaterialApp(builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: const TextScaler.linear(1.3)), child: w!), home: Scaffold(body: SalleDeJeux(contenu: contenu, progres: p, versActivites: () {}))));
    await t.pumpAndSettle();
    for (final v in ['tous', 'mesJeux']) {
      await t.ensureVisible(find.byKey(Key('store-$v')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(Key('store-$v')));
      await t.pumpAndSettle();
    }
  });
}
