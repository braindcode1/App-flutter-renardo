// « Attrape les 7 éléments », le petit jeu des téléchargements. Captures : CAPTURES=<dossier> flutter test test/mini_jeu_attente_test.dart
import 'dart:async';
import 'dart:io';
import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/impression.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/album.dart';
import 'package:renardeau/ecrans/fabrication.dart';
import 'package:renardeau/ecrans/histoires.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/mini_jeu_attente.dart';
import 'package:renardeau/widgets/sons.dart';
import 'package:renardeau/widgets/video_cours.dart';
import 'package:renardeau/widgets/voix.dart';
// ignore: depend_on_referenced_packages
import 'package:video_player_platform_interface/video_player_platform_interface.dart';

void main() {
  final film = VideoSite(nom: 'film-1', adresse: Uri.parse('https://exemple.test/film.mp4'), taille: 20000000, sha256: 'a' * 64);

  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    Anim.actives = Voix.disponible = false;
    for (final (nom, f) in [('Baloo2', 'Baloo2-800'), ('Nunito', 'Nunito-700')]) {
      await (FontLoader(nom)..addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f.ttf').readAsBytesSync())))).load();
    }
  });
  tearDownAll(() => Anim.actives = true);

  for (final (nom, taille) in const [('telephone', Size(412, 915)), ('petit', Size(360, 640)), ('tablette', Size(800, 1100)), ('lecon', Size(376, 211))]) {
    testWidgets('on attrape les sept éléments en une manche ($nom)', (t) async {
      t.view
        ..physicalSize = taille
        ..devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final sons = <String>[], cle = GlobalKey();
      Sons.temoin = sons.add;
      addTearDown(() => Sons.temoin = null);
      Widget jeu(double avance, {bool pret = false}) => RepaintBoundary(key: cle, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: Scaffold(body: Center(child: ConstrainedBox(constraints: BoxConstraints(maxWidth: nom == 'lecon' ? 999 : taille.height * .75), child: MiniJeuAttente(avance: avance, pret: pret, nom: nom == 'lecon' ? 'La vidéo' : 'Le film', hasard: Random(4)))))));
      Future<void> photo(String moment) async {
        await t.pump();
        final sortie = Platform.environment['CAPTURES'];
        if (sortie == null) return;
        await t.runAsync(() async {
          final i = await (cle.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
          File('$sortie/attente-$nom-$moment.png').writeAsBytesSync((await i.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
        });
      }

      await t.pumpWidget(jeu(.1));
      await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 1500))); // les images
      final etat = t.state<MiniJeuAttenteState>(find.byType(MiniJeuAttente)), zone = t.getRect(find.byKey(const Key('mini-jeu-attente')));
      // toucher à côté ne fait rien
      await t.tapAt(zone.topLeft + const Offset(4, 4));
      expect(etat.attrapes, isEmpty);
      for (var i = 0; i < 24 * 9; i++) {
        etat.avancer(1 / 24);
        if (i % 20 == 19 && etat.bulles.isNotEmpty) {
          final b = etat.bulles.first;
          await t.tapAt(zone.topLeft + Offset(b.dx * zone.width, b.dy * zone.height));
        }
        if (i == 24 * 4) {
          await t.pumpWidget(jeu(.46));
          await photo('jeu');
        }
      }
      expect(etat.attrapes, hasLength(7));
      expect(sons, contains('son-etoile-3'));
      for (var i = 0; i < 24 * 2; i++) {
        etat.avancer(1 / 24);
      }
      await photo('bravo');
      // le film n'est toujours pas là : une autre manche
      for (var i = 0; i < 24 * 2; i++) {
        etat.avancer(1 / 24);
      }
      expect(etat.attrapes, isEmpty);
      await t.pumpWidget(jeu(1, pret: true));
      for (var i = 0; i < 12; i++) {
        etat.avancer(1 / 24);
      }
      await photo('pret');
      expect(t.takeException(), isNull);
    });
  }

  group('pendant la préparation d\'un PDF', () {
    late List<String> sortis;
    late Completer<Uint8List> fini;
    late void Function(double) avancer;
    setUp(() {
      sortis = [];
      final avant = Sortie.telecharger;
      Sortie.telecharger = (_, nom) async => sortis.add(nom);
      addTearDown(() => Sortie.telecharger = avant);
    });
    // à créer dans le test : sa pendule est celle du test
    Widget livre() {
      fini = Completer();
      return MaterialApp(
          theme: themeRenardeau(),
          home: EcranFabrication(titre: 'Cahier', fichier: 'Cahier-CP', pages: 60, couverture: const SizedBox(), imprimer: false, couche: false, fabriquer: (_, av) {
            avancer = av;
            return fini.future;
          }),
        );
    }

    testWidgets('un livre long ouvre le jeu ; prêt, il s\'enregistre tout seul', (t) async {
      await t.pumpWidget(livre());
      await t.pump(const Duration(milliseconds: 600));
      expect(find.byType(MiniJeuAttente), findsNothing);
      await t.pump(const Duration(milliseconds: 700));
      avancer(.42);
      await t.pump();
      if (Platform.environment['CAPTURES'] case final d?) {
        await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 1500)));
        t.state<MiniJeuAttenteState>(find.byType(MiniJeuAttente)).avancer(1);
        await t.pump();
        await t.runAsync(() async {
          final i = await t.renderObject<RenderRepaintBoundary>(find.byType(RepaintBoundary).first).toImage(pixelRatio: 2);
          File('$d/attente-livre.png').writeAsBytesSync((await i.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
        });
      }
      final jeu = t.widget<MiniJeuAttente>(find.byType(MiniJeuAttente));
      expect((jeu.avance, jeu.pret, jeu.estPret), (.42, false, 'Ton livre est prêt'));
      fini.complete(Uint8List(1200000));
      await t.pump();
      await t.pump();
      expect(t.widget<MiniJeuAttente>(find.byType(MiniJeuAttente)).pret, isTrue);
      expect(sortis, isEmpty);
      await t.pump(MiniJeuAttente.annonce);
      await t.pump();
      expect(find.byType(MiniJeuAttente), findsNothing);
      expect(find.text('60 pages · 1,2 Mo'), findsOneWidget);
      expect(sortis, ['Cahier-CP']);
    });

    testWidgets('un livre raté efface le jeu et le dit', (t) async {
      await t.pumpWidget(livre());
      await t.pump(const Duration(milliseconds: 1300));
      expect(find.byType(MiniJeuAttente), findsOneWidget);
      fini.completeError(StateError('mémoire'));
      await t.pump();
      await t.pump();
      expect(find.byType(MiniJeuAttente), findsNothing);
      expect(find.text('Ce livre n\'a pas pu être préparé'), findsOneWidget);
    });

    for (final reussi in [true, false]) {
      testWidgets('les feuilles à imprimer aussi (${reussi ? 'réussies' : 'ratées'})', (t) async {
        SharedPreferences.setMockInitialValues({});
        final p = await Progres.charger();
        fini = Completer();
        await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Scaffold(body: Builder(builder: (c) => TextButton(onPressed: () => sortirPdf(c, p, nom: 'Album', imprimer: false, fabriquer: (_) => fini.future), child: const Text('sortir'))))));
        await t.tap(find.text('sortir'));
        await t.pumpAndSettle();
        final [a, b] = [for (final m in RegExp(r'\d+').allMatches(t.widget<Text>(find.textContaining('Combien font')).data!)) int.parse(m[0]!)];
        await t.enterText(find.byKey(const Key('porte-reponse')), '${a * b}');
        await t.tap(find.text('Valider'));
        await t.pump();
        await t.pump(const Duration(milliseconds: 300));
        expect(find.text('Je prépare les feuilles…'), findsOneWidget);
        await t.pump(const Duration(milliseconds: 1300));
        expect(find.byType(MiniJeuAttente), findsOneWidget);
        expect(t.getSize(find.byType(MiniJeuAttente)).height, t.view.physicalSize.height / t.view.devicePixelRatio, reason: 'tout l\'écran');
        reussi ? fini.complete(Uint8List(10)) : fini.completeError(StateError('mémoire'));
        await t.pump();
        await t.pump(MiniJeuAttente.annonce);
        await t.pumpAndSettle();
        expect(find.byType(MiniJeuAttente), findsNothing);
        expect(find.text('sortir'), findsOneWidget);
        expect(sortis, reussi ? ['Album'] : isEmpty);
      });
    }
  });

  group('pendant un vrai téléchargement', () {
    late Completer<File> arrivee;
    // à créer dans le test : sa pendule est celle du test
    void lent() => VideothequeSite.instance = _Lente(arrivee = Completer());
    tearDown(() => VideothequeSite.instance = VideothequeSite());

    testWidgets('un film qui se fait attendre ouvre le jeu ; « Fermer » marche toujours ; sans Internet, le jeu s\'efface', (t) async {
      lent();
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Builder(builder: (context) => TextButton(onPressed: () => EcranFilm.ouvrir(context, film, titre: 'Un film'), child: const Text('ouvrir')))));
      await t.tap(find.text('ouvrir'));
      await t.pump();
      await t.pump(const Duration(milliseconds: 600));
      expect(find.byType(MiniJeuAttente), findsNothing, reason: 'une vidéo rapide ne montre pas le jeu');
      await t.pump(const Duration(milliseconds: 900));
      expect(find.byType(MiniJeuAttente), findsOneWidget);
      expect(t.widget<MiniJeuAttente>(find.byType(MiniJeuAttente)).avance, .4);
      arrivee.completeError(const SocketException('hors ligne'));
      await t.pump();
      await t.pump();
      expect(find.byType(MiniJeuAttente), findsNothing);
      expect(find.textContaining('sans Internet'), findsOneWidget);
      await t.tap(find.byKey(const Key('fermer-film')));
      await t.pumpAndSettle();
      expect(find.byType(EcranFilm), findsNothing);
    });

    testWidgets('le film arrive pendant le jeu : « prêt », puis il commence tout seul', (t) async {
      lent();
      final lecteur = _Lecteur(), avant = VideoPlayerPlatform.instance;
      VideoPlayerPlatform.instance = lecteur;
      addTearDown(() => VideoPlayerPlatform.instance = avant);
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranFilm(video: film, titre: 'Un film')));
      await t.pump(const Duration(milliseconds: 1500));
      expect(t.widget<MiniJeuAttente>(find.byType(MiniJeuAttente)).pret, isFalse);
      arrivee.complete(File('film.mp4'));
      await t.pump();
      await t.pump();
      expect(t.widget<MiniJeuAttente>(find.byType(MiniJeuAttente)).pret, isTrue);
      expect(lecteur.joue, isFalse);
      await t.pump(MiniJeuAttente.annonce);
      await t.pump();
      expect(find.byType(MiniJeuAttente), findsNothing);
      expect(find.byKey(const Key('film')), findsOneWidget);
      expect(lecteur.joue, isTrue);
      await t.pumpWidget(const SizedBox());
      await t.pump(const Duration(seconds: 1));
    });

    testWidgets('la vidéo d\'une leçon aussi, sans déborder de son cadre', (t) async {
      lent();
      var secours = false;
      await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Scaffold(body: ListView(children: [VideoCours(video: film, titre: 'Une leçon', couleur: Couleurs.bleu, secours: () => secours = true)]))));
      await t.tap(find.byKey(const Key('video-cours')));
      await t.pump();
      await t.pump(const Duration(milliseconds: 1500));
      expect(find.byType(MiniJeuAttente), findsOneWidget);
      expect(t.getSize(find.byType(MiniJeuAttente)).aspectRatio, closeTo(16 / 9, .01));
      arrivee.completeError(const SocketException('hors ligne'));
      await t.pump();
      expect(secours, isTrue);
    });
  });
}

