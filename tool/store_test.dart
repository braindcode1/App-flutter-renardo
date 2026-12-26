import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/tablette.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/aventure.dart';
import 'package:renardeau/data/cantine.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/data/histoires.dart';
import 'package:renardeau/data/permis.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/album.dart';
import 'package:renardeau/ecrans/auto_ecole.dart';
import 'package:renardeau/ecrans/aventure.dart';
import 'package:renardeau/ecrans/cantine.dart';
import 'package:renardeau/ecrans/explication.dart';
import 'package:renardeau/ecrans/histoires.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/kits.dart';
import 'package:renardeau/ecrans/personnages.dart';
import 'package:renardeau/ecrans/recre.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/jeux/circuit.dart';
import 'package:renardeau/jeux/recre.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_ecole.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Les vrais écrans de la fiche Google Play : `tool/captures-store.sh`.
/// Ce sont les vrais écrans, avec une progression d'exemple. Les scènes 3D sont rendues dans Chromium par
/// jeux-src/captures-store.cjs, à partir des mêmes données (écrites ici dans build/store/*.json), et prennent la place
/// de la WebView, absente des tests ([SceneWeb.rendu]).
/// Étape 1 (données) : `--dart-define=ETAPE=donnees` ; étape 2 (captures) : `--update-goldens`.
const etape = String.fromEnvironment('ETAPE');
const dossier = 'build/store';

