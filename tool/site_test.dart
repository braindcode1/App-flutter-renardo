import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/controle_parental.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/revisions.dart';
import 'package:renardeau/app/impression.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/album.dart';
import 'package:renardeau/ecrans/bilan.dart';
import 'package:renardeau/ecrans/classes.dart';
import 'package:renardeau/ecrans/controle_parental.dart';
import 'package:renardeau/ecrans/enfants.dart';
import 'package:renardeau/ecrans/equipe.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/kits.dart';
import 'package:renardeau/ecrans/quiz.dart';
import 'package:renardeau/ecrans/tutoriel_kit.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_collection.dart';
import 'package:renardeau/widgets/carte_kit.dart';
import 'package:renardeau/widgets/carte_pays.dart';
import 'package:renardeau/widgets/communs.dart';
import 'package:renardeau/widgets/fete.dart';
import 'package:renardeau/widgets/feuilles_kits.dart';
import 'package:renardeau/widgets/limite_temps.dart';
import 'package:renardeau/widgets/montage.dart';
import 'package:renardeau/widgets/ouverture_jeu.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/saisie_code.dart';
import 'package:renardeau/widgets/sons.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Les captures du site (`build/site/`, 1080 × 2340) : les vrais écrans, avec une famille d'exemple.
/// `FLUTTER_ROOT=… flutter test tool/site_test.dart --update-goldens`
void main() {
  lireKits(File('assets/data/kits.json').readAsStringSync()); // avant tout : un test par jeu
  late Contenu contenu;
  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    EcranJeu.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    Monde.lire(File('assets/data/monde.json').readAsStringSync(), File('assets/data/contours.json').readAsStringSync());
    Future<void> police(String famille, List<String> fichiers) async {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File(f).readAsBytesSync())));
      }
      await l.load();
    }

    await police('Baloo2', [for (final g in [600, 700, 800]) 'assets/fonts/Baloo2-$g.ttf']);
    await police('Nunito', [for (final g in [400, 600, 700, 800]) 'assets/fonts/Nunito-$g.ttf']);
    await police('MaterialIcons', ['${Platform.environment['FLUTTER_ROOT'] ?? '/opt/sdk/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf']);
  });

  /// Une semaine d'exemple : Léo a travaillé cinq jours, sa sœur Zoé attend son tour.
  Future<Progres> famille() async {
    final vrai = DateTime.now();
    final fin = DateTime(vrai.year, vrai.month, vrai.day, 17);
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'ecole_v1': true, 'surnom_v1': 'Léo', 'jeux_v1': ['course:3:18', 'kart:2:9', 'globe:3:10']});
    final p = await Progres.charger();
    addTearDown(() => Progres.maintenant = DateTime.now);
    final quiz = [for (final s in contenu.salles) ...s.activites.where((a) => a.quiz).take(2)];
    var k = 0;
    for (final (jour, nb) in const [(12, 6), (6, 2), (5, 3), (3, 1), (2, 4), (0, 2)]) {
      Progres.maintenant = () => DateTime(fin.year, fin.month, fin.day - jour, 17);
      for (var i = 0; i < nb; i++, k++) {
        await p.noter(quiz[k].num, k % 4 == 3 ? 2 : 3);
        if (k.isEven) await p.aRevoirDemain(quiz[k].num, k % 5);
      }
      await p.noterJeu(jour.isEven ? 'tri' : 'course', etoiles: 3, score: 12);
      await ControleParental(p).ajouterTemps(jour == 0 ? 720 : 1200);
      for (final r in p.revisions.where((r) => r.etape < 3 && r.lecon == quiz[jour > 5 ? 0 : 2].num).toList()) {
        await p.noterRevision(r.lecon, r.question, juste: true);
      }
    }
    for (var i = 0; i < 2; i++) {
      await p.noterRevision(quiz[0].num, 0, juste: true);
    }
    await p.ajouterProfil('Zoé');
    await ControleParental(p).changerLimite(30);
    await ControleParental(p, profil: 'p2').changerLimite(15);
    await ControleParental(p).definirCode('2468');
    return p;
  }

  Future<void> capturer(WidgetTester t, String nom, Widget ecran, {Future<void> Function()? avant, double haut = 2340}) async {
    t.view.physicalSize = Size(1080, haut);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    Future<void> images() async {
      await t.pumpAndSettle();
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pumpAndSettle();
    }

    await t.pumpWidget(ecran);
    await images();
    if (avant != null) {
      await avant();
      await images();
    }
    await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../build/site/$nom.png'));
    await t.pumpWidget(const SizedBox());
  }

  Widget app(Widget e) => MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: e);
  Future<void> voir(WidgetTester t, String cle, {double haut = 120}) async {
    final f = find.byKey(Key(cle));
    await t.scrollUntilVisible(f, 200, scrollable: find.byType(Scrollable).first);
    await t.pumpAndSettle();
    await t.drag(find.byType(Scrollable).first, Offset(0, haut - t.getTopLeft(f).dy));
  }

  /// Un album d'exemple : les leçons dont la carte est la plus parlante, plus une matière entière.
  Future<Progres> collection() async {
    final p = await famille();
    for (final (i, n) in const [48, 50, 24, 332, 282, 205, 155, 398, 330, 341, 173, 90, 65, 78, 266, 75, 97, 318, 402, 340].indexed) {
      await p.noter(n, i % 5 == 3 ? 1 : (i % 4 == 2 ? 2 : 3));
    }
    for (final a in contenu.salles.firstWhere((s) => s.id == 'citoyennete').activites) {
      await p.noter(a.num, 3);
    }
    return p;
  }

  testWidgets('accueil avec révisions', (t) async {
    final p = await famille();
    await capturer(t, 'accueil-revisions', RenardeauApp(contenu: contenu, progres: p), avant: () => voir(t, 'jouer', haut: 420));
  });
  testWidgets('accueil en haut', (t) async {
    await capturer(t, 'accueil', RenardeauApp(contenu: contenu, progres: await collection()), haut: 2160);
  });
  testWidgets('cartes à gagner', (t) async {
    final p = await collection();
    Activite lecon(int n) => contenu.activites.firstWhere((a) => a.num == n);
    await capturer(t, 'cours-liste', app(EcranClasse(contenu: contenu, progres: p, classe: classes.firstWhere((c) => c.lecons(contenu).any((a) => a.num == 48)))), avant: () => t.drag(find.byType(Scrollable).first, const Offset(0, -150)));
    await capturer(t, 'cours-faits', app(EcranClasse(contenu: contenu, progres: p, classe: classes.firstWhere((c) => c.lecons(contenu).any((a) => a.num == 48)))), avant: () => t.tap(find.byKey(const Key('filtre-2'))));
    await capturer(t, 'cours-recompense', app(Scaffold(backgroundColor: Colors.white, body: Center(child: CarteGagnee(contenu: contenu, progres: p, activite: lecon(48), avant: 0, largeur: 230)))));
    await capturer(t, 'cours-a-gagner', app(EcranActivite(contenu: contenu, progres: p, activite: lecon(12))));
    await capturer(t, 'cours-gagne', app(EcranActivite(contenu: contenu, progres: p, activite: lecon(48))));
    await capturer(t, 'cours-apercu', app(EcranActivite(contenu: contenu, progres: p, activite: lecon(12))), avant: () => t.tap(find.byKey(const Key('gagner-animal'))));
  });
  // les feuilles des jeux en papier (build/site/kits/), à relire avant d'imprimer
  testWidgets('feuilles des kits', (t) async {
    await capturer(t, 'kits/rien', app(const SizedBox()));
    late BuildContext c;
    await t.pumpWidget(app(Builder(builder: (x) {
      c = x;
      return const SizedBox();
    })));
    Directory('build/site/kits').createSync(recursive: true);
    await t.runAsync(() async {
      // KITS=id,id : seulement ceux-là
      final voulus = Platform.environment['KITS']?.split(',');
      for (final k in kits.where((k) => voulus?.contains(k.id) ?? true)) {
        final pages = [ModeEmploi(k), ...feuillesDuKit(k)];
        for (final (i, w) in pages.indexed) {
          final assets = w is FeuilleKit ? [...w.images, 'assets/renardeau/renardeau-tete.webp'] : [k.image, 'assets/renardeau/renardeau-eleve-marche.webp'];
          File('build/site/kits/${k.id}-$i.jpg').writeAsBytesSync(await dessiner(c, w, tailleFeuille, echelle: 1.5, assets: assets));
        }
      }
    });
  }, timeout: const Timeout(Duration(minutes: 3)));
  // chaque kit en neuf instants, de la feuille à l'objet (build/site/montage/)
  testWidgets('montage des kits', (t) async {
    t.view.physicalSize = const Size(1800, 200);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    late BuildContext c;
    await t.pumpWidget(app(Builder(builder: (x) {
      c = x;
      return const SizedBox();
    })));
    for (final k in kits) {
      final papier = (await t.runAsync(() => papierDuKit(c, k)))!;
      await t.pumpWidget(app(ColoredBox(color: k.fabrique.couleur, child: Row(children: [for (var i = 0; i < 9; i++) SizedBox(width: 200, height: 200, child: ClipRect(child: Montage(kit: k, papier: papier, t: i / 8)))]))));
      await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../build/site/montage/${k.id}.png'));
      await t.pumpWidget(app(Builder(builder: (x) {
        c = x;
        return const SizedBox();
      })));
    }
  }, timeout: const Timeout(Duration(minutes: 3)));
  /// Filme [e] image par image (15 par seconde) dans build/site/[nom]/.
  Future<void> filmer(WidgetTester t, String nom, Widget e, {required double secondes, List<Widget> prets = const [], bool brut = false}) async {
    final dossier = Directory('build/site/$nom')..createSync(recursive: true);
    for (final x in dossier.listSync()) {
      x.deleteSync();
    }
    t.view.physicalSize = const Size(540, 1170);
    t.view.devicePixelRatio = 1.3125;
    addTearDown(t.view.reset);
    final cle = GlobalKey();
    await t.pumpWidget(RepaintBoundary(key: cle, child: app(Scaffold(body: Wrap(children: [for (final x in prets) SizedBox(width: 60, child: x)])))));
    await t.runAsync(() async {
      for (final i in find.byType(Image).evaluate()) {
        await precacheImage((i.widget as Image).image, i, onError: (_, _) {});
      }
    });
    final sons = <List<Object>>[];
    var instant = 0;
    Sons.temoin = (n) => sons.add([instant, n]);
    addTearDown(() => Sons.temoin = null);
    await t.pumpWidget(RepaintBoundary(key: cle, child: app(e)));
    for (var i = 0; i < secondes * 15; i++) {
      instant = i;
      await t.pump(const Duration(milliseconds: 66));
      await t.runAsync(() async {
        final image = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 1.3125);
        final octets = await image.toByteData(format: brut ? ui.ImageByteFormat.rawRgba : ui.ImageByteFormat.png);
        image.dispose();
        File(brut ? '${dossier.path}/film.rgba' : '${dossier.path}/${i.toString().padLeft(3, '0')}.png').writeAsBytesSync(octets!.buffer.asUint8List(), mode: brut ? FileMode.append : FileMode.write);
      });
    }
    if (brut) File('${dossier.path}/sons.json').writeAsStringSync(jsonEncode(sons));
    await t.pumpWidget(const SizedBox());
  }

  testWidgets('jeu : ouverture', (t) async {
    Anim.actives = true;
    addTearDown(() => Anim.actives = false);
    final j = jeux.firstWhere((x) => x.id == 'chateau');
    await filmer(t, 'jeu-ouverture', Scaffold(backgroundColor: const Color(0xFFBFE6FF), body: Stack(children: [Positioned.fill(child: Image.asset(j.affiche, fit: BoxFit.cover)), Positioned.fill(child: OuvertureJeu(jeu: j, pret: true))])), secondes: 3.9, prets: [RectoJeu(j), VersoJeu(j), Renardeau(j.pose, hauteur: 60)]);
  });
  for (final k in kits) {
    testWidgets('jeu fini : ${k.id}', (t) async {
      late BuildContext c;
      await t.pumpWidget(app(Builder(builder: (x) {
        c = x;
        return const SizedBox();
      })));
      final papier = (await t.runAsync(() => papierDuKit(c, k)))!;
      final j = jeux.firstWhere((x) => x.id == k.jeu);
      await filmer(t, 'fin-${k.id}', Scaffold(body: Fete(titre: 'Champion !', couleur: j.couleur, etoiles: 3, phrase: 'Tu as tout réussi !', montage: MontageFete(kit: k, papier: papier))), secondes: 12.2, brut: true, prets: [RectoKit(k), VersoKit(k), const Renardeau('eleve-trophee', hauteur: 60)]);
    });
  }
  testWidgets('écrans des jeux en papier', (t) async {
    final p = await collection();
    for (final (j, e) in const [('chateau', 3), ('alerte-volcan', 2), ('roue-hasard', 3), ('portes', 1), ('course', 3)]) {
      await p.noterJeu(j, etoiles: e, score: 9);
    }
    await capturer(t, 'kits-page', app(EcranKits(contenu: contenu, progres: p)));
    late BuildContext c;
    await t.pumpWidget(app(Builder(builder: (x) {
      c = x;
      return const SizedBox();
    })));
    expect(c.mounted, isTrue);
    for (final id in ['chateau', 'bateau']) {
      final k = kits.firstWhere((x) => x.id == id);
      await capturer(t, 'kit-$id', app(EcranKit(kit: k, contenu: contenu, progres: p)), avant: () async {
        for (var i = 0; i < 25; i++) {
          await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 100)));
          await t.pump(const Duration(milliseconds: 20));
        }
      });
    }
    for (final id in ['chateau', 'volcan', 'oie']) {
      await p.fabriquer(kits.firstWhere((k) => k.id == id), true);
    }
    final chateau = kits.firstWhere((x) => x.id == 'chateau');
    await p.noter(54, 3);
    await capturer(t, 'kit-ma-carte', app(EcranKit(kit: chateau, contenu: contenu, progres: p)), avant: () => voir(t, 'kit-fabrique', haut: 760));
    await capturer(t, 'jeu-fiche-kit', app(Scaffold(backgroundColor: Couleurs.creme, body: FicheJeu(jeu: jeux.firstWhere((x) => x.id == 'chateau'), contenu: contenu, progres: p, onActivites: () {}))));
    await capturer(t, 'jeux-accueil', RenardeauApp(contenu: contenu, progres: p, ongletInitial: 2));
    await capturer(t, 'album-jeux', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.jeux)), avant: () => voir(t, 'album-jeux-imprimer', haut: 330));
    await capturer(t, 'cours-jeu', app(EcranActivite(contenu: contenu, progres: p, activite: contenu.activites.firstWhere((a) => a.num == 54))), avant: () => voir(t, 'cartes-du-jeu', haut: 420));
    await capturer(t, 'cours-jeu-a-gagner', app(EcranActivite(contenu: contenu, progres: p, activite: contenu.activites.firstWhere((a) => a.num == 58))), avant: () => voir(t, 'cartes-du-jeu', haut: 420));
    await t.pumpWidget(app(Builder(builder: (x) {
      c = x;
      return const SizedBox();
    })));
    final papier = (await t.runAsync(() => papierDuKit(c, chateau)))!;
    await capturer(t, 'tuto-1', app(TutorielKit(kit: chateau, papier: papier, progres: p)));
    await capturer(t, 'tuto-2', app(TutorielKit(kit: chateau, papier: papier, progres: p)), avant: () async {
      for (var i = 0; i < 4; i++) {
        await t.tap(find.byKey(const Key('tuto-suite')));
        await t.pumpAndSettle();
      }
    });
    await capturer(t, 'tuto-3', app(TutorielKit(kit: chateau, papier: papier, progres: p)), avant: () async {
      for (var i = 0; i < 6; i++) {
        await t.tap(find.byKey(const Key('tuto-suite')));
        await t.pumpAndSettle();
      }
    });
    await t.pumpWidget(app(Builder(builder: (x) {
      c = x;
      return const SizedBox();
    })));
    await t.runAsync(() async {
      for (var i = 0; i < PageAlbumKits.pages(p); i++) {
        final page = PageAlbumKits(progres: p, page: i);
        File('build/site/album-jeux-page-$i.jpg').writeAsBytesSync(await dessiner(c, page, tailleFeuille, echelle: 1.2, assets: [for (final k in page.liste) k.image, 'assets/renardeau/renardeau-tete.webp', 'assets/renardeau/renardeau-eleve-trophee.webp']));
      }
    });
  });
  // le tutoriel filmé, moment par moment (build/site/tuto-…/<moment>-<image>.png) ; tool/videos-kits.py en fait la vidéo
  for (final k in kits) {
    testWidgets('tutoriel filmé : ${k.id}', (t) async {
      Anim.actives = true;
      addTearDown(() => Anim.actives = false);
      final p = await famille();
      late BuildContext c;
      await t.pumpWidget(app(Builder(builder: (x) {
        c = x;
        return const SizedBox();
      })));
      final papier = (await t.runAsync(() => papierDuKit(c, k)))!;
      final dossier = Directory('build/site/tuto-${k.id}')..createSync(recursive: true);
      for (final x in dossier.listSync()) {
        x.deleteSync();
      }
      t.view.physicalSize = const Size(540, 1170);
      t.view.devicePixelRatio = 1.3125;
      addTearDown(t.view.reset);
      final cle = GlobalKey();
      await t.pumpWidget(RepaintBoundary(key: cle, child: app(Scaffold(body: Wrap(children: [Image.asset(k.image, width: 50), for (final r in ['eleve-marche', 'tableau', 'eleve-trophee']) Renardeau(r, hauteur: 60)])))));
      await t.runAsync(() async {
        for (final i in find.byType(Image).evaluate()) {
          await precacheImage((i.widget as Image).image, i, onError: (_, _) {});
        }
      });
      await t.pumpWidget(RepaintBoundary(key: cle, child: app(TutorielKit(kit: k, papier: papier, progres: p))));
      final moments = k.etapes.length + 2;
      // les bruitages de chaque moment, à l'image près
      final sons = <List<Object>>[];
      var ici = 0, image = 0;
      Sons.temoin = (n) => sons.add([ici, image, n]);
      addTearDown(() => Sons.temoin = null);
      File('${dossier.path}/moments.json').writeAsStringSync(jsonEncode({'voix': k.voix, 'textes': [('intro', k.intro), for (final (i, e) in k.etapes.indexed) ('${i + 1}', e), ('regle', k.regle)].map((m) => [m.$1, m.$2]).toList()}));
      for (var m = 0; m < moments; m++) {
        final de = m == 0 || m == moments - 1 ? 0.0 : (m == 1 ? 0.0 : k.tempos[m - 2]), a = m == 0 || m == moments - 1 ? 0.0 : k.tempos[m - 1];
        final images = ((.9 + (a > de ? .6 + 5.2 * (a - de) : 0)) * 15).ceil();
        for (var i = 0; i < images; i++) {
          (ici, image) = (m, i);
          await t.pump(const Duration(milliseconds: 66));
          await t.runAsync(() async {
            final image = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 1.3125);
            final octets = await image.toByteData();
            image.dispose();
            File('${dossier.path}/$m.rgba').writeAsBytesSync(octets!.buffer.asUint8List(), mode: FileMode.append);
          });
        }
        (ici, image) = (m + 1, 0);
        if (m < moments - 1) await t.tap(find.byKey(const Key('tuto-suite')));
      }
      File('${dossier.path}/sons.json').writeAsStringSync(jsonEncode(sons));
      await t.pumpWidget(const SizedBox());
    });
  }
  testWidgets('cartes des kits', (t) async {
    late BuildContext c;
    await t.pumpWidget(app(Builder(builder: (x) {
      c = x;
      return const SizedBox();
    })));
    Directory('build/site/cartes-kits').createSync(recursive: true);
    await t.runAsync(() async {
      for (final k in kits) {
        final e = carteDeKit(k);
        for (final (n, w) in [('recto', e.recto), ('verso', e.verso)]) {
          File('build/site/cartes-kits/${k.id}-$n.jpg').writeAsBytesSync(await dessiner(c, w, tailleCarte, echelle: 2.4, assets: e.images));
        }
      }
      // les textes, pour la page de chaque jeu du site
      File('build/site/jeux-papier.json').writeAsStringSync(const JsonEncoder.withIndent(' ').convert([
        for (final k in kits) {'jeu': k.jeu, 'id': k.id, 'titre': k.titre, 'accroche': k.accroche, 'fabrique': k.fabrique.nom, 'age': k.age, 'minutes': k.minutes, 'materiel': ['la feuille imprimée', ...k.materiel], 'etapes': k.etapes, 'regle': k.regle},
      ]));
    });
  });
  // un jeu par modèle : ses feuilles et son montage (build/site/modeles/), pour les relire
  testWidgets('modèles des kits', (t) async {
    t.view.physicalSize = const Size(1800, 200);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    late BuildContext c;
    Future<void> vide() => t.pumpWidget(app(Builder(builder: (x) {
          c = x;
          return const SizedBox();
        })));
    await vide();
    Directory('build/site/modeles').createSync(recursive: true);
    final vus = <String>{};
    for (final k in kits.where((k) => k.contenu.isNotEmpty && vus.add(k.modele))) {
      final papier = (await t.runAsync(() => papierDuKit(c, k)))!;
      await t.pumpWidget(app(ColoredBox(color: k.couleur, child: Row(children: [for (var i = 0; i < 9; i++) SizedBox(width: 200, height: 200, child: ClipRect(child: Montage(kit: k, papier: papier, t: i / 8)))]))));
      await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../build/site/modeles/${k.modele}.png'));
      await vide();
      await t.runAsync(() async {
        for (final (i, f) in feuillesDuKit(k).indexed) {
          File('build/site/modeles/${k.modele}-$i.jpg').writeAsBytesSync(await dessiner(c, f, tailleFeuille, echelle: .75, assets: [...f.images, 'assets/renardeau/renardeau-tete.webp']));
        }
      });
    }
  }, timeout: const Timeout(Duration(minutes: 4)));
  // les films de la fête, image par image (build/site/fete-…/) : 345 images, montées en vidéo par tool/riko/demo-fete.sh
  for (final (metal, etoiles, num, images) in const [('bronze', 1, 332, 96), ('argent', 2, 155, 99), ('or', 3, 48, 150)]) {
    testWidgets('film $metal', (t) async {
      final p = await famille();
      await p.noter(num, etoiles);
      final a = contenu.activites.firstWhere((x) => x.num == num);
      final dossier = Directory('build/site/fete-$metal')..createSync(recursive: true);
      t.view.physicalSize = const Size(540, 1170);
      t.view.devicePixelRatio = 1.3125;
      addTearDown(t.view.reset);
      final cle = GlobalKey();
      final fete = CarteGagnee.fete(contenu: contenu, progres: p, activite: a, avant: 0, etoiles: etoiles, couleur: Couleurs.bleu, score: (etoiles + 2, 5));
      Widget page(Widget e) => RepaintBoundary(key: cle, child: app(e));
      await t.pumpWidget(page(Scaffold(
        body: Wrap(children: [
          SizedBox(width: 200, child: fete.recto),
          SizedBox(width: 100, child: fete.verso),
          for (final r in ['eleve-trophee', 'applaudit']) Renardeau(r, hauteur: 60),
          for (final d in ['fr', 'jp', 'br', 'ma', 'ca', 'in', 'au', 'sn']) Drapeau(Monde.de(d), largeur: 30),
        ]),
      )));
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pumpWidget(page(Scaffold(backgroundColor: Couleurs.creme, body: fete)));
      for (var i = 0; i < images; i++) {
        await t.pump(const Duration(milliseconds: 66));
        await t.runAsync(() async {
          final image = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 1.3125);
          final octets = await image.toByteData(format: ui.ImageByteFormat.png);
          File('${dossier.path}/${i.toString().padLeft(3, '0')}.png').writeAsBytesSync(octets!.buffer.asUint8List());
        });
      }
      await t.pumpWidget(const SizedBox());
    });
  }
  testWidgets('révision', (t) async {
    final p = await famille();
    await capturer(t, 'revision', app(EcranQuiz.revision(revisions: p.questionsDuJour(contenu).take(Revisions.parSeance).toList(), progres: p)), avant: () async {
      await t.tap(find.byKey(Key(p.questionsDuJour(contenu).first.reponse ? 'quiz-vrai' : 'quiz-faux')));
    });
  });
  testWidgets('enfants', (t) async {
    final p = await famille();
    await capturer(t, 'qui-joue', RenardeauApp(contenu: contenu, progres: p), avant: () => t.tap(find.byKey(const Key('changer-enfant'))));
  });
  testWidgets('gestion des enfants', (t) async {
    await capturer(t, 'mes-enfants', app(EcranEnfants(contenu: contenu, progres: await famille())));
  });
  testWidgets('bilan', (t) async {
    await capturer(t, 'bilan', app(EcranBilan(contenu: contenu, progres: await famille())));
  });
  testWidgets('contrôle parental', (t) async {
    await capturer(t, 'controle-parental', app(ControleParentalEcran(progres: await famille())), avant: () async {
      for (final c in '2468'.split('')) {
        await t.tap(find.text(c));
        await t.pump();
      }
    });
  });
  testWidgets('code', (t) async {
    await capturer(t, 'code-parent', app(Builder(builder: (c) => TextButton(onPressed: () => saisirCode(Navigator.of(c), titre: 'Code parent', sousTitre: 'Pour ouvrir les réglages', oubli: true), child: const Text('x')))), avant: () async {
      await t.tap(find.text('x'));
      await t.pumpAndSettle();
      await t.tap(find.text('2'));
    });
  });
  testWidgets('temps terminé', (t) async {
    await capturer(t, 'temps-termine', app(EcranLimite(progres: await famille())));
  });
  for (final (nom, onglet) in const [('ma-classe', 3), ('parents', 4)]) {
    testWidgets(nom, (t) async {
      await capturer(t, nom, RenardeauApp(contenu: contenu, progres: await famille(), ongletInitial: onglet));
    });
  }

  testWidgets('album', (t) async {
    final p = await collection();
    await capturer(t, 'album', app(EcranAlbum(contenu: contenu, progres: p)));
    await capturer(t, 'album-cartes', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.cartes)), avant: () => voir(t, 'filtre-gagnees', haut: 100));
    await capturer(t, 'album-diplomes', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.diplomes)), avant: () => voir(t, 'vue-diplomes', haut: 80));
    for (final id in const ['terre', 'histoire', 'citoyennete']) {
      await capturer(t, 'equipe-$id', app(EcranEquipe(salle: contenu.salles.firstWhere((s) => s.id == id), contenu: contenu, progres: p)));
    }
    await capturer(t, 'accueil-album', RenardeauApp(contenu: contenu, progres: p), avant: () => voir(t, 'jouer', haut: 90));
  });
  const visites = ['fr', 'eg', 'jp', 'br', 'ke', 'in', 'us', 'ma', 'is', 'sn', 'au', 'gr', 'es', 'dz', 'it', 'ca'];
  testWidgets('monde', (t) async {
    final p = await collection();
    await capturer(t, 'monde-ferme', app(EcranAlbum(contenu: contenu, progres: await Progres.charger(), vue: Vue.monde)));
    for (final c in visites) {
      await p.conquerir(c);
    }
    await capturer(t, 'monde', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.monde)), avant: () => voir(t, 'vue-monde', haut: 80));
    await capturer(t, 'monde-cartes', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.monde)), avant: () => voir(t, 'continent-conquis', haut: 90));
    await p.choisirCollection(Collection.vege);
    await capturer(t, 'album-vegefruites', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.cartes)), avant: () => voir(t, 'collection-vege', haut: 90));
  });
  testWidgets('planche du monde', (t) async {
    t.view.physicalSize = const Size(1600, 1130);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await collection();
    await p.choisirCollection(Collection.vege);
    final a = Album(contenu, p)..collection;
    CarteAlbum c(int n) => a.deLecon(contenu.activites.firstWhere((x) => x.num == n))!;
    await p.choisirCollection(Collection.foret);
    final b = Album(contenu, p);
    Future<void> planche(String nom, Widget w) async {
      await t.pumpWidget(app(Scaffold(backgroundColor: Couleurs.creme, body: Center(child: w))));
      for (var i = 0; i < 2; i++) {
        await t.runAsync(() async {
          for (final e in find.byType(Image).evaluate()) {
            await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
          }
        });
        await t.pumpAndSettle();
      }
      await expectLater(find.byType(MaterialApp), matchesGoldenFile('../build/site/$nom.png'));
    }

    await planche('cartes-monde', Wrap(spacing: 24, runSpacing: 24, alignment: WrapAlignment.center, children: [
      for (final w in [RectoPays(Monde.de('fr')), VersoPays(Monde.de('fr')), RectoPays(Monde.de('sn')), VersoPays(Monde.de('sn')), RectoCarte(c(312), Metal.or), VersoFiche(c(312)), VersoFiche(b.deLecon(contenu.activites.firstWhere((x) => x.num == 48))!), const VersoMonde()]) SizedBox(width: 360, child: w),
    ]));
    await planche('affiche-monde', AfficheMonde(conquis: visites.toSet(), surnom: 'Léo'));
  });
  /// Les cartes en grand pour les vidéos : `build/cartes-video/`.
  testWidgets('images pour les vidéos', (t) async {
    final p = await collection();
    await p.choisirCollection(Collection.vege);
    final v = Album(contenu, p)..collection;
    await p.choisirCollection(Collection.foret);
    final f = Album(contenu, p)..collection;
    await t.pumpWidget(app(const Scaffold()));
    final ctx = t.element(find.byType(Scaffold));
    Directory('build/cartes-video').createSync(recursive: true);
    Future<void> image(String nom, Widget w, Size taille, List<String> assets) async => t.runAsync(() async {
          if (ctx.mounted) File('build/cartes-video/$nom.jpg').writeAsBytesSync(await dessiner(ctx, w, taille, echelle: taille.width > 800 ? 1.2 : 2.4, assets: assets));
        });
    const tete = 'assets/renardeau/renardeau-tete.webp';
    for (final (a, cle, n) in [for (final n in [24, 48, 78, 36, 155, 332]) (f, '$n', n), for (final n in [1, 30, 95, 340]) (v, 'vege-$n', n)]) {
      final c = a.deLecon(contenu.activites.firstWhere((x) => x.num == n))!;
      await image('c-$cle', RectoCarte(c, n == 332 ? Metal.argent : Metal.or), tailleCarte, c.images);
      await image('v-$cle', VersoFiche(c), tailleCarte, c.images);
      if (n == 155) {
        await image('c-155-bronze', RectoCarte(c, Metal.bronze), tailleCarte, c.images);
        await image('c-155-argent', RectoCarte(c, Metal.argent), tailleCarte, c.images);
      }
    }
    final capitaine = f.deMatiere(contenu.salles[1]);
    await image('c-or-capitaine', RectoCarte(capitaine, Metal.or), tailleCarte, capitaine.images);
    for (final code in ['fr', 'jp', 'eg', 'br', 'ke', 'ma', 'ca', 'in']) {
      final x = Monde.de(code);
      await image('c-$code', RectoPays(x), tailleCarte, [x.paysage, x.drapeau]);
      await image('v-$code', VersoPays(x), tailleCarte, [x.ville, x.drapeau]);
    }
    await image('dos-foret', const VersoCarte(), tailleCarte, Collection.foret.imagesDos);
    await image('dos-vege', const VersoCarte(Collection.vege), tailleCarte, Collection.vege.imagesDos);
    await image('dos-monde', const VersoMonde(), tailleCarte, [tete]);
    final d = f.feuille(f.diplome(contenu.salles.firstWhere((s) => s.id == 'citoyennete')));
    await image('diplome', d, tailleDiplome, ['assets/renardeau/renardeau-eleve-trophee.webp', ...d.joueurs]);
    await image('affiche', AfficheMonde(conquis: {for (final x in Monde.pays) if (x.code != 'xx') x.code}, surnom: 'Léo'), tailleDiplome, ['assets/renardeau/renardeau-eleve-trophee.webp']);
  });
  testWidgets('épreuve de la capitale', (t) async {
    final p = await collection();
    await capturer(t, 'monde-capitale', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.monde)), avant: () async {
      await voir(t, 'continent-conquis', haut: 90);
      await t.tap(find.byKey(const Key('continent-Afrique')));
      await t.pumpAndSettle();
      await t.scrollUntilVisible(find.byKey(const Key('pays-ke')), 200, scrollable: find.byType(Scrollable).first);
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('pays-ke')));
    });
  });
  testWidgets('cartes et diplôme', (t) async {
    final p = await collection();
    final a = Album(contenu, p);
    CarteAlbum c(int n) => a.deLecon(contenu.activites.firstWhere((x) => x.num == n))!;
    t.view.physicalSize = const Size(1600, 1130);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    Future<void> planche(String nom, Widget w) async {
      await t.pumpWidget(app(Scaffold(backgroundColor: Couleurs.creme, body: Center(child: w))));
      for (var i = 0; i < 2; i++) {
        await t.runAsync(() async {
          for (final e in find.byType(Image).evaluate()) {
            await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
          }
        });
        await t.pumpAndSettle();
      }
      await expectLater(find.byType(MaterialApp), matchesGoldenFile('../build/site/$nom.png'));
    }

    await planche('cartes', Wrap(spacing: 24, runSpacing: 24, alignment: WrapAlignment.center, children: [
      for (final w in [RectoCarte(c(48), Metal.or), RectoCarte(c(332), Metal.argent), RectoCarte(c(24), Metal.bronze), RectoCarte(a.deMatiere(contenu.salles[1]), Metal.or), RectoCarte(c(155), Metal.or), RectoCarte(c(282), Metal.argent), const VersoCarte(), CarteAGagner(c(343))]) SizedBox(width: 360, child: w),
    ]));
    await planche('diplome', FeuilleDiplome.matiere(a.diplome(contenu.salles.firstWhere((s) => s.id == 'citoyennete')), surnom: 'Léo', date: DateTime(2026, 12, 23), joueurs: a.feuille(a.diplome(contenu.salles.firstWhere((s) => s.id == 'citoyennete'))).joueurs));
    final ctx = t.element(find.byType(Scaffold));
    await t.runAsync(() async => File('build/site/cartes.pdf').writeAsBytesSync(await pdfCartes(ctx, [for (final g in a.gagnees.take(7)) carteDeLecon(g.$1, g.$2), carteDePays(Monde.de('fr')), carteDePays(Monde.de('sn'))])));
    if (!ctx.mounted) return;
    await t.runAsync(() async => File('build/site/album.pdf').writeAsBytesSync(await pdfAlbum(ctx, a, [for (final s in contenu.salles) if (const ['terre', 'histoire'].contains(s.id)) s])));
  });
}
