import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/ecole.dart';
import 'package:renardeau/data/matieres.dart' as app;
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/ecole.dart';
import 'package:renardeau/ecrans/livre.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/jeux/circuit.dart';
import 'package:renardeau/jeux/serveur.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

late Contenu contenu;
late Map<String, dynamic> json;

Future<Progres> progresAvec(Map<int, int> etoiles) async {
  SharedPreferences.setMockInitialValues({
    'accueil_vu_v1': true,
    'etoiles_v1': [for (final e in etoiles.entries) '${e.key}:${e.value}'],
  });
  return Progres.charger();
}

/// Lit un fichier GLB : en-tête, puis le JSON du modèle (noms des animations et des matériaux).
Map<String, dynamic> lireGlb(File f) {
  final o = f.readAsBytesSync();
  final d = ByteData.sublistView(o);
  expect(d.getUint32(0, Endian.little), 0x46546C67, reason: '${f.path} : pas un GLB'); // « glTF »
  expect(d.getUint32(8, Endian.little), o.length, reason: '${f.path} : taille');
  final l = d.getUint32(12, Endian.little);
  expect(d.getUint32(16, Endian.little), 0x4E4F534A, reason: '${f.path} : bloc JSON'); // « JSON »
  return jsonDecode(utf8.decode(o.sublist(20, 20 + l))) as Map<String, dynamic>;
}