class _Lente extends VideothequeSite {
  _Lente(this.arrivee);
  final Completer<File> arrivee;
  @override
  Future<File> obtenir(VideoSite v, {void Function(double)? avance, bool Function()? annule, int? budget}) {
    avance?.call(.4);
    return arrivee.future;
  }
}

/// Un lecteur de vidéo qui ne lit rien.
class _Lecteur extends VideoPlayerPlatform {
  bool joue = false;
  @override
  Future<void> init() async {}
  @override
  Future<int?> createWithOptions(VideoCreationOptions options) async => 1;
  @override
  Stream<VideoEvent> videoEventsFor(int id) => Stream.value(VideoEvent(eventType: VideoEventType.initialized, duration: const Duration(minutes: 2), size: const Size(720, 1280)));
  @override
  Future<void> play(int id) async => joue = true;
  @override
  Future<void> pause(int id) async {}
  @override
  Future<void> dispose(int id) async {}
  @override
  Future<void> setLooping(int id, bool looping) async {}
  @override
  Future<void> setVolume(int id, double volume) async {}
  @override
  Future<void> setPlaybackSpeed(int id, double speed) async {}
  @override
  Future<Duration> getPosition(int id) async => Duration.zero;
  @override
  Future<void> setMixWithOthers(bool mix) async {}
  @override
  Widget buildViewWithOptions(VideoViewOptions options) => const SizedBox.expand();
}
