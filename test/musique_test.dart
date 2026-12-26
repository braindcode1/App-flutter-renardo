import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/musique.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/histoires.dart';
import 'package:renardeau/ecrans/musique.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

String lire(String f) => File(f).readAsStringSync();

void main() {
  final contenu = Contenu.depuisJson(lire('assets/data/ia-enfants.json'));
  final juke = Juke(lire('assets/data/musique.json'));
  setUpAll(() async {
    for (final (f, l) in const [('Baloo2', [600, 700, 800]), ('Nunito', [400, 600, 700, 800])]) {
      final police = FontLoader(f);
      for (final p in l) {
        police.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f-$p.ttf').readAsBytesSync())));
      }
      await police.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
    Anim.actives = false;
    Voix.disponible = false;
  });
  Future<Progres> avec() async {
    SharedPreferences.setMockInitialValues({});
    return Progres.charger();
  }

  test('les douze clips ont leur affiche et leurs paroles ; un clip sans film attend derrière le rideau', () {
    expect(juke.prets.map((c) => c.id), containsAll(['ecole-de-riko', 'miamonde']));
    expect(juke.clips.map((c) => c.id), ['ecole-de-riko', 'miamonde', 'permis-de-riko', 'c-est-la-rentree', 'joyeux-anniversaire', 'bonne-annee', 'vive-l-hiver', 'vive-le-printemps', 'plouf-c-est-l-ete', 'marche-dans-les-feuilles', 'noel-de-riko', 'un-pas-de-plus']);
    for (final c in juke.clips) {
      expect(File(c.image).existsSync(), isTrue, reason: c.id);
      expect(c.paroles, isNotEmpty);
      if (c.film case final f?) {
        expect(f.adresse.scheme, 'https');
        expect(f.sha256, hasLength(64));
      }
      expect(const {'ecole', 'cantine', 'fetes'}, contains(c.rayon));
    }
  });

  test('un clip ajouté par le site ne mène que vers le site', () {
    final j = jsonDecode(lire('assets/data/musique.json')) as Map<String, dynamic>, clips = j['clips'] as List;
    clips.add({...clips.first as Map<String, dynamic>, 'id': 'nouveau', 'film': {'chemin': 'https://ailleurs.example/x.mp4'}});
    final k = Juke(jsonEncode(j));
    expect(k.clips.last.film, isNull);
    expect(k.enRepetition.last.id, 'nouveau');
    clips.add(clips.first);
    expect(() => Juke(jsonEncode(j)), throwsFormatException);
  });

  testWidgets('la page : écouter, aimer, chanter, puis les jeux de musique', (t) async {
    t.view
      ..physicalSize = const Size(400, 860)
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await avec();
    int? onglet;
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranMusique(contenu: contenu, progres: p, allerA: (i) => onglet = i, juke: juke)));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('ecouter-clip')).hitTestable(), findsOneWidget);
    final page = find.byType(Scrollable).first;
    // le cœur se garde, et range le clip dans « J'aime »
    await t.scrollUntilVisible(find.byKey(const Key('aimer-ecole-de-riko')), 200, scrollable: page);
    await t.tap(find.byKey(const Key('aimer-ecole-de-riko')));
    await t.pumpAndSettle();
    expect(Juke.aimes(p), {'ecole-de-riko'});
    // les paroles
    await t.scrollUntilVisible(find.byKey(const Key('paroles-ecole-de-riko')), 200, scrollable: page);
    await t.tap(find.byKey(const Key('paroles-ecole-de-riko')));
    await t.pumpAndSettle();
    expect(find.text('Sept éléments, sept grands cadeaux !'), findsOneWidget);
    Navigator.of(t.element(find.text('Sept éléments, sept grands cadeaux !'))).pop();
    await t.pumpAndSettle();
    await t.scrollUntilVisible(find.byKey(const Key('rayon-tout')), -300, scrollable: page);
    await t.ensureVisible(find.byKey(const Key('rayon-aimes')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('rayon-aimes')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('clip-ecole-de-riko')), findsOneWidget);
    expect(find.byKey(const Key('clip-miamonde')), findsNothing);
    // les jeux : un jeu encore fermé mène à la salle de jeux
    await t.ensureVisible(find.byKey(const Key('rayon-jeux')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('rayon-jeux')));
    await t.pumpAndSettle();
    final musicaux = jeuxDeMusique(contenu);
    expect(musicaux.map((j) => j.id), containsAll(['karaoke', 'piano-magique', 'batterie-tonnerre', 'rythme-tambour', 'orchestre-chef']));
    for (final j in musicaux) {
      expect(File(j.affiche).existsSync() && File(j.image).existsSync(), isTrue, reason: '${j.id} : couverture et icône');
    }
    final ferme = musicaux.firstWhere((j) => !p.ouvert(j, contenu));
    await t.scrollUntilVisible(find.byKey(Key('musique-jeu-${ferme.id}')), 200, scrollable: page);
    await t.tap(find.byKey(Key('musique-jeu-${ferme.id}')));
    await t.pumpAndSettle();
    expect(onglet, 2);
    expect(t.takeException(), isNull);
  });

  testWidgets('un clip s\'ouvre en grand, et la boucle de l\'application se tait', (t) async {
    final p = await avec(), avant = Musique.instance.piste;
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranMusique(contenu: contenu, progres: p, allerA: (_) {}, juke: juke)));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('ecouter-clip')));
    await t.pump();
    await t.pump(const Duration(seconds: 1));
    expect(find.byType(EcranFilm), findsOneWidget);
    expect(Musique.instance.piste, isNull);
    await t.tap(find.byKey(const Key('fermer-film')));
    await t.pump();
    await t.pump(const Duration(seconds: 1));
    expect(find.byType(EcranFilm), findsNothing);
    expect(Musique.instance.piste, avant);
  });

  for (final (nom, taille, echelle) in const [('telephone', Size(412, 915), 1.0), ('page', Size(412, 4300), 1.0), ('tablette', Size(1100, 1700), 1.0), ('grand-texte', Size(340, 3600), 1.4)]) {
    testWidgets('la page tient sur l\'écran ($nom)', (t) async {
      t.view
        ..physicalSize = taille
        ..devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final p = await avec(), cle = GlobalKey();
      await t.pumpWidget(RepaintBoundary(key: cle, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(echelle)), child: w!), home: EcranMusique(contenu: contenu, progres: p, allerA: (_) {}, juke: juke))));
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e);
        }
      });
      await t.pumpAndSettle();
      expect(t.takeException(), isNull);
      final sortie = Platform.environment['CAPTURES'];
      if (sortie != null) {
        await t.runAsync(() async {
          final i = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
          File('$sortie/musique-$nom.png').writeAsBytesSync((await i.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
        });
      }
    });
  }
}
