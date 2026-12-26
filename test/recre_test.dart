import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/accessoires.dart';
import 'package:renardeau/data/avatar.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/data/personnages.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/avatar.dart';
import 'package:renardeau/ecrans/mon_avatar.dart';
import 'package:renardeau/ecrans/recre.dart';
import 'package:renardeau/jeux/mon_avatar.dart';
import 'package:renardeau/jeux/partie_en_ligne.dart';
import 'package:renardeau/jeux/recre.dart';
import 'package:renardeau/jeux/serveur.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

Eleve eleve(String id) => eleves.firstWhere((e) => e.id == id);

void main() {
  setUp(() {
    SceneWeb.actif = false;
    Voix.disponible = false;
    SharedPreferences.setMockInitialValues({'guide_v1': 'lina'});
  });

  Future<Progres> ouvrir(WidgetTester t, Widget Function(Progres p) page) async {
    t.view.physicalSize = const Size(390, 844);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await Progres.charger();
    Equipe.lire(p);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: page(p)));
    return p;
  }

  group('les mots de l\'avatar', () {
    test('chaque mot a son geste, ses réponses, et sa phrase à enregistrer', () {
      final gestes = File('jeux-src/gestes-avatar.js').readAsStringSync() + File('jeux-src/gestes.js').readAsStringSync(), voix = jsonDecode(File('tool/voix/avatar.json').readAsStringSync()) as Map<String, dynamic>;
      for (final m in motDe.values) {
        expect(gestes, contains('${m.geste}: {'), reason: m.id);
        expect(File(m.image).existsSync(), isTrue, reason: m.image);
        for (final r in m.reponses) {
          expect(motDe, contains(r), reason: m.id);
        }
      }
      expect({for (final m in motDe.values) m.id: m.texte}, voix);
      expect(motsRecre, hasLength(8));
      for (final t in themes) {
        expect(File(imageGeste(t.geste)).existsSync(), isTrue, reason: t.nom);
      }
    });

    test('chaque voix dit tous les mots de ses boutons, et la récré aussi ; les lèvres suivent', () {
      Map<String, dynamic> lire(String f) => jsonDecode(File(f).readAsStringSync()) as Map<String, dynamic>;
      final index = lire('assets/voix/index.json'), bouches = lire('assets/voix/bouches.json'), recre = lire('tool/voix/recre.json')['joueur'] as Map<String, dynamic>;
      void clip(String c, String texte) {
        expect((index[c] as String?)?.replaceAll('’', "'"), texte.replaceAll('’', "'"), reason: c);
        expect(bouches, contains(c));
        expect(File('assets/voix/$c.mp3').existsSync(), isTrue, reason: c);
      }

      // les questions des copains ne sont dites que par les élèves : une fille ou un garçon
      final questionsCopain = {for (final q in questions) q.question.id, copains.id, pareil.id};
      for (final v in voixAvatar) {
        for (final m in motDe.values) {
          if (!questionsCopain.contains(m.id) || v.id == 'fille' || v.id == 'garcon') clip(Avatar.clip(v.id, m), m.texte);
        }
        recre.forEach((id, texte) => clip('recre-${v.id}-$id', '$texte'));
      }
    });
  });

  group('un code pour jouer à deux', () {
    final ici = InternetAddress('127.0.0.46'); // une adresse à part : le port fixe n'y est jamais pris par une connexion de passage

    test('le code se lit dans les deux sens, même mal recopié', () {
      final a = InternetAddress('192.168.1.42'), autre = InternetAddress('192.168.1.7');
      for (final s in [0, 1, 255, 511]) {
        final c = PartieEnLigne.coder(a, s);
        expect(c, hasLength(5));
        final d = PartieEnLigne.decoder(' ${c.toLowerCase().substring(0, 2)}-${c.substring(2)}', autre)!;
        expect((d.adresse.address, d.secret), ('192.168.1.42', s));
      }
      for (final faux in ['', 'ABC', 'ABCDEF', 'AB0DE', 'ABIDE']) {
        expect(PartieEnLigne.decoder(faux, autre), isNull, reason: faux);
      }
    });

    test('seuls des coups bien formés passent', () {
      expect(PartieEnLigne.lireCoup({'k': 'tir', 'x': 1.2, 'y': .5, 'c': 3, 'texte': 'coucou'}), {'k': 'tir', 'x': 1.2, 'y': .5, 'c': 3});
      for (final faux in <Object?>[
        null,
        'tir',
        {'k': 'autre', 'c': 1},
        {'k': 'tir', 'x': 'alert(1)', 'y': 1, 'c': 1},
        {'k': 'tir', 'x': 1, 'c': 1},
        {'k': 'x', 'x': 1e9, 'c': 1},
        {'k': 'x', 'x': 1},
      ]) {
        expect(PartieEnLigne.lireCoup(faux), isNull, reason: '$faux');
      }
    });

    test('deux téléphones se trouvent, choisissent un jeu, jouent et parlent', () async {
      final a = await PartieEnLigne.creer(eleve('lina'), '3||0', sur: ici, hasard: Random(4));
      addTearDown(a.dispose);
      final b = await PartieEnLigne.rejoindre(a.code, eleve('wei'), '5|2|1', depuis: ici);
      addTearDown(b.dispose);
      Future<void> attendre(bool Function() f) async {
        for (var i = 0; i < 100 && !f(); i++) {
          await Future<void>.delayed(const Duration(milliseconds: 20));
        }
        expect(f(), isTrue);
      }

      await attendre(() => a.etat == EtatPartie.liee && b.etat == EtatPartie.liee);
      expect((a.ami!.id, a.tenueAmi, b.ami!.id), ('wei', '5|2|1', 'lina'));
      final coups = <Object?>[], mots = <String>[];
      b.coups.listen(coups.add);
      a.mots.listen((m) => mots.add(m.id));
      a.choisir('foot');
      await attendre(() => b.jeu.value == 'foot');
      a.jouer({'k': 'tir', 'x': .5, 'y': 1, 'c': 0});
      b.dire(motDe['super']!);
      await attendre(() => coups.length == 1 && mots.length == 1);
      expect(coups.single, {'k': 'tir', 'x': .5, 'y': 1, 'c': 0});
      expect(mots.single, 'super');
      b.quitterJeu();
      await attendre(() => a.jeu.value == null);
      // un troisième, même avec le bon code, reste dehors
      await expectLater(PartieEnLigne.rejoindre(a.code, eleve('noe'), '', depuis: ici), throwsA(isA<SocketException>()));
      b.fermer();
      await attendre(() => a.etat == EtatPartie.finie);
    });

    test('après quelques codes faux, la partie se ferme', () async {
      final a = await PartieEnLigne.creer(eleve('lina'), '', sur: ici, hasard: Random(4));
      addTearDown(a.dispose);
      final faux = PartieEnLigne.coder(ici, (PartieEnLigne.decoder(a.code, ici)!.secret + 1) % 512);
      for (var i = 0; i < 6; i++) {
        await expectLater(PartieEnLigne.rejoindre(faux, eleve('wei'), '', depuis: ici), throwsA(isA<SocketException>()));
      }
      expect(a.etat, EtatPartie.finie);
    });
  });

  test('le fichier 3D à emporter est complet : tenue, tous les gestes, images que tout le monde lit', () {
    Uint8List lire(String f) => File('assets/3d/eleves/$f.bin').readAsBytesSync();
    const tenue = Tenue(1, 3, false, {'tete': (id: 'casquette', encre: 0), 'pieds': (id: 'bottes', encre: 2)});
    final b = assembler(eleve('yuki'), tenue, [lire('yuki'), lire('pull-1'), lire('commun'), lire('accessoires'), lire('gestes-avatar'), lire('accessoires-plus'), lire('gestes-studio'), lire('visages-avatar'), lire('regards')], croissance: 5), d = ByteData.sublistView(b);
    expect(d.getUint32(8, Endian.little), b.length);
    final n = d.getUint32(12, Endian.little), g = jsonDecode(utf8.decode(b.sublist(20, 20 + n))) as Map<String, dynamic>, long = ((g['buffers'] as List).single as Map)['byteLength'] as int;
    expect(d.getUint32(20 + n, Endian.little), long);
    expect(28 + n + long, b.length);
    for (final v in (g['bufferViews'] as List).cast<Map<String, dynamic>>()) {
      expect((v['byteOffset'] as int? ?? 0) + (v['byteLength'] as int), lessThanOrEqualTo(long));
    }
    expect(g['animations'] as List, hasLength(18 + 84 + 48));
    expect([for (final a in g['animations'] as List) (a as Map)['name']], contains('Saluer (Salut !)'));
    final studio = (g['animations'] as List).cast<Map<String,dynamic>>().singleWhere((a) => (a['name'] as String).startsWith('Fouetter ('));
    expect((studio['channels'] as List).where((c)=>c['target']['path']=='weights').length,3);
    for (final a in g['animations'] as List) {
      expect((a['channels'] as List).where((c)=>c['target']['path']=='weights').length,3,reason:a['name'] as String);
    }
    expect((g['nodes'] as List).any((n)=>n['name']=='CroissanceRiko'),isTrue);
    expect({for (final i in g['images'] as List) (i as Map)['mimeType']}, isNot(contains('image/webp')));
    expect(g['extensionsUsed'], isNot(contains('EXT_texture_webp')));
    for (final t in g['textures'] as List) {
      expect((t as Map)['source'], isNotNull);
    }
    if (Platform.environment['AVATAR'] case final f?) File(f).writeAsBytesSync(b);
  });

  test('le prompt décrit la tenue, sans rien dire de l\'enfant', () {
    final p = promptAvatar(eleve('lina'), const Tenue(3, null, false, {'tete': (id: 'casquette', encre: 0)}));
    expect(p, allOf(contains('Lina'), contains('pull jaune'), contains('tête (casquette)'), contains('Garde exactement le même visage')));
    expect(placards, contains('tete'));
  });

  test('la page de la récré et la tenue du copain sont servies', () async {
    expect(ServeurJeux.fichier('/recre'), 'assets/jeux/recre.html');
    expect(File(ServeurJeux.fichier('/scene-recre.bundle.js')!).existsSync(), isTrue);
    for (final j in [...jeuxRecre.map((j) => j.id), 'avatar']) {
      expect(File('assets/jeux/images/recre-$j.webp').existsSync(), isTrue, reason: j);
      if (j == 'avatar') continue;
      for (final sorte in ['terrain', 'icone']) {
        expect(File('assets/jeux/images/$sorte-$j.webp').existsSync(), isTrue, reason: '$sorte-$j');
      }
    }
  });

  test('chaque jeu de la récré a sa règle, dite mot pour mot par la voix', () {
    final voix = jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>;
    for (final j in jeuxRecre) {
      expect(voix['jeu-recre-${j.id}'], reglesRecre[j.id], reason: j.id);
      expect(File('assets/voix/jeu-recre-${j.id}.mp3').existsSync(), isTrue, reason: j.id);
    }
  });

  testWidgets('« Comment jouer ? » : la règle, puis la partie', (t) async {
    await ouvrir(t, (p) => EcranRecre(progres: p));
    await t.ensureVisible(find.byKey(const Key('tuto-recre-foot')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('tuto-recre-foot')));
    await t.pumpAndSettle();
    expect(find.byType(TutoRecre), findsOneWidget);
    expect(find.text('Touche le but, là où tu veux tirer.'), findsOneWidget);
    await t.scrollUntilVisible(find.byKey(const Key('tuto-recre-jouer')), 200, scrollable: find.descendant(of: find.byKey(const Key('tuto-recre')), matching: find.byType(Scrollable)).first);
    await t.tap(find.byKey(const Key('tuto-recre-jouer')));
    await t.pumpAndSettle();
    expect(t.widget<PartieRecre>(find.byType(PartieRecre)).jeu, 'foot');
  });

  testWidgets('l\'espace récré : un copain, un mode, un jeu', (t) async {
    await ouvrir(t, (p) => EcranRecre(progres: p));
    await t.tap(find.byKey(const Key('copain-awa')));
    await t.tap(find.text('À deux ici'));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('recre-basket')));
    await t.pumpAndSettle();
    final partie = t.widget<PartieRecre>(find.byType(PartieRecre));
    expect((partie.jeu, partie.mode, partie.a.id, partie.b.id), ('basket', ModeRecre.deux, 'lina', 'awa'));
    expect(find.byKey(const Key('recre-parler')), findsNothing);
    await t.tap(find.byKey(const Key('recre-quitter')));
    await t.pumpAndSettle();
    expect(find.byType(EcranRecre), findsOneWidget);
    // jouer avec un ami demande un parent
    await t.scrollUntilVisible(find.byKey(const Key('recre-code')), 200, scrollable: find.byType(Scrollable).first);
    await t.ensureVisible(find.byKey(const Key('recre-code')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('recre-code')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('porte-reponse')), findsOneWidget);
    expect(find.byType(EcranCode), findsNothing);
  });

  testWidgets('pendant le jeu, on dit un mot et le copain répond', (t) async {
    await ouvrir(t, (p) => PartieRecre(jeu: 'foot', mode: ModeRecre.solo, a: eleve('lina'), b: eleve('wei'), onQuitter: () {}));
    await t.tap(find.byKey(const Key('recre-parler')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('mot-tape-la')));
    await t.pump(const Duration(milliseconds: 600));
    expect(t.widget<Bulle>(find.byType(Bulle)).nom, 'Lina');
    await t.pump(const Duration(milliseconds: 2500));
    expect(t.widget<Bulle>(find.byType(Bulle)).nom, 'Weï');
    await t.pump(const Duration(seconds: 3));
    expect(find.byType(Bulle), findsNothing);
  });

  testWidgets('l\'avatar parle avec les boutons et se fait un copain', (t) async {
    final p = await ouvrir(t, (p) => EcranAvatar(progres: p));
    expect(find.byKey(const Key('ma-voix')), findsNothing); // pas encore de voix enregistrée : on ne la propose pas
    await t.tap(find.byKey(const Key('ami-noe')));
    await t.pump(const Duration(seconds: 2));
    await t.pump(const Duration(milliseconds: 2400));
    await t.pump();
    for (var i = 0; i < 3; i++) {
      final choix = find.descendant(of: find.byKey(const Key('rencontre')), matching: find.byType(BoutonMot));
      expect(choix, findsNWidgets(2));
      await t.tap(choix.first);
      for (var k = 0; k < 7; k++) {
        await t.pump(const Duration(seconds: 1));
      }
    }
    await t.tap(find.byKey(const Key('mot-copains')));
    for (var k = 0; k < 6; k++) {
      await t.pump(const Duration(seconds: 1));
    }
    expect(Avatar.amis(p), ['noe']);
    expect(find.text('Tu as 1 copain dans la classe !'), findsOneWidget);
    await t.ensureVisible(find.byKey(const Key('onglet-Jouer')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('onglet-Jouer')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('mot-on-joue')));
    await t.pump();
    expect(find.descendant(of: find.byKey(const Key('bulle')), matching: find.text('On joue ?')), findsOneWidget);
    await t.pump(const Duration(seconds: 3));
    expect(t.widget<Bulle>(find.byKey(const Key('bulle'))).nom, 'Noé');
  });

  testWidgets('la carte « Mon avatar », le prompt, et la porte des parents', (t) async {
    await ouvrir(t, (p) => EcranMonAvatar(progres: p, eleve: eleve('lina')));
    expect(find.text('MON AVATAR'), findsOneWidget);
    await t.scrollUntilVisible(find.byKey(const Key('emporter')), 200, scrollable: find.byType(Scrollable).first);
    await t.tap(find.byKey(const Key('emporter')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('porte-reponse')), findsOneWidget);
  });
}
