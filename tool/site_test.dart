import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/controle_parental.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/revisions.dart';
import 'package:renardeau/ecrans/bilan.dart';
import 'package:renardeau/ecrans/classes.dart';
import 'package:renardeau/ecrans/controle_parental.dart';
import 'package:renardeau/ecrans/enfants.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/quiz.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/limite_temps.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/saisie_code.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Les captures du site (build/site/, 1080 × 2340) : les vrais écrans, avec une famille d'exemple.
/// FLUTTER_ROOT=<sdk> flutter test tool/site_test.dart --update-goldens
void main() {
  late Contenu contenu;
  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    EcranJeu.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Future<void> police(String famille, List<String> fichiers) async {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File(f).readAsBytesSync())));
      }
      await l.load();
    }

    await police('Baloo2', [for (final g in [600, 700, 800]) 'assets/fonts/Baloo2-$g.ttf']);
    await police('Nunito', [for (final g in [400, 600, 700, 800]) 'assets/fonts/Nunito-$g.ttf']);
    await police('MaterialIcons', ['${Platform.environment['FLUTTER_ROOT'] ?? '/opt/sdk/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf']);
  });

  /// Une semaine d'exemple : Léo a travaillé cinq jours, sa sœur Zoé attend son tour.
  Future<Progres> famille() async {
    final vrai = DateTime.now();
    final fin = DateTime(vrai.year, vrai.month, vrai.day, 17);
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'ecole_v1': true, 'surnom_v1': 'Léo', 'jeux_v1': ['course:3:18', 'kart:2:9', 'globe:3:10']});
    final p = await Progres.charger();
    addTearDown(() => Progres.maintenant = DateTime.now);
    final quiz = [for (final s in contenu.salles) ...s.activites.where((a) => a.quiz).take(2)];
    var k = 0;
    for (final (jour, nb) in const [(12, 6), (6, 2), (5, 3), (3, 1), (2, 4), (0, 2)]) {
      Progres.maintenant = () => DateTime(fin.year, fin.month, fin.day - jour, 17);
      for (var i = 0; i < nb; i++, k++) {
        await p.noter(quiz[k].num, k % 4 == 3 ? 2 : 3);
        if (k.isEven) await p.aRevoirDemain(quiz[k].num, k % 5);
      }
      await p.noterJeu(jour.isEven ? 'tri' : 'course', etoiles: 3, score: 12);
      await ControleParental(p).ajouterTemps(jour == 0 ? 720 : 1200);
      for (final r in p.revisions.where((r) => r.etape < 3 && r.lecon == quiz[jour > 5 ? 0 : 2].num).toList()) {
        await p.noterRevision(r.lecon, r.question, juste: true);
      }
    }
    for (var i = 0; i < 2; i++) {
      await p.noterRevision(quiz[0].num, 0, juste: true);
    }
    await p.ajouterProfil('Zoé');
    await ControleParental(p).changerLimite(30);
    await ControleParental(p, profil: 'p2').changerLimite(15);
    await ControleParental(p).definirCode('2468');
    return p;
  }

  Future<void> capturer(WidgetTester t, String nom, Widget ecran, {Future<void> Function()? avant}) async {
    t.view.physicalSize = const Size(1080, 2340);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    Future<void> images() async {
      await t.pumpAndSettle();
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pumpAndSettle();
    }

    await t.pumpWidget(ecran);
    await images();
    if (avant != null) {
      await avant();
      await images();
    }
    await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../build/site/$nom.png'));
    await t.pumpWidget(const SizedBox());
  }

  Widget app(Widget e) => MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: e);
  Future<void> voir(WidgetTester t, String cle, {double haut = 120}) async {
    final f = find.byKey(Key(cle));
    await t.scrollUntilVisible(f, 200, scrollable: find.byType(Scrollable).first);
    await t.pumpAndSettle();
    await t.drag(find.byType(Scrollable).first, Offset(0, haut - t.getTopLeft(f).dy));
  }

  testWidgets('accueil avec révisions', (t) async {
    final p = await famille();
    await capturer(t, 'accueil-revisions', RenardeauApp(contenu: contenu, progres: p), avant: () => voir(t, 'jouer', haut: 420));
  });
  testWidgets('révision', (t) async {
    final p = await famille();
    await capturer(t, 'revision', app(EcranQuiz.revision(revisions: p.questionsDuJour(contenu).take(Revisions.parSeance).toList(), progres: p)), avant: () async {
      await t.tap(find.byKey(Key(p.questionsDuJour(contenu).first.reponse ? 'quiz-vrai' : 'quiz-faux')));
    });
  });
  testWidgets('enfants', (t) async {
    final p = await famille();
    await capturer(t, 'qui-joue', RenardeauApp(contenu: contenu, progres: p), avant: () => t.tap(find.byKey(const Key('changer-enfant'))));
  });
  testWidgets('gestion des enfants', (t) async {
    await capturer(t, 'mes-enfants', app(EcranEnfants(progres: await famille())));
  });
  testWidgets('bilan', (t) async {
    await capturer(t, 'bilan', app(EcranBilan(contenu: contenu, progres: await famille())));
  });
  testWidgets('contrôle parental', (t) async {
    await capturer(t, 'controle-parental', app(ControleParentalEcran(progres: await famille())), avant: () async {
      for (final c in '2468'.split('')) {
        await t.tap(find.text(c));
        await t.pump();
      }
    });
  });
  testWidgets('code', (t) async {
    await capturer(t, 'code-parent', app(Builder(builder: (c) => TextButton(onPressed: () => saisirCode(Navigator.of(c), titre: 'Code parent', sousTitre: 'Pour ouvrir les réglages', oubli: true), child: const Text('x')))), avant: () async {
      await t.tap(find.text('x'));
      await t.pumpAndSettle();
      await t.tap(find.text('2'));
    });
  });
  testWidgets('temps terminé', (t) async {
    await capturer(t, 'temps-termine', app(EcranLimite(progres: await famille())));
  });
  for (final (nom, onglet) in const [('ma-classe', 3), ('parents', 4)]) {
    testWidgets(nom, (t) async {
      await capturer(t, nom, RenardeauApp(contenu: contenu, progres: await famille(), ongletInitial: onglet));
    });
  }
}
