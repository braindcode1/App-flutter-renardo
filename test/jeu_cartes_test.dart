import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/aventure.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/devoir.dart';
import 'package:renardeau/ecrans/jeu_cartes.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_devoir.dart';
import 'package:renardeau/widgets/carte_ultra.dart';
import 'package:renardeau/widgets/fin_du_jeu.dart';
import 'package:renardeau/widgets/perfect.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  late Map<String, dynamic> voix;
  setUpAll(() async {
    // les vraies polices : une mesure juste de la place des textes
    for (final (f, l) in const [('Baloo2', [600, 700, 800]), ('Nunito', [400, 600, 700, 800])]) {
      final police = FontLoader(f);
      for (final p in l) {
        police.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f-$p.ttf').readAsBytesSync())));
      }
      await police.load();
    }
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    SceneWeb.actif = false;
    String lire(String f) => File(f).readAsStringSync();
    contenu = Contenu.depuisJson(lire('assets/data/ia-enfants.json'));
    Album.catalogue = jsonDecode(lire('assets/data/cartes.json')) as Map<String, dynamic>;
    lireKits(lire('assets/data/kits.json'));
    Monde.lire(lire('assets/data/monde.json'), lire('assets/data/contours.json'));
    CarteDevoir.lire(lire('assets/data/cartes-devoirs.json'));
    voix = jsonDecode(lire('assets/voix/index.json')) as Map<String, dynamic>;
  });
  Future<Progres> avec([Map<String, Object> v = const {}]) {
    SharedPreferences.setMockInitialValues(v);
    return Progres.charger();
  }

  Future<Progres> reunie(int lecon) async {
    final p = await avec();
    await p.noter(lecon, 3);
    await p.terminerDevoir(lecon);
    await p.noterJeu(jeuxDesCours(contenu)[lecon]!.id, etoiles: 3, score: 10);
    return p;
  }

  test('une carte différente par leçon, avec un dos complet', () {
    expect(CarteDevoir.toutes.keys.toSet(), {for (final a in contenu.activites) a.num});
    expect({for (final c in CarteDevoir.toutes.values) c.id}, hasLength(contenu.activites.length));
    expect({for (final c in CarteDevoir.toutes.values) if (c.famille.nature) c.pouvoir}.length, CarteDevoir.toutes.values.where((c) => c.famille.nature).length);
    for (final c in CarteDevoir.toutes.values) {
      expect(Monde.pays.any((p) => p.code == c.pays), isTrue, reason: c.id);
      expect(effetsDuel.containsKey(c.effet), isTrue, reason: c.id);
      expect([c.sert, c.pouvoir].every((t) => t.isNotEmpty), isTrue, reason: c.id);
      if (c.famille.nature) expect([c.saison, c.mange, c.donne].every((t) => t.isNotEmpty), isTrue, reason: c.id);
    }
  });

  test('un devoir : une carte et vingt crédits, une seule fois', () async {
    final p = await avec();
    expect(p.creditsAventure, 0);
    expect(await p.terminerDevoir(7), isTrue);
    expect(await p.terminerDevoir(7), isFalse);
    expect(p.creditsAventure, 20);
    expect(p.cartesDevoirs.single.num, 7);
    expect(donneesAventure(contenu, p)['cadeaux'], isNotEmpty);
    final jeu = CarteDevoir.de(FamilleDevoir.jeu).first;
    await p.terminerDevoir(jeu.num);
    expect(p.cadeauxDevoirs(1).single['cle'], jeu.cle);
    expect(p.cadeauxDevoirs(2), isEmpty);
  });

  test('la famille se réunit carte par carte', () async {
    final p = await avec();
    final a = contenu.activites[4];
    Set<Membre> g() => FamilleCartes(a, Album(contenu, p)).gagnees;
    expect(g(), isEmpty);
    await p.noter(a.num, 1);
    expect(g(), {Membre.animal});
    await p.noter(a.num, 3);
    expect(g(), {Membre.animal, Membre.vege, Membre.pays});
    await p.terminerDevoir(a.num);
    await p.noterJeu(jeuxDesCours(contenu)[a.num]!.id, etoiles: 1, score: 5);
    expect(FamilleCartes(a, Album(contenu, p)).complete, isTrue);
    for (final f in FamilleCartes.toutes(Album(contenu, p))) {
      expect(f.pays, isNotNull, reason: '${f.num}');
      expect(f.nature, isNotNull, reason: '${f.num}');
    }
  });

  test('cinq élèves transformés par élément', () {
    final eleves = {for (final e in jsonDecode(File('tool/enfants/eleves.json').readAsStringSync()) as List) e['id']: e['nom']};
    expect({for (final e in elevesUltra) e.id: e.nom}, eleves);
    for (final e in ElementCarte.values) {
      expect(elevesUltra.where((x) => x.element == e), hasLength(5));
    }
    for (final e in elevesUltra) {
      expect(File(e.image).existsSync(), isTrue, reason: e.image);
    }
  });

  test('chaque élément en bat un seul, et perd contre un seul', () {
    for (final e in ElementCarte.values) {
      expect(ElementCarte.values.where(e.bat), hasLength(1));
      expect(ElementCarte.values.where((x) => x.bat(e)), hasLength(1));
      expect(File(e.decor).existsSync() && File(e.embleme).existsSync(), isTrue, reason: e.nom);
    }
    expect(ElementCarte.eau.bat(ElementCarte.feu) && ElementCarte.feu.bat(ElementCarte.air) && ElementCarte.air.bat(ElementCarte.ether) && ElementCarte.ether.bat(ElementCarte.terre) && ElementCarte.terre.bat(ElementCarte.eau), isTrue);
  });

  test('tout ce que dit le professeur est enregistré', () {
    for (final r in reglesCartes) {
      expect(voix[r.clip], r.texte);
    }
    for (final e in effetsDuel.entries) {
      expect(voix['cartes-effet-${e.key}'], e.value);
    }
    for (final c in ['nature', 'materiel', 'voici-ultra', 'manque', 'duel', 'toi', 'force', 'manche', 'perdue', 'egalite', 'victoire', 'revanche', 'metamorphose', 'reunie', 'cri', for (final e in ElementCarte.values) if (e != ElementCarte.ether) e.name]) {
      // l'Éther attend sa voix : docs/programme/SONS-ELEVENLABS.md
      expect(voix.containsKey('cartes-$c') && File('assets/voix/cartes-$c.mp3').existsSync(), isTrue, reason: c);
    }
  });

  test('toutes les cartes magiques, puis la carte suprême', () async {
    final a = Album(contenu, await reunie(12)), magies = CarteMagique.toutes(a);
    expect(magies.length, objetsMagiques.length);
    expect(magies.fold(0, (n, m) => n + m.total), contenu.activites.length);
    for (final m in magies) {
      expect(File(m.image).existsSync(), isTrue, reason: m.image);
      expect(m.gagnee, isFalse);
    }
    expect(FinDuJeu(magies).finie, isFalse);
    final p = await avec();
    for (final f in FamilleCartes.toutes(Album(contenu, p)).where((f) => f.matiere.id == 'temps')) {
      await p.noter(f.num, 3);
      await p.terminerDevoir(f.num);
      if (jeuxDesCours(contenu)[f.num] case final j?) await p.noterJeu(j.id, etoiles: 3, score: 5);
    }
    final gagnee = CarteMagique.toutes(Album(contenu, p)).where((m) => m.gagnee).toList();
    expect(gagnee.map((m) => m.id), ['temps']);
    expect(FinDuJeu(gagnee).finie, isTrue);
    final d = Duel(Album(contenu, p), hasard: Random(1));
    expect(d.magiePrete, isTrue);
    d.jouer(d.main.first, Force.savoir, avecMagie: true);
    expect(d.magiePrete, isFalse);
    await p.voirFin();
    expect(donneesAventure(contenu, p)['fin'], isTrue);
    for (final c in ['cartes-magique', 'cartes-voici-magique', 'cartes-supreme', 'fin-reunies', 'fin-supreme', 'fin-merci', 'fin-college', 'fin-debloque']) {
      expect(voix.containsKey(c) && File('assets/voix/$c.mp3').existsSync(), isTrue, reason: c);
    }
  });

  test('mille duels : cinq cartes, jamais deux fois la même, et une fin', () async {
    final debutant = Album(contenu, await avec()), fort = Album(contenu, await reunie(12));
    var gagnes = 0;
    for (var g = 0; g < 1000; g++) {
      final h = Random(g), d = Duel(g.isEven ? debutant : fort, hasard: h);
      expect(d.main, hasLength(5));
      expect({for (final c in d.main) c.cle}, hasLength(5));
      expect(d.main.where((c) => c.ultra).length, g.isEven ? 0 : 1);
      while (!d.finie) {
        d.jouer(d.main[h.nextInt(d.main.length)], Force.values[h.nextInt(3)]);
      }
      expect(d.manche, lessThanOrEqualTo(5));
      if (d.gagne) gagnes++;
    }
    expect(gagnes, inInclusiveRange(350, 750), reason: 'une partie juste');
  });

  for (final taille in const [Size(360, 640), Size(412, 915), Size(1280, 800)]) {
    testWidgets('les écrans du jeu des cartes tiennent en ${taille.width.round()} × ${taille.height.round()}', (t) async {
      t.view
        ..physicalSize = taille
        ..devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final p = await reunie(12);
      Future<void> page(Widget w) async {
        await t.pumpWidget(MaterialApp(key: UniqueKey(), theme: themeRenardeau(), home: w));
        await t.pump(const Duration(milliseconds: 600));
      }

      await page(EcranJeuCartes(contenu: contenu, progres: p));
      for (var i = 0; i < 4; i++) {
        await t.pump(const Duration(milliseconds: 300));
      }
      expect(find.byType(Perfect), findsOneWidget, reason: 'la famille réunie se fête');
      await t.tap(find.byKey(const Key('perfect-fini')));
      await t.pump(const Duration(milliseconds: 600));
      await t.pump(const Duration(milliseconds: 600));
      expect(find.byType(CarteUltra), findsWidgets);
      await page(EcranFamille(lecon: contenu.activites.firstWhere((a) => a.num == 12), contenu: contenu, progres: p));
      expect(find.byKey(const Key('revoir-perfect')), findsOneWidget);
      await page(FeteFinale(FinDuJeu.de(Album(contenu, p))));
      expect(find.byKey(const Key('fin-du-jeu-fini')), findsOneWidget);
      expect(t.takeException(), isNull);
      await page(ReglesCartes(contenu: contenu, progres: p));
      for (var i = 0; i < reglesCartes.length - 1; i++) {
        expect(t.takeException(), isNull, reason: reglesCartes[i].clip);
        await t.tap(find.byKey(const Key('regle-suivante')));
        await t.pump(const Duration(milliseconds: 500));
      }
      await page(EcranDuel(contenu: contenu, progres: p, hasard: Random(3)));
      for (var i = 0; i < 2; i++) {
        await t.tap(find.byKey(const Key('main-0')));
        await t.pump(const Duration(milliseconds: 500));
        await t.tap(find.byKey(const Key('force-savoir')));
        await t.pump(const Duration(milliseconds: 500));
        await t.tap(find.byKey(const Key('duel-suite')));
        await t.pump(const Duration(milliseconds: 500));
      }
      for (final f in FamilleDevoir.values) {
        final c = CarteDevoir.de(f).first;
        await page(Scaffold(body: Center(child: SizedBox(width: 280, child: VersoDevoir(c, element: ElementCarte.eau)))));
      }
      expect(t.takeException(), isNull);
      await t.pumpWidget(const SizedBox());
    });
  }

  testWidgets('la vidéo « Mon devoir » est proposée quand elle existe', (t) async {
    t.view
      ..physicalSize = const Size(412, 2400)
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final devoirs = VideoSite.devoirs(File('assets/data/videos-devoirs.json').readAsStringSync());
    final c = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync(), devoirs: devoirs);
    expect(devoirs.keys.toSet().difference({for (final a in c.activites) a.num}), isEmpty);
    expect(devoirs.length, inInclusiveRange(480, 500)); // les dernières arrivent en ligne
    for (final v in devoirs.values) {
      expect(v.adresse.scheme, 'https');
      expect(v.sha256, matches(RegExp(r'^[0-9a-f]{64}$')));
    }
    final p = await avec();
    for (final (num, vue) in [(12, findsOneWidget), (700, findsNothing)]) {
      await t.pumpWidget(MaterialApp(key: ValueKey(num), theme: themeRenardeau(), home: EcranDevoir(activite: c.activites.firstWhere((a) => a.num == num), contenu: c, progres: p)));
      await t.pump(const Duration(milliseconds: 400));
      expect(find.byKey(const Key('video-devoir')), vue);
      expect(t.takeException(), isNull);
    }
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('le devoir se fait du début à la fin, avec de l\'aide', (t) async {
    t.view
      ..physicalSize = const Size(412, 2400)
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await avec();
    final a = contenu.activites.firstWhere((a) => a.num == 12);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranDevoir(activite: a, contenu: contenu, progres: p)));
    await t.pump(const Duration(milliseconds: 400));
    expect(find.byKey(const Key('demander-aide')), findsOneWidget);
    for (var pas = 0; pas < 40 && !p.devoirFait(12); pas++) {
      final faux = find.byKey(const Key('reponse-false')), vrai = find.byKey(const Key('reponse-true')), suite = find.byKey(const Key('suivant'));
      if (suite.evaluate().isNotEmpty) {
        await t.tap(suite);
      } else if (pas.isEven && vrai.evaluate().isNotEmpty) {
        await t.tap(vrai);
      } else if (faux.evaluate().isNotEmpty) {
        await t.tap(faux);
      }
      await t.pump(const Duration(milliseconds: 400));
    }
    expect(p.devoirFait(12), isTrue);
    expect(find.byType(RectoDevoir), findsOneWidget);
    expect(t.takeException(), isNull);
    await t.pumpWidget(const SizedBox());
  });
}
