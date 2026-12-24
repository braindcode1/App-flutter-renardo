import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:image/image.dart' as img;
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/carnets_pdf.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_collection.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Dessine les vrais diplômes de l'application, à remplir au stylo, pour les carnets à imprimer : un par classe et par
/// matière (<classe>-<matiere>.jpg), et le grand diplôme de la classe en trois métaux (<classe>-grand-or.jpg...).
/// SORTIE=dossier flutter test tool/carnets/diplomes_test.dart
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

  testWidgets('diplômes', (t) async {
    final album = Album(contenu, await progres());
    Anim.actives = false;
    t.view
      ..physicalSize = tailleDiplome
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
    Directory(dossier).createSync(recursive: true);
    final feuilles = <String, FeuilleDiplome>{};
    List<String> joueurs(List<Activite> l) => [
          for (final f in [for (final a in l) FamilleCartes(a, album)]) ...[if (f.animal case final c?) c.image, if (f.vege case final c?) c.image],
        ].take(6).toList();
    for (final c in classes.where((c) => c.age != null)) {
      final toutes = leconsDuCarnet(contenu, c);
      for (final s in contenu.salles) {
        final l = leconsDuCarnet(contenu, c, salle: s);
        if (l.isEmpty) continue;
        final p = l.length > 1 ? 's' : '';
        feuilles['${c.court.toLowerCase()}-${s.id}'] = FeuilleDiplome(titre: s.matiere.titre, surnom: '', texte: 'a terminé ${l.length} leçon$p en classe de ${c.court}.', metal: Metal.or, date: null, couleur: couleurHex(s.matiere.couleur), mentions: const [('Note', '        / 20')], joueurs: joueurs(l));
      }
      for (final m in Metal.values) {
        feuilles['${c.court.toLowerCase()}-grand-${m.name}'] = FeuilleDiplome(titre: 'Classe de ${c.court}', surnom: '', texte: 'a terminé les ${toutes.length} leçons de son carnet de ${c.court}.', metal: m, date: null, mentions: const [('Moyenne', '        / 20')], joueurs: joueurs([for (final s in contenu.salles) ...leconsDuCarnet(contenu, c, salle: s).take(1)]));
      }
    }
    for (final MapEntry(key: nom, value: d) in feuilles.entries) {
      if (File('$dossier/$nom.jpg').existsSync()) continue;
      final k = GlobalKey();
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Material(child: RepaintBoundary(key: k, child: d))));
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate().toList()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pump();
      await t.runAsync(() async {
        final i = await (k.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 1.5);
        final o = (await i.toByteData(format: ui.ImageByteFormat.rawStraightRgba))!;
        File('$dossier/$nom.jpg').writeAsBytesSync(img.encodeJpg(img.Image.fromBytes(width: i.width, height: i.height, bytes: o.buffer, numChannels: 4), quality: 80));
        i.dispose();
      });
      expect(t.takeException(), isNull, reason: nom);
    }
    await t.pumpWidget(const SizedBox());
  }, timeout: const Timeout(Duration(minutes: 20)));
}
