import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/data/personnages.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/personnages.dart';
import 'package:renardeau/ecrans/vestiaire.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Captures du choix du personnage et de ses vêtements. La 3D est remplacée par le portrait ; TENUES : un dossier de portraits
/// habillés (awa.webp…) qui passent avant ceux de l'application.
///   flutter test tool/personnages_captures_test.dart --dart-define=SORTIE=/chemin [--dart-define=TENUES=/dossier]
void main() {
  const sortie = String.fromEnvironment('SORTIE', defaultValue: 'build/personnages'), tenues = String.fromEnvironment('TENUES');
  final cadre = GlobalKey();

  setUpAll(() async {
    Voix.disponible = false;
    Renardeau3D.actif = false;
    Anim.actives = false;
    SceneWeb.actif = false;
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
    final icones = File('${Platform.environment['FLUTTER_ROOT'] ?? '/opt/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) {
      final l = FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())));
      await l.load();
    }
  });

  Future<void> capture(WidgetTester t, String nom, Widget Function(Progres) ecran, String guide, Size taille, {int lecons = 0, Tenue? tenue, String? onglet}) async {
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({});
    final p = await Progres.charger();
    for (var i = 1; i <= lecons; i++) {
      await p.noter(i, 3);
    }
    await Equipe.choisir(p, guide);
    if (tenue != null) await Equipe.porter(p, Equipe.de(guide) as Eleve, tenue);
    t.view.physicalSize = taille * 2.5;
    t.view.devicePixelRatio = 2.5;
    addTearDown(t.view.reset);
    await t.pumpWidget(RepaintBoundary(key: cadre, child: DefaultAssetBundle(bundle: _Portraits(tenues, tenue == null ? null : guide), child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: ecran(p)))));
    if (onglet != null) {
      await t.tap(find.byKey(Key('onglet-$onglet')));
      await t.pumpAndSettle();
    }
    await t.runAsync(() async {
      for (final e in t.elementList(find.byType(Image)).toList()) {
        await precacheImage((e.widget as Image).image, e);
      }
    });
    await t.pump(const Duration(seconds: 1));
    expect(t.takeException(), isNull);
    await t.runAsync(() async {
      final i = await (cadre.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2.5);
      final f = File('$sortie/$nom.png')..parent.createSync(recursive: true);
      f.writeAsBytesSync((await i.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
    });
    await t.pumpWidget(const SizedBox());
  }

  const tel = Size(390, 844);
  testWidgets('choix du personnage', (t) async {
    Widget choix(Progres p) => EcranPersonnages(progres: p);
    await capture(t, 'choix-eleve', choix, 'awa', tel);
    await capture(t, 'choix-prof', choix, 'ours', tel);
    await capture(t, 'choix-petit', choix, 'chloe', const Size(320, 568));
    await capture(t, 'choix-tablette', choix, 'hugo', const Size(1100, 760));
  });
  testWidgets('vêtements', (t) async {
    Widget habits(Progres p) => EcranVestiaire(progres: p, eleve: Equipe.de('awa') as Eleve);
    await capture(t, 'vetements', habits, 'awa', tel, lecons: 6, tenue: const Tenue(2, 3, true));
    await capture(t, 'cheveux', habits, 'awa', tel, tenue: const Tenue(2, 3, true), onglet: 'cheveux');
    await capture(t, 'lunettes', habits, 'awa', tel, tenue: const Tenue(2, 3, true), onglet: 'lunettes');
    await capture(t, 'vetements-petit', habits, 'awa', const Size(320, 568), tenue: const Tenue(2, 3, true));
  });
}

class _Portraits extends CachingAssetBundle {
  _Portraits(this.dossier, this.id);
  final String dossier;
  final String? id;
  @override
  Future<ByteData> load(String key) async => dossier.isNotEmpty && id != null && key == 'assets/eleves/$id.webp' ? ByteData.sublistView(File('$dossier/$id.webp').readAsBytesSync()) : rootBundle.load(key);
}
