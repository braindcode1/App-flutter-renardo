import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/controle_parental.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/revisions.dart';
import 'package:renardeau/app/impression.dart';
import 'package:renardeau/ecrans/album.dart';
import 'package:renardeau/ecrans/bilan.dart';
import 'package:renardeau/ecrans/controle_parental.dart';
import 'package:renardeau/ecrans/enfants.dart';
import 'package:renardeau/ecrans/equipe.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/quiz.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_collection.dart';
import 'package:renardeau/widgets/carte_pays.dart';
import 'package:renardeau/widgets/limite_temps.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/saisie_code.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Les captures du site (`build/site/`, 1080 × 2340) : les vrais écrans, avec une famille d'exemple.
/// `FLUTTER_ROOT=… flutter test tool/site_test.dart --update-goldens`
void main() {
  late Contenu contenu;
  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    EcranJeu.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    Monde.lire(File('assets/data/monde.json').readAsStringSync(), File('assets/data/contours.json').readAsStringSync());
    Future<void> police(String famille, List<String> fichiers) async {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File(f).readAsBytesSync())));
      }
      await l.load();
    }

    await police('Baloo2', [for (final g in [600, 700, 800]) 'assets/fonts/Baloo2-$g.ttf']);
    await police('Nunito', [for (final g in [400, 600, 700, 800]) 'assets/fonts/Nunito-$g.ttf']);
    await police('MaterialIcons', ['${Platform.environment['FLUTTER_ROOT'] ?? '/opt/sdk/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf']);
  });

  /// Une semaine d'exemple : Léo a travaillé cinq jours, sa sœur Zoé attend son tour.
  Future<Progres> famille() async {
    final vrai = DateTime.now();
    final fin = DateTime(vrai.year, vrai.month, vrai.day, 17);
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'ecole_v1': true, 'surnom_v1': 'Léo', 'jeux_v1': ['course:3:18', 'kart:2:9', 'globe:3:10']});
    final p = await Progres.charger();
    addTearDown(() => Progres.maintenant = DateTime.now);
    final quiz = [for (final s in contenu.salles) ...s.activites.where((a) => a.quiz).take(2)];
    var k = 0;
    for (final (jour, nb) in const [(12, 6), (6, 2), (5, 3), (3, 1), (2, 4), (0, 2)]) {
      Progres.maintenant = () => DateTime(fin.year, fin.month, fin.day - jour, 17);
      for (var i = 0; i < nb; i++, k++) {
        await p.noter(quiz[k].num, k % 4 == 3 ? 2 : 3);
        if (k.isEven) await p.aRevoirDemain(quiz[k].num, k % 5);
      }
      await p.noterJeu(jour.isEven ? 'tri' : 'course', etoiles: 3, score: 12);
      await ControleParental(p).ajouterTemps(jour == 0 ? 720 : 1200);
      for (final r in p.revisions.where((r) => r.etape < 3 && r.lecon == quiz[jour > 5 ? 0 : 2].num).toList()) {
        await p.noterRevision(r.lecon, r.question, juste: true);
      }
    }
    for (var i = 0; i < 2; i++) {
      await p.noterRevision(quiz[0].num, 0, juste: true);
    }
    await p.ajouterProfil('Zoé');
    await ControleParental(p).changerLimite(30);
    await ControleParental(p, profil: 'p2').changerLimite(15);
    await ControleParental(p).definirCode('2468');
    return p;
  }

  Future<void> capturer(WidgetTester t, String nom, Widget ecran, {Future<void> Function()? avant}) async {
    t.view.physicalSize = const Size(1080, 2340);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    Future<void> images() async {
      await t.pumpAndSettle();
      await t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
        }
      });
      await t.pumpAndSettle();
    }

    await t.pumpWidget(ecran);
    await images();
    if (avant != null) {
      await avant();
      await images();
    }
    await expectLater(find.byType(MaterialApp).first, matchesGoldenFile('../build/site/$nom.png'));
    await t.pumpWidget(const SizedBox());
  }

  Widget app(Widget e) => MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: e);
  Future<void> voir(WidgetTester t, String cle, {double haut = 120}) async {
    final f = find.byKey(Key(cle));
    await t.scrollUntilVisible(f, 200, scrollable: find.byType(Scrollable).first);
    await t.pumpAndSettle();
    await t.drag(find.byType(Scrollable).first, Offset(0, haut - t.getTopLeft(f).dy));
  }

  testWidgets('accueil avec révisions', (t) async {
    final p = await famille();
    await capturer(t, 'accueil-revisions', RenardeauApp(contenu: contenu, progres: p), avant: () => voir(t, 'jouer', haut: 420));
  });
  testWidgets('révision', (t) async {
    final p = await famille();
    await capturer(t, 'revision', app(EcranQuiz.revision(revisions: p.questionsDuJour(contenu).take(Revisions.parSeance).toList(), progres: p)), avant: () async {
      await t.tap(find.byKey(Key(p.questionsDuJour(contenu).first.reponse ? 'quiz-vrai' : 'quiz-faux')));
    });
  });
  testWidgets('enfants', (t) async {
    final p = await famille();
    await capturer(t, 'qui-joue', RenardeauApp(contenu: contenu, progres: p), avant: () => t.tap(find.byKey(const Key('changer-enfant'))));
  });
  testWidgets('gestion des enfants', (t) async {
    await capturer(t, 'mes-enfants', app(EcranEnfants(progres: await famille())));
  });
  testWidgets('bilan', (t) async {
    await capturer(t, 'bilan', app(EcranBilan(contenu: contenu, progres: await famille())));
  });
  testWidgets('contrôle parental', (t) async {
    await capturer(t, 'controle-parental', app(ControleParentalEcran(progres: await famille())), avant: () async {
      for (final c in '2468'.split('')) {
        await t.tap(find.text(c));
        await t.pump();
      }
    });
  });
  testWidgets('code', (t) async {
    await capturer(t, 'code-parent', app(Builder(builder: (c) => TextButton(onPressed: () => saisirCode(Navigator.of(c), titre: 'Code parent', sousTitre: 'Pour ouvrir les réglages', oubli: true), child: const Text('x')))), avant: () async {
      await t.tap(find.text('x'));
      await t.pumpAndSettle();
      await t.tap(find.text('2'));
    });
  });
  testWidgets('temps terminé', (t) async {
    await capturer(t, 'temps-termine', app(EcranLimite(progres: await famille())));
  });
  for (final (nom, onglet) in const [('ma-classe', 3), ('parents', 4)]) {
    testWidgets(nom, (t) async {
      await capturer(t, nom, RenardeauApp(contenu: contenu, progres: await famille(), ongletInitial: onglet));
    });
  }

  /// Un album d'exemple : les leçons dont la carte est la plus parlante, plus une matière entière.
  Future<Progres> collection() async {
    final p = await famille();
    for (final (i, n) in const [48, 50, 24, 332, 282, 205, 155, 398, 330, 341, 173, 90, 65, 78, 266, 75, 97, 318, 402, 340].indexed) {
      await p.noter(n, i % 5 == 3 ? 1 : (i % 4 == 2 ? 2 : 3));
    }
    for (final a in contenu.salles.firstWhere((s) => s.id == 'citoyennete').activites) {
      await p.noter(a.num, 3);
    }
    return p;
  }

  testWidgets('album', (t) async {
    final p = await collection();
    await capturer(t, 'album', app(EcranAlbum(contenu: contenu, progres: p)));
    await capturer(t, 'album-cartes', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.cartes)), avant: () => voir(t, 'filtre-gagnees', haut: 100));
    await capturer(t, 'album-diplomes', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.diplomes)), avant: () => voir(t, 'vue-diplomes', haut: 80));
    for (final id in const ['terre', 'histoire', 'citoyennete']) {
      await capturer(t, 'equipe-$id', app(EcranEquipe(salle: contenu.salles.firstWhere((s) => s.id == id), contenu: contenu, progres: p)));
    }
    await capturer(t, 'accueil-album', RenardeauApp(contenu: contenu, progres: p), avant: () => voir(t, 'jouer', haut: 90));
  });
  const visites = ['fr', 'eg', 'jp', 'br', 'ke', 'in', 'us', 'ma', 'is', 'sn', 'au', 'gr', 'es', 'dz', 'it', 'ca'];
  testWidgets('monde', (t) async {
    final p = await collection();
    await capturer(t, 'monde-ferme', app(EcranAlbum(contenu: contenu, progres: await Progres.charger(), vue: Vue.monde)));
    for (final c in visites) {
      await p.conquerir(c);
    }
    await capturer(t, 'monde', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.monde)), avant: () => voir(t, 'vue-monde', haut: 80));
    await capturer(t, 'monde-cartes', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.monde)), avant: () => voir(t, 'continent-conquis', haut: 90));
    await p.choisirCollection(Collection.vege);
    await capturer(t, 'album-vegefruites', app(EcranAlbum(contenu: contenu, progres: p, vue: Vue.cartes)), avant: () => voir(t, 'collection-vege', haut: 90));
  });
  testWidgets('planche du monde', (t) async {
    t.view.physicalSize = const Size(1600, 1130);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await collection();
    await p.choisirCollection(Collection.vege);
    final a = Album(contenu, p)..collection;
    CarteAlbum c(int n) => a.deLecon(contenu.activites.firstWhere((x) => x.num == n))!;
    await p.choisirCollection(Collection.foret);
    final b = Album(contenu, p);
    Future<void> planche(String nom, Widget w) async {
      await t.pumpWidget(app(Scaffold(backgroundColor: Couleurs.creme, body: Center(child: w))));
      for (var i = 0; i < 2; i++) {
        await t.runAsync(() async {
          for (final e in find.byType(Image).evaluate()) {
            await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
          }
        });
        await t.pumpAndSettle();
      }
      await expectLater(find.byType(MaterialApp), matchesGoldenFile('../build/site/$nom.png'));
    }

    await planche('cartes-monde', Wrap(spacing: 24, runSpacing: 24, alignment: WrapAlignment.center, children: [
      for (final w in [RectoPays(Monde.de('fr')), VersoPays(Monde.de('fr')), RectoPays(Monde.de('sn')), VersoPays(Monde.de('sn')), RectoCarte(c(312), Metal.or), VersoFiche(c(312)), VersoFiche(b.deLecon(contenu.activites.firstWhere((x) => x.num == 48))!), const VersoMonde()]) SizedBox(width: 360, child: w),
    ]));
    await planche('affiche-monde', AfficheMonde(conquis: visites.toSet(), surnom: 'Léo'));
  });
  testWidgets('cartes et diplôme', (t) async {
    final p = await collection();
    final a = Album(contenu, p);
    CarteAlbum c(int n) => a.deLecon(contenu.activites.firstWhere((x) => x.num == n))!;
    t.view.physicalSize = const Size(1600, 1130);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    Future<void> planche(String nom, Widget w) async {
      await t.pumpWidget(app(Scaffold(backgroundColor: Couleurs.creme, body: Center(child: w))));
      for (var i = 0; i < 2; i++) {
        await t.runAsync(() async {
          for (final e in find.byType(Image).evaluate()) {
            await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
          }
        });
        await t.pumpAndSettle();
      }
      await expectLater(find.byType(MaterialApp), matchesGoldenFile('../build/site/$nom.png'));
    }

    await planche('cartes', Wrap(spacing: 24, runSpacing: 24, alignment: WrapAlignment.center, children: [
      for (final w in [RectoCarte(c(48), Metal.or), RectoCarte(c(332), Metal.argent), RectoCarte(c(24), Metal.bronze), RectoCarte(a.deMatiere(contenu.salles[1]), Metal.or), RectoCarte(c(155), Metal.or), RectoCarte(c(282), Metal.argent), const VersoCarte(), CarteAGagner(c(343))]) SizedBox(width: 360, child: w),
    ]));
    await planche('diplome', FeuilleDiplome.matiere(a.diplome(contenu.salles.firstWhere((s) => s.id == 'citoyennete')), surnom: 'Léo', date: DateTime(2026, 12, 23), joueurs: a.feuille(a.diplome(contenu.salles.firstWhere((s) => s.id == 'citoyennete'))).joueurs));
    final ctx = t.element(find.byType(Scaffold));
    await t.runAsync(() async => File('build/site/cartes.pdf').writeAsBytesSync(await pdfCartes(ctx, [for (final g in a.gagnees.take(7)) carteDeLecon(g.$1, g.$2), carteDePays(Monde.de('fr')), carteDePays(Monde.de('sn'))])));
    if (!ctx.mounted) return;
    await t.runAsync(() async => File('build/site/album.pdf').writeAsBytesSync(await pdfAlbum(ctx, a, [for (final s in contenu.salles) if (const ['terre', 'histoire'].contains(s.id)) s])));
  });
}
