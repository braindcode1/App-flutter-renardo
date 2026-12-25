import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/bilan.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/controle_parental.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/revisions.dart';
import 'package:renardeau/ecrans/accueil.dart';
import 'package:renardeau/ecrans/bilan.dart';
import 'package:renardeau/ecrans/enfants.dart';
import 'package:renardeau/ecrans/quiz.dart';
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
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
  });
  final lundi = DateTime(2026, 12, 21, 17);
  void jour(int n) => Progres.maintenant = () => DateTime(2026, 12, 21 + n, 17);
  setUp(() => Progres.maintenant = () => lundi);
  tearDown(() => Progres.maintenant = DateTime.now);

  Future<Progres> neuf([Map<String, Object> v = const {}]) async {
    SharedPreferences.setMockInitialValues(v);
    return Progres.charger();
  }

  test('une question ratée revient à 1, 3 puis 7 jours, puis elle est acquise', () async {
    final p = await neuf();
    await p.aRevoirDemain(34, 2);
    expect(p.questionsDuJour(contenu), isEmpty);
    for (final (j, avant) in const [(1, 0), (4, 3), (11, 10)]) {
      if (avant > 0) {
        jour(avant);
        expect(p.questionsDuJour(contenu), isEmpty, reason: 'jour $avant');
      }
      jour(j);
      expect(p.questionsDuJour(contenu), hasLength(1), reason: 'jour $j');
      await p.noterRevision(34, 2, juste: true);
    }
    expect(p.revisions.single.acquise, isTrue);
    jour(300);
    expect(p.questionsDuJour(contenu), isEmpty);
  });

  test('une erreur en révision recommence le cycle', () async {
    final p = await neuf();
    await p.aRevoirDemain(34, 2);
    jour(1);
    await p.noterRevision(34, 2, juste: true);
    jour(4);
    await p.noterRevision(34, 2, juste: false);
    expect(p.revisions.single.etape, 0);
    expect(p.revisions.single.echeance, '2026-12-26');
  });

  test('une question disparue du contenu ne bloque rien', () async {
    final p = await neuf({'revisions_v1': ['34|99|0|2026-12-01', '9999|0|0|2026-12-01']});
    expect(p.questionsDuJour(contenu), isEmpty);
  });

  test('les enfants ont chacun leur progression ; le premier garde celle d\'avant', () async {
    final p = await neuf({'surnom_v1': 'Léo', 'etoiles_v1': ['1:3', '2:2']});
    await p.ajouterProfil('Zoé');
    await p.choisirProfil('p2');
    expect((p.surnom, p.total), ('Zoé', 0));
    await p.noter(5, 1);
    await p.aRevoirDemain(34, 0);
    await p.choisirProfil('');
    expect((p.surnom, p.total, p.revisions.length), ('Léo', 5, 0));
    await p.choisirProfil('p2');
    await p.retirerProfil('p2');
    expect((p.surnom, p.total, p.profils.length), ('Léo', 5, 1));
    expect(p.prefs.getKeys().where((c) => c.startsWith('p2.')), isEmpty);
  });

  test('le bilan compte la semaine, pas ce qui est plus ancien', () async {
    final p = await neuf();
    await p.noter(1, 3);
    jour(8);
    await p.noter(34, 3);
    await p.noterJeu('tri', etoiles: 2, score: 5);
    await p.aRevoirDemain(34, 1);
    await ControleParental(p).ajouterTemps(600);
    final b = Bilan(contenu, p);
    expect([for (final a in b.lecons) a.num], [34]);
    expect((b.jeux, b.minutes, b.joursActifs), (1, 10, 1));
    expect(b.pointsForts.single.id, 'citoyennete');
    expect(b.memoire.single.enCours, 1);
    expect(b.idee!.num, 34);
  });

  void telephone(WidgetTester t) {
    t.view.physicalSize = const Size(360, 740);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
  }

  testWidgets('une erreur au quiz revient le lendemain sur l\'accueil, et la révision se joue jusqu\'au bout', (t) async {
    telephone(t);
    final p = await neuf({'surnom_v1': 'Léo'});
    final a = contenu.activites.firstWhere((a) => a.num == 34);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranQuiz(activite: a, progres: p, couleur: Colors.blue, clair: Colors.white)));
    await t.pumpAndSettle();
    await t.ensureVisible(find.byKey(Key(a.reponses[0] ? 'quiz-faux' : 'quiz-vrai')));
    await t.tap(find.byKey(Key(a.reponses[0] ? 'quiz-faux' : 'quiz-vrai')));
    await t.pumpAndSettle();
    expect(p.revisions.single.question, 0);

    jour(1);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Scaffold(body: Accueil(contenu: contenu, progres: p, allerA: (_) {}))));
    await t.pumpAndSettle();
    await t.scrollUntilVisible(find.byKey(const Key('revisions')), 200, scrollable: find.byType(Scrollable).first);
    await t.ensureVisible(find.byKey(const Key('revisions')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('revisions')));
    await t.pumpAndSettle();
    expect(find.text(a.items[0]), findsOneWidget);
    final bon = find.byKey(Key(a.reponses[0] ? 'quiz-vrai' : 'quiz-faux'));
    await t.ensureVisible(bon);
    await t.tap(bon);
    await t.pumpAndSettle();
    await t.ensureVisible(find.byKey(const Key('quiz-suivant')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('quiz-suivant')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('quiz-fin')), findsOneWidget);
    expect(p.etoiles(34), 0);
    expect(p.revisions.single.etape, 1);
    await t.scrollUntilVisible(find.byKey(const Key('quiz-terminer')), 200, scrollable: find.byType(Scrollable).first);
    await t.ensureVisible(find.byKey(const Key('quiz-terminer')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('quiz-terminer')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('revisions')), findsNothing);
  });

  testWidgets('bilan et enfants tiennent sur un petit téléphone', (t) async {
    telephone(t);
    final p = await neuf();
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranBilan(contenu: contenu, progres: p)));
    await t.pumpAndSettle();
    expect(find.textContaining('Rien cette semaine'), findsOneWidget);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranEnfants(contenu: contenu, progres: p)));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('ajouter-enfant')));
    await t.pumpAndSettle();
    await t.enterText(find.byKey(const Key('surnom-enfant')), 'Zoé');
    await t.tap(find.text('Enregistrer'));
    await t.pumpAndSettle();
    expect(find.text('Zoé'), findsOneWidget);
  });
}
