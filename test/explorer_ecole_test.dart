import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/ecole.dart';
import 'package:renardeau/ecrans/explorer_ecole.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    SceneWeb.actif = false;
    contenu = Contenu.depuisJson(
      File('assets/data/ia-enfants.json').readAsStringSync(),
    );
    Album.catalogue =
        jsonDecode(File('assets/data/cartes.json').readAsStringSync())
            as Map<String, dynamic>;
    for (final (famille, fichiers) in const [
      ('Baloo2', [600, 700, 800]),
      ('Nunito', [400, 600, 700, 800]),
    ]) {
      final font = FontLoader(famille);
      for (final n in fichiers) {
        font.addFont(
          Future.value(
            ByteData.sublistView(
              File('assets/fonts/$famille-$n.ttf').readAsBytesSync(),
            ),
          ),
        );
      }
      await font.load();
    }
    final icon = File(
      '${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf',
    );
    if (icon.existsSync())
      await (FontLoader('MaterialIcons')..addFont(
            Future.value(ByteData.sublistView(icon.readAsBytesSync())),
          ))
          .load();
  });
  Future<Progres> progress() async {
    SharedPreferences.setMockInitialValues({
      'accueil_vu_v1': true,
      'ecole_v1': true,
      'etoiles_v1': [for (var n = 1; n < 40; n++) '$n:3'],
    });
    return Progres.charger();
  }

  test(
    'le catalogue complet est accessible et les filtres sont de simples recommandations',
    () async {
      final p = await progress();
      expect(sallesExplorer(contenu, p), hasLength(contenu.salles.length));
      expect(
        sallesExplorer(contenu, p, recherche: 'geographie').map((s) => s.id),
        contains('geographie'),
      );
      await p.changerNiveauScolaire(p.profilActif, NiveauScolaire.cp);
      expect(
        sallesExplorer(
          contenu,
          p,
          maClasse: true,
        ).every((s) => s.activites.any((a) => a.ageMin == 6)),
        isTrue,
      );
      expect(sallesExplorer(contenu, p), hasLength(contenu.salles.length));
      expect(
        sallesExplorer(
          contenu,
          p,
          filtre: FiltreEcole.terminees,
        ).every((s) => s.activites.every((a) => p.faite(a.num))),
        isTrue,
      );
    },
  );
  testWidgets(
    'depuis Mon école : explorer, chercher puis entrer dans une classe',
    (t) async {
      t.view.physicalSize = const Size(320, 680);
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final p = await progress();
      await t.pumpWidget(
        MaterialApp(
          theme: themeRenardeau(),
          home: Scaffold(
            body: MonEcole(contenu: contenu, progres: p),
          ),
        ),
      );
      await t.pump();
      await t.tap(find.byKey(const Key('explorer-ecole')));
      await t.pumpAndSettle();
      expect(find.text('Toutes tes classes'), findsOneWidget);
      expect(t.takeException(), isNull);
      await t.enterText(find.byKey(const Key('ecole-recherche')), 'geographie');
      await t.pumpAndSettle();
      final tuile = find.byKey(const Key('explorer-salle-geographie'));
      await t.ensureVisible(tuile);
      await t.pumpAndSettle();
      await t.tap(tuile);
      await t.pumpAndSettle();
      expect(find.textContaining('La classe :'), findsOneWidget);
      expect(t.takeException(), isNull);
    },
  );
  testWidgets('capture réelle de la bibliothèque des matières sur téléphone', (
    t,
  ) async {
    t.view.physicalSize = const Size(824, 1740);
    t.view.devicePixelRatio = 2;
    addTearDown(t.view.reset);
    final p = await progress();
    await p.changerNiveauScolaire(p.profilActif, NiveauScolaire.cp);
    await t.pumpWidget(
      MaterialApp(
        theme: themeRenardeau(),
        debugShowCheckedModeBanner: false,
        home: EcranExplorerEcole(contenu: contenu, progres: p),
      ),
    );
    await t.pump();
    await t.runAsync(() async {
      for (final el in find.byType(Image).evaluate()) {
        await precacheImage(
          (el.widget as Image).image,
          el,
          onError: (_, __) {},
        );
      }
    });
    await t.pump();
    expect(t.takeException(), isNull);
    if (Platform.environment['RIKO_CAPTURE'] case final path?) {
      Directory(path).createSync(recursive: true);
      await expectLater(
        find.byType(MaterialApp),
        matchesGoldenFile('$path/01-explorer-ecole.png'),
      );
    }
  });
}
