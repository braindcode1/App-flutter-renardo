import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/tablette.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/app/version.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/reseaux.dart';
import 'package:renardeau/ecrans/reseaux.dart';
import 'package:renardeau/ecrans/visite.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Pour regarder les écrans avec les vraies images : VUES=dossier flutter test test/reseaux_test.dart
final vues = Platform.environment['VUES'];
String lire(String f) => File(f).readAsStringSync();

void main() {
  final defaut = Reseaux(lire('assets/data/reseaux.json')), janvier = Reseaux(lire('test/donnees_reseaux.json'));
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
    if (vues != null) HttpOverrides.global = null;
  });
  setUp(() => Progres.maintenant = () => DateTime.utc(2027, 1, 12, 17));
  tearDown(() {
    Progres.maintenant = DateTime.now;
    Version.horsLigne = false;
    Reseaux.fil.value = null;
  });

  // les vraies images du site, chargées avant de poser l'écran
  Future<void> images(WidgetTester t) async {
    if (vues == null) return;
    PaintingBinding.instance.imageCache.maximumSizeBytes = 1 << 30;
    Future<void> lire(ImageProvider<Object> i) {
      final fini = Completer<void>();
      i.resolve(ImageConfiguration.empty).addListener(ImageStreamListener((_, _) => fini.isCompleted ? null : fini.complete(), onError: (_, _) => fini.isCompleted ? null : fini.complete()));
      return fini.future;
    }

    await t.runAsync(() => Future.wait([
          for (final p in janvier.publications) ...[
            lire(NetworkImage('${p.couverture}')),
            lire(NetworkImage('${p.large}')),
            if (p.date.day > 11) lire(ResizeImage(NetworkImage('${p.post}'), width: 900)),
          ],
          for (final p in janvier.presentation.values) lire(NetworkImage('${p.affiche}')),
          for (final f in ['assets/reseaux', 'assets/renardeau', 'assets/profs'])
            for (final x in Directory(f).listSync().whereType<File>())
              if (!x.path.startsWith('assets/renardeau') || x.path.contains('eleve-marche')) lire(AssetImage(x.path)),
        ]));
  }

  Future<void> poser(WidgetTester t, Widget w, {Size taille = const Size(390, 844)}) async {
    await images(t);
    t.view.physicalSize = taille * 2;
    t.view.devicePixelRatio = 2;
    addTearDown(t.view.reset);
    await t.pumpWidget(RepaintBoundary(key: const Key('vue'), child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), builder: (_, x) => TexteTablette(child: x!), home: w)));
    await t.pump();
  }

  Future<void> vue(WidgetTester t, String nom) async {
    if (vues == null) return;
    debugDisableShadows = false;
    for (final e in find.byType(Material).evaluate()) {
      e.renderObject?.markNeedsPaint();
    }
    await t.pump();
    await t.runAsync(() async {
      final image = await t.renderObject<RenderRepaintBoundary>(find.byKey(const Key('vue'))).toImage(pixelRatio: double.parse(Platform.environment['RATIO'] ?? '1.5'));
      File('$vues/$nom.png').writeAsBytesSync((await image.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
    });
    debugDisableShadows = true;
  }

  test('la page livrée avec l\'application a les quatre liens et la vidéo, et n\'annonce que le premier jour', () {
    expect(defaut.publications, isEmpty);
    expect({for (final MapEntry(:key, :value) in defaut.liens.entries) key.name: '${value.lien}'}, {
      'tiktok': 'https://www.tiktok.com/@michael.kebailali2',
      'youtube': 'https://www.youtube.com/@lecolederiko',
      'instagram': 'https://www.instagram.com/lecolederiko',
      'facebook': 'https://www.facebook.com/profile.php?id=61597672996538',
    });
    expect(defaut.presentation.keys, ['telephone', 'brochure', 'tutoriel']);
    expect(defaut.prochain!.date, DateTime(2027));
    for (final l in defaut.listes) {
      expect(File('assets/reseaux/rond-${l.id}.webp').existsSync(), isTrue, reason: l.id);
    }
    for (final r in Reseau.values) {
      expect(File(r.logo).existsSync(), isTrue, reason: r.name);
    }
  });

  test('un lien vers une autre adresse que celle du réseau est ignoré', () {
    final j = jsonDecode(lire('assets/data/reseaux.json')) as Map<String, dynamic>;
    (j['reseaux'] as List)[0]['lien'] = 'https://exemple.com/tiktok.com';
    (j['reseaux'] as List)[1]['lien'] = 'http://www.youtube.com/@lecolederiko';
    expect(Reseaux(jsonEncode(j)).liens.keys, [Reseau.instagram, Reseau.facebook]);
  });

  test('le sujet du jour passe avant le livre et le devoir ; à 7 h, il y a du nouveau', () {
    expect(janvier.duJour.map((p) => p.id), ['2027-01-12', 'livre-012', 'devoir-012', 'plus-305']);
    expect(janvier.aDuNouveau, isFalse);
    Progres.maintenant = () => janvier.prochain!.ouvre;
    expect(janvier.aDuNouveau, isTrue);
  });

  for (final (nom, taille) in [('telephone', const Size(390, 844)), ('petit', const Size(320, 568)), ('tablette', const Size(800, 1280)), ('couchee', const Size(1280, 800)), if (vues != null) ('grand', const Size(390, 1500))]) {
    testWidgets('les quatre pages, $nom', (t) async {
      await poser(t, EcranReseaux(reseaux: janvier), taille: taille);
      expect(find.text('Le sujet du jour'), findsOneWidget);
      expect(find.textContaining('Mercredi 13 janvier à 7 h'), findsOneWidget);
      await vue(t, '$nom-jour');
      for (final r in Reseau.values) {
        t.state<ScrollableState>(find.byType(Scrollable).first).position.jumpTo(0);
        await t.pump();
        await t.scrollUntilVisible(find.byKey(Key('page-${r.name}')), 200, scrollable: find.byType(Scrollable).first);
        await t.tap(find.byKey(Key('page-${r.name}')));
        await t.pump();
        await t.pump(const Duration(milliseconds: 300));
        await t.drag(find.byType(CustomScrollView), const Offset(0, -420));
        if (nom == 'grand' || nom == 'couchee') t.state<ScrollableState>(find.byType(Scrollable).first).position.jumpTo(424);
        await t.pump();
        expect(find.text('Voir sur ${r.nom}'), findsOneWidget);
        await vue(t, '$nom-${r.name}');
        expect(t.takeException(), isNull);
      }
    });
  }

  testWidgets('une série ne montre que ses publications', (t) async {
    await poser(t, EcranReseaux(reseaux: janvier));
    await t.drag(find.byType(CustomScrollView), const Offset(0, -500));
    await t.pump();
    await t.tap(find.byKey(const Key('liste-livres')));
    await t.pump();
    expect(find.byKey(const Key('publication-livre-012')), findsOneWidget);
    expect(find.byKey(const Key('publication-2027-01-12')), findsNothing);
  });

  testWidgets('avant le premier jour : un compte à rebours et la vidéo de présentation', (t) async {
    Progres.maintenant = () => DateTime.utc(2026, 12, 26, 12);
    Reseaux.fil.value = defaut;
    await poser(t, EcranReseaux(reseaux: defaut));
    expect(find.textContaining('Vendredi 1er janvier à 7 h, dans 6 jours'), findsOneWidget);
    await vue(t, 'avant');
    await t.scrollUntilVisible(find.byKey(const Key('video-presentation')), 300, scrollable: find.byType(Scrollable).first);
    await t.ensureVisible(find.byKey(const Key('video-presentation')));
    await t.pump();
    await t.tap(find.byKey(const Key('video-presentation')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('presentation-telephone')), findsOneWidget);
    expect(find.byKey(const Key('presentation-brochure')), findsOneWidget);
    expect(find.byKey(const Key('presentation-tutoriel')), findsOneWidget);
    await vue(t, 'choix');
  });

  test('l\'adresse exacte d\'une publication est lue, sauf si elle sort du réseau', () {
    final j = jsonDecode(lire('test/donnees_reseaux.json')) as Map<String, dynamic>;
    (j['publications'] as List)[0]['liens'] = {'youtube': 'https://www.youtube.com/shorts/abc', 'tiktok': 'https://exemple.com/x'};
    expect({for (final MapEntry(:key, :value) in Reseaux(jsonEncode(j)).publications.first.liens.entries) key.name: '$value'}, {'youtube': 'https://www.youtube.com/shorts/abc'});
  });

  test('les cartes fermées : les six prochains jours, sans dépasser la fin de l\'année', () {
    expect(defaut.fermes.map((f) => f.liste), ['quiz', 'jeu', 'parents', 'astuce', 'cours', 'fait-main']);
    expect(janvier.fermes.first, (date: DateTime(2027, 1, 13), liste: 'fait-main'));
    final j = jsonDecode(lire('test/donnees_reseaux.json')) as Map<String, dynamic>;
    j['prochain'] = {'date': '2027-12-30', 'ouvre': '2027-12-30T06:00:00.000Z', 'theme': ''};
    expect(Reseaux(jsonEncode(j)).fermes, hasLength(2));
  });

  testWidgets('sans image, l\'application construit la carte', (t) async {
    await poser(
      t,
      Scaffold(
        body: GridView.count(crossAxisCount: 3, childAspectRatio: 3 / 4, mainAxisSpacing: 2, crossAxisSpacing: 2, children: [
          for (final p in janvier.publications.take(17)) CarteRiko.de(p),
          CarteRiko(liste: 'jeu', titre: 'Samedi\n9 janvier', numero: 0, ferme: 'à 7 h'),
        ]),
      ),
    );
    expect(find.text(janvier.publications.first.titre), findsWidgets);
    await vue(t, 'cartes');
    await poser(t, Center(child: SizedBox(width: 360, height: 202, child: CarteRiko.de(janvier.publications.first))));
    await vue(t, 'carte-large');
    expect(t.takeException(), isNull);
  });

  testWidgets('à 7 h, la date, le compteur et le sujet changent sous les yeux de l\'enfant', (t) async {
    final j = jsonDecode(lire('test/donnees_reseaux.json')) as Map<String, dynamic>, publications = j['publications'] as List;
    final demain = {...publications.first as Map<String, dynamic>, 'id': '2027-01-13', 'date': '2027-01-13', 'liste': 'fait-main', 'titre': 'Le sujet neuf'};
    j
      ..['version'] = 20270113
      ..['publications'] = [demain, ...publications]
      ..['prochain'] = {'date': '2027-01-14', 'ouvre': '2027-01-14T06:00:00.000Z', 'theme': 'Jeudi : conseil'};
    Reseaux.fil.value = janvier;
    await poser(t, const EcranReseaux(), taille: const Size(390, 1500));
    expect(find.text('mardi 12 janvier'), findsOneWidget);
    expect(find.text('37 publications'), findsOneWidget);
    // 7 h passées, la page du site pas encore reçue : l'ancien sujet ne se dit plus « du jour »
    Progres.maintenant = () => janvier.prochain!.ouvre;
    await t.pump(const Duration(seconds: 31));
    expect(find.text('Le dernier sujet reçu'), findsOneWidget);
    Reseaux.fil.value = Reseaux(jsonEncode(j));
    await t.pump();
    expect(find.text('Le sujet du jour'), findsOneWidget);
    expect(find.text('mercredi 13 janvier'), findsOneWidget);
    expect(find.text('38 publications'), findsOneWidget);
    expect(find.text('Le sujet neuf'), findsWidgets);
    expect(find.textContaining('Jeudi 14 janvier à 7 h'), findsOneWidget);
    await t.pumpWidget(const SizedBox());
  });

  // les écrans de la fiche Google Play et du film (tool/reseaux-film) : VUES=dossier RATIO=3 flutter test test/reseaux_test.dart --plain-name store
  for (final (nom, taille) in [if (vues != null) ...[('store-tel', const Size(390, 800)), ('store-10h', const Size(1280, 800)), ('store-long', const Size(390, 2400))]]) {
    testWidgets('les écrans, $nom', (t) async {
      SharedPreferences.setMockInitialValues({'visite_reseaux_vue_v1': true});
      await poser(t, EcranReseaux(reseaux: janvier, progres: Progres(await SharedPreferences.getInstance())), taille: taille);
      await vue(t, '$nom-jour');
      for (final r in Reseau.values) {
        t.state<ScrollableState>(find.byType(Scrollable).first).position.jumpTo(nom == 'store-long' ? 0 : 330);
        await t.pump();
        await t.tap(find.byKey(Key('page-${r.name}')));
        await t.pump();
        await t.pump(const Duration(milliseconds: 300));
        if (nom == 'store-tel') t.state<ScrollableState>(find.byType(Scrollable).first).position.jumpTo(480);
        if (nom == 'store-10h' && r == Reseau.tiktok) t.state<ScrollableState>(find.byType(Scrollable).first).position.jumpTo(640);
        await t.pump();
        await vue(t, '$nom-${r.name}');
      }
      await poser(t, EcranPublication(reseaux: janvier, publication: janvier.duJour.first), taille: taille);
      await vue(t, '$nom-publication');
      if (nom == 'store-tel') {
        await poser(t, const Material(child: CarteRiko(liste: 'cours', titre: 'Mardi\n12 janvier', numero: 0, ferme: 'à 7 h')), taille: const Size(300, 400));
        await vue(t, 'store-cadenas');
      }
    });
  }

  for (final (nom, taille) in [('publi-tablette', const Size(800, 1280)), ('publi-couchee', const Size(1280, 800))]) {
    testWidgets('une publication ouverte sur tablette, $nom', (t) async {
      await poser(t, EcranPublication(reseaux: janvier, publication: janvier.duJour.first), taille: taille);
      expect(find.byKey(const Key('regarder')), findsOneWidget);
      await vue(t, nom);
      expect(t.takeException(), isNull);
    });
  }

  for (final (nom, page, taille) in [('visite-couchee', janvier, const Size(1280, 800)), ('visite', janvier, const Size(390, 844)), ('visite-petit', janvier, const Size(320, 568)), ('visite-avant', defaut, const Size(390, 844))]) {
    testWidgets('la visite guidée de la première ouverture, $nom', (t) async {
      Voix.disponible = false;
      Renardeau3D.actif = false;
      SharedPreferences.setMockInitialValues({});
      final p = Progres(await SharedPreferences.getInstance());
      await poser(t, EcranReseaux(reseaux: page, progres: p), taille: taille);
      final etapes = etapesVisiteReseaux(ouvert: page.publications.isNotEmpty, fermes: true), bulle = find.byKey(const Key('visite'));
      for (final (i, e) in etapes.indexed) {
        for (var k = 0; k < 8; k++) {
          await t.pump(const Duration(milliseconds: 200));
        }
        expect(find.descendant(of: bulle, matching: find.text(e.titre)), findsOneWidget);
        if (e.cible != null) {
          final b = t.getRect(find.byKey(Key(e.cible!)));
          expect(b.top >= 0 && b.top < taille.height, isTrue, reason: '${e.titre} $b');
          if (b.height < 300) expect(t.getRect(bulle).overlaps(b), isFalse, reason: '${e.titre} $b ${t.getRect(bulle)}');
        }
        await vue(t, '$nom-$i');
        await t.tap(find.byKey(const Key('visite-suivant')));
        await t.pump();
      }
      await t.pump(const Duration(seconds: 1));
      expect(bulle, findsNothing);
      expect(p.visiteReseaux, isFalse);
      await t.tap(find.byKey(const Key('aide-reseaux')));
      await t.pump(const Duration(seconds: 1));
      expect(bulle, findsOneWidget);
      expect(t.takeException(), isNull);
      await t.pumpWidget(const SizedBox());
      await t.pump(const Duration(seconds: 2));
    });
  }

  testWidgets('sortir de l\'application demande un adulte', (t) async {
    final appels = <MethodCall>[];
    await poser(t, EcranPublication(reseaux: janvier, publication: janvier.duJour.first), taille: const Size(390, 1500));
    t.binding.defaultBinaryMessenger.setMockMethodCallHandler(const MethodChannel('plugins.flutter.io/url_launcher'), (a) async {
      appels.add(a);
      return true;
    });
    await vue(t, 'publication');
    await t.tap(find.byKey(const Key('lien-youtube')));
    await t.pumpAndSettle();
    expect(find.text('Pour les parents'), findsOneWidget);
    await t.enterText(find.byKey(const Key('porte-reponse')), '1');
    await t.tap(find.text('Valider'));
    await t.pumpAndSettle();
    expect(appels, isEmpty);
    await t.tap(find.byKey(const Key('lien-youtube')));
    await t.pumpAndSettle();
    final [a, b] = RegExp(r'(\d+) × (\d+)').firstMatch(t.widget<Text>(find.textContaining('Combien font')).data!)!.groups([1, 2]).map((x) => int.parse(x!)).toList();
    await t.enterText(find.byKey(const Key('porte-reponse')), '${a * b}');
    await t.tap(find.text('Valider'));
    await t.pumpAndSettle();
    expect(appels.single.arguments['url'], 'https://www.youtube.com/@lecolederiko');
  });

  testWidgets('la carte de l\'accueil, absente sans Internet', (t) async {
    Reseaux.fil.value = janvier;
    await poser(t, const Scaffold(body: Padding(padding: EdgeInsets.all(12), child: CarteReseaux())), taille: const Size(390, 180));
    expect(find.text(janvier.duJour.first.titre), findsWidgets);
    await vue(t, 'carte');
    Version.horsLigne = true;
    await poser(t, const Scaffold(body: Column(children: [CarteReseaux(key: Key('x')), BoutonVideoPresentation(key: Key('y'))])));
    expect(find.byType(InkWell), findsNothing);
  });
}
