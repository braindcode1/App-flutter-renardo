import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/aventure.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/histoires.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/salle_ia.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Le livre des histoires, avec ou sans le film « C'est quoi, une IA ? » reçu du site.
Histoires histoiresIa({bool film = true}) {
  final j = jsonDecode(File('assets/data/histoires.json').readAsStringSync()) as Map<String, dynamic>;
  j['speciaux'] = [
    {'id': 'ia01', 'titre': 'C\'est quoi, une IA ?', 'resume': 'r', 'lecon': 1, 'apprend': 'a', if (film) 'film': {'chemin': '/films/ia01.mp4', 'taille': 1}},
  ];
  return Histoires(jsonEncode(j));
}

void main() {
  final contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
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

  test('le bouton de la salle mène droit dans la maison de l\'IA', () async {
    final p = await avec();
    expect(donneesAventure(contenu, p, lieu: 'ia')['lieu'], 'ia');
    expect(donneesAventure(contenu, p).containsKey('lieu'), isFalse);
  });

  test('les quatre jeux existent, avec leur couverture et leur icône', () {
    for (final id in jeuxIa) {
      final j = jeux.singleWhere((j) => j.id == id);
      expect(File(j.affiche).existsSync() && File(j.image).existsSync(), isTrue, reason: id);
    }
  });

  testWidgets('un jeu fermé mène à la salle de jeux ; sans film reçu, le bouton attend Internet', (t) async {
    t.view
      ..physicalSize = const Size(412, 4200)
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await avec();
    int? onglet;
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranSalleIa(contenu: contenu, progres: p, allerA: (i) => onglet = i, histoires: histoiresIa(film: false))));
    await t.pumpAndSettle();
    expect(find.text('Le film arrive avec Internet'), findsOneWidget);
    final ferme = jeux.firstWhere((j) => jeuxIa.contains(j.id) && !p.ouvert(j, contenu));
    await t.tap(find.byKey(Key('ia-jeu-${ferme.id}')));
    await t.pumpAndSettle();
    expect(onglet, 2);
  });

  for (final (nom, taille, echelle) in const [('telephone', Size(412, 915), 1.0), ('page', Size(412, 2560), 1.0), ('tablette', Size(1100, 2100), 1.0), ('grand-texte', Size(340, 3600), 1.4)]) {
    testWidgets('la page tient sur l\'écran ($nom)', (t) async {
      t.view
        ..physicalSize = taille
        ..devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final p = await avec(), cle = GlobalKey();
      await t.pumpWidget(RepaintBoundary(key: cle, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(echelle)), child: w!), home: EcranSalleIa(key: Key(nom), contenu: contenu, progres: p, allerA: (_) {}, histoires: histoiresIa()))));
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e);
        }
      });
      await t.pumpAndSettle();
      expect(t.takeException(), isNull);
      expect(find.text('Regarder le film'), findsOneWidget);
      final sortie = Platform.environment['CAPTURES'];
      if (sortie != null) {
        await t.runAsync(() async {
          final i = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
          File('$sortie/ia-$nom.png').writeAsBytesSync((await i.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
        });
      }
    });
  }
}
