import 'dart:io';
import 'dart:math';
import 'dart:ui' show ImageByteFormat;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart' show RenderRepaintBoundary;
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/tablette.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/bibliotheque.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/jeux_mots.dart';
import 'package:renardeau/data/lecture.dart';
import 'package:renardeau/data/cartes_lecteur.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/atelier_mots.dart';
import 'package:renardeau/ecrans/bibliotheque.dart';
import 'package:renardeau/ecrans/codes_secrets.dart';
import 'package:renardeau/ecrans/fiche_livre.dart';
import 'package:renardeau/ecrans/fin_livre.dart';
import 'package:renardeau/ecrans/liseuse.dart';
import 'package:renardeau/ecrans/poeme_coeur.dart';
import 'package:renardeau/ecrans/pouvoirs_lecteur.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_lecteur.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Tous les écrans de la bibliothèque, sur téléphones et tablettes, debout et couchés :
/// `flutter test tool/bibliotheque_captures_test.dart --dart-define=TAILLE=10h --dart-define=LIVRES=dossier-des-livres --update-goldens`
/// Un débordement fait échouer le test. Sortie : build/bibliotheque/`<taille>-<écran>.png`.
/// Avec `STORE=oui`, les tailles « tel » et « 10h » sont celles de la fiche Google Play (build/store/brut/, voir tool/fiche-store.cjs).
const tailles = {
  'petit': (Size(320, 568), 1.0),
  'tel': (Size(412, 915), 1.0),
  '7v': (Size(600, 960), 1.0), // 7 pouces
  '7h': (Size(960, 600), 1.0),
  '10v': (Size(800, 1280), 1.0),
  '10h': (Size(1280, 800), 1.0),
  '11v': (Size(834, 1194), 1.0),
  '11h': (Size(1194, 834), 1.0),
};
const duStore = {'tel': (Size(1080, 2160), 2.625), '10h': (Size(2560, 1600), 2.0)};
const seule = String.fromEnvironment('TAILLE'), seul = String.fromEnvironment('ECRAN');
/// FILM=<dossier> : les mêmes écrans en mouvement, vingt-quatre images par seconde, pour la vidéo (tool/livres/film.mjs).
const film = String.fromEnvironment('FILM');
const dossier = String.fromEnvironment('LIVRES', defaultValue: 'en-ligne/bibliotheque'), store = String.fromEnvironment('STORE') == 'oui';

