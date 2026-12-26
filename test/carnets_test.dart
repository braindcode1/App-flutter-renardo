import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pdf/pdf.dart' show TtfParser;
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
import 'package:renardeau/ecrans/jeu_cartes.dart';
import 'package:renardeau/ecrans/livre_cartes.dart';
import 'package:renardeau/ecrans/onboarding.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_collection.dart';
import 'package:renardeau/widgets/carte_ultra.dart';
import 'package:renardeau/widgets/pages_livre.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  setUpAll(() async {
    for (final (f, l) in const [('Baloo2', [600, 700, 800]), ('Nunito', [400, 600, 700, 800])]) {
      final police = FontLoader(f);
      for (final p in l) {
        police.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f-$p.ttf').readAsBytesSync())));
      }
      await police.load();
    }
    Voix.disponible = false;
    Renardeau3D.actif = false;
    SceneWeb.actif = false;
    String lire(String f) => File(f).readAsStringSync();
    contenu = Contenu.depuisJson(lire('assets/data/ia-enfants.json'));
    Album.catalogue = jsonDecode(lire('assets/data/cartes.json')) as Map<String, dynamic>;
    lireKits(lire('assets/data/kits.json'));
    Monde.lire(lire('assets/data/monde.json'), lire('assets/data/contours.json'));
    CarteDevoir.lire(lire('assets/data/cartes-devoirs.json'));
  });
  setUp(() => Anim.actives = false);

  Future<Progres> avec([Map<String, Object> v = const {}]) {
    SharedPreferences.setMockInitialValues(v);
    return Progres.charger();
  }

  final desClasses = [for (final c in classes) if (c.age != null) c];

  test('les deux carnets ont les mêmes pages, et seul celui du parent a les réponses', () async {
    final album = Album(contenu, await avec());
    final vues = <int>{};
    for (final c in desClasses) {
      final eleve = Carnet(album, c, VersionCarnet.eleve), parent = Carnet(album, c, VersionCarnet.parent);
      final diplomes = diplomesDuCarnet(album, c);
      expect(parent.pages.length, eleve.pages.length + diplomes.length, reason: 'les vrais diplômes à la fin : ${c.court}');
      expect(diplomes, hasLength(eleve.pages.where((p) => p.genre == 'ouverture').length + 3), reason: 'un par matière, puis or, argent, bronze');
      expect(diplomes.map((d) => d.date).whereType<Object>(), isEmpty);
      expect(eleve.lecons, c.lecons(contenu).length, reason: c.court);
      expect(eleve.pages.where((p) => p.genre == 'exercice').length, eleve.lecons, reason: 'la leçon, puis son exercice');
      for (final (i, p) in parent.pages.take(eleve.pages.length).indexed) {
        final e = eleve.pages[i];
        expect(e.genre, p.genre);
        expect(e.lecon?.num, p.lecon?.num);
        if (p.lecon == null) continue;
        final a = contenu.activites.firstWhere((a) => a.num == p.lecon!.num);
        vues.add(a.num);
        expect(p.lecon!.reponses, a.reponses);
        expect(p.lecon!.items, a.items);
        expect(p.lecon!.conseil, a.conseil);
        if (a.quiz) expect(p.lecon!.reponses, hasLength(a.items.length));
        expect(e.lecon!.reponses, isEmpty);
        expect(e.lecon!.conseil, isEmpty);
        expect(e.lecon!.imageCarte, isNull);
      }
    }
    expect(vues, {for (final a in contenu.activites) a.num}, reason: 'toutes les leçons sont dans un carnet');
  });

  test('un carnet par matière, et une case à coller pour chaque carte à découper', () async {
    final album = Album(contenu, await avec());
    final salle = contenu.salles.firstWhere((s) => s.id == 'maths');
    final carnet = Carnet(album, desClasses.first, VersionCarnet.eleve, salle: salle), cartes = cartesDuCarnet(album, desClasses.first, salle: salle);
    expect(carnet.pages.where((p) => p.lecon != null).every((p) => p.lecon!.matiere == salle.matiere.titre), isTrue);
    final cases = [for (final p in carnet.pages) ...?p.places];
    expect(cases.length + carnet.lecons, cartes.length);
    expect(Planches.paquets(91), 2);
    expect(Planches.feuilles(91, 0), 10);
    expect(Planches.feuilles(91, 1), 1);
    expect(Carnet(album, desClasses.first, VersionCarnet.eleve, salle: salle, avecCartes: false).pages.length, 2 * carnet.lecons + 6);
  });

  test('au verso, les colonnes sont en miroir : chaque dos tombe derrière sa carte', () {
    for (var i = 0; i < 9; i++) {
      final recto = gaucheCarte(i, miroir: false), verso = gaucheCarte(i, miroir: true);
      // la feuille se retourne sur son bord long
      expect(210 - recto - 63, closeTo(verso, .001));
    }
  });

  test('le livre imprimé : les cartes commencent sur un recto, toutes les familles y sont', () async {
    final livre = LivreCartes(Album(contenu, await avec()));
    expect(LivreCartes.nombreRegles, reglesCartes.length);
    final pays = <String>{};
    for (final f in livre.familles) {
      if (f.pays case final p?) pays.add(p.code);
    }
    expect(livre.total.$2, [for (final f in livre.familles) 3 + (f.nature == null ? 0 : 1)].reduce((a, b) => a + b) + pays.length + livre.magies.length + 1 + 5, reason: 'un pays partagé ne compte qu\'une fois');
    for (final m in livre.magies) {
      expect(ImagesLivre.avant(m).length.isEven, isTrue);
      for (final i in [...ImagesLivre.avant(m), ...ImagesLivre.apres, ImagesLivre.ouverture(m.id), ImagesLivre.lecon(m.id)]) {
        expect(File(i).existsSync(), isTrue, reason: i);
      }
      expect(LivrePapier.nombre(m), livre.compte(m.familles).$2 + 2, reason: 'le livre imprimé et l\'application comptent pareil');
      expect(LivrePapier.pages(m, 0).isEven, isTrue);
    }
  });

  test('le livre se colorie carte par carte, puis il est complet', () async {
    final p = await avec();
    var livre = LivreCartes(Album(contenu, p));
    expect(livre.total.$1, 0);
    expect(livre.couleurs, 0);
    await p.noter(12, 2);
    livre = LivreCartes(Album(contenu, p));
    final f = livre.familles.firstWhere((f) => f.num == 12);
    expect([for (final x in PlaceLivre.values) livre.gagnee(f, x)], [true, true, false, false, false]);
    expect(livre.total.$1, 2);
    await p.voirFin();
    livre = LivreCartes(Album(contenu, p));
    expect(livre.complet, isTrue);
    expect(livre.total.$1, livre.total.$2);
    expect(livre.couleurs, 1);
    for (final n in [1, 3, 5]) {
      final nums = [for (final x in livre.pages(parPage: n)) ...x.familles.map((f) => f.num)];
      expect(nums.toSet(), hasLength(nums.length));
      expect(nums, hasLength(livre.familles.length));
    }
  });

  test('les images des livres restent légères', () {
    final images = Directory('assets/carnets').listSync().whereType<File>().toList();
    for (final c in desClasses) {
      for (final v in const ['eleve', 'parent', 'jeux', 'diplome']) {
        expect(File(ImagesLivre.couverture(v, c.court)).existsSync(), isTrue, reason: '$v ${c.court}');
      }
    }
    expect(images.map((f) => f.lengthSync()).reduce((a, b) => a > b ? a : b), lessThan(150 * 1024));
    expect(images.fold(0, (n, f) => n + f.lengthSync()), lessThan(8200000));
  });

  test('les phrases enregistrées sont celles de l\'application', () {
    final index = jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>;
    final phrases = {
      'carnet-accueil': pageCarnets.texte,
      for (final (i, n) in const ['imprimer', 'decouper', 'coller', 'noter'].indexed) 'carnet-$n': pagesCarnets[i].texte,
      'carnet-parents': EcranCarnets.phrase,
      'carnet-livre': EcranLivreCartes.phrase,
      'carnet-livre-complet': EcranLivreCartes.phraseComplet,
    };
    for (final e in phrases.entries) {
      if (index.containsKey(e.key)) expect(index[e.key], e.value, reason: e.key);
    }
  });

  for (final taille in const [Size(320, 568), Size(412, 915), Size(915, 412), Size(1280, 800), Size(1024, 1366)]) {
    testWidgets('le livre et les carnets tiennent en ${taille.width.round()} × ${taille.height.round()}', (t) async {
      t.view
        ..physicalSize = taille
        ..devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final p = await avec();
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranLivreCartes(contenu: contenu, progres: p)));
      await t.pump();
      expect(find.byKey(const Key('page-0')), findsOneWidget);
      // couverture, règles, sommaire, élément, matière, familles
      for (var i = 0; i < 8; i++) {
        await t.tap(find.byKey(const Key('livre-apres')));
        await t.pump();
        expect(t.takeException(), isNull, reason: 'page ${i + 1}');
      }
      expect(find.byType(PageFamilles), findsOneWidget);
      expect(find.byType(RectoCarte), findsNothing, reason: 'rien n\'est gagné : tout est gris');
      final famille = t.widget<PageFamilles>(find.byType(PageFamilles)).page.familles.first;
      await p.noter(famille.num, 3);
      await t.pump();
      expect(find.byType(RectoCarte), findsNWidgets(2), reason: 'l\'animal et le Végéfruité ont retrouvé leurs couleurs');
      await t.tap(find.byKey(const Key('livre-sommaire')));
      await t.pump();
      final sommaire = find.descendant(of: find.byKey(const Key('page-4')), matching: find.byType(Scrollable)).first;
      await t.scrollUntilVisible(find.byKey(const Key('sommaire-biologie')), 80, scrollable: sommaire);
      await t.ensureVisible(find.byKey(const Key('sommaire-biologie')));
      await t.pump();
      await t.tap(find.byKey(const Key('sommaire-biologie')));
      await t.pump();
      expect(find.byWidgetPredicate((w) => w is Image && w.image is AssetImage && (w.image as AssetImage).assetName == ImagesLivre.matiere('biologie')), findsOneWidget);
      expect(find.byKey(const Key('livre-imprimer')), findsNothing);
      await p.voirFin();
      await t.pump();
      await t.tap(find.byKey(const Key('livre-imprimer')));
      await t.pump();
      expect(find.byType(CarteSupreme), findsOneWidget);
      expect(find.byKey(const Key('livre-imprimer')), findsNWidgets(2), reason: 'le bouton du haut, et celui de la page');
      expect(t.takeException(), isNull);

      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranCarnets(contenu: contenu, progres: p)));
      await t.pump();
      final liste = find.byType(Scrollable).first;
      for (final cle in const ['classe-6e', 'livre-eleve', 'livre-parent', 'livre-cartes', 'livre-diplomes', 'livre-jeux', 'vers-livre', 'tuto-carnets']) {
        await t.scrollUntilVisible(find.byKey(Key(cle)), 150, scrollable: liste);
        if (cle == 'classe-6e') await t.tap(find.byKey(Key(cle)));
        await t.pump();
        expect(t.takeException(), isNull, reason: cle);
      }
      for (final l in Livre.values.where((l) => l != Livre.jeux)) {
        await t.pumpWidget(MaterialApp(key: UniqueKey(), theme: themeRenardeau(), home: EcranLivre(livre: l, classe: desClasses.last, contenu: contenu, progres: p)));
        await t.pump();
        final ici = find.byType(Scrollable).first;
        await t.scrollUntilVisible(find.byKey(const Key('matiere-ia')), 150, scrollable: ici);
        await t.ensureVisible(find.byKey(const Key('matiere-ia')));
        await t.pump();
        await t.tap(find.byKey(const Key('matiere-ia')));
        await t.pump();
        await t.scrollUntilVisible(find.byKey(Key('livre-${l.name}-telecharger')), -150, scrollable: ici);
        expect(t.takeException(), isNull, reason: l.nom);
      }
      await t.pumpWidget(const SizedBox());
    });
  }

  testWidgets('une page se tourne avec le doigt, et reste ouverte quand l\'écran tourne', (t) async {
    Anim.actives = true;
    t.view
      ..physicalSize = const Size(412, 915)
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await avec();
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranLivreCartes(contenu: contenu, progres: p)));
    await t.drag(find.byType(PageView), const Offset(-300, 0));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('page-1')), findsOneWidget);
    await t.tap(find.byKey(const Key('livre-sommaire')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('sommaire-eau')));
    await t.pumpAndSettle();
    for (var i = 0; i < 3; i++) {
      await t.tap(find.byKey(const Key('livre-apres')));
      await t.pumpAndSettle();
    }
    final num = t.widget<PageFamilles>(find.byType(PageFamilles)).page.familles.first.num;
    t.view.physicalSize = const Size(915, 412);
    await t.pumpAndSettle();
    expect(t.widget<PageFamilles>(find.byType(PageFamilles)).page.familles.map((f) => f.num), contains(num));
    expect(t.takeException(), isNull);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('le carnet du parent demande un adulte, puis se télécharge', (t) async {
    t.view
      ..physicalSize = const Size(412, 915)
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await avec();
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranCarnets(contenu: contenu, progres: p)));
    await t.scrollUntilVisible(find.byKey(const Key('livre-parent')), 150, scrollable: find.byType(Scrollable).first);
    await t.ensureVisible(find.byKey(const Key('livre-parent')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('livre-parent')));
    await t.pumpAndSettle();
    expect(find.byType(EcranLivre), findsNothing, reason: 'la porte parentale d\'abord');
    expect(find.textContaining('Ce carnet montre les réponses'), findsOneWidget);

    // la fabrication : l'avancement, puis la fin et le vrai poids
    final sorti = <String>[];
    final avant = Sortie.telecharger;
    Sortie.telecharger = (pdf, nom) async => sorti.add(nom);
    addTearDown(() => Sortie.telecharger = avant);
    final fini = Completer<Uint8List>();
    late void Function(double) avancer;
    await t.pumpWidget(MaterialApp(
      key: UniqueKey(),
      theme: themeRenardeau(),
      home: EcranFabrication(
        titre: 'Carnet du parent · CP',
        fichier: 'Carnet-CP-parent',
        pages: 12,
        couverture: const SizedBox(),
        imprimer: false,
        couche: false,
        fabriquer: (_, av) {
          avancer = av;
          return fini.future;
        },
      ),
    ));
    await t.pump();
    avancer(.42);
    await t.pump();
    expect(find.text('42 % · 12 pages'), findsOneWidget);
    fini.complete(Uint8List(1200000));
    await t.pump();
    await t.pump();
    expect(find.text('12 pages · 1,2 Mo'), findsOneWidget);
    expect(sorti, ['Carnet-CP-parent']);
  });

  testWidgets('le PDF d\'un petit carnet se fabrique, page pour page', (t) async {
    final album = Album(contenu, await avec({'surnom_v1': 'Zoé'}));
    late BuildContext ici;
    await t.pumpWidget(MaterialApp(home: Builder(builder: (c) {
      ici = c;
      return const SizedBox();
    })));
    final classe = desClasses.first;
    final salle = contenu.salles.firstWhere((s) => s.activites.any((a) => a.ageMin == classe.age));
    final carnet = Carnet(album, classe, VersionCarnet.parent, salle: salle);
    var avance = 0.0;
    final pdf = (await t.runAsync(() => pdfCarnet(ici, album, carnet, avance: (v) => avance = v)))!;
    expect(utf8.decode(pdf.sublist(0, 5)), '%PDF-');
    expect(RegExp(r'/Type\s*/Page\b').allMatches(latin1.decode(pdf)).length, carnet.pages.length);
    expect(avance, 1);
  });

  testWidgets('le chinois, l\'arabe et le hindi sont dessinés dans les carnets', (t) async {
    final police = ByteData.sublistView(File('assets/fonts/Nunito-600.ttf').readAsBytesSync());
    final connus = TtfParser(police).charToGlyphIndexMap;
    final secours = TtfParser(ByteData.sublistView(File('assets/fonts/Baloo2-600.ttf').readAsBytesSync())).charToGlyphIndexMap;
    final album = Album(contenu, await avec());
    final salle = contenu.salles.firstWhere((s) => s.matiere.id == 'langues'), mots = <String>{}, manquants = <String>{};
    for (final classe in desClasses) {
      for (final p in Carnet(album, classe, VersionCarnet.parent, salle: salle).pages) {
        for (final s in p.lecon?.textes ?? const <String>[]) {
          mots.addAll(ecrituresDuMonde.allMatches(s).map((m) => m[0]!));
          for (final r in s.replaceAll(ecrituresDuMonde, '').runes) {
            if (r > 32 && !connus.containsKey(r) && !secours.containsKey(r)) manquants.add(String.fromCharCode(r));
          }
        }
      }
    }
    expect(manquants, isEmpty, reason: 'chaque signe est dans une police du carnet, ou dessiné');
    expect(mots, containsAll(['山', 'नमस्ते']));
    final dessin = (await t.runAsync(() => dessinerMot('山')))!;
    expect(dessin.octets.length, dessin.l * dessin.h * 4);
    expect(dessin.base, inInclusiveRange(1, dessin.h));
  });
}
