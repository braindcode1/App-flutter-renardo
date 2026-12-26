import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/impression.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/paquets.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/ecrans/fabrication.dart';
import 'package:renardeau/ecrans/lecture.dart';
import 'package:renardeau/ecrans/livre_code.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/sons.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Le livre du code de la route, et la lecture à l'écran de tous les livres.
void main() {
  setUpAll(() async {
    for (final (f, l) in const [('Baloo2', [600, 700, 800]), ('Nunito', [400, 600, 700, 800])]) {
      final police = FontLoader(f);
      for (final p in l) {
        police.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f-$p.ttf').readAsBytesSync())));
      }
      await police.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
    Anim.actives = false;
    Voix.disponible = false;
  });
  Future<Progres> avec([Map<String, Object> v = const {}]) async {
    SharedPreferences.setMockInitialValues(v);
    return Progres.charger();
  }

  Future<void> photo(WidgetTester t, GlobalKey cle, String nom, {bool anime = false}) async {
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate()) {
        await precacheImage((e.widget as Image).image, e);
      }
    });
    anime ? await t.pump(const Duration(milliseconds: 100)) : await t.pumpAndSettle();
    final dossier = Platform.environment['CAPTURES'];
    if (dossier == null) return;
    await t.runAsync(() async {
      final im = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
      File('$dossier/livre-$nom.png').writeAsBytesSync((await im.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
    });
  }

  Widget cadre(GlobalKey cle, Widget page, [double echelle = 1]) => RepaintBoundary(
      key: cle, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(echelle)), child: w!), home: page));
  void ecran(WidgetTester t, Size s) {
    t.view
      ..physicalSize = s
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
  }


  /// Les deux livres rangés dans le téléphone, comme après la première ouverture.
  Future<void> ranger(WidgetTester t, {bool parents = false}) async {
    final dossier = Directory.systemTemp.createTempSync('livres');
    addTearDown(() {
      VideothequeSite.instance = VideothequeSite();
      Paquets.oublier();
      dossier.deleteSync(recursive: true);
    });
    Directory('${dossier.path}/videos-cours').createSync();
    final paquets = (jsonDecode(File('assets/data/paquets.json').readAsStringSync()) as Map<String, dynamic>)['paquets'] as Map<String, dynamic>;
    for (final x in const [false, true]) {
      final l = LivreCode(parents: x), p = paquets[l.paquet] as Map<String, dynamic>;
      expect(p['images'], hasLength(l.pages));
      expect(File(l.couverture).existsSync(), isTrue);
      expect(l.chapitres.every((c) => c.$2 < l.pages), isTrue);
      File('en-ligne/${l.paquet}.livre').copySync('${dossier.path}/videos-cours/${l.paquet}-${(p['sha256'] as String).substring(0, 12)}.mp4');
    }
    // le catalogue d'abord, dans l'horloge des essais ; puis le livre, pour de vrai, empreinte comprise
    var lu = false;
    Paquets.ouvrir('absent').catchError((Object _) => const <Uint8List>[]).whenComplete(() => lu = true).ignore();
    for (var i = 0; i < 40 && !lu; i++) {
      await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 50)));
      await t.pump(const Duration(milliseconds: 50));
    }
    expect(lu, isTrue);
    final livre = LivreCode(parents: parents);
    expect(await t.runAsync(() {
      VideothequeSite.instance = VideothequeSite(dossier: () async => dossier);
      return Paquets.ouvrir(livre.paquet);
    }), hasLength(livre.pages));
  }

  testWidgets('le livre du code se lit à l\'écran, chapitre par chapitre', (t) async {
    ecran(t, const Size(412, 915));
    await ranger(t);
    final cle = GlobalKey();
    await t.pumpWidget(cadre(cle, EcranLivreCode(progres: await avec())));
    await t.pump();
    expect(find.text('Page 1 sur 69'), findsOneWidget);
    await photo(t, cle, 'code-1');
    await t.tap(find.byKey(const Key('page-apres')));
    await t.pumpAndSettle();
    expect(find.text('Page 2 sur 69'), findsOneWidget);
    final jeux = find.byKey(const Key('chapitre-56'));
    await t.ensureVisible(jeux);
    await t.pumpAndSettle();
    await t.tap(jeux);
    await t.pumpAndSettle();
    expect(find.text('Page 57 sur 69'), findsOneWidget);
    await photo(t, cle, 'code-jeux');
    // le plein écran garde la page, et la rend en sortant
    await t.tap(find.byKey(const Key('plein-ecran')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('page-apres')).last);
    await t.pumpAndSettle();
    await photo(t, cle, 'plein');
    await t.tap(find.byKey(const Key('quitter-plein-ecran')));
    await t.pumpAndSettle();
    expect(find.text('Page 58 sur 69'), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('la page se tourne avec le doigt, avec un bruit de papier', (t) async {
    Anim.actives = true;
    final sons = <String>[];
    Sons.temoin = sons.add;
    addTearDown(() {
      Anim.actives = false;
      Sons.temoin = null;
    });
    ecran(t, const Size(412, 915));
    await ranger(t);
    final cle = GlobalKey();
    await t.pumpWidget(cadre(cle, EcranLivreCode(progres: await avec())));
    await t.pump();
    final livre = find.byKey(const Key('cahier-pages'));
    // un petit geste : la feuille se soulève, puis retombe
    await t.drag(livre, const Offset(-70, 0));
    await t.pumpAndSettle();
    expect(find.text('Page 1 sur 69'), findsOneWidget);
    expect(sons, isEmpty);
    final geste = await t.startGesture(t.getCenter(livre));
    for (var k = 0; k < 9; k++) {
      await geste.moveBy(const Offset(-20, 0));
      await t.pump(const Duration(milliseconds: 40));
    }
    await photo(t, cle, 'tourne', anime: true);
    await geste.up();
    await t.pumpAndSettle();
    expect(find.text('Page 2 sur 69'), findsOneWidget);
    expect(sons, ['son-page-2']);
    await t.fling(livre, const Offset(200, 0), 900);
    await t.pumpAndSettle();
    expect(find.text('Page 1 sur 69'), findsOneWidget);
    expect(sons, hasLength(2));
    expect(t.takeException(), isNull);
  });

  for (final gagne in const [false, true]) {
    testWidgets('le livre des parents : le permis ${gagne ? 'gagné s\'imprime' : 'se prépare, en gris'}', (t) async {
      ecran(t, const Size(412, 915));
      await ranger(t, parents: true);
      final p = await avec({'surnom_v1': 'Lina'}), cle = GlobalKey();
      if (gagne) await p.noterJeu('permis-riko', etoiles: 3, score: 19);
      await t.pumpWidget(cadre(cle, EcranLivreCode(progres: p, parents: true)));
      await t.pump();
      await t.tap(find.byKey(const Key('chapitre-1')));
      await t.pumpAndSettle();
      expect(find.byType(PageSonPermis), findsOneWidget);
      expect(find.textContaining(gagne ? 'est gagné' : 'se prépare'), findsOneWidget);
      expect(t.widget<ButtonStyleButton>(find.byKey(const Key('imprimer-son-permis'))).onPressed, gagne ? isNotNull : isNull);
      await photo(t, cle, 'parents-${gagne ? 'permis' : 'gris'}');
      expect(t.takeException(), isNull);
    });
  }

  testWidgets('« Lire à l\'écran » : sans adulte, page après page, et rien ne sort du téléphone', (t) async {
    ecran(t, const Size(412, 915));
    final (avantPage, avantImprimer, avantTelecharger) = (Sortie.page, Sortie.imprimer, Sortie.telecharger);
    addTearDown(() {
      Sortie.page = avantPage;
      Sortie.imprimer = avantImprimer;
      Sortie.telecharger = avantTelecharger;
    });
    final demandees = <int>[], blanc = File('assets/images/bouton-musique.webp').existsSync() ? File('assets/images/bouton-musique.webp').readAsBytesSync() : File(const LivreCode().couverture).readAsBytesSync();
    Sortie.page = (pdf, n) async {
      demandees.add(n);
      return blanc;
    };
    Sortie.imprimer = (_, _, {required couche}) async => fail('imprimé');
    Sortie.telecharger = (_, _) async => fail('téléchargé');
    final p = await avec();
    late BuildContext ici;
    await t.pumpWidget(cadre(GlobalKey(), Builder(builder: (c) {
      ici = c;
      return const Scaffold();
    })));
    final fini = fabriquerLivre(ici, p, titre: 'Mon carnet', fichier: 'x', pages: 3, couverture: const SizedBox(), lire: true, fabriquer: (_, _) async => Uint8List(9));
    await t.pumpAndSettle();
    await fini;
    expect(find.byType(EcranLecture), findsOneWidget);
    expect(find.text('Page 1 sur 3'), findsOneWidget);
    expect(demandees, contains(0));
    for (var i = 0; i < 2; i++) {
      await t.tap(find.byKey(const Key('page-apres')));
      await t.pumpAndSettle();
    }
    expect(find.text('Page 3 sur 3'), findsOneWidget);
    expect(demandees, contains(2));
    expect(t.widget<IconButton>(find.byKey(const Key('page-apres'))).onPressed, isNull);
    expect(t.takeException(), isNull);
  });

  testWidgets('le PDF du livre : une feuille par page', (t) async {
    late BuildContext ici;
    await t.pumpWidget(MaterialApp(home: Builder(builder: (c) {
      ici = c;
      return const SizedBox();
    })));
    final pdf = (await t.runAsync(() => pdfDePages(ici, 'Essai', 2, (n) => (ColoredBox(color: n == 0 ? Colors.red : Colors.blue), const [], const []))))!;
    expect(RegExp(r'/Type\s*/Page\b').allMatches(latin1.decode(pdf)).length, 2);
  });
}
