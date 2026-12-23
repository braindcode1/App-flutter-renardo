import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/atelier.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/atelier.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<Progres> progresAvec(Map<String, Object> valeurs) async {
  SharedPreferences.setMockInitialValues(valeurs);
  return Progres.charger();
}

JeuCree exemple(ModeleJeu m, {String id = '1', String titre = 'Mon jeu'}) => JeuCree(
      id: id,
      modele: m,
      titre: titre,
      image: 'saison-hiver',
      questions: [
        for (var i = 0; i < 3; i++)
          QuestionJeu(texte: 'Question $i', vrai: i.isEven, bonne: 'Bonne $i', mauvaises: ['Fausse $i a', 'Fausse $i b']),
      ],
    );

void main() {
  setUpAll(() {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    EcranJeu.actif = false;
    EcranJeuAtelier.actif = false;
  });

  void telephone(WidgetTester t) {
    t.view.physicalSize = const Size(412, 915);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
  }

  group('atelier : données', () {
    test('le jeu de l\'atelier n\'est pas un jeu à débloquer, mais il est dans le registre des jeux 3D', () {
      expect(jeux.any((j) => j.id == 'atelier'), isFalse);
      expect(File('jeux-src/jeux/index.js').readAsStringSync(), contains("'./atelier.js'"));
      expect(File('jeux-src/jeux/atelier.js').existsSync(), isTrue);
      expect(File('jeux-src/jeux/atelier.test.js').existsSync(), isTrue);
    });

    test('chaque couverture est une image déjà embarquée', () {
      expect({for (final c in couvertures) c.image}, hasLength(couvertures.length));
      for (final c in couvertures) {
        expect(File(c.chemin).existsSync(), isTrue, reason: c.image);
      }
    });

    test('vérification des champs', () {
      expect(erreurTitre(''), isNotNull);
      expect(erreurTitre('   '), isNotNull);
      expect(erreurTitre('Le quiz'), isNull);

      expect(erreursQuestion(ModeleJeu.vraiFaux, QuestionJeu()).keys, containsAll(['texte', 'vrai']));
      expect(erreursQuestion(ModeleJeu.vraiFaux, QuestionJeu(texte: 'Il neige.', vrai: false)), isEmpty);

      expect(erreursQuestion(ModeleJeu.quiz, QuestionJeu(texte: 'Q ?')).keys, containsAll(['bonne', 'mauvaise0', 'mauvaise1']));
      expect(erreursQuestion(ModeleJeu.quiz, QuestionJeu(texte: 'Q ?', bonne: '4', mauvaises: ['4', '6'])).keys, ['mauvaise0'], reason: 'une mauvaise réponse identique à la bonne');
      expect(erreursQuestion(ModeleJeu.quiz, QuestionJeu(texte: 'Q ?', bonne: '4', mauvaises: ['6', '6'])).keys, ['mauvaise1']);
      expect(erreursQuestion(ModeleJeu.quiz, QuestionJeu(texte: 'Q ?', bonne: '4', mauvaises: ['6', '8'])), isEmpty);

      expect(erreursQuestion(ModeleJeu.ordre, QuestionJeu()).keys, ['texte']);
      expect(erreursQuestion(ModeleJeu.ordre, QuestionJeu(texte: 'Je me lève')), isEmpty);

      final j = exemple(ModeleJeu.ordre);
      expect(erreurQuestions(j), isNull);
      j.questions[2].texte = ' question 0 ';
      expect(erreurQuestions(j), contains('pareilles'));
      j.questions.removeLast();
      expect(erreurQuestions(j), contains('au moins 3'));
      final q = exemple(ModeleJeu.quiz)..questions.addAll([for (var i = 0; i < 4; i++) QuestionJeu()]);
      expect(erreurQuestions(q), isNotNull, reason: '7 questions, c\'est trop');
      expect(ModeleJeu.ordre.maximum, 5);
      expect(ModeleJeu.quiz.maximum, 6);
    });

    test('les textes sont nettoyés et limités dans la config du jeu 3D', () {
      final j = exemple(ModeleJeu.vraiFaux, titre: '  Un   titre beaucoup beaucoup trop long pour tenir  ');
      j.questions[0].texte = 'x' * 200;
      final c = j.config();
      expect((c['titre']! as String).length, Limites.titre);
      expect(c['modele'], 'vraifaux');
      final qs = c['questions']! as List;
      expect(((qs[0] as Map)['phrase'] as String).length, Limites.question);
      expect((qs[0] as Map)['vrai'], isTrue);
      expect(exemple(ModeleJeu.quiz).config()['questions'], [
        for (var i = 0; i < 3; i++) {'question': 'Question $i', 'bonne': 'Bonne $i', 'mauvaises': ['Fausse $i a', 'Fausse $i b']},
      ]);
      expect(exemple(ModeleJeu.ordre).config()['elements'], ['Question 0', 'Question 1', 'Question 2']);
      expect(exemple(ModeleJeu.ordre).config().containsKey('questions'), isFalse);
    });

    test('sauvegarde et relecture sur l\'appareil, modification, suppression, limite', () async {
      SharedPreferences.setMockInitialValues({});
      final m = await MesJeux.charger();
      expect(m.jeux, isEmpty);
      for (final (i, modele) in ModeleJeu.values.indexed) {
        expect(await m.enregistrer(exemple(modele, id: 'j$i', titre: 'Jeu $i')), isTrue);
      }
      // relecture par un autre objet : tout vient des préférences de l'appareil
      final relu = MesJeux(await SharedPreferences.getInstance());
      expect(relu.jeux.map((j) => j.titre), ['Jeu 0', 'Jeu 1', 'Jeu 2']);
      for (final (i, modele) in ModeleJeu.values.indexed) {
        expect(jsonEncode(relu.jeux[i].config()), jsonEncode(exemple(modele, id: 'j$i', titre: 'Jeu $i').config()));
        expect(relu.jeux[i].complet, isTrue);
      }
      final modifie = relu.jeux[1]..titre = 'Nouveau titre';
      await relu.enregistrer(modifie);
      expect(relu.jeux, hasLength(3));
      expect(relu.jeux[1].titre, 'Nouveau titre');
      await relu.supprimer('j0');
      expect(relu.jeux.map((j) => j.id), ['j1', 'j2']);

      for (var i = 0; i < Limites.jeux - 2; i++) {
        expect(await relu.enregistrer(exemple(ModeleJeu.vraiFaux, id: 'x$i')), isTrue);
      }
      expect(relu.plein, isTrue);
      expect(await relu.enregistrer(exemple(ModeleJeu.vraiFaux, id: 'de-trop')), isFalse);
      expect(relu.jeux, hasLength(Limites.jeux));
    });

    test('une donnée abîmée est ignorée sans tout casser', () async {
      SharedPreferences.setMockInitialValues({
        MesJeux.cle: ['pas du json', '{"id":"a","modele":"inconnu"}', jsonEncode(exemple(ModeleJeu.quiz, id: 'ok').versJson())],
      });
      final m = await MesJeux.charger();
      expect(m.jeux.map((j) => j.id), ['ok']);
    });
  });

  group('atelier : écrans', () {
    Finder liste() => find.descendant(of: find.byWidgetPredicate((w) => w is ListView && w.key is ValueKey<String>), matching: find.byType(Scrollable)).first;

    Future<void> voir(WidgetTester t, String cle) async {
      if (find.byKey(Key(cle)).evaluate().isEmpty) {
        // pas encore construit : on remonte en haut de la liste, puis on descend jusqu'à lui
        await t.drag(liste(), const Offset(0, 6000));
        await t.pumpAndSettle();
      }
      await t.scrollUntilVisible(find.byKey(Key(cle)), 120, scrollable: liste());
      await t.pumpAndSettle();
    }

    Future<void> ecrire(WidgetTester t, String cle, String texte) async {
      await voir(t, cle);
      await t.enterText(find.byKey(Key(cle)), texte);
      await t.pump();
    }

    Future<void> toucher(WidgetTester t, String cle) async {
      await voir(t, cle);
      await t.tap(find.byKey(Key(cle)));
      await t.pumpAndSettle();
    }

    Future<void> suivant(WidgetTester t) async {
      await t.tap(find.byKey(const Key('suivant')));
      await t.pumpAndSettle();
    }

    /// Ouvre l'atelier, choisit le modèle, une couverture et un titre.
    Future<Progres> commencer(WidgetTester t, ModeleJeu modele, String titre) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      await t.pumpWidget(MaterialApp(home: Atelier(progres: p)));
      await t.pumpAndSettle();
      expect(find.text('Mes jeux'), findsOneWidget);
      await t.tap(find.byKey(const Key('creer-jeu')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(Key('modele-${modele.id}')));
      await t.pumpAndSettle();
      expect(find.textContaining('couverture'), findsWidgets);
      await toucher(t, 'couverture-peinture-cheval');
      await suivant(t);
      await t.enterText(find.byKey(const Key('titre')), titre);
      await suivant(t);
      return p;
    }

    Future<JeuCree> finir(WidgetTester t, String titre) async {
      await suivant(t);
      expect(find.byKey(const Key('tester')), findsOneWidget);
      expect(find.byKey(const Key('donner')), findsOneWidget);
      final jeux = (await MesJeux.charger()).jeux;
      expect(jeux, hasLength(1));
      expect(jeux.single.titre, titre);
      expect(jeux.single.image, 'peinture-cheval');
      await t.tap(find.byKey(const Key('fini')));
      await t.pumpAndSettle();
      expect(find.byKey(Key('mon-jeu-${jeux.single.id}')), findsOneWidget);
      expect(find.text(titre), findsOneWidget);
      return jeux.single;
    }

    testWidgets('créer un « Vrai ou faux »', (t) async {
      await commencer(t, ModeleJeu.vraiFaux, 'Les saisons');
      const phrases = [('En hiver, il peut neiger.', true), ('Les feuilles tombent au printemps.', false), ('L\'été est une saison.', true)];
      for (final (i, (phrase, vrai)) in phrases.indexed) {
        await ecrire(t, 'q$i-texte', phrase);
        await toucher(t, 'q$i-${vrai ? 'vrai' : 'faux'}');
      }
      final jeu = await finir(t, 'Les saisons');
      expect(jeu.config()['questions'], [for (final (phrase, vrai) in phrases) {'phrase': phrase, 'vrai': vrai}]);
    });

    testWidgets('créer un « Quiz à 3 réponses », avec une question en plus', (t) async {
      await commencer(t, ModeleJeu.quiz, 'La grotte');
      await toucher(t, 'ajouter-question');
      for (var i = 0; i < 4; i++) {
        await ecrire(t, 'q$i-texte', 'Question numéro $i ?');
        await ecrire(t, 'q$i-bonne', 'Oui $i');
        await ecrire(t, 'q$i-mauvaise0', 'Non $i');
        await ecrire(t, 'q$i-mauvaise1', 'Peut-être $i');
      }
      final jeu = await finir(t, 'La grotte');
      expect(jeu.modele, ModeleJeu.quiz);
      expect(jeu.config()['questions'], hasLength(4));
      expect((jeu.config()['questions']! as List)[3], {'question': 'Question numéro 3 ?', 'bonne': 'Oui 3', 'mauvaises': ['Non 3', 'Peut-être 3']});
    });

    testWidgets('créer un « Remets dans l\'ordre »', (t) async {
      await commencer(t, ModeleJeu.ordre, 'Ma journée');
      const etapes = ['Je me réveille', 'Je vais à l\'école', 'Je me couche'];
      for (final (i, e) in etapes.indexed) {
        await ecrire(t, 'q$i-texte', e);
      }
      final jeu = await finir(t, 'Ma journée');
      expect(jeu.config()['elements'], etapes);
    });

    testWidgets('les champs obligatoires sont vérifiés avant d\'enregistrer', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      await t.pumpWidget(MaterialApp(home: Atelier(progres: p)));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('creer-jeu')));
      await t.pumpAndSettle();
      // sans modèle choisi, on ne passe pas
      await suivant(t);
      expect(find.byKey(const Key('alerte')), findsOneWidget);
      await t.tap(find.byKey(const Key('modele-quiz')));
      await t.pumpAndSettle();
      await suivant(t); // couverture par défaut
      // titre vide
      await suivant(t);
      expect(find.text('Donne un titre à ton jeu.'), findsOneWidget);
      await t.enterText(find.byKey(const Key('titre')), 'Mon quiz');
      await suivant(t);
      // questions vides
      await ecrire(t, 'q0-texte', 'Combien de pattes a un chat ?');
      await ecrire(t, 'q0-bonne', '4');
      await ecrire(t, 'q0-mauvaise0', '4');
      await suivant(t);
      expect(find.byKey(const Key('alerte')), findsOneWidget);
      expect(find.byKey(const Key('tester')), findsNothing);
      await voir(t, 'q0-mauvaise0');
      expect(find.text('Écris une réponse différente.'), findsOneWidget);
      expect(find.text(champVide), findsWidgets);
      expect((await MesJeux.charger()).jeux, isEmpty, reason: 'rien n\'est enregistré tant que le jeu n\'est pas complet');
      // le texte est limité
      await ecrire(t, 'q1-texte', 'a' * 120);
      final champ = t.widget<TextField>(find.byKey(const Key('q1-texte')));
      expect(champ.controller!.text.length, Limites.question);
      // l'exemple gris est là
      expect(t.widget<TextField>(find.byKey(const Key('q1-bonne'))).decoration!.hintText, isNotEmpty);
    });

    testWidgets('modifier puis supprimer un jeu, avec confirmation', (t) async {
      telephone(t);
      final j = exemple(ModeleJeu.vraiFaux, id: 'abc', titre: 'Mon vrai faux');
      final p = await progresAvec({'accueil_vu_v1': true, MesJeux.cle: [jsonEncode(j.versJson())]});
      await t.pumpWidget(MaterialApp(home: Atelier(progres: p)));
      await t.pumpAndSettle();
      expect(find.text('Mon vrai faux'), findsOneWidget);

      // modifier : le titre change, il reste un seul jeu
      await t.tap(find.byKey(const Key('modifier-abc')));
      await t.pumpAndSettle();
      expect(find.text('Je modifie mon jeu'), findsOneWidget);
      await suivant(t);
      await suivant(t);
      await t.enterText(find.byKey(const Key('titre')), 'Titre changé');
      await suivant(t);
      await suivant(t);
      await t.tap(find.byKey(const Key('fini')));
      await t.pumpAndSettle();
      expect(find.text('Titre changé'), findsOneWidget);
      expect((await MesJeux.charger()).jeux, hasLength(1));

      // supprimer : « non » garde le jeu, « oui » l'efface
      await t.tap(find.byKey(const Key('supprimer-abc')));
      await t.pumpAndSettle();
      expect(find.text('Supprimer ce jeu ?'), findsOneWidget);
      await t.tap(find.byKey(const Key('garder')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('mon-jeu-abc')), findsOneWidget);
      await t.tap(find.byKey(const Key('supprimer-abc')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('confirmer-suppression')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('mon-jeu-abc')), findsNothing);
      expect((await MesJeux.charger()).jeux, isEmpty);
    });

    testWidgets('donner son jeu : passer le téléphone, jouer, sans rien noter', (t) async {
      telephone(t);
      final j = exemple(ModeleJeu.quiz, id: 'q1', titre: 'Le quiz');
      final p = await progresAvec({'accueil_vu_v1': true, MesJeux.cle: [jsonEncode(j.versJson())]});
      await t.pumpWidget(MaterialApp(home: Atelier(progres: p)));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('donner-q1')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('pour-copain')));
      await t.pumpAndSettle();
      expect(find.text('Passe le téléphone à ton copain ou ta copine !'), findsOneWidget);
      await t.scrollUntilVisible(find.byKey(const Key('je-joue')), 120);
      await t.tap(find.byKey(const Key('je-joue')));
      await t.pumpAndSettle();
      expect(find.byType(EcranJeuAtelier), findsOneWidget);
      final etat = t.state(find.byType(EcranJeuAtelier)) as dynamic;
      // ignore: avoid_dynamic_calls
      etat.recevoir('{"type":"fin","jeu":"atelier","score":3,"etoiles":3,"phrase":"3 bonnes réponses sur 3 !"}');
      await t.pumpAndSettle();
      expect(find.byKey(const Key('fin-atelier')), findsOneWidget);
      expect(find.text('3 bonnes réponses sur 3 !'), findsOneWidget);
      expect(p.etoilesJeu('atelier'), 0, reason: 'le jeu de l\'atelier ne garde ni étoiles ni record');
      expect(p.recordJeu('atelier'), 0);
      expect(p.total, 0);
      await t.tap(find.byKey(const Key('quitter-jeu')));
      await t.pumpAndSettle();
      expect(find.text('Mes jeux'), findsOneWidget);
    });

    testWidgets('la salle de jeux ouvre l\'atelier, sans activité à faire', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      final contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
      await t.pumpWidget(RenardeauApp(contenu: contenu, progres: p, ongletInitial: 2));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('vers-circuit')));
      await t.pumpAndSettle();
      expect(find.byTooltip("Mon atelier de jeux : fabrique un jeu pour quelqu'un"), findsOneWidget);
      await t.tap(find.byKey(const Key('atelier')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('creer-jeu')), findsOneWidget);
    });
  });
}
