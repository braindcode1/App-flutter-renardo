import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:image/image.dart' as img;
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_collection.dart';
import 'package:renardeau/widgets/carte_devoir.dart';
import 'package:renardeau/widgets/carte_pays.dart';
import 'package:renardeau/widgets/carte_ultra.dart';
import 'package:renardeau/widgets/perfect.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Dessine toutes les cartes, recto et verso, en JPEG, pour le livre et les carnets à imprimer (tool/carnets/).
/// SORTIE=dossier PART=0/2 flutter test tool/carnets/cartes_test.dart ; écrit aussi familles-<part>.json.
void main() {
  late Contenu contenu;
  final dossier = Platform.environment['SORTIE'] ?? 'build/carnets/cartes';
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
    SharedPreferences.setMockInitialValues({});
    final p = await Progres.charger();
    return p;
  }

  testWidgets('cartes', (t) async {
    final [part, sur] = (Platform.environment['PART'] ?? '0/1').split('/').map(int.parse).toList();
    final album = Album(contenu, await progres());
    Anim.actives = false;
    t.view
      ..physicalSize = const Size(1290, 1800)
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
    Directory(dossier).createSync(recursive: true);
    final aFaire = <(String, Widget)>[], fiches = <Map<String, Object?>>[], pays = <String>{};
    final familles = FamilleCartes.toutes(album);
    for (final (i, f) in familles.indexed) {
      if (f.pays case final p? when pays.add(p.code) && i % sur == part) aFaire.addAll([('pays-${p.code}-r', RectoPays(p)), ('pays-${p.code}-v', VersoPays(p))]);
      if (i % sur != part) continue;
      final n = f.num;
      fiches.add({'num': n, 'matiere': f.matiere.id, 'element': f.element.name, 'pays': f.pays?.code, 'nompays': f.pays?.nom, 'animal': f.animal?.nom, 'vege': f.vege?.nom, 'nature': f.nature?.nom, 'eleve': f.eleve.nom, 'prof': f.animal?.prof.id});
      aFaire.addAll([
        if (f.animal case final c?) ...[('animal-$n-r', RectoCarte(c, Metal.or)), ('animal-$n-v', VersoFiche(c))],
        if (f.vege case final c?) ...[('vege-$n-r', RectoCarte(c, Metal.or)), ('vege-$n-v', VersoFiche(c))],
        if (f.nature case final c?) ...[('nature-$n-r', RectoDevoir(f, toujours: true)), ('nature-$n-v', VersoDevoir(c, element: f.element))],
        ('ultra-$n-r', CarteUltra(f)),
      ]);
    }
    if (part == 0) {
      final magies = CarteMagique.toutes(album, familles);
      aFaire.addAll([
        for (final m in magies) ('magie-${m.id}-r', CarteMagie(m)),
        for (final e in ElementCarte.values) ...[('element-${e.name}-r', RectoElement(e)), ('ultra-${e.name}-v', DosUltra(e))],
        ('supreme-r', CarteSupreme(FinDuJeu(magies))),
      ]);
    }
    File('$dossier/../familles-$part.json').writeAsStringSync(jsonEncode(fiches));
    const lot = 12;
    for (var d = 0; d < aFaire.length; d += lot) {
      final ici = [for (final x in aFaire.where((x) => x.$1.startsWith(RegExp(Platform.environment['SEULES'] ?? ''))).skip(d).take(lot)) if (!File('$dossier/${x.$1}.jpg').existsSync()) (x, GlobalKey())];
      if (ici.isEmpty) continue;
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Material(color: Colors.white, child: Wrap(children: [for (final (x, k) in ici) RepaintBoundary(key: k, child: ColoredBox(color: Colors.white, child: SizedBox.fromSize(size: tailleCarte, child: x.$2)))]))));
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate().toList()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pump();
      await t.pump(const Duration(seconds: 1));
      await t.runAsync(() async {
        for (final (x, k) in ici) {
          final i = await (k.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: double.parse(Platform.environment['ECHELLE'] ?? '1.3'));
          final o = (await i.toByteData(format: ui.ImageByteFormat.rawStraightRgba))!;
          File('$dossier/${x.$1}.jpg').writeAsBytesSync(img.encodeJpg(img.Image.fromBytes(width: i.width, height: i.height, bytes: o.buffer, numChannels: 4), quality: 80));
          i.dispose();
        }
      });
      expect(t.takeException(), isNull, reason: ici.first.$1.$1);
      if (d % 240 == 0) PaintingBinding.instance.imageCache.clear();
    }
    await t.pumpWidget(const SizedBox());
  }, timeout: const Timeout(Duration(minutes: 40)));
}
