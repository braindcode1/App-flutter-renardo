import 'dart:io';
import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/aventure.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/permis.dart';
import 'package:renardeau/widgets/permis_riko.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/auto_ecole.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  final contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
  final code = CodeDeLaRoute(File('assets/data/permis.json').readAsStringSync());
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
  Future<Progres> avec([Map<String, Object> v = const {}]) async {
    SharedPreferences.setMockInitialValues(v);
    return Progres.charger();
  }

  Future<void> photo(WidgetTester t, GlobalKey cle, String nom, {bool anime = false}) async {
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate()) {
        await precacheImage((e.widget as Image).image, e);
      }
    });
    anime ? await t.pump(const Duration(milliseconds: 100)) : await t.pumpAndSettle();
    final dossier = Platform.environment['CAPTURES'];
    if (dossier == null) return;
    await t.runAsync(() async {
      final im = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
      File('$dossier/auto-ecole-$nom.png').writeAsBytesSync((await im.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
    });
  }

  Widget cadre(GlobalKey cle, Widget page, [double echelle = 1]) => RepaintBoundary(
      key: cle, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(echelle)), child: w!), home: page));
  void ecran(WidgetTester t, Size s) {
    t.view
      ..physicalSize = s
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
  }

  test('chaque panneau et chaque marque a son dessin et son explication', () {
    expect(code.panneaux.length, greaterThan(150));
    expect(code.marques.length, greaterThan(45));
    for (final p in code.panneaux) {
      expect(File(p.image).existsSync() && p.nom.isNotEmpty && p.sens.isNotEmpty && code.familles.any((f) => f.id == p.famille), isTrue, reason: p.id);
    }
    for (final m in code.marques) {
      expect(File(m.image).existsSync() && m.nom.isNotEmpty && m.signe.isNotEmpty, isTrue, reason: m.id);
    }
  });

  test('les quatre jeux et les quinze leçons ont leurs images ; la porte mène à la salle', () async {
    for (final id in jeuxPermis) {
      final j = jeux.singleWhere((j) => j.id == id);
      expect(File(j.affiche).existsSync() && File(j.image).existsSync(), isTrue, reason: id);
      expect(j.activite, inInclusiveRange(premiereLeconCode, derniereLeconCode));
    }
    for (var n = premiereLeconCode; n <= derniereLeconCode; n++) {
      expect(contenu.activites.any((a) => a.num == n) && File('assets/images/securite/cours-$n.webp').existsSync(), isTrue, reason: '$n');
    }
    expect(donneesAventure(contenu, await avec(), lieu: 'securite')['lieu'], 'securite');
  });

  test('le permis se gagne à dix-sept, et chaque enfant garde ses trouvailles', () async {
    final p = await avec();
    await p.noterJeu('permis-riko', etoiles: 1, score: 16);
    expect(p.permisObtenu, isFalse);
    await p.noterJeu('permis-riko', etoiles: 3, score: 17);
    expect(p.permisObtenu, isTrue);
    await p.cocherEnRoute('panneau-ab4');
    expect(p.vusEnRoute, {'panneau-ab4'});
    await p.cocherEnRoute('panneau-ab4');
    expect(p.vusEnRoute, isEmpty);
    await p.cocherEnRoute('marque-renault');
    await p.toutEffacer();
    expect(p.vusEnRoute, isEmpty);
    expect(p.permisObtenu, isFalse);
  });

  testWidgets('un panneau touché s\'explique, une autre famille s\'ouvre', (t) async {
    ecran(t, const Size(412, 9000));
    final cle = GlobalKey();
    await t.pumpWidget(cadre(cle, EcranAutoEcole(contenu: contenu, progres: await avec(), allerA: (_) {}, code: code)));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('famille-interdiction')));
    await t.pumpAndSettle();
    final p = code.panneaux.firstWhere((p) => p.famille == 'interdiction');
    await t.tap(find.byKey(Key('panneau-${p.id}')));
    await t.pumpAndSettle();
    expect(find.text(p.sens), findsOneWidget);
  });

  testWidgets('en voiture : les règles d\'abord, puis la grille se coche', (t) async {
    ecran(t, const Size(412, 915));
    final p = await avec(), cle = GlobalKey();
    await t.pumpWidget(cadre(cle, EcranEnVoiture(code: code, progres: p, hasard: Random(4))));
    await t.pumpAndSettle();
    await photo(t, cle, 'voiture-regles');
    expect(find.text('Le conducteur ne joue pas'), findsOneWidget);
    await t.tap(find.byKey(const Key('je-suis-copilote')));
    await t.pumpAndSettle();
    final cases = find.byWidgetPredicate((w) => w.key is ValueKey<String> && (w.key! as ValueKey<String>).value.startsWith('route-'));
    expect(cases, findsNWidgets(9));
    for (final i in [0, 2, 4]) {
      await t.tap(cases.at(i));
      await t.pumpAndSettle();
    }
    expect(p.vusEnRoute.length, 3);
    await photo(t, cle, 'voiture-panneaux');
    await t.tap(find.text('Marques'));
    await t.pumpAndSettle();
    await photo(t, cle, 'voiture-marques');
  });

  testWidgets('l\'examen réussi dévoile une fois le permis et la carte magique, qui se retourne', (t) async {
    Anim.actives = true;
    addTearDown(() => Anim.actives = false);
    ecran(t, const Size(412, 915));
    final p = await avec(), cle = GlobalKey();
    await p.noterJeu('permis-riko', etoiles: 3, score: 18);
    await t.pumpWidget(cadre(cle, EcranAutoEcole(contenu: contenu, progres: p, allerA: (_) {}, code: code)));
    Future<void> avance(int dixiemes) async {
      for (var i = 0; i < dixiemes; i++) {
        await t.pump(const Duration(milliseconds: 100));
      }
    }

    await avance(8);
    expect(find.byKey(const Key('film-permis')), findsOneWidget);
    var avant = 8;
    for (final (i, x) in const [15, 42, 68, 95, 118, 145].indexed) {
      await avance(x - avant);
      await photo(t, cle, 'film-$i', anime: true);
      avant = x + 1;
    }
    await avance(45); // le film finit seul, la carte arrive
    expect(find.byKey(const Key('carte-magique')), findsOneWidget);
    expect(p.permisFete, isTrue);
    expect(p.datePermis, isNotNull);
    await photo(t, cle, 'permis-face', anime: true);
    await t.tap(find.byKey(const Key('carte-magique')));
    for (var i = 0; i < 10; i++) {
      await t.pump(const Duration(milliseconds: 100));
    }
    expect(find.text('MES CINQ RÈGLES D’OR'), findsOneWidget);
    await photo(t, cle, 'permis-dos', anime: true);
    expect(t.takeException(), isNull);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('la feuille du permis à découper', (t) async {
    ecran(t, const Size(1123, 794));
    final cle = GlobalKey(), qui = Titulaire(nom: 'Lina', photo: 'assets/renardeau/renardeau-eleve-marche.webp', score: 19, date: DateTime(2027, 3, 1), missions: 18, panneaux: 142, classe: 'CM2');
    await t.pumpWidget(cadre(cle, FeuillePermis(qui)));
    await t.pumpAndSettle();
    await photo(t, cle, 'permis-feuille');
    expect(t.takeException(), isNull);
  });

  for (final (nom, taille, echelle, permis) in const [('telephone', Size(412, 915), 1.0, false), ('page', Size(412, 5200), 1.0, true), ('tablette', Size(1100, 3600), 1.0, true), ('grand-texte', Size(340, 9000), 1.4, false)]) {
    testWidgets('la page tient sur l\'écran ($nom)', (t) async {
      ecran(t, taille);
      final p = await avec(), cle = GlobalKey();
      if (permis) {
        await p.noterJeu('permis-riko', etoiles: 3, score: 18);
        await p.feterPermis();
      }
      await t.pumpWidget(cadre(cle, EcranAutoEcole(contenu: contenu, progres: p, allerA: (_) {}, code: code), echelle));
      await t.pumpAndSettle();
      await photo(t, cle, nom);
      expect(t.takeException(), isNull);
    });
  }
}
