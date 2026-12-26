import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cantine.dart';
import 'package:renardeau/data/chaine.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/cantine.dart';
import 'package:renardeau/ecrans/chaine.dart';
import 'package:renardeau/ecrans/histoires.dart';
import 'package:renardeau/ecrans/recettes.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

String lire(String f) => File(f).readAsStringSync();
Map<String, dynamic> programme({int films = 1}) {
  final j = jsonDecode(lire('assets/data/miamonde.json')) as Map<String, dynamic>;
  for (final (i, e) in (j['episodes'] as List).cast<Map<String, dynamic>>().indexed) {
    e.remove('film');
    if (i < films) e['film'] = {'chemin': '/x/serie-${e['id']}.mp4', 'taille': 10, 'sha256': 'a' * 64, 'duree': 216};
  }
  return j;
}

void main() {
  final c = Cantine.lire(lire('assets/data/recettes.json'), lire('assets/data/aliments.json'));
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
  setUp(() {
    Progres.maintenant = () => DateTime(2026, 12, 26);
  });
  tearDown(() => Progres.maintenant = DateTime.now);
  Future<Progres> avec() async {
    SharedPreferences.setMockInitialValues({});
    return Progres.charger();
  }

  test('chaque émission a une vraie recette, un vrai aliment et sa leçon', () {
    final ch = Chaine(lire('assets/data/miamonde.json')), lecons = {for (final a in (jsonDecode(lire('assets/data/ia-enfants.json')) as Map)['activites'] as List) (a as Map)['num']};
    expect(ch.emissions, hasLength(60));
    expect(ch.saisons, hasLength(12));
    expect(ch.emissions.first.film, isNotNull);
    for (final e in ch.emissions) {
      expect(c.parId, contains(e.recette), reason: e.id);
      expect(c.alimentDe, contains(e.aliment), reason: e.id);
      expect(lecons, contains(e.cours), reason: e.id);
    }
  });

  test('une émission s\'ouvre le dimanche, ou quand on a cuisiné la recette d\'avant', () async {
    final p = await avec(), ch = Chaine(jsonEncode(programme(films: 3)));
    final [un, deux, trois, ...] = ch.emissions;
    expect([ch.ouverte(un, p), ch.ouverte(deux, p)], [true, false]);
    expect(ch.antenne(p), un);
    expect(ch.dodos(deux), 8);
    await CartesRecettes.gagner(p, c.parId[un.recette]!, enVrai: false);
    expect([ch.ouverte(deux, p), ch.ouverte(trois, p)], [true, false]);
    expect(ch.antenne(p), deux);
    Progres.maintenant = () => DateTime(2027, 1, 10);
    expect(ch.ouverte(trois, p), isTrue);
    expect(ch.ouverte(ch.emissions[3], p), isFalse, reason: 'pas de film, pas d\'antenne');
  });

  test('un programme étranger ou abîmé est refusé', () {
    final j = programme();
    ((j['episodes'] as List).first as Map)['film'] = {'chemin': 'https://ailleurs.example/x.mp4'};
    expect(Chaine(jsonEncode(j)).emissions.first.film, isNull);
    expect(() => Chaine(jsonEncode({...j, 'site': 'http://x.example'})), throwsFormatException);
    expect(() => Chaine(jsonEncode({...j, 'episodes': <Object>[]})), throwsFormatException);
  });

  for (final (nom, taille) in const [('telephone', Size(411, 891)), ('petit', Size(320, 568)), ('tablette', Size(1024, 1366))]) {
    testWidgets('la chaîne de cuisine sur $nom', (t) async {
      t.view.physicalSize = taille;
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final p = await avec(), cle = GlobalKey();
      int? lecon;
      await t.pumpWidget(RepaintBoundary(key: cle, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: EcranChaine(cantine: c, progres: p, chaine: Chaine(jsonEncode(programme())), onLecon: (_, n) => lecon = n))));
      Future<void> voir(String k) async {
        for (var i = 0; i < 40 && find.byKey(Key(k)).evaluate().isEmpty; i++) {
          await t.drag(find.byKey(const Key('chaine')), const Offset(0, -260));
          await t.pump();
        }
        await t.ensureVisible(find.byKey(Key(k)));
        await t.pumpAndSettle();
      }

      Future<void> photo(String suite) async {
        final dossier = Platform.environment['CAPTURES'];
        if (dossier == null) return;
        await t.runAsync(() async {
          for (final i in find.byType(Image).evaluate()) {
            await precacheImage((i.widget as Image).image, i, onError: (_, _) {});
          }
        });
        await t.pumpAndSettle();
        await t.runAsync(() async {
          final im = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
          File('$dossier/chaine-$nom-$suite.png').writeAsBytesSync((await im.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
        });
      }

      await t.pumpAndSettle();
      expect(find.text('Miamonde'), findsOneWidget);
      expect(find.byKey(const Key('regarder-emission')), findsOneWidget);
      await photo('haut');
      await voir('emission-lecon');
      await photo('recette');
      await t.tap(find.byKey(const Key('emission-lecon')));
      expect(lecon, 391);
      await voir('emission-courses');
      await t.runAsync(() async {
        await t.tap(find.byKey(const Key('emission-courses')));
        await Future<void>.delayed(const Duration(milliseconds: 50));
      });
      await t.pumpAndSettle();
      expect(find.text('C\'est dans ta liste de courses !'), findsOneWidget);
      ScaffoldMessenger.of(t.element(find.byKey(const Key('chaine')))).clearSnackBars();
      await t.pumpAndSettle();
      await voir('emission-recette');
      await t.tap(find.byKey(const Key('emission-recette')));
      await t.pumpAndSettle();
      expect(find.byType(EcranRecette), findsOneWidget);
      Navigator.of(t.element(find.byType(EcranRecette))).pop();
      await t.pumpAndSettle();
      await voir('emission-m01e03');
      await photo('programme');
      // une émission à venir : pas de film, mais sa recette est déjà là
      await t.tap(find.byKey(const Key('emission-m01e03')));
      await t.pumpAndSettle();
      expect(t.widget<Text>(find.byKey(const Key('titre-emission'))).data, 'Le citron qui faisait rire les visages');
      expect(find.byKey(const Key('regarder-emission')), findsNothing);
      expect(t.takeException(), isNull);
    });
  }

  testWidgets('la cantine ouvre la chaîne', (t) async {
    t.view.physicalSize = const Size(411, 891);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    Chaine.programme.value = Chaine(jsonEncode(programme()));
    addTearDown(() => Chaine.programme.value = null);
    final p = await avec();
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranCantine(cantine: c, progres: p)));
    await t.pumpAndSettle();
    await t.ensureVisible(find.byKey(const Key('cantine-chaine')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('cantine-chaine')));
    await t.pumpAndSettle();
    expect(find.byType(EcranChaine), findsOneWidget);
    await t.tap(find.byKey(const Key('regarder-emission')));
    await t.pump();
    await t.pump(const Duration(milliseconds: 400));
    expect(find.byType(EcranFilm), findsOneWidget);
  });
}
