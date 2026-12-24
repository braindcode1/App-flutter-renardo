import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/visite.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Captures de la visite de la page de cours : captures/visite-cours-NN.png
/// flutter test tool/visite_cours_test.dart --update-goldens [--dart-define=LECON=221]
void main() {
  const lecon = int.fromEnvironment('LECON', defaultValue: 221);
  testWidgets('visite', (t) async {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    EcranJeu.actif = false;
    await t.runAsync(() async {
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
      await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
    });
    final video = VideoSite(nom: 'tuto', adresse: Uri.parse('https://exemple.invalid/tuto.mp4'), taille: 1, sha256: '0' * 64);
    final contenu = Contenu.depuisJson(
      File('assets/data/ia-enfants.json').readAsStringSync(),
      reponsesIa: File('assets/data/reponses-ia.json').readAsStringSync(),
      videos: VideoSite.depuisJson(File('assets/data/videos-cours.json').readAsStringSync()),
      tutos: {
        for (final id in ['flotte-coule', 'voyage-planetes', 'caravelle', 'circuit-ampoule', 'alerte-volcan', 'chateau']) id: video,
      },
    );
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    lireKits(File('assets/data/kits.json').readAsStringSync());
    Monde.lire(File('assets/data/monde.json').readAsStringSync(), File('assets/data/contours.json').readAsStringSync());
    CarteDevoir.lire(File('assets/data/cartes-devoirs.json').readAsStringSync());
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'visite_cours_v1': true});
    final p = await Progres.charger();
    t.view.physicalSize = const Size(1080, 2400);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    await t.pumpWidget(
      MaterialApp(
        debugShowCheckedModeBanner: false,
        theme: themeRenardeau(),
        home: EcranActivite(contenu: contenu, progres: p, activite: contenu.activites.firstWhere((a) => a.num == lecon)),
      ),
    );
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate()) {
        await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
      }
    });
    await t.pumpAndSettle();
    final quiz = contenu.activites.firstWhere((a) => a.num == lecon).quiz;
    for (var i = 0; i < etapesVisiteCours(quiz: quiz).length; i++) {
      await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../captures/visite-cours-$i.png'));
      await t.tap(find.byKey(const Key('visite-suivant')));
      await t.pump();
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pumpAndSettle();
    }
  });
}
