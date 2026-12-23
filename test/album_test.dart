import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/impression.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/album.dart';
import 'package:renardeau/ecrans/equipe.dart';
import 'package:renardeau/ecrans/quiz.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_collection.dart';
import 'package:renardeau/widgets/carte_pays.dart';
import 'package:renardeau/widgets/cartes_a_gagner.dart';
import 'package:renardeau/widgets/fete.dart';
import 'package:renardeau/widgets/globe.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  setUpAll(() {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    Monde.lire(File('assets/data/monde.json').readAsStringSync(), File('assets/data/contours.json').readAsStringSync());
  });
  Future<Progres> avec(List<String> etoiles) async {
    SharedPreferences.setMockInitialValues({'surnom_v1': 'Léo', 'etoiles_v1': etoiles});
    return Progres.charger();
  }

  test('chaque leçon a sa carte : nom unique, effet connu, 150 points de force', () async {
    final a = Album(contenu, await avec([]));
    final cartes = [for (final x in contenu.activites) a.deLecon(x)];
    expect(cartes, everyElement(isNotNull));
    expect({for (final c in cartes) c!.nom}, hasLength(cartes.length));
    for (final c in cartes) {
      final (s, co, v) = c!.forces;
      expect(s + co + v, 150, reason: c.nom);
      expect([s, co, v], everyElement(inInclusiveRange(10, 90)), reason: c.nom);
    }
    expect({for (final c in cartes) c!.forces}.length, greaterThan(40));
  });

  test('les Végéfruités : chaque enfant choisit sa collection, mêmes forces, noms uniques', () async {
    final p = await avec(['1:3']);
    final foret = Album(contenu, p);
    await p.choisirCollection(Collection.vege);
    final vege = Album(contenu, p);
    expect({for (final x in contenu.activites) vege.deLecon(x)!.nom}, hasLength(contenu.activites.length));
    for (final x in contenu.activites) {
      final (a, b) = (foret.deLecon(x)!, vege.deLecon(x)!);
      expect((a.forces, a.effet, a.cle), (b.forces, b.effet, b.cle));
      expect(b.image, 'assets/cartes/vege-${x.num}.webp');
    }
    await p.ajouterProfil('Zoé');
    await p.choisirProfil('p2');
    expect(p.collection, Collection.foret);
  });

  test('étoiles : bronze, argent, or ; diplôme et carte de Renardeau par matière', () async {
    final salle = contenu.salles.firstWhere((s) => s.id == 'citoyennete');
    final [n1, n2, n3] = [for (final a in salle.activites) a.num];
    var a = Album(contenu, await avec(['$n1:1', '$n2:2']));
    expect([a.metalLecon(n1), a.metalLecon(n2), a.metalLecon(n3)], [Metal.bronze, Metal.argent, null]);
    expect(a.metalMatiere(salle), Metal.bronze);
    expect(a.diplome(salle).gagne, isFalse);
    a = Album(contenu, await avec(['$n1:3', '$n2:3', '$n3:2']));
    expect((a.diplome(salle).gagne, a.diplome(salle).metal, a.metalMatiere(salle)), (true, Metal.argent, Metal.argent));
    a = Album(contenu, await avec(['$n1:3', '$n2:3', '$n3:3']));
    expect((a.diplome(salle).metal, a.metalMatiere(salle), a.score), (Metal.or, Metal.or, 90));
  });

  testWidgets('le PDF a un recto et un verso par feuille de neuf cartes, et un diplôme par page', (t) async {
    final a = Album(contenu, await avec([for (var n = 1; n <= 10; n++) '$n:${n % 3 + 1}']));
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: const Scaffold()));
    final c = t.element(find.byType(Scaffold));
    Uint8List? cartes, diplome, album;
    await t.runAsync(() async {
      cartes = await pdfCartes(c, [for (final g in a.gagnees) if (!g.$1.maitresse) carteDeLecon(g.$1, g.$2), carteDePays(Monde.de('fr'))]);
      if (!c.mounted) return;
      album = await pdfAlbum(c, a, [contenu.salles.first]);
      if (!c.mounted) return;
      diplome = await pdfDiplomes(c, [FeuilleDiplome(titre: 'École de Renardeau', surnom: 'Léo', texte: 'a gagné 10 cartes.', metal: Metal.or, date: DateTime(2026, 12, 23))]);
    });
    int pages(Uint8List p) => RegExp(r'/Type\s*/Page[^s]').allMatches(latin1.decode(p)).length;
    expect(pages(cartes!), 4);
    expect(pages(diplome!), 1);
    // la couverture, puis les leçons et le capitaine à 16 par page
    expect(pages(album!), 1 + ((contenu.salles.first.activites.length + 1) / 16).ceil());
  });

  testWidgets('l\'album : score, filtre par matière, carte à retourner, et l\'accord d\'un adulte pour imprimer', (t) async {
    t.view.physicalSize = const Size(360, 740);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await avec(['1:3', '34:2']);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranAlbum(contenu: contenu, progres: p, vue: Vue.cartes)));
    await t.pumpAndSettle();
    expect(find.text('50'), findsOneWidget);
    final liste = find.byType(Scrollable).first;
    await t.scrollUntilVisible(find.byKey(const Key('carte-lecon-1')), 300, scrollable: liste);
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('carte-lecon-1')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('retourner')));
    await t.pumpAndSettle();
    expect(find.byType(VersoFiche), findsOneWidget);
    await t.tap(find.byKey(const Key('carte-imprimer')));
    await t.pumpAndSettle();
    expect(find.textContaining('Combien font'), findsOneWidget);
    await t.tap(find.text('Annuler'));
    await t.pumpAndSettle();
  });

  testWidgets('finir un quiz donne la carte de la leçon', (t) async {
    final p = await avec([]);
    final a = contenu.activites.firstWhere((a) => a.num == 34);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranQuiz(activite: a, progres: p, couleur: Colors.blue, clair: Colors.white, contenu: contenu)));
    for (var i = 0; i < a.items.length; i++) {
      await t.pumpAndSettle();
      final bon = find.byKey(Key(a.reponses[i] ? 'quiz-vrai' : 'quiz-faux'));
      await t.ensureVisible(bon);
      await t.pumpAndSettle();
      await t.tap(bon);
      await t.pumpAndSettle();
      await t.ensureVisible(find.byKey(const Key('quiz-suivant')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('quiz-suivant')));
    }
    await t.pumpAndSettle();
    expect(find.text('Tu gagnes Marianelle !'), findsOneWidget);
    expect(t.widget<RectoCarte>(find.byType(RectoCarte)).metal, Metal.or);
  });

  testWidgets('une équipe complète montre son diplôme et sa note ; un joueur à gagner ouvre sa leçon', (t) async {
    final salle = contenu.salles.firstWhere((s) => s.id == 'citoyennete');
    final [n1, n2, n3] = [for (final a in salle.activites) a.num];
    final p = await avec(['$n1:3', '$n2:3']);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranEquipe(salle: salle, contenu: contenu, progres: p)));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('equipe-complete')), findsNothing);
    expect(find.text('Capitaine en argent'), findsOneWidget);
    await p.noter(n3, 2);
    await t.pumpAndSettle();
    expect(find.byKey(const Key('equipe-complete')), findsOneWidget);
    // dans le compte de l'équipe et sur le diplôme
    expect(find.text('18/20'), findsNWidgets(2));
    await p.toutEffacer();
    await t.pumpAndSettle();
    await t.ensureVisible(find.byKey(Key('joueur-$n1')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(Key('joueur-$n1')));
    await t.pumpAndSettle();
    expect(find.text('Activité $n1'), findsOneWidget);
  });

  test('chaque carte a son dos : cinq informations, pour les animaux et les Végéfruités', () async {
    final p = await avec([]);
    for (final c in Collection.values) {
      await p.choisirCollection(c);
      final a = Album(contenu, p);
      for (final x in contenu.activites) {
        expect(a.deLecon(x)!.fiche, hasLength(5), reason: '${x.num}');
      }
    }
  });

  test('le tour du monde : 195 pays complets, avec leur drapeau ; toutes les leçons en or ouvrent le monde entier', () async {
    expect(Monde.pays, hasLength(195));
    expect({for (final x in Monde.pays) x.nom}, hasLength(195));
    for (final x in Monde.pays) {
      expect(File(x.drapeau).existsSync(), isTrue, reason: x.nom);
      expect([x.capitale, x.langues, x.monnaie, x.histoire, x.culture, x.plat, x.population, x.sommet, x.fois], everyElement(isNotEmpty), reason: x.nom);
    }
    expect((await avec(['1:2'])).mondeOuvert(contenu), isFalse);
    final p = await avec(['1:3', '2:3', '34:3']);
    expect((p.mondeOuvert(contenu), p.paysAConquerir(contenu)), (true, 2));
    await p.conquerir('fr');
    expect(p.paysConquis, {'fr'});
    expect(p.paysAConquerir(contenu), 1);
    final tout = await avec([for (final a in contenu.activites) '${a.num}:3']);
    expect(tout.paysConquis.length + tout.paysAConquerir(contenu), 195);
    // une leçon peut offrir un pays précis
    Album.catalogue = {...Album.catalogue, '1': {...Album.catalogue['1'] as Map<String, dynamic>, 'pays': 'es'}};
    addTearDown(() => (Album.catalogue['1'] as Map<String, dynamic>).remove('pays'));
    final offert = await avec(['1:3', '2:3']);
    expect(offert.paysConquis, {'es'});
    expect(offert.paysAConquerir(contenu), 1);
    expect((await avec(['1:2'])).paysConquis, isEmpty);
    // toucher la Terre au bon endroit
    expect([paysA(46, 2)?.code, paysA(-15, -50)?.code, paysA(36, 138)?.code, paysA(43.73, 7.42)?.code, paysA(45.3, 34.2)?.code, paysA(0, -30)?.code, paysA(66, -175)?.code, paysA(66, 175)?.code], ['fr', 'br', 'jp', 'mc', 'ua', null, 'ru', 'ru']);
  });

  testWidgets('conquérir un pays : une erreur montre la capitale, la bonne réponse donne la carte', (t) async {
    t.view.physicalSize = const Size(420, 900);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await avec(['1:3']);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranAlbum(contenu: contenu, progres: p, vue: Vue.monde)));
    await t.pumpAndSettle();
    Future<void> choisir() async {
      await t.scrollUntilVisible(find.byKey(const Key('continent-Afrique')), 200, scrollable: find.byType(Scrollable).first);
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('continent-Afrique')));
      await t.pumpAndSettle();
      await t.scrollUntilVisible(find.byKey(const Key('pays-za')), 200, scrollable: find.byType(Scrollable).first);
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('pays-za')));
      await t.pumpAndSettle();
    }

    await choisir();
    final faux = find.byWidgetPredicate((w) => w is FilledButton && w.key is ValueKey<String> && (w.key! as ValueKey<String>).value.startsWith('capitale-') && (w.key! as ValueKey<String>).value != 'capitale-juste');
    expect(faux, findsNWidgets(2));
    await t.tap(faux.first);
    await t.pumpAndSettle();
    expect(find.textContaining('Presque !'), findsOneWidget);
    await t.tap(find.byKey(const Key('epreuve-fermer')));
    await t.pumpAndSettle();
    expect(p.paysConquis, isEmpty);
    await t.tap(find.byKey(const Key('pays-za')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('capitale-juste')));
    await t.pumpAndSettle();
    expect(p.paysConquis, {'za'});
    await t.tap(find.byKey(const Key('retourner')));
    await t.pumpAndSettle();
    expect(find.byType(VersoPays), findsOneWidget);
  });

  testWidgets('une leçon montre ses cartes en couleur et son tampon, à gagner puis gagné', (t) async {
    t.view.physicalSize = const Size(1080, 2340);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    final p = await avec([]);
    final lecon = contenu.activites.first;
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Scaffold(body: ListView(children: [
      CartesAGagner(contenu: contenu, progres: p, lecon: lecon, couleur: Colors.blue),
    ]))));
    await t.pumpAndSettle();
    expect(find.byType(RectoCarte), findsNWidgets(2), reason: 'l\'animal et le Végéfruité, en couleur');
    expect(find.text('À GAGNER'), findsNWidgets(3));
    await t.tap(find.byKey(const Key('gagner-animal')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('apercu-carte')), findsOneWidget);
    expect(find.byKey(const Key('retourner')), findsNothing, reason: 'pas encore gagnée : on la regarde seulement');
    await t.tap(find.byKey(const Key('apercu-carte')));
    await t.pumpAndSettle();
    await p.noter(lecon.num, 1);
    await t.pumpAndSettle();
    expect(find.text('GAGNÉE'), findsNWidgets(2));
    expect(find.text('À GAGNER'), findsOneWidget, reason: 'le monde demande trois étoiles');
    await p.noter(lecon.num, 3);
    await t.pumpAndSettle();
    expect(find.text('À GAGNER'), findsNothing);
  });

  for (final (nom, etoiles) in const [('bronze', 1), ('argent', 2), ('or', 3)]) {
    testWidgets('la fête du résultat, $nom : un toucher va à la fin, le suivant la referme', (t) async {
      t.view.physicalSize = const Size(1080, 1920);
      t.view.devicePixelRatio = 3;
      addTearDown(t.view.reset);
      final p = await avec(['1:$etoiles']);
      bool? choisir;
      Fete fete() => CarteGagnee.fete(contenu: contenu, progres: p, activite: contenu.activites.first, avant: 0, etoiles: etoiles, couleur: Colors.brown, score: (etoiles + 2, 5));
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Builder(builder: (c) => TextButton(onPressed: () async => choisir = await Fete.montrer(c, fete()), child: const Text('fin')))));
      await t.tap(find.text('fin'));
      await t.pumpAndSettle();
      expect(find.byType(Fete), findsNothing, reason: 'animations coupées : pas de fête');
      Anim.actives = true;
      addTearDown(() => Anim.actives = false);
      await t.tap(find.text('fin'));
      for (var i = 0; i < 12; i++) {
        await t.pump(const Duration(milliseconds: 100));
      }
      expect(find.byType(Fete), findsOneWidget);
      await t.tapAt(const Offset(180, 300));
      for (var i = 0; i < 6; i++) {
        await t.pump(const Duration(milliseconds: 100));
      }
      expect(find.text('${etoiles + 2} / 5 bonnes réponses'), findsOneWidget);
      expect(find.text(nom.toUpperCase()), findsWidgets);
      expect(find.byType(Terre), etoiles == 3 ? findsOneWidget : findsNothing, reason: 'la carte du monde, pour le sans-faute seulement');
      expect(find.text(etoiles == 3 ? 'Choisir mon pays' : 'Encore ${3 - etoiles} étoile${etoiles == 1 ? 's' : ''} pour l\'or'), findsOneWidget);
      await t.tap(find.byKey(const Key('fete-suite')));
      for (var i = 0; i < 8; i++) {
        await t.pump(const Duration(milliseconds: 100));
      }
      expect(find.byType(Fete), findsNothing);
      expect(choisir, etoiles == 3);
    });
  }

  testWidgets('la carte gagnée arrive face cachée, se dévoile, puis montre sa fiche', (t) async {
    Anim.actives = true;
    addTearDown(() => Anim.actives = false);
    final a = Album(contenu, await avec(['1:3']));
    final (c, m) = a.gagnees.firstWhere((g) => !g.$1.maitresse);
    await t.pumpWidget(MaterialApp(home: Center(child: SizedBox(width: 300, child: CarteARetourner(recto: RectoCarte(c, m), verso: VersoFiche(c), mystere: const VersoCarte(), eclat: m.eclat)))));
    expect(find.byType(VersoCarte), findsOneWidget);
    await t.pumpAndSettle(const Duration(milliseconds: 100), EnginePhase.sendSemanticsUpdate, const Duration(seconds: 6));
    await t.pump(const Duration(seconds: 1));
    await t.pumpAndSettle();
    expect(find.byType(RectoCarte), findsOneWidget);
    await t.tap(find.byKey(const Key('retourner')));
    await t.pumpAndSettle();
    expect(find.byType(VersoFiche), findsOneWidget);
  });

  testWidgets('le diplôme se dessine aussi à la taille d\'un téléphone (une ombre trop complexe le figeait)', (t) async {
    final a = Album(contenu, await avec(['1:3']));
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: const Scaffold()));
    final c = t.element(find.byType(Scaffold));
    await t.runAsync(() async => expect(await dessiner(c, a.grandDiplome, const Size(350, 247.5), echelle: 2.6), isNotEmpty));
  }, timeout: const Timeout(Duration(seconds: 40)));
}
