import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/aventure.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/histoires.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/histoires.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

String lire(String f) => File(f).readAsStringSync();
Map<String, Object> film(String nom) => {'chemin': '$nom.mp4', 'taille': 10, 'sha256': 'a' * 64, 'duree': 300};
Map<String, dynamic> catalogue([List<String> films = const [], List<String> teasers = const []]) {
  final j = jsonDecode(lire('assets/data/histoires.json')) as Map<String, dynamic>;
  for (final e in (j['episodes'] as List).cast<Map<String, dynamic>>()) {
    e
      ..remove('film')
      ..remove('teaser');
    if (films.contains(e['id'])) e['film'] = film('serie-${e['id']}');
    if (teasers.contains(e['id'])) e['teaser'] = film('teaser-${e['id']}');
  }
  return j;
}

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
    final icones = File('${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
    Anim.actives = false;
    Voix.disponible = false;
    contenu = Contenu.depuisJson(lire('assets/data/ia-enfants.json'));
  });
  tearDown(() => Progres.maintenant = DateTime.now);

  Future<Progres> progres([List<String> missions = const []]) async {
    SharedPreferences.setMockInitialValues({});
    final p = await Progres.charger();
    if (missions.isNotEmpty) await p.avancerAventure((e) => e.sac = {...e.sac, 'missions': missions});
    return p;
  }

  test('les données : trente épisodes, douze saisons, leurs images, et de vrais dimanches', () {
    final h = Histoires(lire('assets/data/histoires.json'));
    expect([h.episodes.length, h.saisons.length], [30, 12]);
    for (final e in h.episodes) {
      expect(File('assets/images/histoires/${e.affiche}.webp').existsSync(), isTrue, reason: e.id);
      expect(File('assets/images/histoires/${e.scene}.webp').existsSync() || e.film == null, isTrue, reason: 'grande image de ${e.id}');
      expect(File('assets/images/histoires/${e.afficheTeaser}.webp').existsSync() || e.teaser == null, isTrue, reason: 'affiche du teaser de ${e.id}');
      if (e.n > 1) expect(h.dimanche(e).weekday, DateTime.sunday, reason: e.id);
      expect(contenu.activites.any((a) => a.num == e.lecon), isTrue);
    }
    for (final s in h.saisons) {
      expect(File('assets/images/histoires/${s.image}.webp').existsSync(), isTrue, reason: s.titre);
    }
    expect(h.date(h.episodes[1]), 'dimanche 3 janvier');
  });

  test('un épisode s\'ouvre le dimanche, ou dès que sa mission est réussie', () async {
    final h = Histoires(jsonEncode(catalogue(['s01e01', 's01e02'], ['s01e03'])));
    final [un, deux, trois, quatre, ...] = h.episodes;
    Progres.maintenant = () => DateTime(2026, 12, 28, 20);
    var p = await progres();
    expect([for (final e in [un, deux, trois]) h.etat(e, p)], [EtatEpisode.ouvert, EtatEpisode.prochain, EtatEpisode.ferme]);
    expect([h.dodos(deux), h.vedette(p), h.prochain(p)], [6, un, deux]);
    // la mission l'ouvre tout de suite ; sans film, le suivant reste « bientôt », même mission faite
    p = await progres(['s01e02', 's01e03']);
    expect([for (final e in [deux, trois, quatre]) h.etat(e, p)], [EtatEpisode.ouvert, EtatEpisode.prochain, EtatEpisode.ferme]);
    // le dimanche venu, il s'ouvre tout seul
    p = await progres();
    Progres.maintenant = () => DateTime(2027, 1, 2, 23, 59);
    expect([h.etat(deux, p), h.dodos(deux)], [EtatEpisode.prochain, 1]);
    Progres.maintenant = () => DateTime(2027, 1, 3);
    expect([h.etat(deux, p), h.vedette(p), h.prochain(p)], [EtatEpisode.ouvert, deux, trois]);
  });

  test('catalogue clairsemé : dates, identifiants, lacunes et missions restent stables', () async {
    final j = catalogue(['s01e01']);
    final anciens = (j['episodes'] as List).cast<Map<String, dynamic>>();
    final tard = {...anciens.first, 'id': 's03e05', 'titre': 'Épisode de saison trois', 'film': film('s03e05')};
    final sparse = Histoires(jsonEncode({...j, 'episodes': [tard, anciens.first]}));
    final e = sparse.parId('s03e05')!;
    expect(e.n, 65);
    expect(e.numeroSaison, 3);
    expect(e.numeroEpisode, 5);
    expect(sparse.episodes.map((e) => e.id), ['s01e01', 's03e05']);
    expect(sparse.publication('s02e01'), EtatPublicationEpisode.absentCatalogue);
    expect(sparse.publication(e.id), EtatPublicationEpisode.publie);
    expect(sparse.manquantsSaison(2), 30);
    expect(sparse.manquants, 358);
    final dimanche = sparse.dimanche(e);
    final plein = Histoires(jsonEncode({...j, 'episodes': [tard, {...anciens.first, 'id': 's02e01'}, anciens.first]}));
    expect(plein.dimanche(plein.parId(e.id)!), dimanche);
    Progres.maintenant = () => DateTime(2026, 12, 28);
    final p = await progres([e.id]);
    expect(sparse.etat(e, p), EtatEpisode.ouvert);
    expect(plein.etat(plein.parId(e.id)!, p), EtatEpisode.ouvert);
    final dejaVu = await progres();
    expect(plein.etat(plein.parId(e.id)!, dejaVu), isNot(EtatEpisode.ouvert));
    await dejaVu.marquerHistoire(e.id);
    expect(plein.etat(plein.parId(e.id)!, dejaVu), EtatEpisode.ouvert);
    expect(() => Histoires.numero('s01e31'), throwsFormatException);
    expect(() => Histoires.numero('s00e01'), throwsFormatException);
    expect(() => Histoires(jsonEncode({...j, 'episodes': [tard, tard]})), throwsFormatException);
  });

  test('publication partielle : les fiches précédentes restent identifiées ; un film retiré explicitement ne revient pas', () {
    final j = catalogue(['s01e01', 's01e02']);
    final anciens = (j['episodes'] as List).cast<Map<String, dynamic>>();
    final ancien = Histoires(jsonEncode(j));
    final nouvelleFiche = {...anciens.first}..remove('film');
    final neuf = Histoires(jsonEncode({...j, 'version': ancien.version + 1, 'episodes': [nouvelleFiche]}));
    final fusion = Histoires(neuf.fusionnerAvec(ancien));
    expect(fusion.version, neuf.version);
    expect(fusion.episodes.length, ancien.episodes.length);
    expect(fusion.parId('s01e01')!.film, isNull);
    expect(fusion.publication('s01e01'), EtatPublicationEpisode.enPreparation);
    expect(fusion.publication('s01e02'), EtatPublicationEpisode.cataloguePrecedent);
    expect(fusion.parId('s01e02')!.film!.video.adresse, ancien.parId('s01e02')!.film!.video.adresse);
    expect(fusion.manquantsSaison(1), 29);
  });

  test('dans une mission, le film ne montre que l\'histoire : ni la chanson d\'ouverture, ni le générique', () {
    final v = Histoires(jsonEncode(catalogue(['s01e01']))).parId('s01e01')!.film!;
    const s = Duration(seconds: 1);
    expect(v.histoire(s * 218), (debut: s * 46, fin: s * 186));
    expect(Film(v.video, const [46, 127]).histoire(s * 145), (debut: s * 46, fin: s * 127), reason: 'un film sans annonce, d\'après le catalogue');
    expect(v.histoire(s * 60).debut, Duration.zero, reason: 'un film trop court reste entier');
  });

  test('un film spécial est à part : toujours à regarder, sans changer les épisodes ni leurs dimanches', () {
    final j = catalogue(['s01e01']), avant = Histoires(jsonEncode(j));
    j['speciaux'] = [
      {'id': 'ia01', 'titre': 'C\'est quoi, une IA ?', 'resume': 'r', 'lecon': 1, 'apprend': 'a', 'film': {'chemin': '/films/ia01.mp4', 'taille': 1}},
    ];
    final h = Histoires(jsonEncode(j));
    expect(h.episodes.length, avant.episodes.length);
    expect(h.dimanche(h.episodes[1]), avant.dimanche(avant.episodes[1]));
    expect([for (final e in h.films) e.id], ['s01e01', 'ia01']);
    // un catalogue plus récent qui n'en parle pas ne l'efface pas
    expect(Histoires(avant.fusionnerAvec(h)).speciaux.single.id, 'ia01');
  });

  test('un épisode ajouté sur le site arrive sans mise à jour, et reste là sans Internet', () async {
    final d = Directory.systemTemp.createTempSync('histoires'), neuf = catalogue(['s01e01', 's01e02', 's01e03']);
    neuf['version'] = 999912312359;
    (neuf['episodes'] as List)[2]['film'] = {'chemin': 'https://ailleurs.example/film.mp4'}; // un autre site : refusé
    (neuf['episodes'] as List)[3]['film'] = {'chemin': '/films/quatre.mp4'}; // seulement un lien : accepté
    final faux = _Client(utf8.encode(jsonEncode(neuf)));
    Histoires.dossier = () async => d;
    Histoires.client = () => faux;
    TestWidgetsFlutterBinding.ensureInitialized();
    await Histoires.actualiser(force: true);
    final h = Histoires.livre.value!;
    expect([for (final e in h.episodes.take(4)) e.film != null], [true, true, false, true]);
    expect('${h.episodes[3].film!.video.adresse}', 'https://renardeau-aventure-apprend.lovable.app/films/quatre.mp4');
    // l'application redémarre sans Internet : le dernier livre reçu est encore là
    Histoires.livre.value = null;
    faux.octets = utf8.encode('<html>pas un catalogue</html>');
    expect((await Histoires.charger()).version, 999912312359);
    // un catalogue illisible, ou plus ancien, ne remplace rien
    await Histoires.actualiser(force: true);
    faux.octets = utf8.encode(jsonEncode(catalogue()));
    await Histoires.actualiser(force: true);
    expect(Histoires.livre.value!.version, 999912312359);
    d.deleteSync(recursive: true);
  });

  for (final (nom, taille) in const [('telephone', Size(412, 915)), ('petit', Size(320, 568)), ('tablette', Size(1024, 768)), ('page', Size(412, 2050))]) {
    testWidgets('la page des histoires et le livre, $nom', (t) async {
      t.view.physicalSize = taille * (nom == 'telephone' || nom == 'page' ? 2 : 1);
      t.view.devicePixelRatio = nom == 'telephone' || nom == 'page' ? 2 : 1;
      addTearDown(t.view.reset);
      Progres.maintenant = () => DateTime(2026, 12, 28, 10);
      final p = (await t.runAsync(progres))!, h = Histoires(jsonEncode(catalogue(['s01e01'], ['s01e02']))), cle = GlobalKey<NavigatorState>();
      await t.pumpWidget(MaterialApp(navigatorKey: cle, debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: EcranHistoires(contenu: contenu, progres: p, allerA: (_) {}, histoires: h)));
      Future<void> images() async {
        await t.runAsync(() async {
          for (final i in find.byType(Image).evaluate()) {
            await precacheImage((i.widget as Image).image, i);
          }
        });
        await t.pump(const Duration(milliseconds: 600));
        await t.pump(const Duration(seconds: 1));
      }

      Future<void> photo(String suite) async {
        final d = Platform.environment['CAPTURES'];
        if (d == null) return;
        debugDisableShadows = false;
        for (final o in RendererBinding.instance.renderViews) {
          void salir(RenderObject r) => r
            ..markNeedsPaint()
            ..visitChildren(salir);
          salir(o);
        }
        await t.pump();
        await expectLater(find.byType(MaterialApp), matchesGoldenFile('$d/histoires-$nom$suite.png'));
        debugDisableShadows = true;
      }

      await images();
      expect(t.takeException(), isNull);
      expect(find.text('Regarder'), findsOneWidget);
      await photo('');
      await t.scrollUntilVisible(find.byKey(const Key('faire-mission')), 200, scrollable: find.byType(Scrollable).first);
      expect(find.text('Encore 6 dodos'), findsOneWidget);
      await images();
      await photo('-2');
      await t.scrollUntilVisible(find.byKey(const Key('histoires-jeu')), 200, scrollable: find.byType(Scrollable).first);
      await images();
      await photo('-3');
      expect(t.takeException(), isNull);
      // le livre : la page de l'épisode ouvert, puis celle du prochain
      await t.scrollUntilVisible(find.byKey(const Key('livre-histoire')), -200, scrollable: find.byType(Scrollable).first);
      await t.ensureVisible(find.byKey(const Key('livre-histoire')));
      await t.pump();
      await t.tap(find.byKey(const Key('livre-histoire')));
      await t.pumpAndSettle();
      await images();
      expect(find.text('Chapitre 1'), findsOneWidget);
      await photo('-livre');
      await t.drag(find.byType(PageView), Offset(-taille.width * .8, 0));
      await t.pumpAndSettle();
      expect(find.text('Chapitre 2'), findsOneWidget);
      expect(t.takeException(), isNull);
    });
  }
}

class _Client extends Fake implements HttpClient {
  _Client(this.octets);
  List<int> octets;
  @override
  Duration? connectionTimeout;
  @override
  String? userAgent;
  @override
  Future<HttpClientRequest> getUrl(Uri url) async => _Demande(octets);
  @override
  void close({bool force = false}) {}
}

class _Demande extends Fake implements HttpClientRequest {
  _Demande(this.octets);
  final List<int> octets;
  @override
  Future<HttpClientResponse> close() async => _Reponse(octets);
}

class _Reponse extends Stream<List<int>> with Fake implements HttpClientResponse {
  _Reponse(this.octets);
  final List<int> octets;
  @override
  int get statusCode => 200;
  @override
  StreamSubscription<List<int>> listen(void Function(List<int>)? onData, {Function? onError, void Function()? onDone, bool? cancelOnError}) => Stream.value(octets).listen(onData, onError: onError, onDone: onDone, cancelOnError: cancelOnError);
  @override
  Stream<List<int>> timeout(Duration timeLimit, {void Function(EventSink<List<int>>)? onTimeout}) => Stream.value(octets);
}
