// Les jours de fête : leurs dates, les réglages, l'accueil déguisé, et le Noël de Riko. Captures : CAPTURES=<dossier> flutter test test/fetes_test.dart
import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:crypto/crypto.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/data/paquets.dart';
import 'package:renardeau/data/cahiers.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/app/rappels.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/anniversaire.dart';
import 'package:renardeau/data/fetes.dart';
import 'package:renardeau/data/personnages.dart';
import 'package:renardeau/data/saisons.dart';
import 'package:renardeau/data/noel.dart';
import 'package:renardeau/data/passage.dart';
import 'package:renardeau/data/perfection.dart';
import 'package:renardeau/ecrans/carnets.dart';
import 'package:renardeau/ecrans/anniversaire.dart';
import 'package:renardeau/ecrans/cahier.dart';
import 'package:renardeau/ecrans/saison.dart';
import 'package:renardeau/ecrans/theme_fete.dart';
import 'package:renardeau/ecrans/fetes.dart';
import 'package:renardeau/ecrans/jeu_cartes.dart';
import 'package:renardeau/ecrans/noel.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/carte_noel.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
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
    Anim.actives = Voix.disponible = SceneWeb.actif = Rappels.actif = false;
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
  setUp(() {
    Fetes.actives = true;
    Fetes.apercu.value = null;
  });
  tearDown(() => Progres.maintenant = horloge);

  Future<Progres> enfant([Map<String, Object> plus = const {}, NiveauScolaire? n = NiveauScolaire.ce2]) async {
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'surnom_v1': 'Léna', ...plus});
    final p = await Progres.charger();
    if (n != null) await p.changerNiveauScolaire('', n, annee: 2026);
    for (final a in contenu.activites.where((a) => a.ageMin == (n ?? NiveauScolaire.ce2).age).take(20)) {
      await p.noter(a.num, 3);
    }
    return p;
  }

  void ecran(WidgetTester t, [Size taille = const Size(412, 915)]) {
    t.view
      ..physicalSize = taille
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
  }

  Widget page(Widget w) => RepaintBoundary(key: cadre, child: MaterialApp(key: UniqueKey(), debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: w));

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
      final img = await (cadre.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
      File('$dossier/$nom.png').writeAsBytesSync((await img.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
    });
  }

  test('les dates qui bougent', () {
    expect(Calendrier.paques(2027), DateTime(2027, 3, 28));
    expect(Calendrier.paques(2028), DateTime(2028, 4, 16));
    expect(Calendrier.paques(2030), DateTime(2030, 4, 21));
    expect(Calendrier.feteDesMeres(2027), DateTime(2027, 5, 30));
    expect(Calendrier.feteDesMeres(2026), DateTime(2026, 5, 31));
    expect(Calendrier.feteDesMeres(2028), DateTime(2028, 5, 28));
    expect(Calendrier.feteDesMeres(2023), DateTime(2023, 6, 4), reason: 'le 28 mai 2023 était la Pentecôte');
    expect(Fete.peres.jour(2027), DateTime(2027, 6, 20));
    expect(Fete.grandsMeres.jour(2027), DateTime(2027, 3, 7));
    expect(Fete.grandsPeres.jour(2027), DateTime(2027, 10, 3));
    expect(Calendrier.dernierJour(2027), DateTime(2027, 7, 2));
    expect(Calendrier.dernierJour(2029), DateTime(2029, 7, 6));
    expect(Calendrier.rentree(2027), DateTime(2027, 9, 2));
    for (var a = 2026; a < 2045; a++) {
      for (final (i, f) in Fete.values.indexed) {
        // les saisons remplissent les jours sans fête ; l'anniversaire tombe n'importe quand
        for (final g in Fete.values.skip(i + 1).where((g) => !g.saison && !f.saison && f != Fete.anniversaire)) {
          final (a1, b1) = f.periode(a);
          final (a2, b2) = g.periode(a);
          expect(b1.isBefore(a2) || b2.isBefore(a1), isTrue, reason: '$f et $g en $a');
        }
        expect(File(f.image).existsSync() && File(f.fond).existsSync() && File(f.riko).existsSync() && File('assets/voix/${f.voix}.mp3').existsSync(), isTrue, reason: f.name);
      }
    }
  });

  test('le parent éteint une fête ; l\'aperçu la montre un autre jour', () async {
    final p = await enfant();
    Progres.maintenant = () => DateTime(2026, 12, 10, 9);
    expect(p.feteDuJour, Fete.noel);
    await p.allumerFete(Fete.noel, false);
    expect(p.feteDuJour, Fete.automne, reason: 'la saison reste');
    expect(p.carteNoelAOuvrir, isFalse);
    Fetes.apercu.value = Fete.paques;
    expect(p.feteDuJour, Fete.paques);
    Fetes.apercu.value = null;
    Progres.maintenant = () => DateTime(2027, 2, 10);
    expect(p.feteDuJour, Fete.hiver);
  });

  test('la carte de Noël s\'ouvre le 25, une fois par an, avec le pouvoir de la classe', () async {
    final p = await enfant();
    Progres.maintenant = () => DateTime(2026, 12, 24, 23, 59);
    expect((p.carteNoelAOuvrir, p.spectacleNoelAVoir), (false, true));
    Progres.maintenant = () => DateTime(2026, 12, 25, 0, 1);
    expect(p.carteNoelAOuvrir, isTrue);
    expect(await p.ouvrirCarteNoel(), PouvoirNoel.ce2);
    expect((p.carteNoel, p.carteNoelAOuvrir), (PouvoirNoel.ce2, false));
    Progres.maintenant = () => DateTime(2027, 1, 3);
    expect(p.carteNoelAOuvrir, isFalse);
    Progres.maintenant = () => DateTime(2027, 12, 26);
    expect(p.carteNoelAOuvrir, isTrue);
    for (final x in PouvoirNoel.values) {
      expect(File(x.image).existsSync() && File('assets/voix/${x.clip}.mp3').existsSync(), isTrue, reason: x.name);
    }
  });

  test('chaque pouvoir de Noël change la manche, une fois par duel', () async {
    Progres.maintenant = () => DateTime(2026, 12, 25);
    for (final n in NiveauScolaire.values) {
      final p = await enfant(const {}, n);
      final x = await p.ouvrirCarteNoel();
      final vus = <String>{};
      for (var g = 0; g < 60; g++) {
        final d = Duel(Album(contenu, p), hasard: Random(g)), c = d.main.first, face = d.enFace, f = Force.values[g % 3], a = c.contre(face, f), b = face.contre(c, f);
        final r = d.jouer(c, f, avecNoel: true);
        expect(d.noelPret, isFalse);
        switch (x) {
          case PouvoirNoel.cp:
            expect(d.lui, 0, reason: 'il protège');
          case PouvoirNoel.ce1:
            expect(d.points.$1, a + 20);
          case PouvoirNoel.ce2:
            expect(r != 0, isTrue, reason: 'plus d\'égalité');
          case PouvoirNoel.cm1:
            if (r > 0) expect(d.moi, 2);
          case PouvoirNoel.cm2:
            expect(d.points, b > a ? (b, a) : (a, b));
          case PouvoirNoel.sixieme:
            expect((d.points.$1, d.lui), (a + 30, 0));
        }
        vus.add('$r');
      }
      expect(vus, isNotEmpty);
    }
  });

  test('la notification du 25 décembre : un message par enfant, seulement si le parent l\'a allumée', () async {
    final p = await enfant();
    final d = DateTime(2026, 12, 1);
    expect(Rappels.programmeNoel(p, d), isEmpty);
    await p.changerRappelFetes(true);
    final l = Rappels.programmeNoel(p, d);
    expect(l.single.$2, DateTime(2026, 12, 25, 9));
    expect(l.single.$3.titre, contains('Léna'));
    expect(l.single.$3.texte, contains('Grelot magique'));
    expect(Rappels.programmeNoel(p, DateTime(2026, 12, 25, 10)).single.$2.year, 2027);
    await p.allumerFete(Fete.noel, false);
    expect(Rappels.programmeNoel(p, d), isEmpty);
  });

  testWidgets('l\'accueil se déguise à chaque fête et à chaque saison, sur trois tailles d\'écran', (t) async {
    for (final f in Fete.values) {
      final p = await enfant();
      if (f == Fete.anniversaire) await p.changerNaissance('', (mois: 4, jour: 14));
      final j = f.saison ? f.periode(2027).$1.add(const Duration(days: 20)) : f.jour(2027);
      Progres.maintenant = () => DateTime(j.year, j.month, j.day, 10);
      for (final (nom, taille) in const [('', Size(412, 915)), ('-petit', Size(320, 568)), ('-tablette', Size(1180, 820))]) {
        ecran(t, taille);
        await t.pumpWidget(RepaintBoundary(key: cadre, child: RenardeauApp(key: UniqueKey(), contenu: contenu, progres: p)));
        await t.pump(const Duration(milliseconds: 400));
        await t.pump(const Duration(milliseconds: 400));
        expect(p.feteDuJour, f);
        expect(find.byKey(Key('banniere-${f.name}')), f.saison ? findsNothing : findsOneWidget);
        if (nom.isEmpty) expect(find.byKey(const Key('ma-saison-accueil')), findsOneWidget, reason: '$f $taille');
        expect(t.takeException(), isNull, reason: '$f $taille');
        if (nom != '-petit') await photo(t, 'fete-${f.name}$nom');
      }
    }
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('sans fête, pas de grande bannière : juste la saison, et la question de l\'anniversaire', (t) async {
    ecran(t);
    Progres.maintenant = () => DateTime(2027, 2, 10);
    final p = await enfant();
    await t.pumpWidget(RenardeauApp(contenu: contenu, progres: p));
    await t.pump(const Duration(milliseconds: 400));
    expect(find.byWidgetPredicate((w) => w.key.toString().contains('banniere')), findsNothing);
    expect(find.byKey(const Key('ma-saison-accueil')), findsOneWidget);
    await t.ensureVisible(find.byKey(const Key('dire-anniversaire')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('dire-anniversaire')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('mois-2')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('jour-29')), findsOneWidget);
    expect(find.byKey(const Key('jour-30')), findsNothing);
    await t.ensureVisible(find.byKey(const Key('jour-10')));
    await t.tap(find.byKey(const Key('jour-10')));
    await t.pumpAndSettle();
    await t.ensureVisible(find.byKey(const Key('date-choisie')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('date-choisie')));
    await t.pumpAndSettle();
    expect(p.naissance, (mois: 2, jour: 10));
    expect(find.byKey(const Key('dire-anniversaire')), findsNothing);
    expect(find.byKey(const Key('banniere-anniversaire')), findsOneWidget, reason: 'c\'est aujourd\'hui');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('Parents : allumer, éteindre, voir un aperçu', (t) async {
    ecran(t);
    Progres.maintenant = () => DateTime(2026, 12, 10);
    final p = await enfant();
    await t.pumpWidget(page(EcranFetes(contenu: contenu, progres: p)));
    await t.pumpAndSettle();
    await photo(t, 'parents-fetes');
    await t.scrollUntilVisible(find.byKey(const Key('fete-noel')), 200);
    await t.ensureVisible(find.byKey(const Key('fete-noel')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('fete-noel')));
    await t.pumpAndSettle();
    expect(p.feteAllumee(Fete.noel), isFalse);
    await t.scrollUntilVisible(find.byKey(const Key('apercu-grandsMeres')), 200);
    await t.ensureVisible(find.byKey(const Key('apercu-grandsMeres')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('apercu-grandsMeres')));
    await t.pump();
    expect(Fetes.apercu.value, Fete.grandsMeres);
    Fetes.apercu.value = null;
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('le spectacle de Noël, puis la carte : emballée avant le 25, ouverte le jour J', (t) async {
    Anim.actives = true;
    addTearDown(() => Anim.actives = false);
    for (final (jour, taille) in const [(20, Size(412, 915)), (25, Size(412, 915)), (25, Size(320, 568)), (25, Size(1180, 820))]) {
      ecran(t, taille);
      Progres.maintenant = () => DateTime(2026, 12, jour, 10);
      final p = await enfant();
      await t.runAsync(Chanson.noel);
      var fini = false;
      await t.pumpWidget(page(EcranNoel(progres: p, onFini: () => fini = true)));
      await t.pump(const Duration(milliseconds: 100));
      await t.pump(const Duration(milliseconds: 3000));
      final n = '$jour-${taille.width.round()}';
      await photo(t, 'noel-$n-1');
      await t.tap(find.byKey(const Key('noel-suite')));
      await t.pump();
      await t.pump(const Duration(milliseconds: 100));
      await t.pump(const Duration(seconds: 38));
      await photo(t, 'noel-$n-2');
      await t.pump(const Duration(seconds: 65));
      await photo(t, 'noel-$n-3');
      await t.tap(find.byKey(const Key('noel-suite')));
      await t.pump();
      await t.pump(const Duration(milliseconds: 1500));
      await photo(t, 'noel-$n-4');
      expect(t.takeException(), isNull, reason: n);
      if (jour == 25) {
        await t.tap(find.byKey(const Key('ouvrir-carte')));
        await t.pump();
        await t.pump(const Duration(milliseconds: 100));
        await t.pump(const Duration(milliseconds: 2500));
        expect(find.byType(CarteNoel), findsOneWidget);
        expect(p.carteNoel, PouvoirNoel.ce2);
        await photo(t, 'noel-$n-5');
      } else {
        await t.tap(find.byKey(const Key('carte-noel')));
        await t.pump();
        expect(p.carteNoel, isNull);
      }
      expect(t.takeException(), isNull, reason: n);
      await t.tap(find.byKey(const Key('noel-fini')));
      expect(fini, isTrue);
      await t.pumpWidget(const SizedBox());
    }
  });

  testWidgets('les cartes secrètes et la carte de Noël, dans le jeu des cartes ; le cahier dans « Mes livres »', (t) async {
    ecran(t);
    Progres.maintenant = () => DateTime(2026, 12, 25);
    final p = await enfant();
    await p.ouvrirCarteNoel();
    await p.gagnerCarteSecrete(NiveauScolaire.cp);
    await t.pumpWidget(page(EcranJeuCartes(contenu: contenu, progres: p)));
    await t.pump(const Duration(milliseconds: 300));
    expect(find.byType(CarteNoel), findsOneWidget);
    await t.scrollUntilVisible(find.byKey(const Key('cartes-secretes')), 200, scrollable: find.byType(Scrollable).first);
    await t.pump();
    await photo(t, 'cartes-secretes');
    await t.pumpWidget(page(EcranCarnets(contenu: contenu, progres: p)));
    await t.pump(const Duration(milliseconds: 300));
    expect(find.byKey(const Key('cahier-vacances')), findsOneWidget);
    await photo(t, 'mes-livres');
    await t.pumpWidget(page(EcranCahier(progres: p, niveau: NiveauScolaire.ce2, contenu: contenu)));
    await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 300)));
    await t.pump(const Duration(milliseconds: 300));
    expect(t.takeException(), isNull);
    await photo(t, 'cahier-1');
    await t.pumpWidget(page(Center(child: AspectRatio(aspectRatio: 595 / 842, child: FittedBox(child: SizedBox(width: 595, height: 842, child: PageBilan(annee: AnneeFinie(Album(contenu, p), NiveauScolaire.ce2))))))));
    await t.pump();
    expect(t.takeException(), isNull);
    await photo(t, 'cahier-bilan');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('les pages de l\'enfant et des parents : cartes secrètes gagnées ou grises, résultats par matière', (t) async {
    ecran(t);
    final p = await enfant();
    await p.gagnerCarteSecrete(NiveauScolaire.cp);
    await p.gagnerCarteSecrete(NiveauScolaire.ce2);
    for (final n in NiveauScolaire.values) {
      final a = AnneeFinie(Album(contenu, p), n);
      final r = resultatsDe(a);
      expect(r.fold(0, (x, y) => x + y.total), a.lecons.length, reason: n.name);
      expect(r.fold(0, (x, y) => x + y.etoiles), a.etoiles);
      for (final (nom, w) in [('cartes', PageCartes(annee: a) as Widget), ('resultats', PageResultats(annee: a) as Widget)]) {
        await t.pumpWidget(page(Center(child: AspectRatio(aspectRatio: 595 / 842, child: FittedBox(child: SizedBox(width: 595, height: 842, child: w))))));
        await t.pump();
        expect(t.takeException(), isNull, reason: '$nom ${n.name}');
        if (nom == 'cartes') expect(find.byIcon(Icons.lock_rounded), findsNWidgets({for (final f in FlammePerfect.values) if (f.niveau.index <= n.index || f == FlammePerfect.sixieme) f}.length - p.cartesCachees.where((c) => c.flamme.niveau.index <= n.index).length));
        if (n == NiveauScolaire.cp || n == NiveauScolaire.ce2 || n == NiveauScolaire.sixieme) await photo(t, 'cahier-$nom-${n.name}');
      }
    }
    expect([for (final n in NiveauScolaire.values) CahierVacances(n).passage], ['du CP au CE1', 'du CE1 au CE2', 'du CE2 au CM1', 'du CM1 au CM2', 'du CM2 à la 6e', 'de la 6e à la 5e']);
    // Sans connexion : on le dit, et on peut réessayer.
    final dossier = Directory.systemTemp.createTempSync('cahiers');
    addTearDown(() {
      dossier.deleteSync(recursive: true);
      VideothequeSite.instance = VideothequeSite();
      Paquets.oublier();
    });
    VideothequeSite.instance = VideothequeSite(dossier: () => Future.error(const SocketException('hors ligne')));
    await t.pumpWidget(page(EcranCahier(progres: p, niveau: NiveauScolaire.ce2, contenu: contenu)));
    for (var i = 0; i < 4; i++) {
      await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 120)));
      await t.pump(const Duration(milliseconds: 100));
    }
    expect(find.byKey(const Key('cahier-reessayer')), findsOneWidget);
    await photo(t, 'cahier-attente');
    // Les paquets du dépôt sont ceux du catalogue ; rangés dans le téléphone, ils s'ouvrent sans connexion.
    final catalogue = jsonDecode(File('assets/data/paquets.json').readAsStringSync()) as Map<String, dynamic>;
    expect(catalogue['site'], matches(RegExp(r'^https://raw\.githubusercontent\.com/braindcode1/App-flutter-renardo/[0-9a-f]{40}/en-ligne/$')));
    Directory('${dossier.path}/videos-cours').createSync();
    for (final MapEntry(:key, :value) in (catalogue['paquets'] as Map<String, dynamic>).entries) {
      final f = File('en-ligne/$key.livre'), images = (value['images'] as List).cast<int>();
      expect(f.lengthSync(), value['taille'], reason: key);
      expect('${sha256.convert(f.readAsBytesSync())}', value['sha256'], reason: key);
      expect(images.fold(0, (a, b) => a + b), value['taille'], reason: key);
      expect(images.length, key.startsWith('perfect-') ? 6 : (key.startsWith('cahier-parents-') ? greaterThan(9) : greaterThan(54)), reason: key);
      f.copySync('${dossier.path}/videos-cours/$key-${(value['sha256'] as String).substring(0, 12)}.mp4');
    }
    for (final n in NiveauScolaire.values) {
      for (final parents in const [false, true]) {
        final c = CahierVacances(n, parents: parents);
        expect(catalogue['paquets'], contains(c.paquet));
        expect(File(c.couverture).existsSync(), isTrue);
      }
    }
    expect(eleves.where((e) => e.fille), hasLength(14));
    for (final f in FlammePerfect.values) {
      expect(File(f.chateau).existsSync(), isTrue, reason: f.name);
      expect([for (final e in eleves.take(2)) f.titre(e)], [f.princesse, f.nom], reason: 'Lina, princesse ; Noé, flamme');
    }
    for (final e in eleves) {
      expect(catalogue['paquets'], contains(FlammePerfect.paquet(e.id)));
    }
    // Lu pour de vrai, empreinte comprise, hors de l'horloge des essais.
    final lues = await t.runAsync(() {
      VideothequeSite.instance = VideothequeSite(dossier: () async => dossier);
      return Paquets.ouvrir(const CahierVacances(NiveauScolaire.ce2).paquet);
    });
    expect(lues, hasLength(56));
    await t.runAsync(() => Paquets.ouvrir(FlammePerfect.paquet(Perfection.eleveChoisi.id)));
    await t.tap(find.byKey(const Key('cahier-reessayer')));
    for (var i = 0; i < 12 && find.byKey(const Key('cahier-pages')).evaluate().isEmpty; i++) {
      await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 250)));
      await t.pump(const Duration(milliseconds: 100));
    }
    expect(find.byKey(const Key('cahier-pages')), findsOneWidget);
    expect(find.text('Page 1 sur 58'), findsOneWidget);
    await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 400)));
    await t.pump(const Duration(milliseconds: 100));
    expect(t.takeException(), isNull);
    await photo(t, 'cahier-parents');
    await t.pumpWidget(const SizedBox());
  });

  test('l\'anniversaire : du jour J à la veille du thème suivant ; le personnage remplace Riko, la carte le fait grandir', () async {
    final p = await enfant();
    await p.changerNaissance('', (mois: 11, jour: 20));
    Progres.maintenant = () => DateTime(2026, 11, 19, 12);
    Equipe.lire(p);
    expect((p.feteDuJour, Equipe.guide.value, p.carteFeteAOuvrir(Fete.anniversaire)), (Fete.automne, 'riko', false));
    Progres.maintenant = () => DateTime(2026, 11, 20, 12);
    Equipe.lire(p);
    expect((p.feteDuJour, p.themeAVoir, p.carteFeteAOuvrir(Fete.anniversaire)), (Fete.anniversaire, Fete.anniversaire, true));
    expect(Equipe.estEleve(Equipe.guide.value), isTrue, reason: 'l\'enfant est à la place de Riko');
    final avant = Equipe.classeAvatar.value;
    final c = await p.ouvrirCarteDeClasse(Fete.anniversaire, 'lina');
    expect((c.pouvoir, c.eleve), (PouvoirAnniversaire.ce2, 'lina'));
    expect((p.carteDe(Fete.anniversaire)?.eleve, p.carteDeDuel?.nom), ('lina', PouvoirAnniversaire.ce2.nom));
    Equipe.lire(p);
    expect(Equipe.classeAvatar.value, avant + .5);
    Progres.maintenant = () => DateTime(2026, 11, 30, 12);
    expect(p.feteDuJour, Fete.anniversaire, reason: 'jusqu\'au prochain thème');
    Progres.maintenant = () => DateTime(2026, 12, 2, 12);
    Equipe.lire(p);
    expect((p.feteDuJour, Equipe.guide.value), (Fete.noel, 'riko'));
    for (final x in PouvoirAnniversaire.values) {
      expect(File(x.image).existsSync() && File('assets/voix/${x.clip}.mp3').existsSync(), isTrue, reason: x.name);
    }
    for (final v in const ['saison-bilan', 'saison-objectifs', 'fete-carte', 'anniversaire-grandi', 'anniversaire-date']) {
      expect(File('assets/voix/$v.mp3').existsSync(), isTrue, reason: v);
    }
    // Né un 29 février : fêté le 28 les autres années.
    await p.changerNaissance('', (mois: 2, jour: 29));
    Progres.maintenant = () => DateTime(2027, 2, 28, 12);
    expect(p.feteDuJour, Fete.anniversaire);
  });

  test('la saison : trois objectifs, la carte monte de métal, puis le bilan au changement', () async {
    Progres.maintenant = () => DateTime(2026, 7, 10, 12);
    final p = await enfant();
    Progres.maintenant = () => DateTime(2027, 1, 20, 12);
    final s = p.saison;
    expect((s.fete, p.carteSaisonAOuvrir(s)), (Fete.hiver, false));
    for (var i = 0; i < ObjectifSaison.jeux.but; i++) {
      await p.noterSaison('jeu:test$i');
    }
    expect(p.bilanDe(s).reussis, 1);
    expect(p.carteSaisonAOuvrir(s), isTrue);
    expect((await p.ouvrirCarteFete(s.fete, s.annee)).metal, Metal.bronze);
    expect(p.carteSaisonAOuvrir(s), isFalse);
    Progres.maintenant = () => s.suivante.debut.add(const Duration(hours: 12));
    expect(p.bilanAVoir?.id, s.id);
    expect(p.bilanDe(s).reussis, 1, reason: 'le bilan garde tout');
    await p.voirBilan(p.bilanAVoir!);
    expect(p.bilanAVoir, isNull);
  });

  testWidgets('chaque thème a son ouverture, sa carte ou ses objectifs', (t) async {
    for (final f in Fete.values.where((f) => f != Fete.noel && f != Fete.anniversaire && f != Fete.rentree)) {
      for (final (nom, taille) in const [('', Size(412, 915)), ('-petit', Size(320, 568)), ('-tablette', Size(1180, 820))]) {
        final p = await enfant();
        final j = f.saison ? f.periode(2027).$1.add(const Duration(days: 20)) : f.jour(2027);
        Progres.maintenant = () => DateTime(j.year, j.month, j.day, 10);
        expect((p.feteDuJour, p.themeAVoir), (f, f));
        ecran(t, taille);
        var fini = false;
        await t.pumpWidget(page(EcranTheme(progres: p, fete: f, onFini: () => fini = true)));
        await t.pump(const Duration(milliseconds: 600));
        expect(t.takeException(), isNull, reason: '$f $taille');
        if (nom.isEmpty || f == Fete.nouvelAn) await photo(t, 'theme-${f.name}$nom-1');
        await t.tap(find.byKey(const Key('theme-suite')));
        await t.pumpAndSettle();
        if (!f.saison) {
          if (nom.isEmpty && f == Fete.nouvelAn) await photo(t, 'theme-${f.name}-2');
          await t.tap(find.byKey(const Key('carte-a-ouvrir')));
          await t.pumpAndSettle();
          expect(p.carteDe(f), isNotNull, reason: f.name);
        }
        expect(t.takeException(), isNull, reason: '$f $taille');
        if (nom.isEmpty) await photo(t, 'theme-${f.name}-3');
        await t.tap(find.byKey(const Key('theme-fini')));
        expect(fini, isTrue);
      }
    }
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('le spectacle d\'anniversaire : la chanson, le cadeau, la carte de chaque classe, le personnage grandit', (t) async {
    for (final (n, taille) in [for (final n in NiveauScolaire.values) (n, const Size(412, 915)), (NiveauScolaire.ce2, const Size(320, 568)), (NiveauScolaire.ce2, const Size(1180, 820))]) {
      final petit = taille.width == 412 ? '' : '-${taille.width.round()}', photos = n == NiveauScolaire.ce2;
      Progres.maintenant = () => DateTime(2027, 4, 14, 10);
      final p = await enfant(const {}, n);
      await p.changerNaissance('', (mois: 4, jour: 14));
      ecran(t, taille);
      await t.runAsync(() => Chanson.de(Fete.anniversaire));
      var fini = false;
      await t.pumpWidget(page(EcranAnniversaire(progres: p, onFini: () => fini = true)));
      await t.pump(const Duration(milliseconds: 600));
      if (photos) await photo(t, 'anniv$petit-1');
      await t.tap(find.byKey(const Key('anniversaire-chanson')));
      await t.pump();
      await t.pump(const Duration(milliseconds: 100));
      expect(t.takeException(), isNull, reason: '$n $taille');
      await t.pump(const Duration(seconds: 26));
      if (photos) await photo(t, 'anniv$petit-2');
      await t.tap(find.byKey(const Key('passer-chanson')));
      await t.pumpAndSettle();
      if (photos) await photo(t, 'anniv$petit-3');
      await t.tap(find.byKey(const Key('carte-a-ouvrir')));
      await t.pumpAndSettle();
      expect(p.carteDe(Fete.anniversaire)?.pouvoir, PouvoirAnniversaire.de(n));
      expect(t.takeException(), isNull, reason: '$n $taille');
      await photo(t, 'anniv$petit-4-${n.name}');
      await t.tap(find.byKey(const Key('anniversaire-grandir')));
      await t.pumpAndSettle();
      if (photos) await photo(t, 'anniv$petit-5');
      expect(t.takeException(), isNull, reason: '$n $taille');
      await t.tap(find.byKey(const Key('anniversaire-fini')));
      expect(fini, isTrue);
      await t.pumpWidget(const SizedBox());
    }
  });

  testWidgets('la rentrée : le thème, la carte de chaque classe et son pouvoir, le personnage a grandi', (t) async {
    for (final (n, taille) in [for (final n in NiveauScolaire.values) (n, const Size(412, 915)), (NiveauScolaire.ce2, const Size(320, 568)), (NiveauScolaire.ce2, const Size(1180, 820))]) {
      final petit = taille.width == 412 ? '' : '-${taille.width.round()}', photos = n == NiveauScolaire.ce2;
      Progres.maintenant = () => DateTime(2027, 9, 2, 10);
      final p = await enfant(const {}, n);
      expect((p.feteDuJour, p.themeAVoir, p.carteFeteAOuvrir(Fete.rentree)), (Fete.rentree, Fete.rentree, true));
      ecran(t, taille);
      if (Chanson.existe(Fete.rentree)) await t.runAsync(() => Chanson.de(Fete.rentree));
      var fini = false;
      await t.pumpWidget(page(EcranTheme.pour(Fete.rentree, p, () => fini = true)));
      await t.pump(const Duration(milliseconds: 600));
      if (photos) await photo(t, 'rentree$petit-1');
      if (Chanson.existe(Fete.rentree)) {
        await t.tap(find.byKey(const Key('anniversaire-chanson')));
        await t.pump(const Duration(seconds: 1));
        await t.tap(find.byKey(const Key('passer-chanson')));
      } else {
        await t.tap(find.byKey(const Key('anniversaire-suite')));
      }
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('carte-a-ouvrir')));
      await t.pumpAndSettle();
      final c = p.carteDe(Fete.rentree)!;
      expect((c.pouvoir, c.eleve == null, File(c.pouvoir!.image).existsSync() && File('assets/voix/${c.pouvoir!.clip}.mp3').existsSync()), (PouvoirRentree.de(n), false, true));
      expect((p.carteDeDuel?.nom, p.carteDeDuel?.etiquette), (PouvoirRentree.de(n).nom, 'Carte de la rentrée'), reason: 'elle se joue dans les duels');
      expect(t.takeException(), isNull, reason: '$n $taille');
      await photo(t, 'rentree$petit-4-${n.name}');
      await t.tap(find.byKey(const Key('anniversaire-grandir')));
      await t.pumpAndSettle();
      if (photos) await photo(t, 'rentree$petit-5');
      expect(t.takeException(), isNull, reason: '$n $taille');
      expect(p.bonusCroissance, 0, reason: 'sa classe l\'a déjà fait grandir');
      await t.tap(find.byKey(const Key('anniversaire-fini')));
      expect(fini, isTrue);
      await t.pumpWidget(const SizedBox());
    }
  });

  testWidgets('« Ma saison » et le bilan', (t) async {
    for (final (nom, taille) in const [('', Size(412, 2300)), ('-petit', Size(320, 568)), ('-tablette', Size(1180, 820))]) {
      ecran(t, taille);
      Progres.maintenant = () => DateTime(2027, 1, 1, 12);
      final p = await enfant();
      await p.ouvrirCarteFete(Fete.nouvelAn, Fete.nouvelAn.edition(Progres.maintenant())!);
      Progres.maintenant = () => DateTime(2027, 1, 20, 12);
      for (var i = 0; i < ObjectifSaison.jeux.but; i++) {
        await p.noterSaison('jeu:test$i');
      }
      for (var i = 0; i < 9; i++) {
        await p.noterSaison('lecon:$i');
      }
      final s = p.saison;
      await p.ouvrirCarteFete(s.fete, s.annee);
      await t.pumpWidget(page(EcranSaison(progres: p)));
      await t.pumpAndSettle();
      expect(t.takeException(), isNull, reason: '$taille');
      if (nom.isEmpty) await photo(t, 'ma-saison');
      Progres.maintenant = () => s.suivante.debut.add(const Duration(hours: 12));
      var fini = false;
      await t.pumpWidget(page(EcranSaison(progres: p, finie: p.bilanAVoir, onFini: () => fini = true)));
      await t.pumpAndSettle();
      if (nom.isEmpty) await photo(t, 'bilan-saison');
      await t.scrollUntilVisible(find.byKey(const Key('bilan-fini')), 200, scrollable: find.byType(Scrollable).first);
      await t.pumpAndSettle();
      expect(t.takeException(), isNull, reason: '$taille');
      await t.tap(find.byKey(const Key('bilan-fini')));
      expect(fini, isTrue);
    }
    await t.pumpWidget(const SizedBox());
  });

  test('chaque fête a sa musique, et elle ne remplace que celle de l\'accueil', () {
    for (final f in Fete.values) {
      final m = File('assets/${f.musique}');
      expect(m.existsSync(), isTrue, reason: f.name);
      expect(m.lengthSync(), inInclusiveRange(150000, 600000), reason: f.name);
    }
    // sans attendre le lecteur : ce qu'on entend change tout de suite, et la file peut venir de l'horloge d'un test d'écran
    final m = Musique.instance;
    addTearDown(() {
      m.habiller(null);
      m.changer(Musique.accueil);
    });
    m.changer(Musique.accueil);
    m.habiller(Fete.noel.musique);
    expect(m.entendue, 'musique/fetes/noel.mp3');
    m.changer('musique/reflexion.mp3');
    expect(m.entendue, 'musique/reflexion.mp3'); // un jeu garde sa boucle
    m.changer(null);
    expect(m.entendue, isNull); // un clip : silence
    m.changer(Musique.accueil);
    m.habiller(null);
    expect(m.entendue, Musique.accueil);
  });

  testWidgets('la musique de l\'application suit la date, les réglages et l\'aperçu', (t) async {
    ecran(t);
    addTearDown(() {
      Musique.instance.habiller(null);
    });
    Progres.maintenant = () => DateTime(2027, 3, 28, 10); // Pâques
    final p = await enfant();
    await t.pumpWidget(MaterialApp(home: Demarrage(contenu: contenu, progres: p)));
    await t.pump();
    expect(Musique.instance.theme, Fete.paques.musique);
    await p.allumerFete(Fete.paques, false);
    await t.pump();
    expect(Musique.instance.theme, Fete.printemps.musique); // Pâques coupé : le printemps continue
    Fetes.apercu.value = Fete.noel;
    await t.pump();
    expect(Musique.instance.theme, Fete.noel.musique);
    Fetes.apercu.value = null;
    await t.pump();
    expect(Musique.instance.theme, Fete.printemps.musique);
    await t.pumpWidget(const SizedBox());
    await t.pump(const Duration(seconds: 1));
  });
}