void main() {
  setUpAll(() {
    Anim.actives = false;
    Voix.disponible = false;
    SceneWeb.actif = false;
    final texte = File('assets/data/ia-enfants.json').readAsStringSync();
    contenu = Contenu.depuisJson(texte);
    json = jsonDecode(texte) as Map<String, dynamic>;
  });

  /// Le contenu avec des chapitres modifiés (pour simuler un autre agent qui ajoute des matières).
  Contenu avecChapitres(List<Map<String, dynamic>> enPlus, {Map<int, String?> matieres = const {}}) {
    final j = jsonDecode(jsonEncode(json)) as Map<String, dynamic>;
    for (final c in j['chapitres'] as List) {
      final n = c['n'] as int;
      if (matieres.containsKey(n)) c['matiere'] = matieres[n];
    }
    (j['chapitres'] as List).addAll(enPlus);
    return Contenu.depuisJson(jsonEncode(j));
  }

  Map<String, dynamic> chapitre(int n, String? matiere) => {
        'n': n, 'matiere': ?matiere, 'titre': 'Chapitre $n', 'couleur': '#4D7C0F', 'clair': '#E8F5D3',
        'pose': 'reflechit', 'accroche': 'Accroche du chapitre $n.', 'contenu': <String>[],
      };

  group('salles de classe', () {
    test('les 6 matières V3 : chapitres 70 à 81, une salle, une île du circuit', () {
      const v3 = {'logique': 70, 'apprendre': 72, 'securite': 74, 'argent': 76, 'cuisine': 78, 'contes': 80};
      for (final e in v3.entries) {
        expect(contenu.matieres.map((m) => m.id), contains(e.key));
        final m = app.matieres.firstWhere((m) => m.id == e.key);
        expect([for (final c in m.chapitres(contenu)) c.n], containsAll([e.value, e.value + 1]), reason: e.key);
        expect(matiereDuChapitre(e.value, contenu), e.key);
        expect(matiereDuChapitre(e.value + 1, contenu), e.key);
        expect(iles.where((i) => i.matiere == e.key), hasLength(1), reason: e.key);
      }
      expect(matiereDuChapitre(900, contenu), 'libre');
    });

    test('une salle par matière qui a des chapitres, dans l\'ordre des matières', () {
      expect([for (final s in contenu.salles) s.id], ['citoyennete', 'monde', 'temps', 'histoire', 'anglais', 'francais', 'maths', 'espagnol', 'biologie', 'chimie', 'emc', 'evar', 'cultures', 'langues', 'art', 'musique', 'techno', 'geographie', 'terre', 'sport', 'logique', 'apprendre', 'securite', 'argent', 'cuisine', 'contes', 'ia']);
      expect(contenu.matieres.map((m) => m.id), contains('geometrie'), reason: 'prévue, sans chapitre : pas de salle');
      final ia = contenu.salles.last;
      expect(ia.chapitres.map((c) => c.n), [1, 2, 3, 4, 5, 6]);
      expect(ia.activites, hasLength(contenu.activites.where((a) => a.chap <= 6).length));
      expect(contenu.salleDuChapitre(12).id, 'histoire');
      // chaque activité est dans exactement une salle
      expect(contenu.salles.fold(0, (n, s) => n + s.activites.length), contenu.activites.length);
      for (final m in contenu.matieres) {
        expect(m.presentation, isNotEmpty, reason: m.id);
        expect(File('assets/renardeau/renardeau-${m.pose}.webp').existsSync(), isTrue, reason: m.pose);
        expect(m.modele, anyOf('salle-${m.id}', 'salle-libre'), reason: m.id);
        expect(File('assets/3d/carte/${m.modele}.glb').existsSync(), isTrue, reason: m.modele);
      }
    });

    test('repli : un chapitre sans matière connue a sa salle générique ; une matière ajoutée apparaît', () {
      final c = avecChapitres([chapitre(900, 'geometrie'), chapitre(901, 'geometrie'), chapitre(902, null), chapitre(903, 'sciences'), chapitre(904, 'sciences')], matieres: {9: null});
      final ids = [for (final s in c.salles) s.id];
      expect(ids, ['citoyennete', 'monde', 'histoire', 'anglais', 'francais', 'maths', 'geometrie', 'espagnol', 'biologie', 'chimie', 'emc', 'evar', 'cultures', 'langues', 'art', 'musique', 'techno', 'geographie', 'terre', 'sport', 'logique', 'apprendre', 'securite', 'argent', 'cuisine', 'contes', 'ia', 'chapitre-9', 'chapitre-902', 'chapitre-sciences']);
      final geo = c.salles.firstWhere((s) => s.id == 'geometrie');
      expect(geo.matiere.titre, 'La géométrie');
      expect(geo.chapitres.map((x) => x.n), [900, 901]);
      final libre = c.salles.firstWhere((s) => s.id == 'chapitre-9');
      expect(libre.matiere.modele, 'salle-libre');
      expect(libre.matiere.titre, contenu.chapitre(9).titre);
      expect(libre.matiere.couleur, contenu.chapitre(9).couleur);
      expect(c.salles.firstWhere((s) => s.id == 'chapitre-902').matiere.titre, 'Chapitre 902');
      // deux chapitres de la même matière inconnue partagent une salle
      expect(c.salles.firstWhere((s) => s.id == 'chapitre-sciences').chapitres.map((x) => x.n), [903, 904]);
    });
  });

  group('résultats d\'une salle', () {
    test('rien de fait : à découvrir, niveau 1', () async {
      final s = StatsSalle.de(contenu.salles.last, await progresAvec({}), contenu);
      expect(s.faites, 0);
      expect(s.note, isNull);
      expect(s.noteTexte, 'à découvrir');
      expect(s.niveauTexte, 'Niveau 1 sur 6');
      expect(s.etoilesMax, s.total * 3);
      expect(s.encouragement, contains('découvrir'));
    });

    test('note sur 20 d\'après les étoiles des activités faites, niveau en cours, jeux ouverts', () async {
      final ia = contenu.salles.last;
      final chap1 = [for (final a in ia.activites) if (a.chap == 1) a.num];
      final p = await progresAvec({for (final n in chap1) n: 3, chap1.length + 1: 1});
      final s = StatsSalle.de(ia, p, contenu);
      expect(s.faites, chap1.length + 1);
      expect(s.etoiles, chap1.length * 3 + 1);
      expect(s.niveau, 2, reason: 'chapitre 1 fini, chapitre 2 en cours');
      expect(s.note, ((s.etoiles / (s.faites * 3)) * 40).round() / 2);
      expect(s.noteTexte, '18/20');
      // les jeux : ceux des activités de la salle, plus les premiers jeux du livre (sans activité)
      expect(s.jeuxTotal, jeux.where((j) => j.activite == null || ia.activites.any((a) => a.num == j.activite)).length);
      expect(s.jeuxOuverts, jeux.where((j) => (j.activite == null || ia.activites.any((a) => a.num == j.activite)) && p.ouvert(j, contenu)).length);
      // un jeu gagné ne change ni la note ni les leçons faites
      await p.noterJeu('course', etoiles: 3, score: 10);
      expect(StatsSalle.de(ia, p, contenu).note, s.note);
      expect(StatsSalle.de(ia, p, contenu).faites, s.faites);
    });

    test('salle terminée : fêtée, toujours positive', () async {
      final salle = contenu.salles.firstWhere((s) => s.id == 'citoyennete');
      final s = StatsSalle.de(salle, await progresAvec({for (final a in salle.activites) a.num: 1}), contenu);
      expect(s.finie, isTrue);
      expect(s.niveau, s.niveaux);
      expect(s.noteTexte, '6,5/20');
      expect(s.encouragement, startsWith('Bravo'));
      final carte = salleVersCarte(salle, s);
      expect(carte['finie'], isTrue);
      expect(carte['modele'], 'salle-citoyennete');
      expect(carte['note'], '6,5/20');
    });
  });

  group('carte 3D', () {
    test('le serveur sert la carte et ses modèles', () {
      expect(ServeurJeux.fichier('/carte'), 'assets/jeux/carte.html');
      expect(ServeurJeux.fichier('/scene-carte.bundle.js'), 'assets/jeux/scene-carte.bundle.js');
      expect(ServeurJeux.fichier('/3d/carte/salle-ia.glb'), 'assets/3d/carte/salle-ia.glb');
      expect(ServeurJeux.fichier('/3d/carte/../renardeau.glb'), isNull);
      expect(File('assets/jeux/scene-carte.bundle.js').existsSync(), isTrue);
      expect(File('pubspec.yaml').readAsStringSync(), contains('- assets/3d/carte/'));
    });

    test('chaque modèle attendu par la carte existe, est un GLB valide et a ses animations', () {
      final decor = File('jeux-src/carte-decor.js').readAsStringSync();
      final scene = File('jeux-src/scene-carte.js').readAsStringSync();
      final noms = <String, List<String>>{
        for (final m in contenu.matieres) m.modele: ['Repos', 'Ouverture', 'Fete', 'Verrou'],
        'salle-libre': ['Repos', 'Ouverture', 'Fete', 'Verrou'],
        for (var i = 1; i <= 6; i++) 'eleve-$i': ['Repos', 'Marche', 'Coucou', 'Bravo', 'Saute', 'Assis', 'Leve-la-main'],
      };
      // le décor que la scène sait dessiner en code (DECOR) et les tuiles : chacun a aussi son modèle
      final blocDecor = decor.substring(decor.indexOf('export const DECOR'), decor.indexOf('// ---------- bâtiments'));
      for (final m in RegExp(r"^  '?([a-z-]+)'?: \(", multiLine: true).allMatches(blocDecor)) {
        noms[m.group(1)!] = ['Repos'];
      }
      for (final m in RegExp(r"'(tuile-[a-z-]+)'").allMatches(scene)) {
        noms[m.group(1)!] = ['Repos'];
      }
      expect(noms.keys.where((n) => !n.startsWith('salle-') && !n.startsWith('eleve-')), hasLength(25));
      for (final e in noms.entries) {
        final f = File('assets/3d/carte/${e.key}.glb');
        expect(f.existsSync(), isTrue, reason: e.key);
        final j = lireGlb(f);
        final anims = [for (final a in (j['animations'] as List?) ?? const []) a['name']];
        expect(anims, containsAll(e.value), reason: e.key);
        if (e.key.startsWith('salle-')) expect([for (final m in j['materials'] as List) m['name']], contains('Accent'), reason: e.key);
      }
    });
  });

  group('Mon école (sans 3D)', () {
    void telephone(WidgetTester t) {
      t.view.physicalSize = const Size(412, 915);
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
    }

    testWidgets('ouvrir une salle, sa feuille, entrer dans la classe, ouvrir une activité', (t) async {
      telephone(t);
      final histoire = contenu.salles.firstWhere((s) => s.id == 'histoire');
      final premiere = histoire.activites.first;
      final p = await progresAvec({premiere.num: 3});
      await t.pumpWidget(MaterialApp(home: Scaffold(body: MonEcole(contenu: contenu, progres: p))));
      await t.pumpAndSettle();
      expect(find.text('Mon école'), findsOneWidget);
      expect(find.byKey(const Key('basculer')), findsNothing, reason: 'sans 3D, la grille est déjà affichée');
      await t.scrollUntilVisible(find.byKey(const Key('salle-histoire')), 200);
      await t.tap(find.byKey(const Key('salle-histoire')));
      await t.pumpAndSettle();
      expect(find.text('Niveau 1 sur 6'), findsWidgets);
      expect(find.text('Note de la classe : 20/20'), findsOneWidget);
      expect(find.text('1 leçon sur ${histoire.activites.length}'), findsOneWidget);
      await t.tap(find.byKey(const Key('entrer')));
      await t.pumpAndSettle();
      expect(find.byType(EcranClasse), findsOneWidget);
      expect(find.byType(CarteChapitre), findsWidgets);
      await t.tap(find.byKey(Key('activite-${premiere.num}')));
      await t.pumpAndSettle();
      expect(find.byType(EcranActivite), findsOneWidget);
    });

    test('Renardeau présente l\'école et chaque classe avec sa voix enregistrée, jamais celle du téléphone', () {
      final index = jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>;
      final bouches = jsonDecode(File('assets/voix/bouches.json').readAsStringSync()) as Map<String, dynamic>;
      final phrases = {...phrasesEcole, for (final s in contenu.salles) 'salle-${s.id}': s.matiere.presentation};
      expect(phrases, hasLength(contenu.salles.length + 3));
      final manquent = jsonDecode(File('tool/voix/a-enregistrer.json').readAsStringSync()) as Map<String, dynamic>;
      for (final MapEntry(key: clip, value: texte) in phrases.entries) {
        if (manquent[clip] == texte) continue;
        expect(index[clip], texte, reason: clip);
        expect(File('assets/voix/$clip.mp3').existsSync(), isTrue, reason: clip);
        expect(bouches, contains(clip));
      }
    });

    testWidgets('la première fois Renardeau accueille, puis le drapeau lance la visite de toutes les classes', (t) async {
      telephone(t);
      final p = await progresAvec({});
      Widget ecole(bool visible) => MaterialApp(home: Scaffold(body: MonEcole(contenu: contenu, progres: p, visible: visible)));
      await t.pumpWidget(ecole(false));
      expect(p.ecoleVue, isFalse, reason: 'il attend que la carte soit à l\'écran');
      await t.pumpWidget(ecole(true));
      await t.pump();
      expect(p.ecoleVue, isTrue);
      final salles = contenu.salles;
      Finder dans(String texte) => find.descendant(of: find.byKey(const Key('bandeau-visite')), matching: find.text(texte));
      await t.tap(find.byKey(const Key('visiter')));
      await t.pump();
      expect(dans('Suis-moi !'), findsOneWidget);
      await t.tap(find.byKey(const Key('classe-suivante')));
      await t.pump();
      expect(dans(salles[0].matiere.titre), findsOneWidget);
      expect(dans('1 / ${salles.length}'), findsOneWidget);
      // la classe suivante vient toute seule
      for (var i = 0; i < 40 && dans(salles[1].matiere.titre).evaluate().isEmpty; i++) {
        await t.pump(const Duration(seconds: 1));
      }
      expect(dans(salles[1].matiere.presentation), findsOneWidget);
      // et la visite finit après la dernière
      for (var i = 0; i < 500 && find.byKey(const Key('bandeau-visite')).evaluate().isNotEmpty; i++) {
        await t.pump(const Duration(seconds: 1));
      }
      expect(find.byKey(const Key('bandeau-visite')), findsNothing);
      // entrer dans la classe présentée, ou tout arrêter
      await t.tap(find.byKey(const Key('visiter')));
      await t.pump();
      await t.tap(find.byKey(const Key('classe-suivante')));
      await t.pump();
      await t.tap(find.byKey(const Key('entrer-visite')));
      await t.pumpAndSettle();
      expect(find.byType(FeuilleSalle), findsOneWidget);
      await t.tapAt(const Offset(200, 60));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('visiter')));
      await t.pump();
      await t.tap(find.byKey(const Key('arreter-visite')));
      await t.pump();
      expect(find.byKey(const Key('bandeau-visite')), findsNothing);
      // quitter l'onglet arrête aussi la visite
      await t.tap(find.byKey(const Key('visiter')));
      await t.pump();
      await t.pumpWidget(ecole(false));
      expect(find.byKey(const Key('bandeau-visite')), findsNothing);
    });

    testWidgets('une salle encore jamais ouverte est « à découvrir »', (t) async {
      telephone(t);
      final p = await progresAvec({});
      await t.pumpWidget(MaterialApp(home: Scaffold(body: MonEcole(contenu: contenu, progres: p))));
      await t.pumpAndSettle();
      expect(find.text('à découvrir'), findsWidgets);
      await t.tap(find.byKey(const Key('salle-citoyennete')));
      await t.pumpAndSettle();
      expect(find.text('Note : à découvrir'), findsOneWidget);
      expect(find.text('Une nouvelle classe à découvrir !'), findsOneWidget);
    });
  });
}
