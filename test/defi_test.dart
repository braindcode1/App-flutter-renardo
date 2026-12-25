import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/rappels.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/defi.dart';
import 'package:renardeau/data/parcours_jour.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/classes.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  var jour = DateTime(2026, 12, 22, 15);

  setUpAll(() {
    Voix.disponible = false;
    Anim.actives = false;
    Rappels.actif = false;
    Progres.maintenant = () => jour;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync(), reponsesIa: File('assets/data/reponses-ia.json').readAsStringSync());
  });

  Future<Progres> progres([Map<String, Object> valeurs = const {}]) async {
    jour = DateTime(2026, 12, 22, 15);
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'lecture_auto_v1': false, ...valeurs});
    return Progres.charger();
  }

  group('défi du jour', () {
    test('le parcours et le défi proposent la même leçon et le même jeu adaptés', () async {
      final p = await progres();
      await p.changerNiveauScolaire(p.profilActif, NiveauScolaire.ce2);
      final d = Defi.duJour(contenu, p), parcours = ParcoursJour.proposer(contenu, p);
      expect(d.lecon.num, parcours.lecon.num);
      expect(d.jeu.id, parcours.jeu.id);
      expect(d.lecon.ageMin, 8);
    });
    test('le même défi toute la journée, une leçon pas encore faite', () async {
      final p = await progres({
        'etoiles_v1': ['1:3', '2:2'],
      });
      final d = Defi.duJour(contenu, p);
      expect(p.faite(d.lecon.num), isFalse);
      await p.noter(d.lecon.num, 3);
      expect(Defi.duJour(contenu, p).lecon.num, d.lecon.num, reason: 'le défi ne change pas une fois la leçon faite');
      expect(d.leconFaite(p), isTrue);
      expect(d.jeuOuvert(p, contenu), isTrue);
    });

    test('les cours d\'I.A. sont seulement en sixième, et proposés après tous les autres', () async {
      final ia = {for (final c in contenu.chapitres) if (c.matiere == 'ia') c.n};
      for (final c in classes) {
        final n = c.lecons(contenu).where((a) => ia.contains(a.chap)).length;
        expect(n, c.court == '6e' ? contenu.activites.where((a) => ia.contains(a.chap)).length : 0, reason: c.court);
      }
      expect(contenu.parcours.toSet(), contenu.activites.toSet());
      expect(ia.contains(contenu.parcours.first.chap), isFalse);
      expect(ia.contains(contenu.parcours.last.chap), isTrue);
      final p = await progres();
      for (var j = 0; j < 30; j++) {
        expect(ia.contains(Defi.tirer(contenu, p, DateTime(2027, 1, 1 + j)).lecon.chap), isFalse);
      }
      // la réponse de l'I.A. reste dans tous les cours qui ont une phrase magique
      expect(contenu.activites.where((a) => a.reponseIa != null).length, greaterThan(ia.length * 6 + 300));
    });

    test('leçon et jeu faits : défi réussi, la série compte les jours de suite', () async {
      final p = await progres({
        'defis_reussis_v1': ['2026-12-20', '2026-12-21'],
      });
      expect(p.serieDefis, 2, reason: 'hier compte tant que le défi du jour reste à faire');
      final d = Defi.duJour(contenu, p);
      await p.noter(d.lecon.num, 2);
      expect(p.defiReussi, isFalse);
      await p.noterJeu(d.jeu.id, etoiles: 1, score: 10);
      expect(p.defiReussi, isTrue);
      expect(p.serieDefis, 3);
      jour = DateTime(2026, 12, 24, 9);
      expect(p.serieDefis, 0, reason: 'un jour sauté remet la série à zéro');
      expect(d.leconFaite(p), isFalse, reason: 'les faits du jour repartent de zéro');
    });

    test('rappels : sept à 17 h, le premier nomme la leçon et le jeu', () async {
      final p = await progres();
      final d = Defi.duJour(contenu, p);
      final r = Rappels.programme(contenu, p, jour);
      expect(r, hasLength(7));
      expect(r.first.$2, DateTime(2026, 12, 22, 17));
      expect(r.first.$3.texte, contains(d.lecon.titre));
      expect(r.first.$3.texte, contains(d.jeu.titre));
      expect(r.last.$2, DateTime(2026, 12, 28, 17));
      final apres = Rappels.programme(contenu, p, DateTime(2026, 12, 22, 18));
      expect(apres.first.$1, 1, reason: 'passé 17 h, le rappel du jour est sauté');
    });
  });

  testWidgets('Ma classe : le défi, le total et seulement les classes qui ont des cours', (t) async {
    t.view.physicalSize = const Size(1080, 2340);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    // en CP, la première leçon n'est pas un cours d'I.A. (réservés à la sixième)
    final cp = classes.first.lecons(contenu);
    expect(cp.first.num, greaterThan(33));
    final p = await progres({
      'etoiles_v1': ['1:3', '${cp.first.num}:2'],
    });
    await t.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: Classes(contenu: contenu, progres: p),
        ),
      ),
    );
    expect(find.byKey(const Key('carte-defi')), findsOneWidget);
    expect(find.text('Total de mes devoirs'), findsOneWidget);
    expect(find.text('/ ${contenu.activites.length * 3} étoiles'), findsOneWidget);
    await t.scrollUntilVisible(find.byKey(const Key('classe-6e')), 300);
    expect(find.byKey(const Key('classe-5e')), findsNothing);
    expect(find.text('Lycée'), findsNothing);
    await t.scrollUntilVisible(find.byKey(const Key('classe-CP')), -300);
    await t.tap(find.byKey(const Key('classe-CP')));
    await t.pumpAndSettle();
    expect(find.text('Ma classe : CP'), findsOneWidget);
    expect(find.text('Mes devoirs de CP'), findsOneWidget);
    await t.tap(find.byKey(const Key('filtre-2')));
    await t.pumpAndSettle();
    expect(find.byKey(Key('cours-${cp.first.num}')), findsOneWidget);
    expect(find.byKey(Key('cours-${cp[1].num}')), findsNothing);
    expect(find.byKey(const Key('cours-1')), findsNothing);
  });
}
