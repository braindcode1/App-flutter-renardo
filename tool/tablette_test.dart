import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/tablette.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/carnets.dart';
import 'package:renardeau/ecrans/livre_cartes.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/album.dart';
import 'package:renardeau/ecrans/atelier.dart';
import 'package:renardeau/ecrans/bilan.dart';
import 'package:renardeau/ecrans/classes.dart';
import 'package:renardeau/ecrans/devoir.dart';
import 'package:renardeau/ecrans/ecole.dart';
import 'package:renardeau/ecrans/enfants.dart';
import 'package:renardeau/ecrans/explication.dart';
import 'package:renardeau/ecrans/fiche_jeu.dart';
import 'package:renardeau/ecrans/jeu_cartes.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/kits.dart';
import 'package:renardeau/ecrans/personnages.dart';
import 'package:renardeau/ecrans/quiz.dart';
import 'package:renardeau/ecrans/video_lecon.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Tous les écrans sur tablette, debout et couchée : `flutter test tool/tablette_test.dart --update-goldens`
/// Sortie : build/tablette/`<taille>-<écran>.png`. Un débordement fait échouer le test. Une seule taille : `--dart-define=TAILLE=10h`.
const tailles = {
  '10v': Size(800, 1280), // 10 pouces, 16:10
  '10h': Size(1280, 800),
  'tel': Size(412, 915), // téléphones
  'petit': Size(360, 740),
  '11v': Size(834, 1194), // 11 pouces, 4:3
  '11h': Size(1194, 834),
};
const seule = String.fromEnvironment('TAILLE');

/// Un seul écran : `--dart-define=ECRAN=accueil`.
const seul = String.fromEnvironment('ECRAN');

void main() {
  late Contenu contenu;

  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    SceneWeb.actif = false;
    EcranJeu.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    for (final (famille, fichiers) in const [
      ('Baloo2', ['fonts/Baloo2-600', 'fonts/Baloo2-700', 'fonts/Baloo2-800']),
      ('Musique', ['fonts/Musique']),
      ('Nunito', ['fonts/Nunito-400', 'fonts/Nunito-600', 'fonts/Nunito-700', 'fonts/Nunito-800']),
    ]) {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File('assets/$f.ttf').readAsBytesSync())));
      }
      await l.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT'] ?? '/opt/sdk/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
    await chargerKits();
    await CarteDevoir.charger();
  });

  Future<Progres> progres({bool neuf = false}) async {
    final etoiles = <String>[
      for (final (i, s) in contenu.salles.indexed)
        for (final (k, a) in s.activites.take(const [6, 0, 4, 3, 5, 2, 4, 3][i % 8]).indexed) '${a.num}:${k % 4 == 3 ? 2 : 3}',
    ];
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues(neuf ? {} : {
      'accueil_vu_v1': true, 'ecole_v1': true, 'surnom_v1': 'Super Lapin', 'etoiles_v1': etoiles, 'jeux_v1': ['course:3:18', 'tri:3:12', 'kart:2:9', 'globe:3:10'],
    });
    return Progres.charger();
  }

  Widget app(Widget home) => MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), builder: (_, e) => TexteTablette(child: e!), home: home);
  Activite lecon(int n) => contenu.activites.firstWhere((a) => a.num == n);

  final ecrans = <String, Widget Function(Progres)>{
    'accueil': (p) => RenardeauApp(contenu: contenu, progres: p),
    'ecole': (p) => RenardeauApp(contenu: contenu, progres: p, ongletInitial: 1),
    'jeux': (p) => RenardeauApp(contenu: contenu, progres: p, ongletInitial: 2),
    'ma-classe': (p) => RenardeauApp(contenu: contenu, progres: p, ongletInitial: 3),
    'parents': (p) => RenardeauApp(contenu: contenu, progres: p, ongletInitial: 4),
    'bienvenue': (p) => RenardeauApp(contenu: contenu, progres: p),
    'activite': (p) => app(EcranActivite(contenu: contenu, progres: p, activite: lecon(717))),
    'explication': (p) => app(EcranExplication(parole: lecon(717).parole, image: lecon(717).image, pose2d: lecon(717).pose)),
    'video': (p) => app(EcranVideoLecon(activite: lecon(327), chapitre: contenu.chapitre(lecon(327).chap))),
    'quiz': (p) => app(EcranQuiz(activite: lecon(717), progres: p, couleur: Couleurs.orange, clair: const Color(0xFFFFF3E0), contenu: contenu)),
    'devoir': (p) => app(EcranDevoir(activite: lecon(717), contenu: contenu, progres: p)),
    'album': (p) => app(EcranAlbum(contenu: contenu, progres: p)),
    'cartes': (p) => app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.cartes)),
    'jeu-cartes': (p) => app(EcranJeuCartes(contenu: contenu, progres: p)),
    'duel': (p) => app(EcranDuel(contenu: contenu, progres: p)),
    'fiche-jeu': (p) => app(FicheJeu(jeu: jeux.firstWhere((j) => j.id == 'course-du-zodiaque'), contenu: contenu, progres: p, onActivites: () {})),
    'jeu': (p) => app(EcranJeu(jeu: jeux.firstWhere((j) => j.id == 'course-du-zodiaque'), contenu: contenu, progres: p)),
    'kits': (p) => app(EcranKits(contenu: contenu, progres: p)),
    'livres': (p) => app(EcranCarnets(contenu: contenu, progres: p)),
    'livre-cartes': (p) => app(EcranLivreCartes(contenu: contenu, progres: p)),
    'livre': (p) => app(EcranLivre(livre: Livre.values.first, classe: classes.firstWhere((c) => c.age != null), contenu: contenu, progres: p)),
    'kit': (p) => app(EcranKit(kit: kits.first, contenu: contenu, progres: p)),
    'personnages': (p) => app(EcranPersonnages(progres: p)),
    'enfants': (p) => app(EcranEnfants(contenu: contenu, progres: p)),
    'bilan': (p) => app(EcranBilan(contenu: contenu, progres: p)),
    'atelier': (p) => app(Atelier(progres: p)),
    'salle': (p) => app(Scaffold(body: FeuilleSalle(salle: contenu.salles.firstWhere((s) => s.id == 'cultures'), contenu: contenu, progres: p))),
    'classe': (p) => app(EcranClasse(contenu: contenu, progres: p, classe: classes.first)),
  };

  for (final MapEntry(key: taille, value: dp) in tailles.entries) {
    if (seule.isNotEmpty && seule != taille) continue;
    for (final MapEntry(key: nom, value: ecran) in ecrans.entries) {
      if (seul.isNotEmpty ? seul != nom : dp.shortestSide < 600) continue; // les téléphones : seulement sur demande
      testWidgets('$taille-$nom', (t) async {
        t.view.physicalSize = dp;
        t.view.devicePixelRatio = 1;
        addTearDown(t.view.reset);
        debugDisableShadows = false; // les vraies ombres, pas des contours noirs
        await t.pumpWidget(ecran(await progres(neuf: nom == 'bienvenue')));
        await t.pump(const Duration(seconds: 1));
        for (var i = 0; i < 2; i++) {
          await t.runAsync(() async {
            for (final e in find.byType(Image, skipOffstage: false).evaluate()) {
              await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
            }
          });
          await t.pump(const Duration(milliseconds: 500));
        }
        await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../build/tablette/$taille-$nom.png'));
        debugDisableShadows = true;
        await t.pumpWidget(const SizedBox.shrink());
        await t.pump(const Duration(seconds: 10));
      });
    }
  }
}
