import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/livre_recettes_pdf.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cantine.dart';
import 'package:renardeau/data/courses.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/courses.dart';
import 'package:renardeau/ecrans/recettes.dart';
import 'package:renardeau/jeux/liste_famille.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

Cantine lire() => Cantine.lire(File('assets/data/recettes.json').readAsStringSync(), File('assets/data/aliments.json').readAsStringSync());

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  final c = lire();
  Future<Courses> neuve([Cantine? x]) async {
    SharedPreferences.setMockInitialValues({});
    SharedPreferences.resetStatic();
    return Courses.charger(x ?? lire(), await SharedPreferences.getInstance());
  }

  group('la liste', () {
    test('toutes les recettes donnent une liste lisible, sans eau ni quantité vide', () async {
      final l = await neuve();
      for (final r in c.recettes) {
        l.vider();
        l.mettre(l.recettes.keys.firstOrNull ?? r, 4);
        expect(l.lignes, isNotEmpty, reason: r.nom);
        for (final x in l.lignes) {
          expect(x.nom, isNot(matches(RegExp(r'^(Eau|Glaçons?)$'))), reason: r.nom);
          expect(x.nom.trim(), isNotEmpty, reason: r.nom);
          expect(x.combien, isNot(contains('null')), reason: '${r.nom} : ${x.nom}');
          expect(x.combien, isNot(matches(RegExp(r'(^|\+ )0 '))), reason: r.nom);
        }
      }
    });

    test('le même ingrédient de deux recettes est additionné, et suit le nombre de personnes', () async {
      final l = await neuve(), avec = [for (final r in c.recettes) if (r.ingredients.any((i) => i.nom.toLowerCase().startsWith('farine de blé') && i.unite == 'g')) r].take(2).toList();
      double farine(Recette r, int n) => [for (final i in r.ingredients) if (r.alimentDe(i) == 'farine-de-ble' && i.unite == 'g') (i.quantite! as num) * n / r.pour].fold(0.0, (a, b) => a + b);
      l
        ..mettre(avec[0], 4)
        ..mettre(avec[1], 6);
      final x = l.lignes.firstWhere((x) => x.cle == 'farine-de-ble');
      expect(x.quantites['g'], closeTo(farine(avec[0], 4) + farine(avec[1], 6), .01));
      expect(x.recettes.length, 2);
      l.mettre(avec[1], 0);
      expect(l.lignes.firstWhere((x) => x.cle == 'farine-de-ble').quantites['g'], closeTo(farine(avec[0], 4), .01));
    });

    test('cocher, « on en a déjà », ajouter, puis retrouver la liste à la prochaine ouverture', () async {
      final l = await neuve(), tomate = c.alimentDe['tomate-ronde']!;
      l
        ..ajouter(tomate, 3)
        ..ajouterProduit('savon', 1);
      expect(l.aAcheter.map((x) => x.combien), ['3', '1']);
      l.prendre(l.aAcheter.first, eleves.first);
      expect(l.prises, 1);
      l.aLaMaison(l.aAcheter.last, true);
      expect(l.aAcheter.length, 1);
      final relue = await Courses.charger(lire(), await SharedPreferences.getInstance());
      expect(relue.prisPar(relue.aAcheter.single)!.id, eleves.first.id);
      // une tomate de plus : la ligne se décoche
      relue.ajouter(tomate, 4);
      expect(relue.prises, 0);
      relue.vider();
      expect(relue.lignes, isEmpty);
    });

    test('un autre téléphone ne peut rien écrire d\'inconnu', () async {
      final l = await neuve();
      l.recevoir({'r:inconnue': [5, 4], 'x:texte': [5, 'bonjour'], 'c:tomate-ronde': [5, 'mon prénom'], 'a:tomate-ronde': [5, 9999], 'm:savon': ['5', 1], 'd:=nimporte': [5, 1], 'a:citron': [1 << 50, 2]});
      expect(l.etat, isEmpty);
      l.recevoir('nimporte');
      l.recevoir({'a:tomate-ronde': [5, 2]});
      expect(l.lignes.single.combien, '2');
    });

    test('deux téléphones changés chacun de leur côté finissent pareils', () async {
      final a = await neuve(), b = await neuve(), tomate = c.alimentDe['tomate-ronde']!, pomme = c.alimentDe['pomme']!;
      a.ajouter(tomate, 2);
      b.ajouter(pomme, 1);
      b.ajouter(tomate, 5);
      a.recevoir(b.etat);
      b.recevoir(a.etat);
      expect(a.etat, b.etat);
      expect(a.nombre(tomate), 5);
      expect(a.nombre(pomme), 1);
    });

    test('les parts d\'énergie font toujours cent', () {
      for (final r in c.recettes) {
        final p = partsEnergie(r);
        if (r.proteines + r.glucides + r.lipides > 0) expect(p.proteines + p.glucides + p.lipides, 100, reason: r.nom);
      }
    });
  });

  test('trois téléphones de la famille gardent la même liste', () async {
    final ici = InternetAddress('127.0.0.47'), /* une adresse à part : le port fixe n'y est jamais pris par une connexion de passage */ a = await neuve(), b = await neuve(), d = await neuve();
    a.mettre(c.recettes[10], 4);
    final hote = await ListeEnFamille.creer(a, eleves[0], sur: ici);
    final p1 = await ListeEnFamille.rejoindre(hote.code, b, eleves[1], depuis: ici), p2 = await ListeEnFamille.rejoindre(hote.code.toLowerCase(), d, eleves[2], depuis: ici);
    Future<void> attendre(bool Function() f) async {
      for (var i = 0; i < 100 && !f(); i++) {
        await Future<void>.delayed(const Duration(milliseconds: 20));
      }
      expect(f(), isTrue);
    }

    await attendre(() => hote.famille.length == 3 && b.recettes.length == 1 && d.recettes.length == 1);
    b.ajouter(c.alimentDe['pomme']!, 2);
    await attendre(() => d.nombre(c.alimentDe['pomme']!) == 2 && a.nombre(c.alimentDe['pomme']!) == 2);
    d.prendre(d.aAcheter.first, eleves[2]);
    await attendre(() => b.prises == 1);
    expect(a.prisPar(a.aAcheter.first)!.id, eleves[2].id);
    // un code faux est refusé
    final faux = hote.code.replaceRange(4, 5, hote.code[4] == 'A' ? 'B' : 'A');
    await expectLater(ListeEnFamille.rejoindre(faux, await neuve(), eleves[3], depuis: ici), throwsA(isA<SocketException>()));
    p2.fermer();
    await attendre(() => hote.famille.length == 2);
    hote.fermer();
    await attendre(() => p1.fini);
    expect(b.recettes.length, 1, reason: 'chacun garde sa liste');
  });

  group('les écrans', () {
    for (final (nom, taille, texte) in [('téléphone', const Size(360, 720), 1.0), ('grands caractères', const Size(390, 844), 1.5), ('tablette', const Size(1280, 800), 1.0)]) {
      testWidgets(nom, (t) async {
        Anim.actives = false;
        Voix.disponible = false;
        SharedPreferences.setMockInitialValues({});
        SharedPreferences.resetStatic();
        t.view.physicalSize = taille;
        t.view.devicePixelRatio = 1;
        t.platformDispatcher.textScaleFactorTestValue = texte;
        addTearDown(t.view.reset);
        addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
        final p = await Progres.charger();
        final courses = (await t.runAsync(() => Courses.charger(c, p.prefs)))!;
        await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranCourses(cantine: c, progres: p)));
        await t.pump();
        expect(find.text('Ta liste est vide'), findsOneWidget);
        final longue = c.recettes.reduce((a, b) => a.nom.length > b.nom.length ? a : b);
        courses
          ..mettreTout([longue, ...c.recettes.skip(300).take(4)], 4)
          ..ajouterProduit('papier-toilette', 2);
        await t.pump();
        final liste = find.descendant(of: find.byKey(const Key('courses')), matching: find.byType(Scrollable)).first;
        final premiere = courses.aAcheter.first;
        await t.scrollUntilVisible(find.byKey(Key('ligne-${premiere.cle}')), 200, scrollable: liste);
        await t.ensureVisible(find.byKey(Key('ligne-${premiere.cle}')));
        await t.pump();
        await t.tap(find.byKey(Key('ligne-${premiere.cle}')));
        await t.pump(const Duration(milliseconds: 400));
        expect(courses.prises, 1);
        for (var k = 0; k < 20; k++) {
          await t.drag(liste, const Offset(0, -500));
          await t.pump();
          expect(t.takeException(), isNull);
        }
        for (var k = 0; k < 24; k++) {
          await t.drag(liste, const Offset(0, 500));
          await t.pump();
        }
        await t.tap(find.byKey(const Key('courses-ajouter')));
        await t.pump();
        await t.pump(const Duration(seconds: 1));
        await t.tap(find.byKey(const Key('ajout-legumes')));
        await t.pump();
        final legume = c.aliments.firstWhere((a) => a.rayon == Rayon.legumes), avant = courses.nombre(legume);
        await t.tap(find.byKey(Key('ajout-${legume.id}')));
        await t.pump();
        expect(courses.nombre(legume), avant + 1);
        await t.tap(find.byKey(const Key('ajout-fini')));
        await t.pumpAndSettle();
        await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranFamilleCourses(courses: courses)));
        await t.pump();
        expect(find.byKey(const Key('famille-creer')), findsOneWidget);
        expect(t.takeException(), isNull);
        // la recette : le calcul pour tout le plat, puis dans la liste
        final r = c.recettes[900];
        await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranRecette(cantine: c, recette: r, progres: p)));
        final fiche = find.descendant(of: find.byKey(const Key('fiche-recette')), matching: find.byType(Scrollable)).first;
        await t.scrollUntilVisible(find.byKey(const Key('mettre-courses')), 200, scrollable: fiche);
        await t.ensureVisible(find.byKey(const Key('mettre-courses')));
        await t.pump();
        await t.tap(find.byKey(const Key('mettre-courses')));
        await t.pump();
        await t.pump(const Duration(milliseconds: 500));
        expect(courses.personnes(r), r.pour);
        await t.pump(const Duration(seconds: 6));
        await t.scrollUntilVisible(find.byKey(const Key('voir-nutrition')), 300, scrollable: fiche);
        await t.ensureVisible(find.byKey(const Key('voir-nutrition')));
        await t.pumpAndSettle();
        await t.tap(find.byKey(const Key('voir-nutrition')));
        await t.pump();
        await t.scrollUntilVisible(find.textContaining('Tout le plat'), 200, scrollable: fiche);
        await t.ensureVisible(find.textContaining('Tout le plat'));
        await t.pumpAndSettle();
        await t.tap(find.textContaining('Tout le plat'));
        await t.pumpAndSettle();
        expect(find.text('${r.kcal * r.pour} kcal'), findsOneWidget);
        expect(t.takeException(), isNull);
      });
    }
  });

  testWidgets('la feuille de courses et une seule recette, sur papier', (t) async {
    await t.runAsync(() async {
      final l = await neuve(c);
      l.mettreTout([...c.recettes.skip(200).take(9)], 4);
      final f = (
        rayons: [for (final r in {for (final x in l.aAcheter) x.rayon!}) (rayon: r.nom, couleur: r.couleur.toARGB32(), lignes: [for (final x in l.aAcheter) if (x.rayon == r) (nom: x.nom, combien: x.combien, image: x.aliment?.image, pris: false)])],
        placard: [for (final x in l.placard) x.nom.toLowerCase()],
        recettes: [for (final e in l.recettes.entries) (nom: e.key.nom, personnes: e.value, kcal: e.key.kcal)],
      );
      Future<void> garder(String nom, Uint8List o) async {
        expect(o.length, greaterThan(20000));
        if (Platform.environment['LIVRE_SORTIE'] case final d?) File('$d/$nom.pdf').writeAsBytesSync(o);
      }

      await garder('courses', await pdfCourses(f, const []));
      await garder('courses-et-recettes', await pdfCourses(f, l.recettes.keys.take(2).toList()));
      await garder('une-recette', await pdfUneRecette(c.recettes[700], 6));
    });
  });
}
