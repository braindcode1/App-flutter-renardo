import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/aventure.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/album.dart';
import 'package:renardeau/ecrans/aventure.dart';
import 'package:renardeau/ecrans/explication.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/jeux/circuit.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_ecole.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Les 8 captures de la fiche Google Play (play/captures/, 1080 × 2160) : `tool/captures-store.sh`.
/// Ce sont les vrais écrans, avec une progression d'exemple. Les scènes 3D sont rendues dans Chromium par
/// jeux-src/captures-store.cjs, à partir des mêmes données (écrites ici dans build/store/*.json), et prennent la place
/// de la WebView, absente des tests ([SceneWeb.rendu]).
/// Étape 1 (données) : `--dart-define=ETAPE=donnees` ; étape 2 (captures) : `--update-goldens`.
const etape = String.fromEnvironment('ETAPE');
const dossier = 'build/store';

/// La leçon expliquée : Divali et Holi, les lumières et les couleurs.
Activite lecon(Contenu c) => c.activites.firstWhere((a) => a.num == 717);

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

  /// Une progression d'exemple : quelques leçons par classe, une classe terminée.
  Future<Progres> progres() async {
    final etoiles = <String>[];
    for (final (i, s) in contenu.salles.indexed) {
      final n = s.id == 'citoyennete' ? s.activites.length : const [6, 0, 4, 3, 5, 2, 4, 3][i % 8];
      for (final (k, a) in s.activites.take(n).indexed) {
        etoiles.add('${a.num}:${k % 4 == 3 ? 2 : 3}');
      }
    }
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({
      'accueil_vu_v1': true,
      'ecole_v1': true,
      'surnom_v1': 'Super Lapin',
      'etoiles_v1': etoiles,
      'jeux_v1': ['course:3:18', 'tri:3:12', 'kart:2:9', 'globe:3:10'],
    });
    return Progres.charger();
  }

  if (etape == 'donnees') {
    test('données des scènes 3D', () async {
      final p = await progres();
      Set<String> noms(String d, String fin) => {for (final f in Directory(d).listSync()) if (f.path.endsWith(fin)) f.uri.pathSegments.last.replaceAll(fin, '')};
      final carte = ControleurCarte()..maj(contenu, p);
      final l = lecon(contenu);
      Directory(dossier).createSync(recursive: true);
      File('$dossier/donnees.json').writeAsStringSync(jsonEncode({
        // ignore: invalid_use_of_visible_for_testing_member
        'carte': carte.journal.single,
        'circuit': donneesCircuit(contenu, p, modeles: noms('assets/3d/circuit', '.glb'), affiches: {for (final a in noms('assets/jeux/affiches', '.webp')) a.replaceFirst('affiche-', '')}),
        'aventure': donneesAventure(contenu, p),
        'fond': l.image,
      }));
      // ignore: avoid_print
      print('leçon ${l.num} : ${l.titre}');
    });
    return;
  }

  Future<void> images(WidgetTester t) async {
    await t.runAsync(() async {
      for (final e in find.byType(Image, skipOffstage: false).evaluate()) {
        await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
      }
    });
    await t.pump();
  }

  /// [scenes] : objet de la scène → image de build/store/.
  Future<void> capturer(WidgetTester t, String nom, Widget ecran, Map<String, String> scenes, {Future<void> Function()? avant}) async {
    t.view.physicalSize = const Size(1080, 2160);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    // lues d'avance : une lecture de fichier ne finirait pas dans la fausse horloge des tests
    final rendus = {for (final f in scenes.values) f: File('$dossier/$f.png').readAsBytesSync()};
    SceneWeb.rendu = (objet) => LayoutBuilder(builder: (context, c) {
          final f = scenes[objet];
          if (f == null) return const SizedBox.shrink();
          // la scène doit avoir la taille de sa place à l'écran, au pixel près : jamais étirée
          expect(f, endsWith('-${c.maxWidth.round()}x${c.maxHeight.round()}'), reason: 'taille de la scène « $objet »');
          return Image.memory(rendus[f]!, fit: BoxFit.cover, width: c.maxWidth, height: c.maxHeight);
        });
    addTearDown(() => SceneWeb.rendu = null);
    await t.pumpWidget(ecran);
    await t.pump();
    if (avant != null) await avant();
    await images(t);
    await t.pump(const Duration(milliseconds: 400));
    await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../play/captures/$nom.png'));
    await t.pumpWidget(const SizedBox.shrink());
    await t.pump(const Duration(seconds: 10));
  }

  Widget app(Widget home) => MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: home);

  for (final (nom, scene) in const [('01-aventure', 'aventure'), ('02-course', 'course')]) {
    testWidgets(nom, (t) async {
      final p = await progres();
      await capturer(t, nom, app(EcranAventure(contenu: contenu, progres: p, allerA: (_) {})), {'aventure': '$scene-411x823'});
    });
  }
  testWidgets('05-cartes', (t) async {
    final p = await progres();
    await capturer(t, '05-cartes', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.cartes)), {}, avant: () async {
      await t.drag(find.byType(CustomScrollView), const Offset(0, -620));
      await t.pump(const Duration(seconds: 1));
    });
  });
  testWidgets('03-ecole', (t) async {
    final p = await progres();
    await capturer(t, '03-ecole', RenardeauApp(contenu: contenu, progres: p, ongletInitial: 1), {'carte': 'ecole-411x743'});
  });
  testWidgets('08-accueil', (t) async {
    final p = await progres();
    await capturer(t, '08-accueil', RenardeauApp(contenu: contenu, progres: p), {'renardeau': 'accueil-223x250'});
  });
  testWidgets('04-lecon', (t) async {
    final a = lecon(contenu);
    await capturer(t, '04-lecon', app(EcranExplication(parole: a.parole, image: a.image, couleur: couleurHex(contenu.chapitre(a.chap).couleur), pose2d: a.pose)), {'renardeau': 'lecon-411x823'}, avant: () async {
      await t.tap(find.byKey(const Key('sous-titres')));
      await t.pump();
    });
  });
  testWidgets('07-circuit', (t) async {
    final p = await progres();
    await capturer(t, '07-circuit', RenardeauApp(contenu: contenu, progres: p, ongletInitial: 2), {'circuit': 'circuit-411x743'});
  });
  for (final (nom, id) in const [('06-jeu-zodiaque', 'course-du-zodiaque')]) {
    testWidgets(nom, (t) async {
      final p = await progres();
      await capturer(t, nom, app(EcranJeu(jeu: jeux.firstWhere((j) => j.id == id), contenu: contenu, progres: p)), {'jeu': '$id-411x823'});
    });
  }
}
