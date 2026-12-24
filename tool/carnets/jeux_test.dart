import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:image/image.dart' as img;
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/feuilles_kits.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';

/// Dessine toutes les feuilles A4 des jeux à fabriquer, en JPEG, pour le livre des jeux (tool/carnets/jeux.py).
/// SORTIE=dossier PART=0/2 flutter test tool/carnets/jeux_test.dart ; écrit `feuilles/<id>-<page>.jpg` et `jeux-<part>.json`.
void main() {
  late Contenu contenu;
  final dossier = Platform.environment['SORTIE'] ?? 'build/carnets/jeux';
  setUpAll(() async {
    Voix.disponible = false;
    Renardeau3D.actif = false;
    Anim.actives = false;
    String lire(String f) => File(f).readAsStringSync();
    contenu = Contenu.depuisJson(lire('assets/data/ia-enfants.json'));
    Album.catalogue = jsonDecode(lire('assets/data/cartes.json')) as Map<String, dynamic>;
    lireKits(lire('assets/data/kits.json'));
    Monde.lire(lire('assets/data/monde.json'), lire('assets/data/contours.json'));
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

  testWidgets('feuilles des jeux', (t) async {
    final [part, sur] = (Platform.environment['PART'] ?? '0/1').split('/').map(int.parse).toList();
    Directory('$dossier/feuilles').createSync(recursive: true);
    final fiches = <Map<String, Object?>>[];
    for (final (i, k) in kits.indexed) {
      if (i % sur != part) continue;
      final feuilles = feuillesDuKit(k);
      final jeu = jeux.firstWhere((j) => j.id == k.jeu);
      final a = contenu.activites.where((a) => a.num == jeu.activite).firstOrNull;
      fiches.add({
        'rang': i, 'id': k.id, 'modele': k.modele, 'titre': k.titre, 'accroche': k.accroche, 'intro': k.intro, 'age': k.age, 'minutes': k.minutes, 'fabrique': k.fabrique.nom, //
        'couleur': '#${(k.couleur.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}', 'image': k.image, 'materiel': k.materiel, 'etapes': k.etapes, 'regle': k.regle, 'contenu': k.contenu,
        'nb': feuilles.length, 'feuilles': [for (final f in feuilles) f.titre], 'jeu': jeu.titre, 'lecon': a?.num, 'leconTitre': a?.titre,
        if (k.modele == 'drapeaux') 'pays': [for (final c in k.lignes) Monde.de(c).nom],
      });
      final ici = [for (final (n, f) in feuilles.indexed) if (!File('$dossier/feuilles/${k.id}-${n + 1}.jpg').existsSync()) (n + 1, f, GlobalKey())];
      if (ici.isEmpty) continue;
      t.view
        ..physicalSize = Size(tailleFeuille.width * ici.length, tailleFeuille.height)
        ..devicePixelRatio = 1;
      addTearDown(t.view.reset);
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Material(color: Colors.white, child: Row(children: [for (final (_, f, cle) in ici) RepaintBoundary(key: cle, child: f)]))));
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate().toList()) {
          await precacheImage((e.widget as Image).image, e, onError: (o, _) => fail('${k.id} : $o'));
        }
      });
      await t.pump();
      await t.pump(const Duration(seconds: 1));
      await t.runAsync(() async {
        for (final (n, _, cle) in ici) {
          // 1,6 fois quatre points par millimètre : 163 points par pouce
          final im = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 1.6);
          final o = (await im.toByteData(format: ui.ImageByteFormat.rawStraightRgba))!;
          File('$dossier/feuilles/${k.id}-$n.jpg').writeAsBytesSync(img.encodeJpg(img.Image.fromBytes(width: im.width, height: im.height, bytes: o.buffer, numChannels: 4), quality: 84));
          im.dispose();
        }
      });
      expect(t.takeException(), isNull, reason: k.id);
      if (i % 20 == part) PaintingBinding.instance.imageCache.clear();
    }
    File('$dossier/jeux-$part.json').writeAsStringSync(const JsonEncoder.withIndent(' ').convert(fiches));
    await t.pumpWidget(const SizedBox());
  }, timeout: const Timeout(Duration(minutes: 40)));
}
