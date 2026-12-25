import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/parcours_jour.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/revisions.dart';
import 'package:renardeau/ecrans/accueil.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/parcours_jour.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  late DateTime Function() horloge;

  setUpAll(() {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    SceneWeb.actif = false;
    contenu = Contenu.depuisJson(
      File('assets/data/ia-enfants.json').readAsStringSync(),
    );
    Album.catalogue =
        jsonDecode(File('assets/data/cartes.json').readAsStringSync())
            as Map<String, dynamic>;
    CarteDevoir.lire(
      File('assets/data/cartes-devoirs.json').readAsStringSync(),
    );
    Monde.lire(
      File('assets/data/monde.json').readAsStringSync(),
      File('assets/data/contours.json').readAsStringSync(),
    );
  });

  setUp(() {
    horloge = Progres.maintenant;
    Progres.maintenant = () => DateTime(2026, 12, 25);
    SharedPreferences.setMockInitialValues({});
  });
  tearDown(() => Progres.maintenant = horloge);

  test(
    'le parcours garde ses missions du jour, adaptées à la classe, sans doubler une récompense',
    () async {
      final p = await Progres.charger();
      await p.changerNiveauScolaire('', NiveauScolaire.ce2);
      final parcours = ParcoursJour.proposer(contenu, p);
      expect(parcours.lecon.ageMin, 8);
      expect(parcours.jeu, jeuxDesCours(contenu)[parcours.lecon.num]);
      await parcours.garder(p);
      expect(parcours.faits(contenu, p), 0);
      await p.noter(parcours.lecon.num, 3);
      expect(parcours.jeuOuvert(p, contenu), isTrue);
      expect(
        ParcoursJour.proposer(contenu, await Progres.charger()).lecon.num,
        parcours.lecon.num,
      );
      await p.noterJeu(parcours.jeu.id, etoiles: 2, score: 20);
      final avant = p.total;
      await parcours.voirFamille(p);
      await parcours.partager(p);
      await parcours.partager(p);
      expect(parcours.faits(contenu, p), parcours.total);
      expect(p.total, avant);
      expect(p.etoilesJeux, 2);
      expect(p.journal.where((e) => e.contains('parcours-partage:')).length, 1);
      Progres.maintenant = () => DateTime(2026, 12, 26);
      final demain = ParcoursJour.proposer(contenu, p);
      expect(demain.lecon.num, isNot(parcours.lecon.num));
      expect(demain.faits(contenu, p), 0);
      expect(parcours.faits(contenu, p), 0);
      expect(p.total, avant);
    },
  );

  test(
    'les révisions dues en priorité sont courtes, gardées avec la proposition et non récompensées',
    () async {
      final p = await Progres.charger();
      final quiz = contenu.activites
          .where((a) => a.quiz && a.items.isNotEmpty)
          .take(7)
          .toList();
      Progres.maintenant = () => DateTime(2026, 12, 24);
      for (final a in quiz) {
        await p.aRevoirDemain(a.num, 0);
      }
      Progres.maintenant = () => DateTime(2026, 12, 25);
      final parcours = ParcoursJour.proposer(contenu, p);
      await parcours.garder(p);
      expect(
        parcours.questionsRestantes(contenu, p),
        hasLength(Revisions.parSeance),
      );
      expect(parcours.total, 5);
      for (final q in parcours.questionsRestantes(contenu, p)) {
        await p.noterRevision(q.lecon.num, q.question, juste: false);
      }
      final relu = ParcoursJour.proposer(contenu, await Progres.charger());
      expect(relu.questionsRestantes(contenu, p), isEmpty);
      expect(relu.faits(contenu, p), 1);
      expect(p.questionsDuJour(contenu), hasLength(2));
      expect(p.total, 0);
    },
  );

  test(
    'les profils conservent leurs parcours séparés et une ancienne page ne marque pas le nouvel enfant',
    () async {
      final p = await Progres.charger();
      await p.changerNiveauScolaire('', NiveauScolaire.cp);
      final premier = ParcoursJour.proposer(contenu, p);
      await premier.garder(p);
      await p.ajouterProfil('Lina');
      final autre = p.profils.last.id;
      await p.choisirProfil(autre);
      await p.changerNiveauScolaire(autre, NiveauScolaire.sixieme);
      final second = ParcoursJour.proposer(contenu, p);
      expect(second.lecon.ageMin, 11);
      await premier.partager(p);
      expect(second.partageFait(p), isFalse);
      expect(p.journal, isEmpty);
      await second.garder(p);
      await p.choisirProfil('');
      expect(ParcoursJour.proposer(contenu, p).lecon.num, premier.lecon.num);
    },
  );

  testWidgets(
    'la première carte de l’accueil ouvre le vrai parcours, puis la vraie leçon',
    (t) async {
      t.view.physicalSize = const Size(412, 915);
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final p = await Progres.charger();
      await p.changerNiveauScolaire('', NiveauScolaire.ce2);
      final a = contenu.activites.firstWhere(
        (a) => a.quiz && a.items.isNotEmpty,
      );
      Progres.maintenant = () => DateTime(2026, 12, 24);
      await p.aRevoirDemain(a.num, 0);
      Progres.maintenant = () => DateTime(2026, 12, 25);
      await t.pumpWidget(
        MaterialApp(
          theme: themeRenardeau(),
          home: Scaffold(
            body: Accueil(contenu: contenu, progres: p, allerA: (_) {}),
          ),
        ),
      );
      await t.pumpAndSettle();
      expect(
        t.getTopLeft(find.byKey(const Key('parcours-jour'))).dy,
        allOf(greaterThan(t.getTopLeft(find.text('Bonjour\u00a0!')).dy), lessThan(340)),
      );
      await t.tap(find.byKey(const Key('parcours-jour')));
      await t.pumpAndSettle();
      expect(find.byType(EcranParcoursJour), findsOneWidget);
      expect(find.byKey(const Key('parcours-revisions')), findsOneWidget);
      expect(
        t.getTopLeft(find.byKey(const Key('parcours-revisions'))).dy,
        lessThan(t.getTopLeft(find.byKey(const Key('parcours-lecon'))).dy),
      );
      await t.tap(find.byKey(const Key('parcours-lecon')));
      await t.pumpAndSettle();
      expect(find.byType(EcranActivite), findsOneWidget);
      await t.pageBack();
      await t.pumpAndSettle();
      final d = ParcoursJour.proposer(contenu, p);
      await p.noter(d.lecon.num, 3);
      await t.pumpAndSettle();
      expect(find.text('Jouer'), findsOneWidget);
      final maison = find.byKey(const Key('parcours-maison'));
      await t.scrollUntilVisible(maison, 150);
      await t.tap(maison);
      await t.pumpAndSettle();
      expect(find.text('À toi de raconter !'), findsOneWidget);
      await t.tap(find.text('J’ai partagé !'));
      await t.pumpAndSettle();
      expect(d.partageFait(p), isTrue);
      expect(p.total, 3);
      expect(t.takeException(), isNull);
    },
  );
}
