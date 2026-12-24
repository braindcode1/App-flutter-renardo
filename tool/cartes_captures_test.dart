import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/devoir.dart';
import 'package:renardeau/ecrans/jeu_cartes.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_devoir.dart';
import 'package:renardeau/widgets/perfect.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Captures du jeu des cartes et des devoirs (écrans pour le site et les stores).
/// CAPTURES=dossier flutter test tool/cartes_captures_test.dart --update-goldens
void main() {
  late Contenu contenu;
  final dossier = Platform.environment['CAPTURES'] ?? '${Directory.current.path}/captures/cartes';
  setUpAll(() async {
    Voix.disponible = false;
    Renardeau3D.actif = false;
    SceneWeb.actif = false;
    String lire(String f) => File(f).readAsStringSync();
    contenu = Contenu.depuisJson(lire('assets/data/ia-enfants.json'));
    Album.catalogue = jsonDecode(lire('assets/data/cartes.json')) as Map<String, dynamic>;
    lireKits(lire('assets/data/kits.json'));
    Monde.lire(lire('assets/data/monde.json'), lire('assets/data/contours.json'));
    CarteDevoir.lire(lire('assets/data/cartes-devoirs.json'));
    Future<void> police(String nom, List<String> fichiers) async {
      final l = FontLoader(nom);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File(f).readAsBytesSync())));
      }
      await l.load();
    }

    await police('Baloo2', [for (final p in [600, 700, 800]) 'assets/fonts/Baloo2-$p.ttf']);
    await police('Nunito', [for (final p in [400, 600, 700, 800]) 'assets/fonts/Nunito-$p.ttf']);
    await police('MaterialIcons', ['${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf']);
  });

  Future<Progres> progres() async {
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'surnom_v1': 'Super Lapin'});
    final p = await Progres.charger();
    for (final n in [12, 60, 130, 210, 320]) {
      await p.noter(n, 3);
      await p.terminerDevoir(n);
      await p.noterJeu(jeuxDesCours(contenu)[n]!.id, etoiles: 3, score: 10);
      await p.voirUltra(n);
    }
    for (final (n, e) in [(13, 3), (14, 2), (15, 1), (61, 3)]) {
      await p.noter(n, e);
    }
    await p.terminerDevoir(13);
    await p.gagnerDuel();
    return p;
  }

  Future<void> photo(WidgetTester t, String nom) async {
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate().toList()) {
        await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
      }
      for (final e in find.byType(DecoratedBox).evaluate().toList()) {
        final d = (e.widget as DecoratedBox).decoration;
        if (d is BoxDecoration && d.image != null) await precacheImage(d.image!.image, e, onError: (_, _) {});
      }
    });
    await t.pump(const Duration(milliseconds: 20));
    await expectLater(find.byType(MaterialApp), matchesGoldenFile('$dossier/$nom.png'));
  }

  Future<void> ouvrir(WidgetTester t, Widget w, {bool animee = false}) async {
    Anim.actives = animee;
    t.view
      ..physicalSize = const Size(824, 1830)
      ..devicePixelRatio = 2;
    addTearDown(t.view.reset);
    await t.pumpWidget(MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: w));
    await t.pump(const Duration(milliseconds: 500));
  }

  Activite lecon(int n) => contenu.activites.firstWhere((a) => a.num == n);

  testWidgets('écrans', (t) async {
    final p = await progres();
    await ouvrir(t, EcranJeuCartes(contenu: contenu, progres: p));
    await photo(t, '01-jeu');
    await t.pumpWidget(const SizedBox());
    await ouvrir(t, EcranFamille(lecon: lecon(12), contenu: contenu, progres: p));
    await photo(t, '02-famille');
    await t.pumpWidget(const SizedBox());
    await ouvrir(t, EcranFamille(lecon: lecon(13), contenu: contenu, progres: p));
    await photo(t, '03-famille-a-finir');
    await t.pumpWidget(const SizedBox());
    await ouvrir(t, ReglesCartes(contenu: contenu, progres: p));
    for (var i = 0; i < reglesCartes.length; i++) {
      await photo(t, 'regle-${'$i'.padLeft(2, '0')}');
      if (i < reglesCartes.length - 1) await t.tap(find.byKey(const Key('regle-suivante')));
      await t.pump(const Duration(milliseconds: 500));
    }
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('duel', (t) async {
    final p = await progres();
    await ouvrir(t, EcranDuel(contenu: contenu, progres: p, hasard: Random(5)));
    await photo(t, '10-duel');
    await t.tap(find.byKey(const Key('main-1')));
    await t.pump(const Duration(milliseconds: 500));
    await photo(t, '11-duel-force');
    await t.tap(find.byKey(const Key('force-courage')));
    await t.pump(const Duration(milliseconds: 500));
    await photo(t, '12-duel-manche');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('perfect', (t) async {
    final f = FamilleCartes(lecon(12), Album(contenu, await progres()));
    await ouvrir(t, Perfect(f), animee: true);
    var vu = 500;
    for (final ms in [1500, 3000, 4600, 5400, 6000, 7000, 8900]) {
      while (vu < ms) {
        await t.pump(const Duration(milliseconds: 100));
        vu += 100;
      }
      await photo(t, 'perfect-$ms');
      vu += 20;
    }
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('dos des cartes', (t) async {
    await ouvrir(t, const SizedBox());
    final cs = [for (final f in FamilleDevoir.values) CarteDevoir.de(f).first, CarteDevoir.de(FamilleDevoir.values.first).elementAt(80), CarteDevoir.toutes[12]!];
    await ouvrir(t, Scaffold(backgroundColor: const Color(0xFF101A3C), body: GridView.count(crossAxisCount: 2, padding: const EdgeInsets.all(8), mainAxisSpacing: 8, crossAxisSpacing: 8, childAspectRatio: 315 / 440, children: [for (final c in cs.take(6)) VersoDevoir(c, element: ElementCarte.values[c.num % 5])])));
    await photo(t, '20-dos');
    await ouvrir(t, Scaffold(backgroundColor: const Color(0xFF101A3C), body: GridView.count(crossAxisCount: 2, padding: const EdgeInsets.all(8), mainAxisSpacing: 8, crossAxisSpacing: 8, childAspectRatio: 315 / 440, children: [for (final c in cs.take(6)) RectoDevoir(c)])));
    await photo(t, '21-recto');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('devoir', (t) async {
    final p = await progres();
    await ouvrir(t, EcranDevoir(activite: lecon(30), contenu: contenu, progres: p));
    await photo(t, '30-devoir');
    await t.tap(find.byKey(const Key('demander-aide')));
    await t.pump(const Duration(milliseconds: 500));
    await photo(t, '31-aide');
    await t.pumpWidget(const SizedBox());
  });
}
