import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/video_lecon.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Maquettes : captures des vrais écrans, avec les vraies polices et une
/// progression d'exemple. Renardeau y apparaît avec son image officielle 2D
/// (la 3D tourne dans une WebView, absente des tests) ; les captures des jeux
/// 3D sont faites dans un vrai navigateur (jeux-src/test-navigateur.js).
/// flutter test tool/captures_test.dart --update-goldens  → captures/*.png
void main() {
  late Contenu contenu;

  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    EcranJeu.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    for (final (famille, fichiers) in const [
      ('Baloo2', ['Baloo2-600', 'Baloo2-700', 'Baloo2-800']),
      ('Nunito', ['Nunito-400', 'Nunito-600', 'Nunito-700', 'Nunito-800']),
    ]) {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f.ttf').readAsBytesSync())));
      }
      await l.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT'] ?? '/opt/sdk/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) {
      final l = FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())));
      await l.load();
    }
  });

  Future<Progres> progres({bool avance = true}) async {
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues(avance
        ? {
            'accueil_vu_v1': true,
            'surnom_v1': 'Super Renard',
            'etoiles_v1': ['1:3', '2:3', '3:2', '4:3', '5:3', '6:2'],
            'jeux_v1': ['course:2:18', 'tri:3:12'],
          }
        : {});
    return Progres.charger();
  }

  Future<void> capturer(WidgetTester t, String nom, Widget ecran, {Future<void> Function()? avant, double hauteur = 2340}) async {
    t.view.physicalSize = Size(1080, hauteur);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    await t.pumpWidget(ecran);
    // les images officielles se chargent hors de la fausse horloge des tests
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate()) {
        await precacheImage((e.widget as Image).image, e);
      }
    });
    await t.pumpAndSettle();
    if (avant != null) {
      await avant();
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e);
        }
      });
      await t.pumpAndSettle();
    }
    await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../captures/$nom.png'));
  }

  Widget app(Widget home) => MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: home);

  testWidgets('01-bienvenue', (t) async {
    final p = await progres(avance: false);
    await capturer(t, '01-bienvenue', RenardeauApp(contenu: contenu, progres: p));
  });
  testWidgets('02-tutoriel', (t) async {
    final p = await progres(avance: false);
    await p.marquerAccueilVu();
    await p.demanderVisite();
    await capturer(t, '02-tutoriel', RenardeauApp(contenu: contenu, progres: p), avant: () async {
      for (var i = 0; i < 3; i++) {
        await t.tap(find.byKey(const Key('visite-suivant')));
        await t.pumpAndSettle();
      }
    });
  });
  for (final (nom, onglet, hauteur) in const [('03-accueil', 0, 3300.0), ('04-activites', 1, 2340.0), ('05-jeux', 2, 2340.0), ('08-ma-classe', 3, 2340.0), ('09-parents', 4, 2340.0)]) {
    testWidgets(nom, (t) async {
      final p = await progres();
      await capturer(t, nom, RenardeauApp(contenu: contenu, progres: p, ongletInitial: onglet), hauteur: hauteur);
    });
  }
  testWidgets('10-jeu-presente', (t) async {
    final p = await progres();
    await capturer(t, '10-jeu-presente', RenardeauApp(contenu: contenu, progres: p, ongletInitial: 2), avant: () async {
      await t.tap(find.byKey(const Key('vers-circuit')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('jeu-course')));
    });
  });
  testWidgets('11-lecon-video', (t) async {
    final a = contenu.activites[6];
    await capturer(t, '11-lecon-video', app(EcranVideoLecon(activite: a, chapitre: contenu.chapitre(a.chap))));
  });
  testWidgets('06-activite', (t) async {
    final p = await progres();
    await capturer(t, '06-activite', app(EcranActivite(contenu: contenu, progres: p, activite: contenu.activites[6])), hauteur: 4600);
  });
  testWidgets('07-bravo', (t) async {
    final p = await progres();
    await capturer(t, '07-bravo', app(EcranActivite(contenu: contenu, progres: p, activite: contenu.activites[6])), hauteur: 4600, avant: () async {
      for (var i = 0; i < 3; i++) {
        await t.tap(find.byKey(Key('etape-$i')));
      }
      await t.tap(find.byKey(const Key('terminer')));
    });
  });
}