/// L'appareil : téléphone, ou tablette de 10 et 11 pouces, debout (v) ou couchée (h). Sortie : `build/store/brut/<format>-<écran>.png`,
/// ensuite habillée pour la fiche par tool/fiche-store.cjs. Les scènes 3D qui manquent sont notées dans `besoins-<format>.txt`.
const format = String.fromEnvironment('FORMAT', defaultValue: 'tel');
const appareils = {
  'tel': (Size(1080, 2160), 2.625),
  '10v': (Size(1600, 2560), 2.0),
  '10h': (Size(2560, 1600), 2.0),
  '11v': (Size(1668, 2388), 2.0),
  '11h': (Size(2388, 1668), 2.0),
};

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

  /// Une progression d'exemple : quelques leçons par classe, une classe terminée.
  Future<Progres> progres() async {
    Progres.maintenant = () => DateTime(2027, 3, 10, 10); // un jour d'école, sans fête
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

  final besoins = <String>{};
  tearDownAll(() => File('$dossier/besoins-$format.txt').writeAsStringSync(besoins.map((b) => '$b\n').join()));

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
    final (taille, densite) = appareils[format]!;
    t.view.physicalSize = taille;
    t.view.devicePixelRatio = densite;
    addTearDown(t.view.reset);
    // lues d'avance : une lecture de fichier ne finirait pas dans la fausse horloge des tests
    final rendus = {for (final f in Directory(dossier).listSync().whereType<File>()) if (f.path.endsWith('.png')) f.uri.pathSegments.last: f.readAsBytesSync()};
    SceneWeb.rendu = (objet) => LayoutBuilder(builder: (context, c) {
          final f = scenes[objet];
          if (f == null) return const SizedBox.shrink();
          // la scène a la taille de sa place à l'écran, au pixel près : jamais étirée
          final nomScene = '$f-${c.maxWidth.round()}x${c.maxHeight.round()}.png', image = rendus[nomScene];
          if (image == null) {
            besoins.add('$f ${c.maxWidth.round()} ${c.maxHeight.round()} $densite');
            return const ColoredBox(color: Colors.pink);
          }
          return Image.memory(image, fit: BoxFit.fill, width: c.maxWidth, height: c.maxHeight);
        });
    addTearDown(() => SceneWeb.rendu = null);
    debugDisableShadows = false; // les vraies ombres, pas des contours noirs
    await t.pumpWidget(ecran);
    await t.pump();
    if (avant != null) await avant();
    await images(t);
    await t.pump(const Duration(milliseconds: 400));
    await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../$dossier/brut/$format-$nom.png'));
    debugDisableShadows = true;
    await t.pumpWidget(const SizedBox.shrink());
    await t.pump(const Duration(seconds: 10));
  }

  Widget app(Widget home) => MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), builder: (_, e) => TexteTablette(child: e!), home: home);

  for (final (nom, scene) in const [('01-aventure', 'aventure'), ('02-course', 'course')]) {
    testWidgets(nom, (t) async {
      final p = await progres();
      await capturer(t, nom, app(EcranAventure(contenu: contenu, progres: p, allerA: (_) {})), {'aventure': scene});
    });
  }
  testWidgets('05-cartes', (t) async {
    final p = await progres();
    await capturer(t, '05-cartes', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.cartes)), {}, avant: () async {
      await t.drag(find.byType(CustomScrollView), const Offset(0, -725));
      await t.pump(const Duration(seconds: 1));
    });
  });
  testWidgets('03-ecole', (t) async {
    final p = await progres();
    await capturer(t, '03-ecole', RenardeauApp(contenu: contenu, progres: p, ongletInitial: 1), {'carte': 'ecole'});
  });
  testWidgets('08-accueil', (t) async {
    final p = await progres();
    await capturer(t, '08-accueil', RenardeauApp(contenu: contenu, progres: p), {'renardeau': 'accueil'});
  });
  testWidgets('04-lecon', (t) async {
    final a = lecon(contenu);
    await capturer(t, '04-lecon', app(EcranExplication(parole: a.parole, image: a.image, couleur: couleurHex(contenu.chapitre(a.chap).couleur), pose2d: a.pose)), {'renardeau': 'lecon'}, avant: () async {
      await t.tap(find.byKey(const Key('sous-titres')));
      await t.pump();
    });
  });
  testWidgets('07-circuit', (t) async {
    final p = await progres();
    await capturer(t, '07-circuit', RenardeauApp(contenu: contenu, progres: p, ongletInitial: 2), {'circuit': 'circuit'});
  });
  for (final (nom, id) in const [('06-jeu-zodiaque', 'course-du-zodiaque'), ('09-jeu-pizzas', 'pizzeria-fractions')]) {
    testWidgets(nom, (t) async {
      final p = await progres();
      await capturer(t, nom, app(EcranJeu(jeu: jeux.firstWhere((j) => j.id == id), contenu: contenu, progres: p)), {'jeu': id});
    });
  }
  testWidgets('10-personnages', (t) async {
    final p = await progres();
    await capturer(t, '10-personnages', app(EcranPersonnages(progres: p)), {'renardeau': 'accueil'});
  });
  testWidgets('11-parents', (t) async {
    final p = await progres();
    await capturer(t, '11-parents', RenardeauApp(contenu: contenu, progres: p, ongletInitial: 4), {});
  });
  testWidgets('12-activite', (t) async {
    final p = await progres();
    await capturer(t, '12-activite', app(EcranActivite(contenu: contenu, progres: p, activite: contenu.activites.firstWhere((a) => a.num == 717))), {'renardeau': 'mouton'});
  });
  testWidgets('13-recre', (t) async {
    Eleve eleve(String id) => eleves.firstWhere((e) => e.id == id);
    await progres();
    await capturer(t, '13-recre', app(PartieRecre(jeu: 'foot', mode: ModeRecre.solo, a: eleve('lina'), b: eleve('wei'), onQuitter: () {})), {'recre': 'recre'});
  });
  // les pages sans 3D : descendre de [descend] points avant la photo
  for (final (nom, descend) in const [('20-auto-ecole', 0.0), ('22-histoires', 0.0), ('23-cuisine', 0.0), ('24-kits', 0.0)]) {
    testWidgets(nom, (t) async {
      final p = await progres();
      if (nom == '22-histoires') Progres.maintenant = () => DateTime(2026, 12, 29, 10); // l'épisode suivant se compte en dodos
      String lire(String f) => File('assets/data/$f.json').readAsStringSync();
      final ecran = switch (nom) {
        '20-auto-ecole' => EcranAutoEcole(contenu: contenu, progres: p, allerA: (_) {}, code: CodeDeLaRoute(lire('permis'))),
        '22-histoires' => EcranHistoires(contenu: contenu, progres: p, allerA: (_) {}, histoires: Histoires(lire('histoires'))),
        '23-cuisine' => EcranCantine(cantine: Cantine.lire(lire('recettes'), lire('aliments')), progres: p, date: DateTime(2027, 1, 12, 12)),
        _ => EcranKits(contenu: contenu, progres: p),
      };
      await capturer(t, nom, app(ecran), {}, avant: () async {
        await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 400)));
        await t.pump(const Duration(seconds: 1));
        if (descend > 0) t.state<ScrollableState>(find.byType(Scrollable).first).position.jumpTo(descend);
        await t.pump(const Duration(seconds: 1));
      });
    });
  }
}
