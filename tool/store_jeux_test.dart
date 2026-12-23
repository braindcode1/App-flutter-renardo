import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/ecrans/fiche_jeu.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Captures du store des jeux et de la page d'un jeu : build/captures/store-*.png
/// flutter test tool/store_jeux_test.dart --update-goldens
Future<void> _preparer(WidgetTester t) async {
  Anim.actives = false;
  Voix.disponible = false;
  Renardeau3D.actif = false;
  EcranJeu.actif = false;
  await t.runAsync(() async {
    for (final (famille, fichiers) in const [('Baloo2', ['Baloo2-600', 'Baloo2-700', 'Baloo2-800']), ('Nunito', ['Nunito-400', 'Nunito-600', 'Nunito-700', 'Nunito-800'])]) {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f.ttf').readAsBytesSync())));
      }
      await l.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT'] ?? '/opt/sdk/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
  });
}

void main() {
  const h = 915.0;
  for (final (nom, touches, hauteur) in <(String, List<String>, double)>[
    ('1-pour-toi', [], h),
    ('2-pour-toi-long', [], 2900),
    ('3-filtres-logique', ['store-tous', 'logique-construire'], h),
    ('4-videos', ['store-videos'], h),
    ('5-mes-jeux', ['store-mesJeux'], h),
    ('6-creer', ['creer-mon-jeu'], h),
    ('7-jeu-ouvert', ['fiche:flotte-coule'], h),
    ('8-jeu-ouvert-long', ['fiche:flotte-coule'], 1750),
    ('9-jeu-ferme', ['fiche:paires'], 1500),
  ]) {
    testWidgets(nom, (t) async {
      await _preparer(t);
      final contenu = Contenu.depuisJson(
        File('assets/data/ia-enfants.json').readAsStringSync(),
        // l'adresse n'est jamais appelée ici : elle dit seulement qu'une vidéo existe
        tutos: {for (final j in jeux) j.id: VideoSite(nom: 'tuto-${j.id}', adresse: Uri.parse('https://exemple.invalid/t.mp4'), taille: 1, sha256: '0' * 64, duree: 26)},
      );
      final eau = jeux.firstWhere((j) => j.id == 'flotte-coule').activite!;
      // ignore: invalid_use_of_visible_for_testing_member
      SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'etoiles_v1': ['1:3', '2:3', '3:2', '221:3', '$eau:3']});
      final p = await Progres.charger();
      await p.noterJeu('course', score: 24, etoiles: 3);
      await p.noterJeu('flotte-coule', score: 8, etoiles: 2);
      t.view.physicalSize = Size(412 * 2.625, hauteur * 2.625);
      t.view.devicePixelRatio = 2.625;
      addTearDown(t.view.reset);
      Widget accueil = Scaffold(body: SalleDeJeux(contenu: contenu, progres: p, versActivites: () {}));
      if (touches.firstOrNull case final f? when f.startsWith('fiche:')) {
        accueil = FicheJeu(jeu: jeux.firstWhere((j) => j.id == f.substring(6)), contenu: contenu, progres: p, onActivites: () {});
      }
      await t.pumpWidget(MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: accueil));
      await t.pumpAndSettle();
      for (final k in touches.where((k) => !k.startsWith('fiche:'))) {
        final f = find.byKey(Key(k));
        await t.ensureVisible(f);
        await t.pumpAndSettle();
        await t.tap(f);
        await t.pumpAndSettle();
      }
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pumpAndSettle();
      await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../build/captures/store-$nom.png'));
    });
  }
}
