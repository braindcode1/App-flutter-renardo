import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/rappels.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/controle_parental.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/bilan.dart';
import 'package:renardeau/ecrans/classes.dart';
import 'package:renardeau/ecrans/controle_parental.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/kits.dart';
import 'package:renardeau/ecrans/quiz.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Les vrais écrans de la brochure (1080 × 2160) : SORTIE=dossier flutter test tool/carnets/brochure_captures_test.dart
void main() {
  final sortie = Platform.environment['SORTIE'] ?? 'build/brochure';
  final cadre = GlobalKey();
  late Contenu contenu;
  String lire(String f) => File(f).readAsStringSync();

  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    SceneWeb.actif = false;
    EcranJeu.actif = false;
    Rappels.actif = false;
    Progres.maintenant = () => DateTime(2026, 12, 23, 16, 30);
    contenu = Contenu.depuisJson(lire('assets/data/ia-enfants.json'), reponsesIa: lire('assets/data/reponses-ia.json'));
    Album.catalogue = jsonDecode(lire('assets/data/cartes.json')) as Map<String, dynamic>;
    lireKits(lire('assets/data/kits.json'));
    Monde.lire(lire('assets/data/monde.json'), lire('assets/data/contours.json'));
    CarteDevoir.lire(lire('assets/data/cartes-devoirs.json'));
    for (final (nom, fichiers) in [
      ('Baloo2', [for (final p in [600, 700, 800]) 'assets/fonts/Baloo2-$p.ttf']),
      ('Nunito', [for (final p in [400, 600, 700, 800]) 'assets/fonts/Nunito-$p.ttf']),
      ('MaterialIcons', ['${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf']),
    ]) {
      final l = FontLoader(nom);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File(f).readAsBytesSync())));
      }
      await l.load();
    }
  });

  Future<Progres> progres() async {
    final etoiles = <String>[for (final (i, a) in contenu.parcours.take(90).indexed) if (i % 3 != 2) '${a.num}:${i % 4 == 3 ? 2 : 3}'];
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'ecole_v1': true, 'lecture_auto_v1': false, 'surnom_v1': 'Super Lapin', 'etoiles_v1': etoiles, 'jeux_v1': ['course:3:18', 'tri:3:12']});
    return Progres.charger();
  }

  Future<void> capturer(WidgetTester t, String nom, Widget Function(Progres) page, {Future<void> Function()? avant}) async {
    t.view
      ..physicalSize = const Size(1080, 2160)
      ..devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    final p = await progres();
    await t.runAsync(() => ControleParental(p).definirCode('1234'));
    await t.runAsync(() => ControleParental(p).changerLimite(30));
    // une semaine d'exemple, pour le bilan
    await t.runAsync(() async {
      final fin = Progres.maintenant();
      var i = 0;
      for (final (j, n) in const [3, 2, 0, 4, 2, 3, 1].indexed) {
        Progres.maintenant = () => fin.subtract(Duration(days: 6 - j));
        for (var k = 0; k < n; k++) {
          final a = contenu.parcours[90 + i++];
          await p.noter(a.num, 3);
          if (k == 0) await p.noterJeu(jeux[i].id, etoiles: 3, score: 9);
        }
      }
      Progres.maintenant = () => fin;
    });
    Future<void> images() async {
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pump(const Duration(milliseconds: 600));
    }

    await t.pumpWidget(RepaintBoundary(key: cadre, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: page(p))));
    await t.pump(const Duration(milliseconds: 600));
    if (avant != null) await avant();
    await images();
    await images();
    await t.runAsync(() async {
      final image = await (cadre.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2.625);
      final png = await image.toByteData(format: ui.ImageByteFormat.png);
      File('$sortie/$nom.png')
        ..createSync(recursive: true)
        ..writeAsBytesSync(png!.buffer.asUint8List());
    });
    await t.pumpWidget(const SizedBox.shrink());
    await t.pump(const Duration(seconds: 12));
  }

  Activite lecon(int n) => contenu.activites.firstWhere((a) => a.num == n);
  Widget sur(Widget w) => Scaffold(body: SafeArea(child: w));
  testWidgets('temps', (t) => capturer(t, 'temps', (p) => ControleParentalEcran(progres: p)));
  testWidgets('bilan', (t) => capturer(t, 'bilan', (p) => EcranBilan(contenu: contenu, progres: p)));
  testWidgets('kits', (t) => capturer(t, 'kits', (p) => EcranKits(contenu: contenu, progres: p)));
  testWidgets('classe', (t) => capturer(t, 'classe', (p) => sur(Classes(contenu: contenu, progres: p))));
  testWidgets('quiz', (t) => capturer(t, 'quiz', (p) => EcranQuiz(activite: lecon(327), progres: p, contenu: contenu, couleur: const Color(0xFF8A5A34), clair: const Color(0xFFF6E9DA)), avant: () async {
        await t.tap(find.text('Vrai'));
        await t.pump(const Duration(seconds: 1));
      }));
  testWidgets('ia', (t) => capturer(t, 'ia', (p) => EcranActivite(contenu: contenu, progres: p, activite: lecon(1)), avant: () async {
        final b = find.byKey(const Key('voir-reponse-ia'));
        await t.scrollUntilVisible(b, 400, scrollable: find.byType(Scrollable).first);
        await t.pump(const Duration(milliseconds: 300));
        await t.tap(b);
        for (var i = 0; i < 40; i++) {
          await t.pump(const Duration(milliseconds: 500));
        }
        await t.scrollUntilVisible(find.byKey(const Key('phrase-magique')), -120, scrollable: find.byType(Scrollable).first);
      }));
}
