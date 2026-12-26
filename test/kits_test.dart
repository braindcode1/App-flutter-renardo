import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/impression.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/kits.dart';
import 'package:renardeau/ecrans/tutoriel_kit.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/feuilles_kits.dart';
import 'package:renardeau/widgets/montage.dart';
import 'package:renardeau/widgets/ouverture_jeu.dart';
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
    lireKits(File('assets/data/kits.json').readAsStringSync());
    Monde.lire(File('assets/data/monde.json').readAsStringSync(), File('assets/data/contours.json').readAsStringSync());
  });
  Future<Progres> avec(List<String> jeux) {
    SharedPreferences.setMockInitialValues({'jeux_v1': jeux});
    return Progres.charger();
  }

  test('chaque phrase d\'un tutoriel a sa voix', () {
    final voix = (jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map).cast<String, String>();
    // comme Voix : l'enregistrement du kit, ou la même phrase dite ailleurs (« Découpe les cartes. » sert à plusieurs jeux)
    final parTexte = {for (final e in voix.entries) if (!e.key.startsWith('avatar-') && !e.key.startsWith('recre-') && !e.key.startsWith('aliment-')) e.value.trim(): e.key};
    final manque = <String>{};
    for (final k in kits) {
      for (final (nom, texte) in [('intro', k.intro), for (final (i, e) in k.etapes.indexed) ('${i + 1}', e), ('regle', k.regle)]) {
        final clip = voix.containsKey('kit-${k.voix}-$nom') ? 'kit-${k.voix}-$nom' : parTexte[texte.trim()] ?? 'kit-${k.voix}-$nom';
        if (voix[clip] != texte || !File('assets/voix/$clip.mp3').existsSync()) manque.add('$clip : $texte${voix[clip] == null ? '' : ' (dit : ${voix[clip]})'}');
      }
    }
    expect(manque, isEmpty);
  });

  test('chaque kit a son jeu, son image et ses feuilles', () {
    expect({for (final k in kits) k.id}, hasLength(kits.length));
    expect({for (final k in kits) k.jeu}, {for (final j in jeux) j.id}, reason: 'un jeu en papier pour chaque jeu');
    for (final k in kits) {
      expect(jeux.any((j) => j.id == k.jeu), isTrue, reason: k.jeu);
      expect(File(k.image).existsSync(), isTrue, reason: k.image);
      expect(k.etapes.length, inInclusiveRange(4, 5));
      final feuilles = feuillesDuKit(k);
      expect(feuilles, isNotEmpty, reason: k.id);
      for (final i in [for (final f in feuilles) ...f.images]) {
        expect(File(i).existsSync(), isTrue, reason: i);
      }
    }
  });

  test('le montage : aucun papier ne s\'étire ni ne disparaît, du début à la fin', () {
    double d(P3 a, P3 b) => (a - b).x * (a - b).x + (a - b).y * (a - b).y + (a - b).z * (a - b).z;
    for (final k in kits) {
      for (var i = 0; i <= 40; i++) {
        for (final m in sceneDuKit(k, i / 40).morceaux) {
          expect(m.espace, hasLength(m.feuille.length));
          for (final p in m.espace) {
            expect(p.x.isFinite && p.y.isFinite && p.z.isFinite, isTrue, reason: '${k.id} à ${i / 40}');
          }
          // les volumes et les plis gardent la longueur des côtés (à 1 mm près)
          if (const {'cocotte', 'bateau', 'de', 'chateau', 'memory', 'dominos', 'puzzle'}.contains(k.id)) {
            final papier = (m.feuille[0] - m.feuille[1]).distance, espace = d(m.espace[0], m.espace[1]);
            expect(espace, closeTo(papier * papier, papier * 2 + 1), reason: '${k.id} à ${i / 40}');
          }
        }
      }
    }
  });

  test('204 jeux en papier et l\'avatar en 3D : 205 jeux à fabriquer ; 220 jeux en tout', () {
    expect(kits.length + 1, 205);
    expect(jeux.length + autresJeux, 220);
  });

  test('le dé fermé est un vrai cube', () {
    final p = [for (final m in sceneDuKit(kits.firstWhere((k) => k.id == 'de'), 1).morceaux) ...m.espace];
    for (final (a, b) in [(p.map((q) => q.x), 58), (p.map((q) => q.y), 58), (p.map((q) => q.z), 58)]) {
      final l = a.toList()..sort();
      expect(l.last - l.first, closeTo(b, .01));
    }
  });

  testWidgets('la page : un jeu gagné s\'imprime, un jeu à gagner renvoie au jeu', (t) async {
    t.view.physicalSize = const Size(1080, 2340);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    final p = await avec(['chateau:3:9']);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranKits(contenu: contenu, progres: p)));
    await t.pumpAndSettle();
    expect(find.text('1 jeu gagné sur ${kits.length}, et ton avatar en 3D !'), findsOneWidget);
    await t.tap(find.byKey(const Key('kit-chateau')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('kit-imprimer')), findsOneWidget);
    await t.pageBack();
    await t.pumpAndSettle();
    expect(find.byKey(const Key('kit-avatar')), findsOneWidget, reason: 'le 205e jeu à fabriquer');
    await t.tap(find.byKey(const Key('kits-plier')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('kit-avatar')), findsNothing);
    expect(find.byKey(const Key('kit-chateau')), findsNothing);
    await t.ensureVisible(find.byKey(const Key('kit-bateau')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('kit-bateau')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('kit-imprimer')), findsNothing);
    expect(find.byKey(const Key('jouer-pour-gagner')), findsOneWidget);
    await t.pageBack();
    await t.pumpAndSettle();
    await t.drag(find.byType(CustomScrollView), const Offset(0, 1200));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('kits-tous')));
    await t.enterText(find.byKey(const Key('kits-chercher')), 'pyramide');
    await t.pumpAndSettle();
    expect(find.byKey(const Key('kit-chateau')), findsNothing);
    expect(find.byKey(Key('kit-${kits.firstWhere((k) => k.modele == 'pyramide').id}')), findsOneWidget);
  });

  testWidgets('le tutoriel : une étape après l\'autre, puis la règle ; et l\'album retient ce qui est fabriqué', (t) async {
    t.view.physicalSize = const Size(1080, 1920);
    t.view.devicePixelRatio = 3;
    addTearDown(t.view.reset);
    final p = await avec(['chateau:1:2']);
    for (final k in kits) {
      expect(k.tempos, hasLength(k.etapes.length), reason: k.id);
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: TutorielKit(key: ValueKey(k.id), kit: k, papier: const [], progres: p)));
      await t.pumpAndSettle();
      String lu() => t.widget<Text>(find.byKey(const Key('tuto-texte'))).data!.replaceAll('\u00a0', ' ');
      expect(lu(), k.intro);
      for (final e in [...k.etapes, k.regle]) {
        await t.tap(find.byKey(const Key('tuto-suite')));
        await t.pumpAndSettle();
        expect(lu(), e);
      }
    }
    final k = Kit.duJeu('chateau')!;
    expect(p.kitFabrique(k), isFalse);
    await p.fabriquer(k, true);
    expect((await Progres.charger()).kitFabrique(k), isTrue);
    expect(Kit.duCours(54), k, reason: 'la leçon 54 ouvre le chantier du château');
  });

  testWidgets('le document : le mode d\'emploi puis les patrons', (t) async {
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: const Scaffold()));
    final c = t.element(find.byType(Scaffold));
    final Uint8List pdf = (await t.runAsync(() => pdfKits(c, [kits.firstWhere((k) => k.id == 'de')])))!;
    expect(RegExp(r'/Type\s*/Page[^s]').allMatches(latin1.decode(pdf)), hasLength(2));
  });

  testWidgets('l\'ouverture attend le jeu, puis laisse la place', (t) async {
    Anim.actives = true;
    addTearDown(() => Anim.actives = false);
    Widget page(bool pret) => MaterialApp(home: OuvertureJeu(jeu: jeux.first, pret: pret));
    await t.pumpWidget(page(false));
    for (var i = 0; i < 40; i++) {
      await t.pump(const Duration(milliseconds: 100));
    }
    expect(find.byKey(const Key('ouverture-jeu')), findsOneWidget, reason: 'le jeu n\'est pas encore chargé');
    await t.pumpWidget(page(true));
    for (var i = 0; i < 10; i++) {
      await t.pump(const Duration(milliseconds: 100));
    }
    expect(find.byKey(const Key('ouverture-jeu')), findsNothing);
  });
}