void main() {
  late Contenu contenu;
  late Bibliotheque b;
  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    SceneWeb.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    b = Bibliotheque(File('assets/data/bibliotheque.json').readAsStringSync());
    for (final (famille, fichiers) in const [
      ('Baloo2', ['Baloo2-600', 'Baloo2-700', 'Baloo2-800']),
      ('Nunito', ['Nunito-400', 'Nunito-600', 'Nunito-700', 'Nunito-800']),
    ]) {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f.ttf').readAsBytesSync())));
      }
      await l.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT'] ?? '/opt/sdk/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
  });

  const lus = ['fables-01', 'super-heros-10', 'princesses-01', 'contes-03', 'chansons-01', 'bd-02', 'menus-01', 'vegefruites-04'];
  LivreOuvert ouvert(String id) => LivreOuvert.lire(File('$dossier/$id.livre').readAsBytesSync());
  LivreRiko l(String id) => b.parId(id)!;
  Widget liseuse(Progres p, String id, int page) => EcranLiseuse(livre: l(id), biblio: b, contenu: contenu, progres: p, debut: page, ouvert: ouvert(id));
  FabriqueMots fab() => FabriqueMots(b, graine: 4, age: '6');
  Future<void> toucher(WidgetTester t, String cle) async {
    await t.tap(find.byKey(Key(cle)));
    await t.pump(const Duration(milliseconds: 500));
  }

  final ecrans = <String, (Widget Function(Progres), Future<void> Function(WidgetTester)?)>{
    'bibliotheque': ((p) => EcranBibliotheque(contenu: contenu, progres: p), null),
    // pour la fiche Google Play : les étagères pleines, et une fable
    'etageres': ((p) => EcranBibliotheque(contenu: contenu, progres: p), (t) async {
      await t.drag(find.byType(CustomScrollView).first, Offset(0, t.view.physicalSize.aspectRatio > 1 ? -90 : -150));
      await t.pump(const Duration(milliseconds: 500));
    }),
    'fable': ((p) => liseuse(p, 'fables-01', 2), null),
    'chercher': ((p) => EcranBibliotheque(contenu: contenu, progres: p, famille: 'histoires'), (t) async {
      await t.enterText(find.byType(TextField).first, 'dragon');
      await t.pump(const Duration(milliseconds: 500));
    }),
    'fiche': ((p) => EcranFicheLivre(livre: l('super-heros-10'), biblio: b, contenu: contenu, progres: p), null),
    'mes-livres': ((p) => EcranMesLivres(contenu: contenu, progres: p), null),
    'liseuse': ((p) => liseuse(p, 'super-heros-10', 3), null),
    'liseuse-geste': ((p) => liseuse(p, 'fables-01', 0), null),
    'karaoke': ((p) => liseuse(p, 'chansons-01', 2), null),
    'mots': ((p) => liseuse(p, 'fables-01', 2), (t) => toucher(t, 'mots-de-la-page')),
    'aide': ((p) => liseuse(p, 'amis-03', 2), (t) => toucher(t, 'aide-du-prof')),
    'fin': ((p) => EcranFinLivre(livre: l('super-heros-10'), ouvert: ouvert('super-heros-10'), biblio: b, contenu: contenu, progres: p), null),
    'bravo': ((p) => EcranBravoLivre(livre: l('super-heros-10'), neuf: true, contenu: contenu, progres: p), null),
    'pouvoirs': ((p) => EcranPouvoirsLecteur(progres: p), null),
    for (final (c, fille) in const [(CarteLecteur.aigle, false), (CarteLecteur.eveil, true), (CarteLecteur.magie, false), (CarteLecteur.expert, true)])
      'palier-${c.numero}': ((p) => FetePalier(carte: c, eleve: eleves.firstWhere((e) => e.fille == fille), livres: b.livres.take(12).toList(), progres: p), null),
    // la fête en mouvement, à 2,4 puis 4,3 secondes
    for (final (c, fille, ms) in const [(CarteLecteur.magie, false, 2400), (CarteLecteur.magie, false, 4300), (CarteLecteur.serment, true, 2400), (CarteLecteur.serment, true, 4300)])
      'fete-${c.numero}-$ms': ((p) => FetePalier(carte: c, eleve: eleves.firstWhere((e) => e.fille == fille), livres: b.livres.take(12).toList(), progres: p), (t) => t.pump(Duration(milliseconds: ms - 2000))),
    'atelier': ((p) => EcranAtelierMots(biblio: b, contenu: contenu, progres: p), null),
    'machine': ((p) => EcranMachine(progres: p, jouer: (_) {}), null),
    for (final j in JeuMots.values) 'jeu-${j.name}': ((p) => EcranPartieMots(jeu: j, progres: p, fabrique: fab()), null),
    'jeu-juste': ((p) => EcranPartieMots(jeu: JeuMots.image, progres: p, fabrique: fab()), (t) async {
      for (var i = 0; i < 4 && find.byKey(const Key('question-suivante')).evaluate().isEmpty; i++) {
        await t.ensureVisible(find.byKey(Key('choix-$i')));
        await toucher(t, 'choix-$i');
      }
    }),
    'poemes': ((p) => EcranPoemes(biblio: b, progres: p), null),
    for (var i = 0; i < 5; i++) 'poeme-$i': ((p) => EcranPoeme(poeme: b.poemes.reduce((a, c) => a.vers.length > c.vers.length ? a : c), biblio: b, progres: p), (t) async {
      await toucher(t, 'pas-$i');
      if (i == 3) await toucher(t, 'envoler');
    }),
    'poeme-su': ((p) => EcranPoeme(poeme: b.poemes.first, biblio: b, progres: p), (t) async {
      await toucher(t, 'pas-4');
      await toucher(t, 'je-le-sais');
    }),
    'codes': ((p) => EcranCodesSecrets(progres: p), (t) async {
      await t.enterText(find.byKey(const Key('code-secret')), 'carotte');
      await t.ensureVisible(find.byKey(const Key('ouvrir-code')));
      await toucher(t, 'ouvrir-code');
    }),
  };

  /// Les plans de la vidéo : l'écran, sa durée en images, et ce que fait le doigt à chaque image.
  final plans = <String, (Widget Function(Progres), int, Future<void> Function(WidgetTester, int)?)>{
    'etageres': ((p) => EcranBibliotheque(contenu: contenu, progres: p), 144, (t, i) async {
      final s = t.state<ScrollableState>(find.descendant(of: find.byType(CustomScrollView).first, matching: find.byType(Scrollable)).first).position;
      if (i > 20) s.jumpTo((s.pixels + 13 * Curves.easeInOut.transform(min(1, (i - 20) / 30))).clamp(0, s.maxScrollExtent));
    }),
    'fable': ((p) => liseuse(p, 'fables-01', 1), 150, (t, i) async {
      if (i % 44 == 22) await t.tap(find.byKey(const Key('page-apres')));
    }),
    'karaoke': ((p) => liseuse(p, 'chansons-01', 1), 144, null),
    'fete-g': ((p) => FetePalier(carte: CarteLecteur.magie, eleve: eleves.firstWhere((e) => !e.fille), livres: b.livres.take(12).toList(), progres: p), 204, null),
    'fete-f': ((p) => FetePalier(carte: CarteLecteur.serment, eleve: eleves.firstWhere((e) => e.fille), livres: b.livres.take(12).toList(), progres: p), 204, null),
    'fiche': ((p) => EcranFicheLivre(livre: l('princesses-01'), biblio: b, contenu: contenu, progres: p), 60, null),
  };

  Future<void> images(WidgetTester t) async {
    for (var i = 0; i < 2; i++) {
      await t.runAsync(() async {
        for (final e in find.byType(Image, skipOffstage: false).evaluate()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pump(const Duration(milliseconds: 500));
    }
  }

  if (film.isNotEmpty) {
    for (final MapEntry(key: nom, value: (ecran, n, geste)) in plans.entries) {
      if (seul.isNotEmpty && !seul.split(',').contains(nom)) continue;
      testWidgets('film-$nom', (t) async {
        t.view.physicalSize = const Size(620, 1240);
        t.view.devicePixelRatio = 620 / 411;
        addTearDown(t.view.reset);
        Bibliotheque.prete = b;
        // ignore: invalid_use_of_visible_for_testing_member
        SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'surnom_v1': 'Super Lapin', 'livres_geste_v1': true});
        final p = await Progres.charger();
        debugDisableShadows = false;
        Anim.actives = true;
        final cle = GlobalKey();
        await t.pumpWidget(RepaintBoundary(key: cle, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: ecran(p))));
        await t.runAsync(() async {
          for (final e in find.byType(Image, skipOffstage: false).evaluate()) {
            await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
          }
        });
        Directory('$film/$nom').createSync(recursive: true);
        for (var i = 0; i < n; i++) {
          await geste?.call(t, i);
          await t.pump(Duration(microseconds: 1000000 ~/ 24));
          await t.runAsync(() async {
            for (final e in find.byType(Image).evaluate()) {
              await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
            }
            // l'horloge des essais ne bat pas en vrai : la chanson avance d'une image à la fois
            for (final e in find.byType(CustomPaint).evaluate()) {
              if ((e.widget as CustomPaint).painter case final Chant c) {
                c.temps.value = 2700 + i * 1000 ~/ 24;
                (e.renderObject!.owner!).flushPaint();
              }
            }
            final im = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 620 / 411);
            File('$film/$nom/${'$i'.padLeft(3, '0')}.png').writeAsBytesSync((await im.toByteData(format: ImageByteFormat.png))!.buffer.asUint8List());
          });
        }
        debugDisableShadows = true;
        await t.pumpWidget(const SizedBox.shrink());
        await t.pump(const Duration(seconds: 10));
      });
    }
    return;
  }

  for (final MapEntry(key: taille, value: (dp, densite)) in (store ? duStore : tailles).entries) {
    if (seule.isNotEmpty && seule != taille) continue;
    for (final MapEntry(key: nom, value: (ecran, geste)) in ecrans.entries) {
      if (seul.isNotEmpty && !seul.split(',').contains(nom)) continue;
      testWidgets('$taille-$nom', (t) async {
        t.view.physicalSize = dp;
        t.view.devicePixelRatio = densite;
        addTearDown(t.view.reset);
        Bibliotheque.prete = b;
        // ignore: invalid_use_of_visible_for_testing_member
        SharedPreferences.setMockInitialValues({
          'accueil_vu_v1': true, 'surnom_v1': 'Super Lapin', 'livres_geste_v1': nom != 'liseuse-geste',
          'livres_lus_v1': nom == 'pouvoirs' ? [for (final l in b.livres.take(612)) l.id] : (nom == 'etageres' ? const <String>[] : lus), 'cartes_lecteur_v1': nom == 'pouvoirs' ? 11 : 0, 'livres_aimes_v1': ['manga-10', 'fables-01'], 'livres_a_lire_v1': [if (nom != 'etageres') ...['mega-01', 'amis-03']], 'livres_pages_v1': [if (nom != 'etageres') 'manga-10:4'],
        });
        final p = await Progres.charger();
        await p.motReussi('banane');
        await p.motReussi('citron');
        debugDisableShadows = false;
        Anim.actives = nom.startsWith('fete');
        await t.pumpWidget(MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), builder: (_, e) => TexteTablette(child: e!), home: ecran(p)));
        await t.pump(const Duration(seconds: 1));
        await images(t);
        if (geste != null) {
          await geste(t);
          await images(t);
        }
        await expectLater(find.byType(MaterialApp).first, matchesGoldenFile(store ? '../build/store/brut/$taille-livre-$nom.png' : '../build/bibliotheque/$taille-$nom.png'));
        debugDisableShadows = true;
        await t.pumpWidget(const SizedBox.shrink());
        await t.pump(const Duration(seconds: 10));
      });
    }
  }
}
