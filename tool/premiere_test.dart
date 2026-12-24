import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/onboarding.dart';
import 'package:renardeau/ecrans/visite.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// La première ouverture, page par page : `flutter test tool/premiere_test.dart --update-goldens` → build/premiere/.
/// Les scènes animées viennent de jeux-src/demo.test.js (captures-test/demo-*.png), si elles sont là.
const tailles = {
  '10v': Size(800, 1280), // 10 pouces, 16:10
  '10h': Size(1280, 800),
  'tel': Size(412, 915), // téléphones
  'petit': Size(360, 740),
  '11v': Size(834, 1194), // 11 pouces, 4:3
  '11h': Size(1194, 834),
};
const seule = String.fromEnvironment('TAILLE');

void main() {
  late Contenu contenu;

  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    SceneWeb.actif = false;
    EcranJeu.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    for (final (famille, fichiers) in const [
      ('Baloo2', ['fonts/Baloo2-600', 'fonts/Baloo2-700', 'fonts/Baloo2-800']),
      ('Musique', ['fonts/Musique']),
      ('Nunito', ['fonts/Nunito-400', 'fonts/Nunito-600', 'fonts/Nunito-700', 'fonts/Nunito-800']),
    ]) {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File('assets/$f.ttf').readAsBytesSync())));
      }
      await l.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT'] ?? '/opt/sdk/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
  });

  for (final MapEntry(key: taille, value: dp) in tailles.entries) {
    if (seule.isNotEmpty ? seule != taille : taille != 'tel') continue;
    testWidgets('première ouverture $taille', (t) async {
      t.view.physicalSize = dp;
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
      debugDisableShadows = false;
      var demo = 0;
      final scenes = {
        for (final f in Directory('jeux-src/captures-test').listSync().whereType<File>())
          if (f.path.contains('demo-') && f.path.endsWith('-${dp.width > 600 ? 720 : 372}.png')) f.uri.pathSegments.last.split('-')[1]: f.readAsBytesSync(),
      };
      SceneWeb.rendu = (_) => LayoutBuilder(builder: (_, c) {
        if (scenes.isNotEmpty) debugPrint('scène ${c.maxWidth.round()}x${c.maxHeight.round()}');
        final image = demo < pagesAccueil.length ? scenes[pagesAccueil[demo].demo] : null;
        return image == null ? const SizedBox.shrink() : Image.memory(image, fit: BoxFit.fill);
      });
      addTearDown(() => SceneWeb.rendu = null);
      // ignore: invalid_use_of_visible_for_testing_member
      SharedPreferences.setMockInitialValues({});
      await t.pumpWidget(RenardeauApp(contenu: contenu, progres: await Progres.charger()));
      Future<void> photo(String nom) async {
        for (var i = 0; i < 2; i++) {
          await t.runAsync(() async {
            for (final e in find.byType(Image).evaluate()) {
              await precacheImage((e.widget as Image).image, e, onError: (_, _) {}).timeout(const Duration(seconds: 3), onTimeout: () {});
            }
          });
          await t.pump(const Duration(milliseconds: 500));
        }
        await expectLater(find.byType(RenardeauApp), matchesGoldenFile('../build/premiere/$taille-$nom.png'));
      }

      for (demo = 0; demo <= pagesAccueil.length + pagesAvatar.length;) {
        await t.pumpAndSettle();
        await photo('page-$demo');
        if (demo++ == pagesAccueil.length + pagesAvatar.length) SceneWeb.rendu = null;
        await t.tap(find.byKey(const Key('suivant')));
        await t.pumpAndSettle();
      }
      for (var i = 0; i < etapesVisite.length; i++) {
        await photo('visite-${i.toString().padLeft(2, '0')}');
        await t.tap(find.byKey(const Key('visite-suivant')));
        await t.pumpAndSettle();
      }
      debugDisableShadows = true;
    });
  }
}
