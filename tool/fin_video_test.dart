import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/personnages.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/fin_du_jeu.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Filme la fin du jeu, image par image : tool/fin_video.sh (24 images par seconde, FORMAT=9x16 ou 16x9).
void main() {
  late Contenu contenu;
  final dossier = Platform.environment['SORTIE'] ?? 'build/fin.rgba';
  setUpAll(() async {
    Voix.disponible = false;
    Renardeau3D.actif = false;
    SceneWeb.actif = false;
    String lire(String f) => File(f).readAsStringSync();
    contenu = Contenu.depuisJson(lire('assets/data/ia-enfants.json'));
    Album.catalogue = jsonDecode(lire('assets/data/cartes.json')) as Map<String, dynamic>;
    lireKits(lire('assets/data/kits.json'));
    Monde.lire(lire('assets/data/monde.json'), lire('assets/data/contours.json'));
    CarteDevoir.lire(lire('assets/data/cartes-devoirs.json'));
    Future<void> police(String nom, List<String> fichiers) async {
      final l = FontLoader(nom);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File(f).readAsBytesSync())));
      }
      await l.load();
    }

    await police('Baloo2', [for (final p in [600, 700, 800]) 'assets/fonts/Baloo2-$p.ttf']);
    await police('Nunito', [for (final p in [400, 600, 700, 800]) 'assets/fonts/Nunito-$p.ttf']);
    await police('MaterialIcons', ['${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf']);
  });

  Future<Progres> progres() async {
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'surnom_v1': 'Super Lapin'});
    final p = await Progres.charger();
    for (final n in [12, 60, 130, 210, 320]) {
      await p.noter(n, 3);
      await p.terminerDevoir(n);
      await p.noterJeu(jeuxDesCours(contenu)[n]!.id, etoiles: 3, score: 10);
      await p.voirUltra(n);
    }
    for (final (n, e) in [(13, 3), (14, 2), (15, 1), (61, 3)]) {
      await p.noter(n, e);
    }
    await p.terminerDevoir(13);
    await p.gagnerDuel();
    return p;
  }

  testWidgets('fin du jeu', (t) async {
    final large = Platform.environment['FORMAT'] == '16x9', cle = GlobalKey();
    Anim.actives = true;
    t.view
      ..physicalSize = large ? const Size(1920, 1080) : const Size(1080, 1920)
      ..devicePixelRatio = large ? 1.5 : 2.25;
    addTearDown(t.view.reset);
    final fin = FinDuJeu.de(Album(contenu, await progres()));
    Widget page(Widget w) => RepaintBoundary(key: cle, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: w));
    // les images d'abord, pour qu'aucune ne manque au début
    await t.pumpWidget(page(const Scaffold()));
    await t.runAsync(() async {
      final c = t.element(find.byType(Scaffold));
      for (final i in [FinDuJeu.image, FinDuJeu.ciel, 'assets/cartes/ultra/dos-ultra.webp', for (final m in fin.magies) m.image, for (final p in personnages) p.image, for (final e in ElementCarte.values) ...[e.embleme, e.decor]]) {
        await precacheImage(AssetImage(i), c, onError: (_, _) {});
      }
    });
    await t.pumpWidget(page(FeteFinale(fin)));
    final f = File(dossier).openSync(mode: FileMode.write);
    for (var i = 0; i < 31 * 24; i++) {
      await t.pump(Duration(microseconds: i == 0 ? 0 : 1000000 ~/ 24));
      await t.runAsync(() async {
        final image = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: t.view.devicePixelRatio);
        f.writeFromSync((await image.toByteData(format: ui.ImageByteFormat.rawRgba))!.buffer.asUint8List());
        image.dispose();
      });
    }
    f.closeSync();
    await t.pumpWidget(const SizedBox());
  }, timeout: const Timeout(Duration(minutes: 20)));
}
