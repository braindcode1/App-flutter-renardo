import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/carnets_pdf.dart';
import 'package:renardeau/app/impression.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/livre_cartes.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/carnets.dart';
import 'package:renardeau/ecrans/fabrication.dart';
import 'package:renardeau/ecrans/livre_cartes.dart';
import 'package:renardeau/ecrans/onboarding.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/pages_livre.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Captures du livre des cartes et des carnets, et PDF d'essai fabriqués comme sur le téléphone.
/// CAPTURES=dossier flutter test tool/carnets/captures_test.dart --update-goldens
/// Avec CLASSES=CP,CE1 : aussi les carnets entiers de ces classes, pour contrôler toutes les leçons.
void main() {
  late Contenu contenu;
  final dossier = Platform.environment['CAPTURES'] ?? '${Directory.current.path}/captures/carnets';
  setUpAll(() async {
    Voix.disponible = false;
    Renardeau3D.actif = false;
    SceneWeb.actif = false;
    Anim.actives = false;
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
    Directory(dossier).createSync(recursive: true);
  });

  Future<Progres> progres() async {
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'surnom_v1': 'Super Lapin'});
    final p = await Progres.charger();
    final familles = FamilleCartes.toutes(Album(contenu, p)).where((f) => f.matiere.id == 'biologie').toList();
    for (final (i, f) in familles.take(12).indexed) {
      await p.noter(f.num, i % 4 == 3 ? 1 : 3);
      if (i.isEven) await p.terminerDevoir(f.num);
      if (jeuxDesCours(contenu)[f.num] case final j?) await p.noterJeu(j.id, etoiles: 3, score: 10);
    }
    return p;
  }

  Future<void> photo(WidgetTester t, String nom) async {
    for (var k = 0; k < 2; k++) {
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate().toList()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pump(const Duration(milliseconds: 20));
    }
    expect(t.takeException(), isNull, reason: nom);
    await expectLater(find.byType(MaterialApp), matchesGoldenFile('$dossier/$nom.png'));
  }

  Future<void> ouvrir(WidgetTester t, Widget w, {Size taille = const Size(360, 640)}) async {
    t.view
      ..physicalSize = taille * 3
      ..devicePixelRatio = 3;
    addTearDown(t.view.reset);
    await t.pumpWidget(MaterialApp(key: UniqueKey(), debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: w));
    await t.pump(const Duration(milliseconds: 500));
  }

  testWidgets('écrans', (t) async {
    final p = await progres();
    Future<void> toucher(String cle) async {
      await t.tap(find.byKey(Key(cle)));
      await t.pump(const Duration(milliseconds: 100));
    }

    await ouvrir(t, EcranLivreCartes(contenu: contenu, progres: p));
    await photo(t, '01-couverture');
    await toucher('livre-apres');
    await photo(t, '02-regles');
    await toucher('livre-sommaire');
    await photo(t, '03-sommaire');
    await toucher('sommaire-eau');
    await photo(t, '04-element');
    await toucher('livre-sommaire');
    await t.scrollUntilVisible(find.byKey(const Key('sommaire-biologie')), 80, scrollable: find.descendant(of: find.byKey(const Key('page-4')), matching: find.byType(Scrollable)).first);
    await toucher('sommaire-biologie');
    await photo(t, '05-matiere');
    await toucher('livre-apres');
    await photo(t, '06-familles');
    await ouvrir(t, EcranLivreCartes(contenu: contenu, progres: p), taille: const Size(1280, 800));
    await photo(t, '07-tablette');

    // une page qu'on tourne
    Anim.actives = true;
    await ouvrir(t, EcranLivreCartes(contenu: contenu, progres: p));
    final doigt = await t.startGesture(const Offset(330, 320));
    await doigt.moveBy(const Offset(-40, 0));
    await doigt.moveBy(const Offset(-150, 0));
    await photo(t, '08-page-qui-tourne');
    await doigt.up();
    await t.pump(const Duration(seconds: 1));
    Anim.actives = false;

    await ouvrir(t, EcranCarnets(contenu: contenu, progres: p));
    await photo(t, '10-mes-livres');
    await toucher('classe-CE2');
    await t.pump(const Duration(seconds: 1));
    await photo(t, '11-choix-de-classe');
    await t.drag(find.byType(ListView), const Offset(0, -520));
    await photo(t, '12-mes-livres-suite');
    await t.drag(find.byType(ListView), const Offset(0, -420));
    await photo(t, '12-mes-livres-fin');
    final ce2 = classes.firstWhere((c) => c.court == 'CE2');
    for (final l in Livre.values.where((l) => l != Livre.jeux)) {
      await ouvrir(t, EcranLivre(livre: l, classe: ce2, contenu: contenu, progres: p));
      await photo(t, '15-fiche-${l.name}');
    }
    final fini = Completer<Uint8List>();
    late void Function(double) avancer;
    Sortie.telecharger = (_, _) async {};
    await ouvrir(
      t,
      EcranFabrication(
        titre: 'Carnet du parent · CE2',
        fichier: 'x',
        pages: Carnet(Album(contenu, p), ce2, VersionCarnet.parent).pages.length,
        couverture: const CouvertureCarnet(classe: 'CE2', parent: true, surnom: 'Super Lapin'),
        imprimer: false,
        couche: false,
        fabriquer: (_, av) {
          avancer = av;
          return fini.future;
        },
      ),
    );
    avancer(.64);
    await t.pump();
    await photo(t, '16-telechargement');
    fini.complete(Uint8List(13900000));
    await t.pump();
    await photo(t, '17-termine');
    await ouvrir(t, Parcours(pages: const [pageCarnets], progres: p, onFini: () {}));
    await photo(t, '13-accueil');
    await ouvrir(t, Parcours(pages: pagesCarnets, progres: p, onFini: () {}));
    for (var i = 0; i < 4; i++) {
      await photo(t, '14-tuto-${i + 1}');
      if (i < 3) await toucher('suivant');
    }
    await p.voirFin();
    await ouvrir(t, EcranLivreCartes(contenu: contenu, progres: p));
    await photo(t, '20-complet');
    await toucher('livre-imprimer');
    await photo(t, '21-imprimer');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('pdf', (t) async {
    final p = await progres();
    await p.voirFin();
    final album = Album(contenu, p);
    late BuildContext ici;
    await t.pumpWidget(MaterialApp(home: Builder(builder: (c) {
      ici = c;
      return const SizedBox();
    })));
    final ages = [for (final c in classes) if (c.age != null) c];
    Future<void> ecrire(String nom, Future<Uint8List> Function() faire) => t.runAsync(() async {
          final debut = DateTime.now(), o = await faire();
          File('$dossier/$nom.pdf').writeAsBytesSync(o);
          stdout.writeln('$nom : ${o.length ~/ 1024} Ko en ${DateTime.now().difference(debut).inSeconds} s');
        });
    final entieres = (Platform.environment['CLASSES'] ?? '').split(',');
    for (final c in ages.where((c) => entieres.contains(c.court))) {
      for (final v in VersionCarnet.values) {
        await ecrire('entier-${c.court}-${v.id}', () => pdfCarnet(ici, album, Carnet(album, c, v)));
      }
    }
    if (entieres.first.isNotEmpty) return;
    final salle = contenu.salles.firstWhere((s) => s.id == 'biologie'), c = ages.first;
    for (final v in VersionCarnet.values) {
      await ecrire('carnet-${v.id}', () => pdfCarnet(ici, album, Carnet(album, c, v, salle: salle)));
    }
    await ecrire('diplomes', () => pdfDiplomes(ici, diplomesDuCarnet(album, c), echelle: Leger.diplome, qualite: Leger.qualite));
    await ecrire('planches', () => Planches.pdf(ici, cartesDuCarnet(album, c, salle: salle).take(18).toList(), 0, titre: 'CP, ${salle.matiere.titre}'));
    final livre = LivreCartes(album);
    final petite = livre.magies.reduce((a, b) => a.total <= b.total ? a : b);
    await ecrire('livre', () => LivrePapier.pdf(ici, petite, 0));
  }, timeout: const Timeout(Duration(minutes: 20)));
}
