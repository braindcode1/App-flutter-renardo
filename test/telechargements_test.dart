import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/app/version.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/histoires.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/ecrans/parents.dart';
import 'package:renardeau/ecrans/telechargements.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

String lire(String p) => File(p).readAsStringSync();

void main() {
  late Contenu contenu;
  late Histoires histoires;
  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    for (final (f, l) in const [
      ('Baloo2', [600, 700, 800]),
      ('Nunito', [400, 600, 700, 800]),
    ]) {
      final chargeur = FontLoader(f);
      for (final n in l) {
        chargeur.addFont(
          Future.value(
            ByteData.sublistView(
              File('assets/fonts/$f-$n.ttf').readAsBytesSync(),
            ),
          ),
        );
      }
      await chargeur.load();
    }
    final icones = File(
      '${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf',
    );
    if (icones.existsSync())
      await (FontLoader('MaterialIcons')..addFont(
            Future.value(ByteData.sublistView(icones.readAsBytesSync())),
          ))
          .load();
    histoires = Histoires(lire('assets/data/histoires.json'));
    contenu = Contenu.depuisJson(
      lire('assets/data/ia-enfants.json'),
      videos: VideoSite.depuisJson(lire('assets/data/videos-cours.json')),
      devoirs: VideoSite.devoirs(lire('assets/data/videos-devoirs.json')),
      tutos: VideoSite.tutos(lire('assets/data/tutos-jeux.json')),
    );
  });

  testWidgets(
    'packs réels, ouverture sans réseau, téléchargement et effacement exigent un accord',
    (t) async {
      t.view.physicalSize = const Size(412, 915);
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final ancienneVersion = Version.horsLigne;
      Version.horsLigne = false;
      addTearDown(() => Version.horsLigne = ancienneVersion);
      SharedPreferences.setMockInitialValues({});
      final p = (await t.runAsync(Progres.charger))!;
      final d = (await t.runAsync(
        () => Directory.systemTemp.createTemp('pack-videos'),
      ))!;
      addTearDown(() async {
        if (await d.exists()) await d.delete(recursive: true);
      });
      final cours = [
        for (final a in classes.first.lecons(contenu))
          if (a.video case final v?) v,
      ];
      expect(cours.length, greaterThan(12));
      final cache = Directory('${d.path}/videos-cours');
      // Simule seulement les fichiers déjà présents, avec les tailles du catalogue réel.
      // Les empreintes sont vérifiées par le service dans videos_site_test.dart.
      await t.runAsync(() async {
        await cache.create();
        for (final v in cours.take(12)) {
          final f = await File(
            '${cache.path}/${VideothequeSite.nomFichier(v)}',
          ).open(mode: FileMode.write);
          await f.truncate(v.taille);
          await f.close();
        }
      });
      var reseau = 0;
      final videos = VideothequeSite(
        dossier: () async => d,
        client: () {
          reseau++;
          throw StateError('appel réseau interdit au simple affichage');
        },
      );
      await t.runAsync(() async {
        await t.pumpWidget(
          MaterialApp(
            debugShowCheckedModeBanner: false,
            theme: themeRenardeau(),
            home: EcranTelechargements(
              contenu: contenu,
              progres: p,
              videotheque: videos,
              histoires: histoires,
            ),
          ),
        );
        await Future<void>.delayed(const Duration(milliseconds: 150));
      });
      await t.pumpAndSettle();
      expect(t.takeException(), isNull);
      expect(
        find.textContaining('12 / ${cours.length} sur l’appareil'),
        findsOneWidget,
      );
      expect(reseau, 0);
      expect((await t.runAsync(videos.inventaire))!.fichiers.length, 12);

      final captures = Platform.environment['CAPTURES'];
      Future<void> photo(String nom) async {
        if (captures == null) return;
        debugDisableShadows = false;
        for (final o in RendererBinding.instance.renderViews) {
          void salir(RenderObject r) => r
            ..markNeedsPaint()
            ..visitChildren(salir);
          salir(o);
        }
        await t.pump();
        await expectLater(
          find.byType(MaterialApp),
          matchesGoldenFile('$captures/$nom.png'),
        );
        debugDisableShadows = true;
      }

      await photo('videos-hors-connexion');

      await t.scrollUntilVisible(
        find.byKey(const Key('telecharger-pack')),
        180,
        scrollable: find.byType(Scrollable).first,
      );
      await t.tap(find.byKey(const Key('telecharger-pack')));
      await t.pumpAndSettle();
      expect(find.text('Préparer ce pack hors connexion ?'), findsOneWidget);
      expect(reseau, 0);
      await t.tap(find.text('Annuler'));
      await t.pumpAndSettle();
      expect(reseau, 0);
      await photo('videos-hors-connexion-actions');

      await t.scrollUntilVisible(
        find.byKey(const Key('supprimer-pack')),
        180,
        scrollable: find.byType(Scrollable).first,
      );
      await t.ensureVisible(find.byKey(const Key('supprimer-pack')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('supprimer-pack')));
      await t.pumpAndSettle();
      expect(find.text('Retirer les vidéos de ce pack ?'), findsOneWidget);
      expect((await t.runAsync(videos.inventaire))!.fichiers.length, 12);
      // La suppression effective du cache est vérifiée par le test du service
      // (videos_site_test.dart). Ici l'annulation doit laisser chaque fichier intact.
      await t.tap(find.text('Annuler'));
      await t.pumpAndSettle();
      expect((await t.runAsync(videos.inventaire))!.fichiers.length, 12);
      expect(reseau, 0);
      expect(t.takeException(), isNull);
    },
  );

  testWidgets('l’entrée du gestionnaire est protégée par la porte parentale', (
    t,
  ) async {
    t.view.physicalSize = const Size(412, 915);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    SharedPreferences.setMockInitialValues({});
    final p = (await t.runAsync(Progres.charger))!;
    await t.pumpWidget(
      MaterialApp(
        theme: themeRenardeau(),
        home: Parents(contenu: contenu, progres: p),
      ),
    );
    await t.pumpAndSettle();
    await t.scrollUntilVisible(
      find.byKey(const Key('telechargements-videos')),
      240,
      scrollable: find.byType(Scrollable).first,
    );
    await t.ensureVisible(find.byKey(const Key('telechargements-videos')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('telechargements-videos')));
    await t.pumpAndSettle();
    expect(find.text('Pour les parents'), findsOneWidget);
    expect(find.byType(EcranTelechargements), findsNothing);
    await t.tap(find.text('Annuler'));
    await t.pumpAndSettle();
    expect(find.byType(EcranTelechargements), findsNothing);
  });
}
