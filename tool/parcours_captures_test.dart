import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/parcours_jour.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/revisions.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Rend l'interface Flutter réelle à la taille d'un téléphone (pas une maquette).
/// RIKO_CAPTURE_DIR=... flutter test tool/parcours_captures_test.dart
void main() {
  late Contenu contenu;
  setUpAll(() async {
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
    for (final (famille, fichiers) in const [
      ('Baloo2', ['Baloo2-600', 'Baloo2-700', 'Baloo2-800']),
      ('Nunito', ['Nunito-400', 'Nunito-600', 'Nunito-700', 'Nunito-800']),
    ]) {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(
          Future.value(
            ByteData.sublistView(File('assets/fonts/$f.ttf').readAsBytesSync()),
          ),
        );
      }
      await l.load();
    }
    final icones = File(
      '${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf',
    );
    if (icones.existsSync()) {
      final l = FontLoader('MaterialIcons')
        ..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())));
      await l.load();
    }
  });

  testWidgets(
    'captures du parcours en contexte, avec une progression de démonstration',
    (t) async {
      final dossier = Platform.environment['RIKO_CAPTURE_DIR'];
      if (dossier == null) return;
      final horloge = Progres.maintenant;
      addTearDown(() => Progres.maintenant = horloge);
      t.view.physicalSize = const Size(1080, 2340);
      t.view.devicePixelRatio = 2.625;
      addTearDown(t.view.reset);
      // ignore: invalid_use_of_visible_for_testing_member -- outil de capture Flutter.
      SharedPreferences.setMockInitialValues({
        'accueil_vu_v1': true,
        'lecture_auto_v1': false,
        'surnom_v1': 'Lina',
        'etoiles_v1': ['1:3', '2:2', '3:1'],
      });
      final p = await Progres.charger();
      await p.changerNiveauScolaire('', NiveauScolaire.ce2);
      Progres.maintenant = () => DateTime(2026, 12, 24);
      final quiz = contenu.activites
          .where((a) => a.quiz && a.items.isNotEmpty)
          .take(2);
      for (final a in quiz) {
        await p.aRevoirDemain(a.num, 0);
      }
      Progres.maintenant = () => DateTime(2026, 12, 25);
      final parcours = ParcoursJour.proposer(contenu, p);
      await parcours.garder(p);
      await p.noter(parcours.lecon.num, 3);
      final capture = GlobalKey();
      await t.pumpWidget(
        RepaintBoundary(
          key: capture,
          child: RenardeauApp(contenu: contenu, progres: p, ongletInitial: 0),
        ),
      );
      Future<void> enregistrer(String nom) async {
        await t.runAsync(() async {
          for (final e in find.byType(Image).evaluate()) {
            await precacheImage((e.widget as Image).image, e);
          }
        });
        await t.pumpAndSettle();
        await t.runAsync(() async {
          final b =
              capture.currentContext!.findRenderObject()!
                  as RenderRepaintBoundary;
          final image = await b.toImage(pixelRatio: 2.625);
          final png = (await image.toByteData(format: ui.ImageByteFormat.png))!;
          final fichier = File('$dossier/$nom.png');
          await fichier.parent.create(recursive: true);
          await fichier.writeAsBytes(png.buffer.asUint8List());
          image.dispose();
        });
      }

      await enregistrer('01-accueil-parcours');
      await t.tap(find.byKey(const Key('parcours-jour')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('parcours-liste')), findsOneWidget);
      await enregistrer('02-parcours-du-jour');
      await t.drag(
        find.byKey(const Key('parcours-liste')),
        const Offset(0, -470),
      );
      await t.pumpAndSettle();
      await enregistrer('03-parcours-suite');
      expect(t.takeException(), isNull);
    },
  );
}
