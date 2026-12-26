import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/livre_recettes_pdf.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cantine.dart';
import 'package:renardeau/data/personnages.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/cantine.dart';
import 'package:renardeau/ecrans/cuisiner.dart';
import 'package:renardeau/ecrans/livre_recettes.dart';
import 'package:renardeau/ecrans/mini_jeux.dart';
import 'package:renardeau/ecrans/recettes.dart';
import 'package:renardeau/jeux/serveur.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  final c = Cantine.lire(File('assets/data/recettes.json').readAsStringSync(), File('assets/data/aliments.json').readAsStringSync());

  group('les données', () {
    test('1 499 recettes complètes, avec leur photo', () {
      expect(c.recettes, hasLength(1499));
      expect({for (final r in c.recettes) r.id}, hasLength(1499));
      expect({for (final r in c.recettes) r.n}, hasLength(1499));
      for (final r in c.recettes) {
        expect(File(r.image).existsSync(), isTrue, reason: r.id);
        if (r.imageHote != null) expect(File(r.imageHote!).existsSync(), isTrue, reason: r.id);
        if (r.drapeau != null) expect(File(r.drapeau!).existsSync(), isTrue, reason: r.id);
        expect(r.ingredients.length, greaterThan(1), reason: r.id);
        expect(r.etapes.length, greaterThan(1), reason: r.id);
        for (final a in r.aliments) {
          expect(c.alimentDe, contains(a), reason: r.id);
        }
      }
      expect(c.pays, hasLength(100));
      for (final x in Repas.values) {
        expect(c.recettes.where((r) => r.repas == x), isNotEmpty, reason: x.nom);
      }
    });

    test('jamais d\'alcool, de café ni de boisson énergisante', () {
      final non = RegExp(r'\b(vin blanc|vin rouge|rhum|cognac|whisky|vodka|biere|liqueur|kirsch|cafe|expresso|energy drink)\b');
      for (final r in c.recettes) {
        for (final i in r.ingredients) {
          expect(non.hasMatch(simple(i.nom)) && !simple(i.nom).contains('vinaigre'), isFalse, reason: '${r.id} : ${i.nom}');
        }
      }
    });

    test('chaque aliment a son personnage et ses valeurs', () {
      expect(c.aliments.length, greaterThan(300));
      for (final a in c.aliments) {
        expect(File(a.image).existsSync(), isTrue, reason: a.id);
        expect(a.valeurs, hasLength(7), reason: a.id);
      }
      expect(c.nutriments, hasLength(18));
    });

    test('les quantités suivent le nombre de personnes', () {
      expect(quantite((nom: 'farine', quantite: 200, unite: 'g'), 4, 8), '400 g');
      expect(quantite((nom: 'œuf', quantite: 1, unite: ''), 4, 2), '½');
      expect(quantite((nom: 'sel', quantite: 1, unite: 'pincée'), 4, 8), '2 pincées');
    });

    test('un menu équilibré pour chaque jour, pendant six ans', () {
      expect(paquesDe(2027), DateTime(2027, 3, 28));
      expect(paquesDe(2028), DateTime(2028, 4, 16));
      final plats = <String>{};
      for (var i = 0; i < 6 * 365; i++) {
        final d = DateTime(2026, 1, 1 + i), j = c.jour(d);
        expect(j.repas, hasLength(4));
        for (final m in j.repas) {
          expect(m.plats.isNotEmpty || m.fruit != null, isTrue, reason: '$d');
        }
        final plat = j.dejeuner.plats.firstWhere((r) => r.repas == Repas.plat);
        plats.add(plat.id);
        if (feteDu(d) == null) {
          if (d.weekday == DateTime.monday || d.weekday == DateTime.wednesday) expect(plat.vegetarienne, isTrue, reason: '$d');
          if (d.weekday == DateTime.friday) expect(plat.sorte, 'poisson', reason: '$d');
        }
      }
      expect(plats.length, greaterThan(200));
      expect(c.jour(DateTime(2026, 12, 25)).dejeuner.theme, contains('Noël'));
    });

    test('les fichiers des jeux de cuisine sont servis, et rien d\'autre', () {
      for (final j in miniJeux) {
        expect(File(ServeurJeux.fichier('/cantine/jeux/games/${j.id}/game.js')!).existsSync(), isTrue, reason: j.id);
        expect(File('assets/cantine/jeux/games/${j.id}/cover.webp').existsSync(), isTrue, reason: j.id);
      }
      expect(ServeurJeux.fichier('/cantine/jeux/play.html'), 'assets/cantine/jeux/play.html');
      expect(ServeurJeux.fichier('/cantine/jeux/../../data/recettes.json'), isNull);
      expect(ServeurJeux.fichier('/cantine/i/x.webp'), isNull);
    });

    test('le livre : cent recettes, et des tomes sans doublon', () {
      final cent = TomeRecettes.centRecettes(c);
      expect(cent, hasLength(100));
      expect(cent.toSet(), hasLength(100));
      expect({for (final r in cent) r.repas}, hasLength(greaterThan(6)));
      final tomes = TomeRecettes.tous(c, null).where((t) => !const {'100-recettes', 'mes-recettes'}.contains(t.id)), toutes = [for (final t in tomes) ...t.recettes];
      expect(toutes.toSet(), hasLength(toutes.length));
      expect(toutes.length, greaterThan(1490));
      for (final t in tomes) {
        expect(t.recettes.length, lessThanOrEqualTo(260), reason: t.id);
      }
    });
  });

  group('les écrans', () {
    setUp(() {
      SceneWeb.actif = false;
      Voix.disponible = false;
      Anim.actives = false;
      Cantine.prete = c;
      SharedPreferences.setMockInitialValues({'guide_v1': 'lina'});
    });
    tearDown(() => Anim.actives = true);

    for (final (nom, taille, grand) in const [('téléphone', Size(360, 740), 1.0), ('grands caractères', Size(390, 844), 1.5), ('tablette', Size(1100, 800), 1.0)]) {
      testWidgets('tout s\'ouvre sans débordement : $nom', (t) async {
        t.view.physicalSize = taille;
        t.view.devicePixelRatio = 1;
        t.platformDispatcher.textScaleFactorTestValue = grand;
        addTearDown(t.view.reset);
        addTearDown(t.platformDispatcher.clearAllTestValues);
        final p = await Progres.charger();
        Equipe.lire(p);
        final d = DateTime(2026, 12, 25), r = c.recettes.reduce((a, b) => a.nom.length > b.nom.length ? a : b);
        await CartesRecettes.gagner(p, r, enVrai: true);
        for (final (i, w) in <Widget>[
          EcranCantine(cantine: c, progres: p, date: d),
          EcranSemaine(cantine: c, progres: p, date: d),
          EcranJournee(cantine: c, progres: p, date: d),
          EcranRecettes(cantine: c, progres: p),
          EcranRecettes(cantine: c, progres: p, mesCartes: true),
          EcranRecette(cantine: c, recette: r, progres: p),
          EcranPays(cantine: c, progres: p),
          EcranAliments(cantine: c, progres: p),
          EcranAliment(cantine: c, aliment: c.alimentDe['carotte'] ?? c.aliments.first, progres: p),
          for (final m in moments) EcranMoment(moment: m, onLecon: (_, _) {}),
          EcranLivreRecettes(cantine: c, progres: p),
          EcranMiniJeu(jeu: miniJeux.first, progres: p),
          EcranCuisiner(cantine: c, progres: p),
        ].indexed) {
          await t.pumpWidget(MaterialApp(key: ValueKey(i), theme: themeRenardeau(), home: w));
          await t.pump(const Duration(seconds: 1));
          expect(t.takeException(), isNull, reason: '${w.runtimeType}');
          // jusqu'en bas de la page
          final liste = find.byWidgetPredicate((w) => w is Scrollable && w.axisDirection == AxisDirection.down);
          for (var k = 0; k < 14 && liste.evaluate().isNotEmpty; k++) {
            await t.drag(liste.first, const Offset(0, -600), warnIfMissed: false);
            await t.pump(const Duration(milliseconds: 60));
          }
          await t.pump(const Duration(seconds: 1));
          expect(t.takeException(), isNull, reason: '${w.runtimeType}, en bas');
        }
      });
    }

    testWidgets('chercher une recette', (t) async {
      final p = await Progres.charger();
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranRecettes(cantine: c, progres: p)));
      expect(find.text('1499 recettes'), findsOneWidget);
      await t.enterText(find.byKey(const Key('chercher-recette')), 'CRÊPE');
      await t.pump(const Duration(seconds: 1));
      final n = c.recettes.where((r) => r.cherche.contains('crepe')).length;
      expect(find.text('$n recettes'), findsOneWidget);
    });

    testWidgets('le grand jeu : le marché, la marmite, les étapes, le service, puis la carte', (t) async {
      t.view.physicalSize = const Size(390, 844);
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final p = await Progres.charger();
      Equipe.lire(p);
      final r = c.recettes.firstWhere((r) => r.aliments.length == 4 && r.etapes.length == 4);
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranCuisiner(cantine: c, progres: p, recette: r, hasard: Random(3))));
      await t.pump(const Duration(seconds: 1));
      Future<void> touche(String cle) async {
        await t.ensureVisible(find.byKey(Key(cle)));
        await t.tap(find.byKey(Key(cle)));
        await t.pump(const Duration(milliseconds: 300));
      }

      for (final a in r.aliments) {
        await t.scrollUntilVisible(find.byKey(Key('prendre-$a')), 120, scrollable: find.descendant(of: find.byKey(const Key('etal')), matching: find.byType(Scrollable)));
        await touche('prendre-$a');
      }
      await t.pump(const Duration(seconds: 2));
      for (final a in r.aliments) {
        await touche('verser-$a');
      }
      for (var i = 0; i < 7; i++) {
        await touche('marmite');
      }
      await t.pump(const Duration(seconds: 2));
      for (var i = 0; i < r.etapes.length; i++) {
        await touche('choix-etape-$i');
      }
      for (var i = 0; i < 4; i++) {
        await touche('servir-$i');
      }
      await t.pump(const Duration(seconds: 3));
      await t.pump(const Duration(seconds: 3));
      expect(find.byKey(const Key('retourner-carte')), findsOneWidget);
      expect(CartesRecettes.de(p)[r.id], 1);
      expect(p.etoilesJeu(EcranCuisiner.idJeu), 3);
      expect(t.takeException(), isNull);
    });
  });

  testWidgets('le livre de recettes en PDF', (t) async {
    final sortie = Platform.environment['LIVRE_SORTIE'];
    await t.runAsync(() async {
      final tomes = TomeRecettes.tous(c, null);
      for (final x in sortie == null ? [TomeRecettes('essai', 'Essai', '', TomeRecettes.centRecettes(c).take(3).toList())] : [for (final x in tomes) if (x.recettes.isNotEmpty) x]) {
        final pdf = await pdfRecettes(x);
        expect(pdf.length, greaterThan(50000));
        expect(RegExp(r'/Type\s*/Page\b').allMatches(String.fromCharCodes(pdf)).length, x.pages, reason: x.id);
        if (sortie != null) {
          File('$sortie/${x.id}.pdf').writeAsBytesSync(pdf);
          debugPrint('${x.id} ${x.recettes.length} ${x.pages} ${pdf.length} attendu ${x.poids.round()}');
        }
      }
    });
  }, timeout: const Timeout(Duration(minutes: 30)));

  test('chaque aliment, nutriment, repas et mini-jeu a sa voix enregistrée', () {
    final voix = jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>;
    final manque = <String>{
      for (final a in c.aliments) ...voixAliment(a),
      for (final n in c.nutriments) 'nutriment-${n.id}',
      for (final m in moments) ...[clipVoix('repas', m.nom.substring(3)), '${clipVoix('repas', m.nom.substring(3))}-astuce'],
      for (final j in miniJeux) ...['mini-${j.id}', 'mini-${j.id}-regle'],
      for (final x in ['semaine', 'journee', 'recettes', 'pays', 'marche', 'livre']) 'cantine-$x',
      ...['courses-famille', 'recette-mains', 'cuisine-marche', 'cuisine-carte', 'cuisine-invente', 'cuisine-plein', 'cuisine-cherche', 'cuisine-avant', 'cuisine-creation'],
      ...['recette-carte', 'recette-four', 'recette-allergie', 'courses-placard', 'courses-partage'],
      ...['ami-wifi', 'ami-code', 'ami-relies', 'ami-choisis', 'ami-qui', 'histoires-accueil', 'visite-album', 'visite-recre', 'visite-avatar', 'visite-classe', 'visite-defi', 'accueil-habiller'],
    }.where((x) => !voix.containsKey(x) || !File('assets/voix/$x.mp3').existsSync());
    expect(manque, isEmpty);
  });
}
