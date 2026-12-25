// La grande fête du passage de classe : 18 versions. Captures : CAPTURES=<dossier> flutter test test/fete_classe_test.dart
import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/aventure.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/perfection.dart';
import 'package:renardeau/data/personnages.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/passage.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/scolarite.dart';
import 'package:renardeau/ecrans/fete_classe.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/choeur.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  final horloge = Progres.maintenant, cadre = GlobalKey();

  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    Voix.disponible = SceneWeb.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    Monde.lire(File('assets/data/monde.json').readAsStringSync(), File('assets/data/contours.json').readAsStringSync());
    await CarteDevoir.charger();
    for (final (f, l) in const [('Baloo2', [600, 700, 800]), ('Nunito', [400, 600, 700, 800])]) {
      final police = FontLoader(f);
      for (final p in l) {
        police.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f-$p.ttf').readAsBytesSync())));
      }
      await police.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
  });
  setUp(() => Progres.maintenant = () => DateTime(2027, 7, 2, 10));
  tearDown(() => Progres.maintenant = horloge);

  /// Une année avec [etoiles] étoiles à la plupart de ses leçons.
  Future<Progres> annee(NiveauScolaire n, int etoiles) async {
    SharedPreferences.setMockInitialValues({'surnom_v1': 'Léna'});
    final p = await Progres.charger();
    await p.changerNiveauScolaire('', n, annee: 2026);
    for (final (i, a) in n.lecons(contenu).indexed) {
      if (i % 9 != 8 || etoiles == 3) await p.noter(a.num, etoiles == 3 ? 3 : (etoiles == 2 && i % 5 == 0 ? 3 : etoiles));
    }
    return p;
  }

  void ecran(WidgetTester t, [Size taille = const Size(412, 915)]) {
    t.view
      ..physicalSize = taille
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
  }

  Future<FeteDeClasseState> ouvrir(WidgetTester t, Progres p, NiveauScolaire n, NiveauScolaire? vers, Acte acte) async {
    final a = AnneeFinie(Album(contenu, p), n);
    await t.runAsync(Chanson.charger);
    await t.pumpWidget(RepaintBoundary(key: cadre, child: MaterialApp(key: UniqueKey(), debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: FeteDeClasse(annee: a, vers: vers, prenom: 'Léna', depart: acte))));
    await t.pump();
    return t.state(find.byType(FeteDeClasse));
  }

  Future<void> photo(WidgetTester t, String nom) async {
    final dossier = Platform.environment['CAPTURES'];
    if (dossier == null) return;
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate()) {
        await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
      }
    });
    await t.pump();
    await t.runAsync(() async {
      final img = await (cadre.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 1.5);
      File('$dossier/$nom.png').writeAsBytesSync((await img.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
    });
  }

  test('le métal, les pays, les diplômes et le cadeau suivent les étoiles', () async {
    final p = await annee(NiveauScolaire.cp, 3), a = AnneeFinie(Album(contenu, p), NiveauScolaire.cp);
    expect(a.metal, Metal.or);
    expect(a.combien(Metal.or), a.cartes.length);
    expect(a.pays, isNotEmpty);
    expect(a.diplomes, isNotEmpty);
    expect(AnneeFinie(Album(contenu, await annee(NiveauScolaire.cp, 2)), NiveauScolaire.cp).metal, Metal.argent);
    expect(AnneeFinie(Album(contenu, await annee(NiveauScolaire.cp, 1)), NiveauScolaire.cp).metal, Metal.bronze);
  });

  test('le cadeau entre dans le sac de l\'aventure, une seule fois, et la fête se retrouve', () async {
    final p = await annee(NiveauScolaire.cp, 2);
    await p.feterClasse(NiveauScolaire.cp, NiveauScolaire.ce1);
    Map<String, Object?> sac() => EtatAventure.lire(p.prefs.getString(p.cle(Aventure.cleAventure))).sac;
    expect(sac()['karts'], ['foret']);
    expect(sac()['artefacts'], ['arc-ballons']);
    expect(sac()['baskets'], 1);
    expect((sac()['moteurs']! as Map)['foret'], 3);
    await p.feterClasse(NiveauScolaire.cp, NiveauScolaire.cp);
    expect(sac()['baskets'], 1, reason: 'refaire une classe ne donne pas deux fois le cadeau');
    expect(p.fetesVecues.single.vers, NiveauScolaire.cp);
    for (final n in NiveauScolaire.values) {
      final c = CadeauDeClasse.de(n);
      for (final f in [c.imageKart, c.imageChaussures, c.imageArtefact]) {
        expect(File(f).existsSync(), isTrue, reason: f);
      }
    }
  });

  test('de l\'or partout : la carte cachée de la classe, avec l\'élève choisi, une seule fois', () async {
    final p = await annee(NiveauScolaire.ce2, 3), a = AnneeFinie(Album(contenu, p), NiveauScolaire.ce2);
    expect(a.parfaite, isTrue);
    await Equipe.choisir(p, 'kenji');
    await p.feterClasse(NiveauScolaire.ce2, NiveauScolaire.cm1, parfaite: a.parfaite);
    await Equipe.choisir(p, 'lina');
    await p.feterClasse(NiveauScolaire.ce2, NiveauScolaire.cm1, parfaite: true);
    expect([for (final c in p.cartesCachees) (c.flamme, c.eleve.id)], [(FlammePerfect.ce2, 'kenji')], reason: 'la première gagnée reste');
    expect(Duel(Album(contenu, p)).magiePrete, isTrue);
    await Equipe.choisir(p, 'riko');
    expect(AnneeFinie(Album(contenu, await annee(NiveauScolaire.ce2, 2)), NiveauScolaire.ce2).parfaite, isFalse);
  });

  testWidgets('dix-huit fêtes, chaque acte tient sur un petit téléphone, un grand et une tablette couchée', (t) async {
    for (final n in NiveauScolaire.values) {
      for (final e in [1, 2, 3]) {
        final p = await annee(n, e);
        for (final taille in const [Size(320, 568), Size(412, 915), Size(1180, 820)]) {
          ecran(t, taille);
          for (final x in Acte.values) {
            final a = AnneeFinie(Album(contenu, p), n);
            if ((x == Acte.monde && a.pays.isEmpty) || (x == Acte.ultra && a.ultras.isEmpty) || (x == Acte.perfect && !a.parfaite)) continue;
            await ouvrir(t, p, n, n.suivant, x);
            await t.pump(const Duration(milliseconds: 700));
            await t.pump(const Duration(milliseconds: 2600));
            expect(t.takeException(), isNull, reason: '$n $e $taille $x');
          }
        }
      }
    }
    await t.pumpWidget(const SizedBox());
  }, timeout: const Timeout(Duration(minutes: 9)));

  testWidgets('la fête avance seule, le coffre s\'ouvre au doigt, et finit sur le cahier', (t) async {
    ecran(t);
    final p = await annee(NiveauScolaire.cp, 2), s = await ouvrir(t, p, NiveauScolaire.cp, NiveauScolaire.ce1, Acte.debut);
    expect(s.acte, Acte.debut);
    await t.pump(const Duration(seconds: 6));
    expect(s.acte, Acte.cartes);
    await t.pump(const Duration(seconds: 1));
    while (s.acte != Acte.chanson) {
      await t.tapAt(const Offset(200, 300));
      await t.pump(const Duration(seconds: 1));
    }
    await t.pump(const Duration(seconds: 1));
    await t.tapAt(const Offset(200, 300));
    expect(s.acte, Acte.chanson, reason: 'toucher pendant la chanson envoie un cœur');
    await t.tap(find.byKey(const Key('fete-suite')));
    await t.pump();
    expect(s.acte, Acte.coffre);
    await t.pump(const Duration(seconds: 9));
    expect(s.acte, Acte.coffre, reason: 'le coffre attend l\'enfant');
    await t.tapAt(const Offset(200, 500));
    await t.pump();
    expect(s.acte, Acte.cadeaux);
    await t.pump(const Duration(seconds: 8));
    await t.pump(const Duration(seconds: 7));
    expect(s.acte, Acte.livre);
    expect(find.byKey(const Key('fete-livre')), findsOneWidget);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('animations coupées : un bouton fait passer chaque acte', (t) async {
    Anim.actives = false;
    addTearDown(() => Anim.actives = true);
    ecran(t);
    final p = await annee(NiveauScolaire.cm2, 1), s = await ouvrir(t, p, NiveauScolaire.cm2, NiveauScolaire.sixieme, Acte.debut);
    for (var i = 0; i < 12 && s.acte != Acte.coffre; i++) {
      await t.tap(find.byKey(const Key('fete-suite')));
      await t.pump(const Duration(milliseconds: 100));
    }
    expect(s.acte, Acte.coffre);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('captures', (t) async {
    ecran(t);
    final p = await annee(NiveauScolaire.cp, 3);
    for (final (x, ms) in const [(Acte.debut, 3000), (Acte.cartes, 700), (Acte.cartes, 6000), (Acte.monde, 3200), (Acte.diplomes, 4200), (Acte.riko, 2500), (Acte.profs, 9000), (Acte.chanson, 36000), (Acte.chanson, 102000), (Acte.coffre, 2000), (Acte.cadeaux, 4500), (Acte.perfect, 4200), (Acte.perfect, 6300), (Acte.perfect, 11500), (Acte.bienvenue, 1200), (Acte.bienvenue, 4000), (Acte.livre, 2500)]) {
      await ouvrir(t, p, NiveauScolaire.cp, NiveauScolaire.ce1, x);
      await t.pump(const Duration(milliseconds: 100));
      await t.pump(Duration(milliseconds: ms));
      await photo(t, 'fete-${x.index.toString().padLeft(2, '0')}-${x.name}-$ms');
    }
    for (final n in NiveauScolaire.values) {
      for (final e in [1, 2, 3]) {
        final q = await annee(n, e);
        await ouvrir(t, q, n, n.suivant, Acte.cartes);
        await t.pump(const Duration(milliseconds: 100));
        await t.pump(const Duration(milliseconds: 1050));
        await photo(t, '18-${n.name}-$e');
      }
    }
    await t.pumpWidget(const SizedBox());
  }, skip: !Platform.environment.containsKey('CAPTURES'), timeout: const Timeout(Duration(minutes: 9)));
}
