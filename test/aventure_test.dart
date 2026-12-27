import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:riko/app/theme.dart';
import 'package:riko/data/aventure.dart';
import 'package:riko/data/cantine.dart';
import 'package:riko/data/cartes.dart';
import 'package:riko/data/chaine.dart';
import 'package:riko/data/contenu.dart';
import 'package:riko/data/gourmand.dart';
import 'package:riko/data/histoires.dart';
import 'package:riko/data/kits.dart';
import 'package:riko/data/monde.dart';
import 'package:riko/data/progres.dart';
import 'package:riko/data/profils.dart';
import 'package:riko/ecrans/enfants.dart';
import 'package:riko/data/revisions.dart';
import 'package:riko/ecrans/activite.dart';
import 'package:riko/ecrans/aventure.dart';
import 'package:riko/ecrans/cantine.dart';
import 'package:riko/ecrans/chaine.dart';
import 'package:riko/ecrans/courses.dart';
import 'package:riko/ecrans/cuisiner.dart';
import 'package:riko/ecrans/kits.dart';
import 'package:riko/ecrans/mini_jeux.dart';
import 'package:riko/ecrans/recettes.dart';
import 'package:riko/jeux/catalogue.dart';
import 'package:riko/jeux/serveur.dart';
import 'package:riko/widgets/anim.dart';
import 'package:riko/widgets/riko3d.dart';
import 'package:riko/widgets/scene_web.dart';
import 'package:riko/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  setUpAll(() {
    Anim.actives = false;
    Voix.disponible = false;
    Riko3D.actif = false;
    SceneWeb.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    lireKits(File('assets/data/kits.json').readAsStringSync());
    Monde.lire(File('assets/data/monde.json').readAsStringSync(), File('assets/data/contours.json').readAsStringSync());
  });
  Future<Progres> avec([Map<String, Object> v = const {}]) {
    SharedPreferences.setMockInitialValues(v);
    return Progres.charger();
  }

  test('chaque leçon est dans un monde et un seul ; chaque bâtiment, animal et véhicule existe', () async {
    final toutes = [for (final m in lieuxElements) ...leconsDuMonde(m, contenu)];
    expect(toutes.length, contenu.activites.length);
    expect({for (final a in toutes) a.num}, {for (final a in contenu.activites) a.num});
    final d = donneesAventure(contenu, await avec());
    for (final m in lieuxElements) {
      if (m != jardinAmour) expect(kits.any((k) => k.id == m.kit), isTrue, reason: m.kit);
      final villages = ((d['mondes']! as Map)[m.id] as Map)['villages'] as List;
      expect(villages, hasLength(m.matieres.length), reason: m.id);
      for (final v in villages.cast<Map<String, Object?>>()) {
        final b = v['modele']! as String;
        expect(File('assets/3d/${b.startsWith('ile-') ? 'circuit' : 'carte'}/$b.glb').existsSync(), isTrue, reason: b);
        expect(File('assets/3d/animaux/${v['animal']}.glb').existsSync(), isTrue, reason: '${v['animal']}');
      }
    }
    expect(jsonDecode(jsonEncode(d)), isA<Map<String, dynamic>>(), reason: 'la scène reçoit du JSON');
    for (final c in ['/aventure', '/aventure/carte.webp', '/aventure/mat/ciel-terre.webp', '/aventure/regle-a.webp', '/musique/course.ogg', '/3d/aventure/grande-roue.glb', '/scene-aventure.bundle.js']) {
      expect(File(ServeurJeux.fichier(c)!).existsSync(), isTrue, reason: c);
    }
  });

  test('les pierres suivent les leçons, les Brumeux posent des questions déjà apprises', () async {
    final terre = mondesElements.first, lecons = leconsDuMonde(terre, contenu), bio = [for (final a in lecons.take(20)) a];
    final p = await avec({'etoiles_v1': ['${bio[0].num}:3', '${bio[1].num}:1', '${bio[2].num}:2']});
    final pierres = pierresDuVillage(bio, p);
    expect(pierres.map((x) => x['metal']), ['bronze', 'argent', null, null, null, null]);
    expect(pierres.where((x) => x['guide'] == true).single['num'], bio[3].num);
    final q = questionsDuMonde(lecons, contenu, p);
    expect(q, isNotEmpty);
    for (final x in q) {
      expect(p.faite(x['lecon']! as int), isTrue);
    }
    expect(questionsDuMonde(lecons, contenu, await avec()), isEmpty, reason: 'rien n\'est demandé avant d\'avoir appris');
    final fini = await avec({'etoiles_v1': [for (final a in bio) '${a.num}:3']});
    expect(pierresDuVillage(bio, fini), hasLength(6));
  });

  test('ce qui est gagné dans l\'aventure est gardé, puis effacé avec le reste', () async {
    final p = await avec();
    await p.avancerAventure((e) => e
      ..cristaux.add('terre')
      ..monde = 'eau');
    final relu = await Progres.charger();
    expect(relu.aventure.cristaux, {'terre'});
    expect(relu.aventure.monde, 'eau');
    await relu.repondreAventure(1, 0, juste: false);
    expect(relu.revisions.single.lecon, 1, reason: 'une erreur revient dans les révisions');
    await relu.toutEffacer();
    expect(relu.aventure.cristaux, isEmpty);
  });

  test('le sac du jeu (pièces, karts, artefacts, piste) est gardé, trié, et les jeux ouverts se posent sur l\'île', () async {
    final p = await avec({'etoiles_v1': [for (final a in contenu.activites.take(60)) '${a.num}:3']});
    await p.avancerAventure((e) => e.sac = EtatAventure.trierSac({
          'pieces': 120.0, 'depense': 4, 'karts': ['foret', 7], 'kart': 'foret', 'artefacts': ['phare'], 'vu': true, 'intrus': 'x', 'baskets': 9, 'moteurs': {'foret': 2, 'feu': 'x'}, 'famille': ['papi'], //
          'piste': {'theme': 'eau', 'r': [30, 28, 20, 27, 33, 30, 26, 30], 'poses': {'3': 'art:phare'}},
        }));
    final d = donneesAventure(contenu, await Progres.charger()), sac = d['sac']! as Map;
    expect([sac['pieces'], sac['depense'], sac['karts'], sac['vu'], sac['intrus']], [120, 4, ['foret'], true, null]);
    expect((sac['piste'] as Map)['theme'], 'eau');
    expect([sac['baskets'], sac['moteurs'], sac['famille'], sac['tuto']], [3, {'foret': 2}, ['papi'], false]);
    expect(EtatAventure.trierSac('n\'importe quoi'), isEmpty);
    // Une ancienne sauvegarde garde son premier kart, son moteur et sa famille sous le nouveau nom.
    final ancien = EtatAventure.trierSac({'kart': 'renardeau', 'karts': ['renardeau', 'feu'], 'famille': ['renardeau'], 'moteurs': {'renardeau': 2}});
    expect(ancien['kart'], 'riko');
    expect(ancien['karts'], ['riko', 'feu']);
    expect(ancien['famille'], ['riko']);
    expect(ancien['moteurs'], {'riko': 2});
    expect(EtatAventure.trierSac({'pieces': -5})['pieces'], 0);
    final mesJeux = d['mesJeux']! as List;
    expect(mesJeux, isNotEmpty);
    for (final j in mesJeux.cast<Map<String, Object?>>()) {
      expect(File('assets/jeux/affiches/affiche-${j['id']}.webp').existsSync(), isTrue, reason: '${j['id']}');
    }
  });

  test('tous les jeux de l\'application sont dans l\'aventure, dans un village qui existe', () async {
    SharedPreferences.setMockInitialValues({});
    final d = donneesAventure(contenu, await Progres.charger()), liste = (d['jeux']! as List).cast<Map<String, Object?>>();
    expect({for (final j in liste) j['id']}, {for (final j in jeux) j.id});
    final villages = {'arbre', for (final m in (d['mondes']! as Map).values) for (final v in (m as Map)['villages'] as List) (v as Map)['id']};
    for (final j in liste) {
      expect(villages, contains(j['salle']), reason: '${j['id']}');
      expect(j['num'] != null || j['manque'] != null || jeux.firstWhere((x) => x.id == j['id']).seuil == 0, isTrue, reason: '${j['id']}');
      if (j['manque'] case final int n) expect(n, greaterThan(0));
    }
    expect(liste.where((j) => j['salle'] == 'arbre').length, lessThan(30));
  });

  test('les objets 3D, images et musiques demandés par la scène existent', () {
    final js = [for (final f in ['scene-aventure', 'aventure-jeu', 'aventure-piste', 'aventure-vilains', 'aventure-menus', 'aventure-missions']) File('jeux-src/$f.js').readAsStringSync()].join();
    for (final m in RegExp(r"\{ id: '([a-z-]+)', nom: [^\n]*pieces:").allMatches(js)) {
      expect(File('assets/3d/aventure/${m.group(1)}.glb').existsSync(), isTrue, reason: m.group(1));
      expect(File('assets/jeux/aventure/art-${m.group(1)}.webp').existsSync(), isTrue, reason: m.group(1));
    }
    for (final n in ['foret', 'monde', 'course', 'roi', 'invincible', 'victoire', 'conte', 'instru', 'ouverture']) {
      expect(File(ServeurJeux.fichier('/musique/$n.ogg')!).existsSync(), isTrue, reason: n);
    }
    for (final m in RegExp(r"\{ id: '([a-z]+)', nom: '[^\n]* pull:").allMatches(File('jeux-src/famille.js').readAsStringSync())) {
      expect(File('assets/jeux/aventure/fam-${m.group(1)}.webp').existsSync(), isTrue, reason: m.group(1));
    }
    for (final l in 'abcdefgh'.split('')) {
      expect(File('assets/jeux/aventure/regle-$l.webp').existsSync(), isTrue, reason: l);
    }
    expect(ServeurJeux.fichier('/musique/../secret.ogg'), isNull);
  });

  test('les 360 missions se jouent : un monde, un village, une leçon et des objets qui existent', () {
    final l = ((jsonDecode(File(ServeurJeux.fichier('/missions.json')!).readAsStringSync()) as Map)['missions'] as List).cast<Map<String, dynamic>>();
    expect(l, hasLength(360));
    expect({for (final m in l) m['id']}, hasLength(360));
    final mondes = {for (final m in lieuxElements) m.id: m}, nums = {for (final a in contenu.activites) a.num};
    for (final m in l) {
      expect(m['id'], matches(r'^s\d\de\d\d$'));
      expect(mondes[m['w']]?.matieres, contains(m['v']), reason: '${m['id']} : ${m['w']} ${m['v']}');
      expect(nums, contains(m['n']), reason: '${m['id']}');
      for (final k in ['t', 'a', 'b', 'm', 'f']) {
        expect(m[k], isNotEmpty, reason: '${m['id']} $k');
      }
      for (final o in (m['o'] as List).cast<Map<String, dynamic>>()) {
        expect(['chercher', 'calmer', 'route', 'porter', 'parler'], contains(o['g']));
        expect(o['n'], inInclusiveRange(1, 8), reason: '${m['id']}');
        if (o['g'] == 'parler') expect(m['i'], isNotEmpty, reason: '${m['id']} : pas d\'indice');
        if (o['o'] case final String n when n != 'etoile') expect(File('assets/3d/objets-anim/$n.glb').existsSync() || File(ServeurJeux.fichier('/3d/objets-anim/$n.glb')!).existsSync(), isTrue, reason: n);
      }
    }
  });


  test('les 360 découvertes et les contes des mondes survivent à la sauvegarde, sans doublons', () async {
    final ids = [for (var s = 1; s <= 12; s++) for (var e = 1; e <= 30; e++)
      's${s.toString().padLeft(2, '0')}e${e.toString().padLeft(2, '0')}'];
    final p = await avec();
    final contes = ['arbre', 'grand', for (final id in ids) 'grand-$id'];
    await p.avancerAventure((e) => e.synchroniserSac({
      'contes': [for (var i = 0; i < 201; i++) 'invalide', ...contes, contes.first, 'grand-s00e01'],
      'missions': [for (var i = 0; i < 361; i++) 'faux', ...ids, ids.first, 's01e00'],
      'pieces': 777,
    }));
    final relu = await Progres.charger();
    expect(relu.aventure.sac['contes'], contes);
    expect(relu.aventure.sac['missions'], ids);
    await relu.avancerAventure((e) => e.synchroniserSac({'contes': ['grand'], 'missions': [ids.first]}));
    expect(relu.aventure.sac['contes'], contes);
    expect(relu.aventure.sac['missions'], ids);
    expect(relu.aventure.sac['pieces'], 777);
    // L'identifiant de la prochaine saison reste compatible.
    await relu.avancerAventure((e) => e.terminerMission('s13e01'));
    expect(relu.aventure.sac['missions'], [...ids, 's13e01']);
    expect(EtatAventure.lire(jsonEncode({'monde': 'inconnu', 'cristaux': [42, 'terre'], 'sac': relu.aventure.sac})).cristaux, {'terre'});
  });

  test('la position de reprise est bornée et un message retardé ne change pas de monde', () async {
    final p = await avec();
    await p.avancerAventure((e) => e.monde = 'grand');
    await p.avancerAventure((e) => e.synchroniserSac({'position': {'monde': 'grand', 'x': 1500, 'z': -300, 'cap': 1}}));
    final position = p.aventure.sac['position'];
    expect(position, {'monde': 'grand', 'x': 1500.0, 'z': -300.0, 'cap': 1.0});
    await p.avancerAventure((e) => e.synchroniserSac({'position': {'monde': 'terre', 'x': 0, 'z': 0, 'cap': 0}}));
    expect((await Progres.charger()).aventure.sac['position'], position);
    expect(EtatAventure.trierPosition({'monde': 'grand', 'x': 2201, 'z': 0, 'cap': 0}), isNull);
    expect(EtatAventure.trierPosition({'monde': 'grand', 'x': double.nan, 'z': 0, 'cap': 0}), isNull);
    expect(EtatAventure.trierPosition({'monde': 'triche', 'x': 0, 'z': 0, 'cap': 0}), isNull);
  });

  test('la classe est propre à chaque enfant et guide sans retirer les autres leçons', () async {
    final p = await avec();
    final cp = contenu.activites.firstWhere((a) => a.ageMin == 6);
    final sixieme = contenu.activites.firstWhere((a) => a.ageMin == 11);
    final lecons = [sixieme, cp];
    expect(p.niveauScolaire, isNull);
    expect(pierresDuVillage(lecons, p).first['num'], sixieme.num);
    await p.changerNiveauScolaire('', NiveauScolaire.cp);
    expect(pierresDuVillage(lecons, p).first['num'], cp.num);
    expect(pierresDuVillage(lecons, p).map((a) => a['num']), contains(sixieme.num));
    expect(donneesAventure(contenu, p)['niveauScolaire'], 'CP');
    await p.ajouterProfil('Riko');
    final autre = p.profils.last.id;
    await p.choisirProfil(autre);
    expect(p.niveauScolaire, isNull);
    await p.changerNiveauScolaire(autre, NiveauScolaire.sixieme);
    expect(pierresDuVillage(lecons, p).first['num'], sixieme.num);
    await p.choisirProfil('');
    expect((await Progres.charger()).niveauScolaire, NiveauScolaire.cp);
    await p.changerNiveauScolaire('', null);
    expect(p.niveauScolaire, isNull);
  });

  test('les révisions dues passent avant les souvenirs et les répétitions immédiates ne sautent pas de jour', () async {
    final horloge = Progres.maintenant;
    addTearDown(() => Progres.maintenant = horloge);
    Progres.maintenant = () => DateTime(2026, 12, 21);
    final a = contenu.activites.firstWhere((a) => a.quiz && a.items.isNotEmpty);
    final suivantes = contenu.activites.where((x) => x.num != a.num && x.quiz && x.items.isNotEmpty).take(7).toList();
    final p = await avec({'etoiles_v1': [for (final x in [a, ...suivantes]) '${x.num}:3']});
    await p.repondreAventure(a.num, 0, juste: false);
    await p.repondreAventure(a.num, 0, juste: true);
    expect(p.revisions.single.etape, 0);
    Progres.maintenant = () => DateTime(2026, 12, 22);
    final questions = questionsDuMonde([a, ...suivantes], contenu, p);
    expect(questions.first['lecon'], a.num);
    expect(questions.first['q'], 0);
    await p.repondreAventure(a.num, 0, juste: true);
    await p.repondreAventure(a.num, 0, juste: true);
    expect(p.revisions.single.etape, 1);
    expect(p.revisions.single.echeance, '2026-12-25');
  });

  testWidgets('la classe se choisit dans la fiche parentale de chaque enfant', (t) async {
    final p = await avec();
    await t.pumpWidget(MaterialApp(theme: themeRiko(), home: EcranEnfants(contenu: contenu, progres: p)));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('niveau-0')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('changer-classe')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('choix-ce2')));
    await t.pumpAndSettle();
    expect(p.niveauScolaire, NiveauScolaire.ce2);
  });

  testWidgets('un message de fin seul sauvegarde la mission, puis un sac ancien ne l’efface pas', (t) async {
    final p = await avec(), c = ControleurAventure();
    await t.pumpWidget(MaterialApp(theme: themeRiko(), home: EcranAventure(contenu: contenu, progres: p, allerA: (_) {}, controleur: c)));
    await t.pumpAndSettle();
    final e = t.state<EcranAventureState>(find.byType(EcranAventure));
    e.recevoir({'type': 'mission', 'id': 's12e30'});
    await t.pumpAndSettle();
    expect(p.missions, {'s12e30'});
    e.recevoir({'type': 'sac', 'sac': {'missions': ['s01e01']}});
    await t.pumpAndSettle();
    expect(p.missions, {'s12e30', 's01e01'});
    expect((await Progres.charger()).missions, p.missions);
  });

  testWidgets('la scène ouvre les pages de l\'application et reçoit les progrès au retour', (t) async {
    t.view.physicalSize = const Size(1080, 2340);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    final p = await avec(), c = ControleurAventure();
    int? onglet;
    await t.pumpWidget(MaterialApp(theme: themeRiko(), home: EcranAventure(contenu: contenu, progres: p, allerA: (i) => onglet = i, controleur: c)));
    await t.pumpAndSettle();
    expect(c.journal.where((x) => x.startsWith('window.aventure.maj(')), hasLength(1));
    final e = t.state<EcranAventureState>(find.byType(EcranAventure));
    e.recevoir({'type': 'reglages', 'reglages': {'voix': .4, 'pencher': true, 'musique': 'fort'}});
    e.recevoir({'type': 'pos', 'e': {'m': 'terre'}});
    await t.pump();
    expect((donneesAventure(contenu, p)['reglages']! as Map), containsPair('voix', .4));
    e.recevoir({'type': 'pierre', 'num': 40});
    await t.pumpAndSettle();
    expect(find.byType(EcranActivite), findsOneWidget);
    await t.pageBack();
    await t.pumpAndSettle();
    expect(c.journal.where((x) => x.startsWith('window.aventure.maj(')), hasLength(2));
    e.recevoir({'type': 'atelier', 'monde': 'eau'});
    await t.pumpAndSettle();
    expect(t.widget<EcranKit>(find.byType(EcranKit)).kit.id, 'bateau');
    await t.pageBack();
    await t.pumpAndSettle();
    e.recevoir({'type': 'cristal', 'id': 'eau'});
    await t.pumpAndSettle();
    expect(p.aventure.cristaux, {'eau'});
    e.recevoir({'type': 'sac', 'sac': {'pieces': 42, 'artefacts': ['fontaine']}});
    await t.pumpAndSettle();
    expect(p.aventure.sac['pieces'], 42);
    // une mission réussie ouvre l'épisode ; un film inconnu, ou pas encore publié, n'ouvre rien
    e.recevoir({'type': 'sac', 'sac': {'missions': ['s01e01', 'x']}});
    e.recevoir({'type': 'mission', 'id': 's01e01'});
    e.recevoir({'type': 'film', 'id': 's12e30'});
    await t.pumpAndSettle();
    expect(p.missions, {'s01e01'});
    expect(find.byType(EcranAventure), findsOneWidget);
    e.recevoir({'type': 'maison'});
    await t.pumpAndSettle();
    expect(find.byKey(const Key('piece-Mes cartes')), findsOneWidget);
    await t.tap(find.byKey(const Key('piece-Porte des parents')));
    await t.pumpAndSettle();
    expect(onglet, 4);
  });

  test('le pays Gourmand montre la vraie cantine, chaque jour de l\'année', () async {
    final c = Cantine.lire(File('assets/data/recettes.json').readAsStringSync(), File('assets/data/aliments.json').readAsStringSync());
    Cantine.prete = c;
    final p = await avec();
    await Gourmand.charger(p);
    for (var i = 0; i < 365; i++) {
      final d = DateTime(2026, 1, 1 + i), g = Gourmand.donnees(p, jeux: [for (final j in miniJeux) (id: j.id, nom: j.nom)], date: d)!;
      List<Map<String, Object?>> l(String cle) => (g[cle]! as List).cast<Map<String, Object?>>();
      expect({for (final r in l('recettes')) r['id']}, hasLength(5));
      expect({for (final a in l('saison')) a['id']}, hasLength(5), reason: '$d');
      expect([for (final a in l('saison')) c.alimentDe[a['id']]!.deSaison(d)], everyElement(isTrue));
      expect(l('repas'), hasLength(4));
      final defi = g['defi']! as Map;
      expect(l('recettes').map((r) => r['id']), contains(defi['recette']));
      expect(l('minijeux').map((j) => j['id']), contains(defi['jeu']));
      for (final x in [for (final r in l('recettes')) c.parId[r['id']]!.image, for (final a in l('saison')) c.alimentDe[a['id']]!.image, for (final r in l('repas')) r['recette'] != null ? c.parId[r['recette']]!.image : c.alimentDe[r['aliment']]!.image]) {
        expect(File(x).existsSync(), isTrue, reason: x);
      }
    }
    final d = DateTime(2026, 6, 3), r = Gourmand.recettesDuJour(c, d).first;
    await CartesRecettes.gagner(p, r, enVrai: true);
    final g = Gourmand.donnees(p, jeux: const [], date: d)!;
    expect((g['recettes']! as List).first, {'id': r.id, 'nom': r.nom, 'metal': 'or'});
    expect(g['cuisinees'], 1);
    final jeux = [for (final j in miniJeux) (id: j.id, nom: j.nom)];
    final choix = Gourmand.donnees(p, jeux: jeux, date: d)!['defi']! as Map;
    await CartesRecettes.gagner(p, c.parId[choix['recette']]!, enVrai: false);
    await p.noterJeu('cantine-${choix['jeu']}', etoiles: 1, score: 1);
    final apres = Gourmand.donnees(p, jeux: jeux, date: d)!;
    expect(apres['defi'], choix, reason: 'le parcours ne change pas après une réussite');
    expect((apres['recettes']! as List).cast<Map>().firstWhere((r) => r['id'] == choix['recette'])['metal'], isNotNull);
    expect((apres['minijeux']! as List).cast<Map>().firstWhere((r) => r['id'] == choix['jeu'])['etoiles'], 1);
  });

  testWidgets('chaque pierre du pays Gourmand ouvre sa page de la cantine', (t) async {
    t.view.physicalSize = const Size(1080, 2340);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    final k = Cantine.lire(File('assets/data/recettes.json').readAsStringSync(), File('assets/data/aliments.json').readAsStringSync());
    Cantine.prete = k;
    final p = await avec(), c = ControleurAventure();
    Chaine.programme.value = Chaine(File('assets/data/miamonde.json').readAsStringSync());
    addTearDown(() => Chaine.programme.value = null);
    await t.pumpWidget(MaterialApp(theme: themeRiko(), home: EcranAventure(contenu: contenu, progres: p, allerA: (_) {}, controleur: c)));
    await t.pumpAndSettle();
    final e = t.state<EcranAventureState>(find.byType(EcranAventure)), avant = c.journal.length;
    e.recevoir({'type': 'cantine', 'ou': 'donnees'});
    await t.runAsync(() => Gourmand.charger(p));
    await t.pumpAndSettle();
    expect(c.journal.skip(avant).where((x) => x.contains('"gourmand"')), isNotEmpty);
    for (final (ou, id, page) in [('recettes', null, EcranRecettes), ('recette', k.recettes.first.id, EcranRecette), ('cartes', null, EcranRecettes), ('menus', null, EcranSemaine), ('journee', 1, EcranJournee), ('courses', null, EcranCourses), ('aliments', null, EcranAliments), ('aliment', k.aliments.first.id, EcranAliment), ('cuisiner', null, EcranCuisiner), ('pays', null, EcranPays), ('chaine', null, EcranChaine), ('minijeu', 'panier-malin', EcranMiniJeu)]) {
      e.recevoir({'type': 'cantine', 'ou': ou, 'id': id});
      for (var i = 0; i < 8; i++) {
        await t.pump(const Duration(milliseconds: 150));
      }
      expect(find.byType(page), findsOneWidget, reason: ou);
      if (ou == 'chaine' || ou == 'journee') {
        final cle = Key(ou == 'chaine' ? 'emission-lecon' : 'journee-lecon-1');
        final liste = find.byKey(Key(ou == 'chaine' ? 'chaine' : 'journee'));
        if (ou == 'journee') {
          expect(find.byKey(const Key('journee-tous-repas')), findsOneWidget);
          expect(find.text(moments[0].nom), findsNothing, reason: 'la pierre de midi ouvre directement midi');
        }
        for (var i = 0; i < 35 && find.byKey(cle).evaluate().isEmpty; i++) {
          await t.drag(liste, const Offset(0, -250));
          await t.pump();
        }
        await t.ensureVisible(find.byKey(cle));
        await t.pumpAndSettle();
        await t.tap(find.byKey(cle));
        await t.pumpAndSettle();
        expect(find.byType(EcranActivite), findsOneWidget, reason: 'la leçon doit s’ouvrir même si la WebView est déjà en pause');
        expect(t.widget<EcranActivite>(find.byType(EcranActivite)).activite.num, ou == 'chaine' ? 391 : moments[1].lecon);
        Navigator.of(t.element(find.byType(EcranActivite))).pop();
        await t.pumpAndSettle();
        expect(find.byType(page), findsOneWidget, reason: 'le retour revient à la page d’origine');
      }
      Navigator.of(t.element(find.byType(page))).pop();
      await t.pumpAndSettle();
      expect(find.byType(page), findsNothing, reason: ou);
    }
    for (final m in [{'ou': 'inconnu'}, {'ou': 'minijeu', 'id': 'rien'}, <String, Object>{}]) {
      e.recevoir({'type': 'cantine', ...m});
      await t.pumpAndSettle();
      expect(find.byType(PageCantine), findsNothing);
    }
  });

  testWidgets('sans 3D, les mêmes leçons restent accessibles', (t) async {
    final p = await avec();
    await t.pumpWidget(MaterialApp(theme: themeRiko(), home: EcranAventure(contenu: contenu, progres: p, allerA: (_) {})));
    await t.pumpAndSettle();
    expect(find.text('Les cinq mondes'), findsOneWidget);
    await t.tap(find.byType(ListTile).first);
    await t.pumpAndSettle();
    expect(find.byType(EcranActivite), findsOneWidget);
  });
}
