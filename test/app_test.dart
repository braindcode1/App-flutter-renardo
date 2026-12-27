import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/personnages.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/explication.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/data/matieres.dart';
import 'package:renardeau/ecrans/accueil.dart';
import 'package:renardeau/ecrans/onboarding.dart';
import 'package:renardeau/ecrans/parents.dart';
import 'package:renardeau/ecrans/presentation.dart';
import 'package:renardeau/ecrans/quiz.dart';
import 'package:renardeau/ecrans/video_lecon.dart';
import 'package:renardeau/ecrans/visite.dart';
import 'package:renardeau/widgets/geste.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/jeux/serveur.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anglais.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/ecouter.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_renardeau.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

late Contenu contenu;

Future<Progres> progresAvec(Map<String, Object> valeurs) async {
  SharedPreferences.setMockInitialValues(valeurs);
  return Progres.charger();
}

void main() {
  setUpAll(() {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    EcranJeu.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
  });

  void telephone(WidgetTester t) {
    t.view.physicalSize = const Size(412, 915);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
  }

  group('contenu', () {
    test('les activités et les chapitres se suivent, 3 étapes chacune', () {
      expect(contenu.activites.length, greaterThanOrEqualTo(176));
      expect(contenu.chapitres.length, greaterThanOrEqualTo(35));
      // les numéros du programme sont réservés d'avance : il peut rester des trous, jamais de doublon ni de désordre
      final nums = [for (final a in contenu.activites) a.num];
      expect(nums, [...nums.toSet()]..sort());
      expect(nums.take(406), List.generate(406, (i) => i + 1));
      for (final a in contenu.activites) {
        expect(a.etapes, hasLength(3), reason: a.titre);
        if (a.quiz) expect(a.reponses, hasLength(a.items.length), reason: a.titre);
        if (a.image != null) expect(File(a.image!).existsSync(), isTrue, reason: a.image);
      }
    });

    test('chaque jeu a un identifiant unique, une source et une ouverture valable', () {
      expect({for (final j in jeux) j.id}, hasLength(jeux.length));
      for (final j in jeux) {
        expect(File('jeux-src/jeux/${j.id}.js').existsSync(), isTrue, reason: j.id);
        expect(File('jeux-src/jeux/index.js').readAsStringSync(), contains("'./${j.id}.js'"), reason: j.id);
        expect(contenu.chapitres.any((c) => c.pose == j.pose) || File('assets/renardeau/renardeau-${j.pose}.webp').existsSync(), isTrue, reason: j.pose);
        if (j.activite != null) expect(contenu.activites.any((a) => a.num == j.activite), isTrue, reason: j.id);
      }
    });

    test('les activités d\'anglais ont leurs mots, et chaque mot a son enregistrement', () {
      final index = (jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>).cast<String, String>();
      final anglais = contenu.activites.where((a) => a.chap >= 16 && a.chap <= 20).toList();
      expect(anglais, hasLength(22));
      for (final a in anglais) {
        expect(a.anglais.length, inInclusiveRange(4, 8), reason: 'activité ${a.num}');
        for (final p in a.anglais) {
          expect(index[p.clip], p.en, reason: '${a.num} : ${p.en} → ${p.clip}');
          expect(File('assets/voix/${p.clip}.mp3').existsSync(), isTrue, reason: p.clip);
          expect(p.fr, isNotEmpty);
        }
      }
      expect(contenu.activites.where((a) => a.chap < 16).every((a) => a.anglais.isEmpty), isTrue);
    });

    test('identifiant d\'un clip anglais', () {
      expect(cleAnglais("I'm happy."), 'en-im-happy');
      expect(cleAnglais('I wake up at 7 a.m.'), 'en-i-wake-up-at-7-am');
      expect(cleAnglais('Can you tell me the way to the museum?'), 'en-can-you-tell-me-the-way-to');
      expect(cleAnglais('brown bear'), 'en-brown-bear');
    });

    test('chaque enregistrement a sa piste labiale (python3 tool/bouches.py)', () {
      final index = jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>;
      final bouches = (jsonDecode(File('assets/voix/bouches.json').readAsStringSync()) as Map<String, dynamic>).cast<String, String>();
      expect(bouches.keys.toSet(), index.keys.toSet());
      for (final MapEntry(key: clip, value: piste) in bouches.entries) {
        expect(piste, matches(r'^[A-Za-z0-9+/]{4,}$'), reason: clip);
      }
    });

    test('la bouche mobile va avec le modèle officiel (python3 tool/bouche.py)', () {
      final glb = File('assets/3d/profs/riko.bin').readAsBytesSync();
      final n = ByteData.sublistView(glb).getUint32(12, Endian.little);
      final gltf = jsonDecode(utf8.decode(glb.sublist(20, 20 + n))) as Map<String, dynamic>;
      final p = gltf['meshes'][0]['primitives'][0];
      final bouche = jsonDecode(File('assets/3d/bouche.json').readAsStringSync()) as Map<String, dynamic>;
      expect(bouche['source'], {'sommets': gltf['accessors'][p['attributes']['POSITION']]['count'], 'indices': gltf['accessors'][p['indices']]['count']});
      List<String> formes(String piece) => [...(bouche[piece]['formes'] as Map).keys.cast<String>()];
      expect(formes('visage'), ['ouvert', 'rond', 'etire', 'sourire', 'triste', 'moue', 'joues']);
      expect(formes('langue'), contains('langue'));
      expect(formes('front'), ['hausse', 'fronce', 'peine']);
      expect(formes('paupieres'), ['hautG', 'hautD', 'basG', 'basD']);
    });

    test('chaque geste ajouté de Renardeau existe dans la scène, et inversement', () {
      final source = File('jeux-src/gestes.js').readAsStringSync();
      final table = source.substring(source.indexOf('export const GESTES'), source.indexOf('\n};\n'));
      expect([for (final m in RegExp(r'^  (\w+): \{', multiLine: true).allMatches(table)) m[1]], Animations3D.gestes);
      final scene = File('assets/jeux/scene-renardeau.bundle.js').readAsStringSync();
      for (final g in Animations3D.gestes) {
        expect(scene, contains(g));
      }
    });

    test('étoiles du vrai ou faux', () {
      expect(etoilesQuiz(5, 5), 3);
      expect(etoilesQuiz(4, 5), 2);
      expect(etoilesQuiz(1, 5), 1);
    });
  });

  group('jeux', () {
    test('les questions des portes viennent du livre', () {
      final q = questionsPortes(contenu, hasard: Random(1));
      expect(q, hasLength(8));
      final phrases = {for (final a in contenu.activites) if (a.quiz) ...a.items, for (final (p, _) in phrasesEnPlus) p};
      for (final x in q) {
        expect(phrases, contains(x['phrase']));
        expect(x['vrai'], isA<bool>());
      }
    });

    test('le serveur ne sert que les fichiers des jeux', () {
      expect(ServeurJeux.fichier('/'), 'assets/jeux/index.html');
      expect(ServeurJeux.fichier('/3d/bouche.json'), 'assets/3d/bouche.json');
      expect(ServeurJeux.fichier('/3d/autre.json'), isNull);
      expect(ServeurJeux.fichier('/3d/objets/etoile.glb'), 'assets/3d/objets/etoile.glb');
      expect(ServeurJeux.fichier('/3d/animaux/vache.glb'), 'assets/3d/animaux/vache.glb');
      expect(ServeurJeux.fichier('/3d/objets-anim/sac-a-dos.glb'), 'assets/3d/objets-anim/sac-a-dos.glb');
      expect(ServeurJeux.fichier('/3d/objets-anim/../../data/ia-enfants.json'), isNull);
      expect(ServeurJeux.fichier('/3d/../data/ia-enfants.json'), isNull);
      expect(ServeurJeux.fichier('/autre.html'), isNull);
      // scène de Renardeau et fond de leçon
      expect(ServeurJeux.fichier('/scene'), 'assets/jeux/scene.html');
      expect(ServeurJeux.fichier('/scene-renardeau.bundle.js'), 'assets/jeux/scene-renardeau.bundle.js');
      expect(ServeurJeux.fichier('/fond/histoire/cours-42.webp'), 'assets/images/histoire/cours-42.webp');
      expect(ServeurJeux.fichier('/fond/../data/x.webp'), isNull);
      expect(ServeurJeux.fichier('/fond/autre/x.webp'), isNull);
      expect(ServeurJeux.adresseFond('assets/images/histoire/cours-42.webp'), '/fond/histoire/cours-42.webp');
      expect(ServeurJeux.adresseFond('assets/renardeau/renardeau-tete.webp'), isNull);
      expect(ServeurJeux.adresseFond(null), isNull);
      for (final f in ['assets/jeux/scene.html', 'assets/jeux/scene-renardeau.bundle.js', 'assets/3d/profs/gestes.bin', for (final p in personnages) ...['assets/3d/profs/${p.id}.bin', p.image]]) {
        expect(File(f).existsSync(), isTrue, reason: f);
      }
      for (final a in contenu.activites.where((a) => a.image != null)) {
        expect(ServeurJeux.adresseFond(a.image), isNotNull, reason: a.image);
      }
    });

    test('le contrôleur de Renardeau garde les commandes jusqu\'à ce que la scène soit prête', () {
      final c = ControleurRenardeau()
        ..jouer(Animations3D.coucou, boucle: false)
        ..jouer(Animations3D.repos)
        ..parler(3.456)
        ..reagir(true)
        ..fond(couleur: const Color(0xFFE8731A), image: 'assets/images/histoire/cours-42.webp');
      expect(c.journal, [
        'window.renardeau.jouer("Wave_One_Hand",{"boucle":false})',
        'window.renardeau.jouer("Idle_11",{})',
        startsWith('window.renardeau.parler(3.46,{'),
        'window.renardeau.reagir(true)',
        'window.renardeau.fond({"couleur":"#e8731a","image":"/fond/histoire/cours-42.webp"})',
      ]);
    });

    test('les 60 objets animés du propriétaire sont là, chacun avec ses 10 animations', () {
      final source = File('jeux-src/animaux.js').readAsStringSync();
      final liste = RegExp(r'OBJETS_ANIMES = \[([^\]]*)\]').firstMatch(source)!.group(1)!;
      final noms = RegExp(r"'([a-z-]+)'").allMatches(liste).map((m) => m.group(1)!).toList();
      expect(noms.length, 60);
      for (final nom in noms) {
        final glb = File('assets/3d/objets-anim/$nom.glb').readAsBytesSync();
        expect(ascii.decode(glb.sublist(0, 4)), 'glTF', reason: nom);
        final taille = ByteData.sublistView(glb, 12, 16).getUint32(0, Endian.little);
        final json = jsonDecode(utf8.decode(glb.sublist(20, 20 + taille))) as Map<String, dynamic>;
        final animations = (json['animations'] as List).map((a) => (a as Map)['name']).toSet();
        expect(animations, {'Coucou', 'Saut', 'Danse', 'Bravo', 'Oups', 'Roulade', 'Gigote', 'Repos', 'ClinOeil', 'FouRire'}, reason: nom);
        expect(ServeurJeux.fichier('/3d/objets-anim/$nom.glb'), 'assets/3d/objets-anim/$nom.glb');
      }
    });

    test('chaque cours et chaque jeu a sa voix enregistrée, et la musique est là', () {
      final index = (jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>).cast<String, String>();
      for (final clip in index.keys) {
        expect(File('assets/voix/$clip.mp3').existsSync(), isTrue, reason: clip);
      }
      for (final a in contenu.activites) {
        final clip = 'cours-${a.num.toString().padLeft(2, '0')}';
        expect(a.voix, isNotEmpty, reason: 'activité ${a.num}');
        // les voix des cours de maths (127 et plus) arrivent par lots : sans enregistrement, la voix du téléphone lit
        if (a.num >= 127 && !index.containsKey(clip)) continue; // idem pour les nouvelles matières (177 et plus)
        expect(index[clip], a.parole.replaceAll('IA', 'I.A.'), reason: clip);
      }
      for (final j in jeux) {
        if ((j.activite ?? 0) >= 127 && !index.containsKey('jeu-${j.id}')) continue; // jeux de maths : voix par lots
        expect(index.containsKey('jeu-${j.id}'), isTrue, reason: j.id);
      }
      for (final p in [...pagesAccueil, ...pagesAvatar, ...pagesCreerJeu, ...pagesCartes]) {
        expect(index.containsValue(p.texte), isTrue, reason: p.titre);
      }
      for (final e in [...etapesVisite, ...etapesVisiteCours(quiz: true), ...etapesVisiteCours(quiz: false), ...etapesVisiteReseaux(ouvert: true, fermes: true)]) {
        if (e.clip != null) expect(index[e.clip], e.texte, reason: e.titre);
        final clip = index.entries.where((v) => v.value == e.texte).map((v) => v.key);
        expect(clip.isEmpty, e.sansVoix, reason: '${e.titre} : enlever « sansVoix » dès que la phrase est enregistrée');
        if (e.sansVoix) continue;
        expect(File('assets/voix/${clip.first}.mp3').existsSync(), isTrue, reason: clip.first);
      }
      expect(File('assets/voix/musique.mp3').existsSync(), isTrue);
    });

    test('les cartes, les chansons et les histoires des jeux de musique sont là', () {
      final cartes = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
      final nums = cartes.keys.where((n) => int.tryParse(n) != null);
      expect(nums, hasLength(765));
      for (final n in nums) {
        for (final sorte in ['carte', 'vege']) {
          expect(File(ServeurJeux.fichier('/cartes/$sorte-$n.webp')!).existsSync(), isTrue, reason: '$sorte-$n');
        }
      }
      expect(ServeurJeux.fichier('/cartes/cartes.json'), 'assets/data/cartes.json');
      expect(ServeurJeux.fichier('/cartes/../data/cartes.json'), isNull);
      final histoires = jsonDecode(File('assets/musique/histoires/textes.json').readAsStringSync()) as Map<String, dynamic>;
      expect(histoires, hasLength(56));
      for (final nom in histoires.keys) {
        expect(File(ServeurJeux.fichier('/musique/histoires/$nom.mp3')!).existsSync(), isTrue, reason: nom);
      }
      final sons = jsonDecode(File('assets/musique/sons.json').readAsStringSync()) as Map<String, dynamic>;
      final chansons = (sons['karaoke'] as List).cast<Map<String, dynamic>>();
      expect(chansons, hasLength(18));
      for (final c in chansons) {
        for (final f in [c['fichier'], c['sans_melodie']]) {
          expect(File('assets/musique/$f').existsSync(), isTrue, reason: '$f');
        }
      }
    });

    test('chaque phrase fixe dite dans un jeu a son enregistrement', () {
      final index = (jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>).cast<String, String>();
      final phrases = <String, String>{};
      final appel = RegExp(r'''api\.dire\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")\s*[,)]''');
      for (final f in Directory('jeux-src/jeux').listSync().whereType<File>()) {
        if (!f.path.endsWith('.js') || f.path.endsWith('.test.js')) continue;
        for (final m in appel.allMatches(f.readAsStringSync())) {
          final texte = (m[1] ?? m[2]!).replaceAllMapped(RegExp(r'\\u([0-9a-fA-F]{4})'), (u) => String.fromCharCode(int.parse(u[1]!, radix: 16))).replaceAll(r"\'", "'").replaceAll(r'\"', '"');
          phrases[texte] = f.path;
        }
      }
      expect(phrases.length, greaterThan(50));
      // pas encore enregistrées : la phrase reste écrite, en silence. À retirer d’ici dès que l’enregistrement est posé.
      const aEnregistrer = {
        "Bravo !",
      };
      expect(aEnregistrer.where((t) => index.containsValue(t) || !phrases.containsKey(t)), isEmpty, reason: 'liste à raccourcir');
      for (final MapEntry(key: texte, value: jeu) in phrases.entries) {
        if (aEnregistrer.contains(texte)) continue;
        expect(index.containsValue(texte), isTrue, reason: '$jeu : $texte');
      }
    });

    test('chaque jeu a sa musique, sauf ceux où il faut écouter', () {
      final ids = {for (final j in jeux) j.id};
      final ranges = [for (final v in ambiances.values) ...v, ...jeuxSansMusique];
      expect(ranges.toSet(), hasLength(ranges.length), reason: 'un jeu n\'a qu\'une ambiance');
      expect(ids.containsAll(ranges), isTrue);
      final pistes = {for (final id in ids) musiqueDuJeu(id)};
      expect(pistes, hasLength(ambiances.length + 2), reason: 'les ambiances, la réflexion et le silence');
      for (final p in pistes.nonNulls) {
        expect(File('assets/$p').existsSync(), isTrue, reason: p);
      }
      expect(musiqueDuJeu('aigu-grave'), isNull);
    });

    test('tous les fichiers demandés par les jeux sont embarqués', () {
      final sources = Directory('jeux-src/jeux').listSync().whereType<File>().where((f) => f.path.endsWith('.js') && !f.path.endsWith('.test.js'));
      var images = 0;
      for (final f in sources) {
        for (final m in RegExp(r'images/([a-z0-9-]+)\.webp').allMatches(f.readAsStringSync())) {
          images++;
          expect(File('assets/jeux/images/${m.group(1)}.webp').existsSync(), isTrue, reason: '${f.path} : ${m.group(1)}');
          expect(ServeurJeux.fichier('/images/${m.group(1)}.webp'), isNotNull);
        }
      }
      expect(images, isNonNegative);
      expect(File('assets/jeux/jeu.bundle.js').existsSync(), isTrue);
    });

    test('un jeu lié à une activité s\'ouvre avec elle, et le diplôme reste celui des 30 activités du livre', () async {
      final p = await progresAvec({});
      final lie = jeux.firstWhere((j) => j.activite != null);
      expect(p.jeuOuvert(lie.seuil, activite: lie.activite), isFalse);
      await p.noter(lie.activite!, 1);
      expect(p.jeuOuvert(lie.seuil, activite: lie.activite), isTrue);
      for (var n = 1; n <= 29; n++) {
        await p.noter(n, 1);
      }
      expect(p.diplome, isFalse);
      await p.noter(30, 1);
      expect(p.diplome, isTrue);
    });

    test('un jeu s\'ouvre avec les activités terminées et garde le meilleur score', () async {
      final p = await progresAvec({});
      expect(p.jeuOuvert(jeux.first.seuil), isFalse);
      await p.noter(1, 2);
      expect(p.jeuOuvert(jeux.first.seuil), isTrue);
      expect(p.jeuOuvert(jeux.lastWhere((j) => j.activite == null).seuil), isFalse);
      expect(await p.noterJeu('course', etoiles: 2, score: 14), isTrue);
      expect(await p.noterJeu('course', etoiles: 1, score: 9), isFalse);
      expect(p.etoilesJeu('course'), 2);
      expect(p.recordJeu('course'), 14);
      expect(p.total, 2, reason: 'les étoiles des jeux ne comptent pas dans le diplôme');
    });
  });

  group('écrans', () {
    testWidgets('première ouverture : présentation, surnom, visite des vrais boutons, puis accueil', (t) async {
      telephone(t);
      addTearDown(() {
        Equipe.guide.value = 'riko';
        Equipe.tenues.value = const {};
      });
      final p = await progresAvec({});
      await t.pumpWidget(RenardeauApp(contenu: contenu, progres: p));
      expect(find.textContaining('Coucou'), findsOneWidget);
      expect(find.byType(SousTitre), findsOneWidget, reason: 'le texte est un sous-titre sous Renardeau en grand');
      expect(find.text(pagesAccueil.first.texte), findsOneWidget);
      for (var i = 0; i < pagesAccueil.length + pagesAvatar.length; i++) {
        await t.tap(find.byKey(const Key('suivant')));
        await t.pumpAndSettle();
      }
      await t.enterText(find.byKey(const Key('surnom')), 'Zorro');
      await t.tap(find.byKey(const Key('suivant')));
      await t.pumpAndSettle();
      expect(p.accueilVu, isFalse, reason: 'il reste la classe à choisir');
      await t.tap(find.byKey(const Key('choix-ce1')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('suivant')));
      await t.pumpAndSettle();
      expect(p.niveauScolaire, NiveauScolaire.ce1);
      expect(p.surnom, 'Zorro');
      expect(p.accueilVu, isTrue);
      final bulle = find.byKey(const Key('visite'));
      for (final (i, e) in etapesVisite.indexed) {
        expect(find.descendant(of: bulle, matching: find.text(e.titre)), findsOneWidget);
        if (e.cible != null) {
          final bouton = t.getRect(find.byKey(Key(e.cible!)).first);
          expect(const Rect.fromLTWH(0, 0, 412, 915).contains(bouton.center), isTrue, reason: '${e.titre} : bouton à l\'écran');
          expect(t.getRect(bulle).overlaps(bouton), isFalse, reason: '${e.titre} : la bulle ne cache pas le bouton');
          if (i == 0) {
            // toucher le bouton éclairé passe à la suite, sans l'activer
            await t.tapAt(bouton.center);
            await t.pumpAndSettle();
            continue;
          }
        }
        expect(p.visite, isTrue, reason: 'une visite interrompue reprend à la prochaine ouverture');
        await t.tap(find.byKey(const Key('visite-suivant')));
        await t.pumpAndSettle();
      }
      expect(bulle, findsNothing);
      expect(p.visite, isFalse);
      // la page est revenue en haut
      expect(find.text('Bonjour Zorro\u00a0!'), findsOneWidget);
      await t.scrollUntilVisible(find.byKey(const Key('jouer')), 200, scrollable: find.byType(Scrollable).first);
      expect(find.byKey(const Key('jouer')), findsOneWidget);
    });

    testWidgets('première ouverture : l\'enfant construit son avatar, et le garde', (t) async {
      telephone(t);
      addTearDown(() {
        Equipe.guide.value = 'riko';
        Equipe.tenues.value = const {};
      });
      final p = await progresAvec({});
      await t.pumpWidget(RenardeauApp(contenu: contenu, progres: p));
      for (var i = 0; i < pagesAccueil.length; i++) {
        await t.tap(find.byKey(const Key('suivant')));
        await t.pumpAndSettle();
      }
      expect(find.text(pagesAvatar[0].titre), findsOneWidget);
      expect(find.byKey(const Key('podium-avatar')), findsNothing);
      await t.tap(find.byKey(const Key('visage-awa')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('podium-avatar')), findsOneWidget);
      expect(Equipe.guide.value, 'awa');
      await t.tap(find.byKey(const Key('suivant')));
      await t.pumpAndSettle();
      expect(find.text(pagesAvatar[1].titre), findsOneWidget);
      await t.tap(find.byKey(const Key('creer-pull-0')));
      await t.tap(find.byKey(const Key('creer-tete-bonnet')));
      await t.pumpAndSettle();
      final awa = eleves.firstWhere((e) => e.id == 'awa');
      expect(Equipe.tenue(awa).pull, 0);
      expect(Equipe.tenue(awa).accessoires['tete']?.id, 'bonnet');
      // un second appui l'enlève
      await t.tap(find.byKey(const Key('creer-tete-bonnet')));
      await t.pumpAndSettle();
      expect(Equipe.tenue(awa).accessoires, isEmpty);
      // l'application le retrouve à la prochaine ouverture
      Equipe.guide.value = 'riko';
      Equipe.lire(p);
      expect(Equipe.guide.value, 'awa');
      expect(Equipe.tenue(awa).pull, 0);
    });

    testWidgets('présentation et visite : le doigt tourne les pages, un bouton revient en arrière', (t) async {
      telephone(t);
      final p = await progresAvec({});
      await t.pumpWidget(RenardeauApp(contenu: contenu, progres: p));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('page-avant')), findsNothing);
      await t.fling(find.byKey(const Key('suivant')), const Offset(-300, 0), 1200);
      await t.pumpAndSettle();
      expect(find.text(pagesAccueil[1].titre), findsOneWidget);
      await t.tap(find.byKey(const Key('page-avant')));
      await t.pumpAndSettle();
      expect(find.text(pagesAccueil[0].titre), findsOneWidget);
      await t.tap(find.byKey(const Key('passer')));
      await t.pumpAndSettle();
      final bulle = find.byKey(const Key('visite'));
      final glisse = etapesVisite.indexWhere((e) => e.geste == Geste.glisserHaut);
      for (var i = 0; i < glisse; i++) {
        await t.tap(find.byKey(const Key('visite-suivant')));
        await t.pumpAndSettle();
      }
      expect(find.byType(MainQuiMontre), findsOneWidget);
      // un geste de travers ne compte pas, le bon geste fait avancer
      await t.dragFrom(const Offset(206, 150), const Offset(0, 90));
      await t.pumpAndSettle();
      expect(find.descendant(of: bulle, matching: find.text(etapesVisite[glisse].titre)), findsOneWidget);
      await t.dragFrom(const Offset(206, 250), const Offset(0, -120));
      await t.pumpAndSettle();
      expect(find.descendant(of: bulle, matching: find.text(etapesVisite[glisse + 1].titre)), findsOneWidget);
      await t.tap(find.byKey(const Key('visite-avant')));
      await t.pumpAndSettle();
      expect(find.descendant(of: bulle, matching: find.text(etapesVisite[glisse].titre)), findsOneWidget);
    });

    test('la présentation animée a toutes ses images, et GSAP avec elle', () {
      final source = File('jeux-src/demo-images.js').readAsStringSync(), demo = File('jeux-src/demo.js').readAsStringSync();
      List<String> liste(String nom) => RegExp("'([a-z0-9-]+)'").allMatches(RegExp('$nom: \\[([^\\]]*)\\]').firstMatch(source)!.group(1)!).map((m) => m.group(1)!).toList();
      final adresses = [
        '/gsap.min.js',
        '/aventure/carte.webp',
        for (final n in liste('profs')) '/profs/$n.webp',
        for (final n in liste('jeux')) '/affiches/affiche-$n.webp',
        for (final n in liste('elements')) '/carnets/element-$n.webp',
        for (final n in liste('cartes')) '/cartes/$n.webp',
        for (final n in liste('plats')) '/cantine/r/$n.webp',
        for (final n in liste('aliments')) '/cantine/a/$n.webp',
        for (final n in liste('livres')) '/carnets/$n.webp',
        for (final n in liste('biblio')) '/bibliotheque/$n.webp',
        for (final n in liste('fetes')) '/fetes/$n.webp',
      ];
      expect(adresses.length, greaterThan(40));
      for (final a in adresses) {
        expect(File(ServeurJeux.fichier(a) ?? '').existsSync(), isTrue, reason: a);
      }
      for (final p in pagesAccueil) {
        expect(demo, contains('  ${p.demo}(t) {'), reason: p.titre);
      }
    });

    testWidgets('la visite se passe d\'un appui, et se revoit depuis l\'espace Parents', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      await t.pumpWidget(RenardeauApp(contenu: contenu, progres: p, ongletInitial: 4));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('visite')), findsNothing, reason: 'pas de visite imposée à qui connaît déjà l\'application');
      final revoir = find.byKey(const Key('revoir-tutoriel'));
      await t.scrollUntilVisible(revoir, 300, scrollable: find.descendant(of: find.byType(Parents), matching: find.byType(Scrollable)).first);
      await t.ensureVisible(revoir);
      await t.pumpAndSettle();
      await t.tap(revoir);
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('passer')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('visite')), findsOneWidget);
      await t.tap(find.byKey(const Key('visite-passer')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('visite')), findsNothing);
      expect(p.visite, isFalse);
      expect(find.text('Bonjour\u00a0!'), findsOneWidget, reason: 'retour à l\'accueil');
    });

    test('les matières couvrent tous les chapitres, sans chevauchement', () {
      for (final c in contenu.chapitres) {
        expect(matieres.where((m) => m.contient(c)), hasLength(1), reason: 'chapitre ${c.n}');
      }
      final total = matieres.fold<int>(0, (s, m) => s + m.activites(contenu).length);
      expect(total, contenu.activites.length);
    });

    testWidgets('accueil : Renardeau au centre, les matières et les jeux, puis sa visite en 3D', (t) async {
      telephone(t);
      final p = await progresAvec({});
      var onglet = -1;
      await t.pumpWidget(MaterialApp(home: Scaffold(body: Accueil(contenu: contenu, progres: p, allerA: (i) => onglet = i))));
      await t.pumpAndSettle();
      // une matière sans leçon publiée (plan pas encore généré) reste cachée
      for (final m in matieres) {
        expect(find.byKey(Key('bulle-${m.id}'), skipOffstage: false), m.chapitres(contenu).isEmpty ? findsNothing : findsOneWidget, reason: m.id);
      }
      // « Bonjour » tout en haut, puis les huit étapes du chemin, dans l'ordre
      double y(Finder f) => t.getTopLeft(f).dy;
      expect(y(find.text('Bonjour\u00a0!')), lessThan(60));
      expect(y(find.byKey(const Key('jouer'))), greaterThan(y(find.byKey(const Key('etape-1')))));
      for (final (i, cle) in const ['jouer', 'renardeau-centre', 'aventure', 'bibliotheque', 'ouvrir-recre', 'musique', 'ouvrir-cantine', 'album'].indexed) {
        await t.scrollUntilVisible(find.byKey(Key('etape-${i + 1}')), 250, scrollable: find.byType(Scrollable).first);
        expect(find.descendant(of: find.byKey(Key('etape-${i + 1}')), matching: find.byKey(Key(cle), skipOffstage: false), skipOffstage: false), findsOneWidget, reason: 'étape ${i + 1}');
        if (i == 4) expect(find.byKey(const Key('salle-ia'), skipOffstage: false), findsOneWidget);
      }
      // une matière ouvre ses seules leçons
      await t.scrollUntilVisible(find.byKey(const Key('matiere-maths')), 300, scrollable: find.byType(Scrollable).first);
      await t.ensureVisible(find.byKey(const Key('matiere-maths')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('matiere-maths')));
      await t.pumpAndSettle();
      expect(find.text('Les mathématiques'), findsOneWidget);
      expect(find.text('${matieres.firstWhere((m) => m.id == 'maths').activites(contenu).length} activités à faire avec un adulte'), findsOneWidget);
      await t.pageBack();
      await t.pumpAndSettle();
      // un jeu fermé mène à la salle de jeux
      await t.scrollUntilVisible(find.byKey(Key('accueil-jeu-${jeux.first.id}')), -300, scrollable: find.byType(Scrollable).first);
      await t.ensureVisible(find.byKey(Key('accueil-jeu-${jeux.first.id}')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(Key('accueil-jeu-${jeux.first.id}')));
      await t.pumpAndSettle();
      expect(onglet, 2);
      // la visite guidée en 3D
      await t.scrollUntilVisible(find.byKey(const Key('presentation')), -300, scrollable: find.byType(Scrollable).first);
      await t.ensureVisible(find.byKey(const Key('presentation')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('presentation')));
      await t.pumpAndSettle();
      expect(find.byType(EcranPresentation), findsOneWidget);
      expect(find.text('Bienvenue dans ma forêt !'), findsOneWidget);
      await t.tap(find.byKey(const Key('suivant-presentation')));
      await t.pumpAndSettle();
      expect(find.text(matieres.first.titre), findsWidgets);
      expect(find.byKey(const Key('ouvrir-etape')), findsOneWidget);
      await t.tap(find.byKey(const Key('pause-presentation')));
      await t.pumpAndSettle();
      expect(find.text('Reprendre'), findsOneWidget);
      await t.tap(find.byKey(const Key('precedent')));
      await t.pumpAndSettle();
      expect(find.text('Bienvenue dans ma forêt !'), findsOneWidget);
      await t.tap(find.byKey(const Key('fermer-presentation')));
      await t.pumpAndSettle();
      expect(find.byType(EcranPresentation), findsNothing);
    });

    test('la visite présente toutes les matières puis les jeux', () {
      final etapes = EcranPresentation.etapes(contenu, 'Zorro');
      expect(etapes.first.titre, contains('Zorro'));
      // tout est enregistré, mot pour mot, avec les lèvres : la voix du téléphone ne sert jamais ici
      final index = jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>;
      final bouches = jsonDecode(File('assets/voix/bouches.json').readAsStringSync()) as Map<String, dynamic>;
      final manquent = jsonDecode(File('tool/voix/a-enregistrer.json').readAsStringSync()) as Map<String, dynamic>;
      for (final e in etapes) {
        if (manquent[e.clip] == e.texte) continue;
        expect(index[e.clip], e.texte, reason: e.titre);
        expect(File('assets/voix/${e.clip}.mp3').existsSync(), isTrue, reason: e.clip);
        expect(bouches, contains(e.clip));
      }
      expect(etapes.where((e) => e.matiere != null), hasLength(matieres.length));
      expect(etapes.where((e) => e.jeux), hasLength(1));
    });

    test('les cours de maths du CP au CM2 : 50 leçons, 5 questions chacune, une voix enregistrée par leçon présente', () {
      final maths = contenu.activites.where((a) => a.num >= 127 && a.num <= 176).toList();
      expect(maths, hasLength(50));
      final voix = jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>;
      for (final a in maths) {
        expect(a.items, hasLength(5), reason: a.titre);
        final clip = 'cours-${a.num}';
        if (File('assets/voix/$clip.mp3').existsSync()) expect(voix[clip], a.parole, reason: clip);
      }
    });

    testWidgets('la leçon en vidéo s\'ouvre depuis l\'activité et se déroule jusqu\'au bout', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      final a = contenu.activites.firstWhere((a) => a.num == 132);
      await t.pumpWidget(MaterialApp(home: EcranActivite(contenu: contenu, progres: p, activite: a)));
      await t.ensureVisible(find.byKey(const Key('voir-video')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('voir-video')));
      await t.pumpAndSettle();
      expect(find.byType(EcranVideoLecon), findsOneWidget);
      expect(find.byKey(const Key('video-scene')), findsOneWidget);
      expect(EcranVideoLecon.motsCles(a.explication), isNotEmpty);
      expect(EcranVideoLecon.phrases(a.parole).length, greaterThan(1));
      await t.tap(find.byKey(const Key('video-fermer')));
      await t.pumpAndSettle();
      expect(find.byType(EcranVideoLecon), findsNothing);
    });

    testWidgets('une leçon avec vidéo de cours montre la vidéo, et la leçon animée si elle est illisible', (t) async {
      final p = await progresAvec({'accueil_vu_v1': true});
      final texte = File('assets/data/ia-enfants.json').readAsStringSync();
      final avecVideo = Contenu.depuisJson(texte, videos: VideoSite.depuisJson(File('assets/data/videos-cours.json').readAsStringSync())..removeWhere((n, _) => n != 34));
      expect(avecVideo.activites.where((a) => a.video != null).map((a) => a.num), [34]);
      final a = avecVideo.activites.firstWhere((a) => a.num == 34);
      await t.pumpWidget(MaterialApp(home: EcranActivite(contenu: avecVideo, progres: p, activite: a)));
      expect(find.byKey(const Key('video-cours')), findsOneWidget);
      expect(find.text('Regarder la vidéo'), findsOneWidget);
      expect(find.byKey(const Key('lecon-animee')), findsNothing);
      // sans connexion, la leçon animée prend la place et on peut réessayer
      VideothequeSite.instance = VideothequeSite(dossier: () => Future.error(const SocketException('hors ligne')));
      addTearDown(() => VideothequeSite.instance = VideothequeSite());
      await t.ensureVisible(find.byKey(const Key('video-cours')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('video-cours')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('video-cours')), findsNothing);
      expect(find.byKey(const Key('lecon-animee')), findsOneWidget);
      await t.ensureVisible(find.byKey(const Key('video-reessayer')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('video-reessayer')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('video-cours')), findsOneWidget);
    });

    test('chaque leçon a son jeu, et la faire ouvre ce jeu', () async {
      final parLecon = jeuxDesCours(contenu);
      expect(parLecon.length, contenu.activites.length);
      for (final j in jeux.where((j) => j.activite != null)) {
        expect(parLecon[j.activite], j, reason: j.id);
      }
      final sansJeu = contenu.activites.firstWhere((a) => !jeux.any((j) => j.activite == a.num) && a.num > 40);
      final p = await progresAvec({});
      expect(p.ouvert(parLecon[sansJeu.num]!, contenu), isFalse);
      await p.noter(sansJeu.num, 1);
      expect(p.ouvert(parLecon[sansJeu.num]!, contenu), isTrue);
    });

    testWidgets('le jeu du cours est verrouillé, puis s\'ouvre une fois le quiz fait', (t) async {
      t.view.physicalSize = const Size(1080, 7600);
      t.view.devicePixelRatio = 2.625;
      addTearDown(t.view.reset);
      final p = await progresAvec({});
      final a = contenu.activites.firstWhere((a) => a.num == 221);
      await t.pumpWidget(MaterialApp(home: EcranActivite(contenu: contenu, progres: p, activite: a)));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('jeu-verrouille')), findsOneWidget);
      expect(find.byKey(const Key('jouer-cours')), findsNothing);
      await p.noter(221, 2);
      await t.pumpAndSettle();
      expect(find.byKey(const Key('jeu-verrouille')), findsNothing);
      await t.ensureVisible(find.byKey(const Key('jouer-cours')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('jouer-cours')));
      await t.pumpAndSettle();
      expect(find.byKey(const Key('jouer')), findsOneWidget, reason: 'la fiche du jeu');
    });

    test('la liste des vidéos du site est complète et sûre', () {
      final v = VideoSite.depuisJson(File('assets/data/videos-cours.json').readAsStringSync());
      final nums = contenu.activites.map((a) => a.num).toSet();
      expect(v, isNotEmpty);
      for (final MapEntry(key: num, value: x) in v.entries) {
        expect(nums, contains(num));
        expect(x.adresse.scheme, 'https');
        // l'ancienne vidéo, ou celle du prof de la matière : lecon-<num>-<prof>.mp4
        expect(x.adresse.path, matches(RegExp('/lecon-$num(-[a-z]+)?\\.mp4\$')));
        expect(x.sha256, matches(RegExp(r'^[0-9a-f]{64}$')));
        expect(x.taille, inInclusiveRange(500000, 8000000));
      }
      expect(() => VideoSite.depuisJson('{"site":"http://exemple.fr","videos":{}}'), throwsFormatException);
    });

    testWidgets('une leçon : animation à la place du texte, secret à découvrir, réponse de l\'I.A. enregistrée', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      final avecIa = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync(), reponsesIa: '{"34": "Le maire s\'occupe de ta commune."}');
      final a = avecIa.activites.firstWhere((a) => a.num == 34);
      expect(a.reponseIa, 'Le maire s\'occupe de ta commune.');
      await t.pumpWidget(MaterialApp(home: EcranActivite(contenu: avecIa, progres: p, activite: a)));
      expect(find.byKey(const Key('lecon-animee')), findsOneWidget);
      expect(find.byKey(const Key('image-lecon')), findsOneWidget);
      expect(find.byKey(const Key('lecon-sous-titre')), findsOneWidget);
      expect(find.text("Renardeau t'explique"), findsNothing, reason: 'le long texte est remplacé par l\'animation');
      await t.tap(find.byKey(const Key('lecon-animee')));
      await t.pump();
      // le secret se découvre en touchant la carte
      await t.ensureVisible(find.byKey(const Key('savais')));
      await t.pumpAndSettle();
      expect(find.text('Touche la carte pour découvrir le secret'), findsOneWidget);
      await t.tap(find.text('Touche la carte pour découvrir le secret'));
      await t.pumpAndSettle();
      expect(find.text('Touche la carte pour découvrir le secret'), findsNothing);
      // la réponse de l'I.A. est déjà là : un appui, rien à copier
      await t.ensureVisible(find.byKey(const Key('voir-reponse-ia')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('voir-reponse-ia')));
      await t.pumpAndSettle();
      expect(find.text('Le maire s\'occupe de ta commune.'), findsOneWidget);
      // le quiz s'ouvre sur sa propre page
      await t.ensureVisible(find.byKey(const Key('quiz')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('quiz')));
      await t.pumpAndSettle();
      expect(find.byType(EcranQuiz), findsOneWidget);
    });

    test('réponses de l\'I.A. embarquées : relues, courtes, sans lien ni Markdown, pour une leçon existante', () {
      final ia = jsonDecode(File('assets/data/reponses-ia.json').readAsStringSync()) as Map<String, dynamic>;
      final nums = {for (final a in contenu.activites) '${a.num}'};
      for (final MapEntry(:key, :value) in ia.entries) {
        final texte = value as String;
        expect(nums, contains(key));
        // de vrais mots (la ponctuation isolée ne compte pas) : le format de partage des leçons permet 1 100 caractères
        expect(texte.split(RegExp(r'\s+')).where(RegExp(r'[0-9A-Za-zÀ-ÿ]').hasMatch).length, lessThanOrEqualTo(200), reason: key);
        expect(texte.length, lessThanOrEqualTo(1100), reason: key);
        expect(RegExp(r'\*\*|^#|https?://', multiLine: true).hasMatch(texte), isFalse, reason: key);
      }
    });

    testWidgets('le quiz : une question à la fois, une animation à chaque réponse, les étoiles à la fin', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      final a = contenu.activites.firstWhere((a) => a.num == 34);
      expect(a.quiz, isTrue);
      await t.pumpWidget(MaterialApp(home: EcranQuiz(activite: a, progres: p, couleur: Colors.blue, clair: Colors.lightBlue)));
      for (var i = 0; i < a.items.length; i++) {
        expect(find.text('Question ${i + 1} sur ${a.items.length}'), findsOneWidget);
        expect(find.byKey(const Key('quiz-phrase')), findsOneWidget);
        // une seule erreur, à la première question
        final bon = i == 0 ? !a.reponses[i] : a.reponses[i];
        await t.tap(find.byKey(Key(bon ? 'quiz-vrai' : 'quiz-faux')));
        await t.pumpAndSettle();
        expect(find.byKey(Key(i == 0 ? 'quiz-presque' : 'quiz-bravo')), findsOneWidget);
        await t.ensureVisible(find.byKey(const Key('quiz-suivant')));
        await t.pumpAndSettle();
        await t.tap(find.byKey(const Key('quiz-suivant')));
        await t.pumpAndSettle();
      }
      expect(find.byKey(const Key('quiz-fin')), findsOneWidget);
      expect(p.etoiles(a.num), 2);
      await t.ensureVisible(find.byKey(const Key('quiz-rejouer')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('quiz-rejouer')));
      await t.pumpAndSettle();
      expect(find.text('Question 1 sur ${a.items.length}'), findsOneWidget);
    });

    testWidgets('une activité : trois étapes cochées donnent trois étoiles', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      final a = contenu.activites.firstWhere((a) => !a.quiz);
      await t.pumpWidget(MaterialApp(home: EcranActivite(contenu: contenu, progres: p, activite: a)));
      for (var i = 0; i < 3; i++) {
        await t.ensureVisible(find.byKey(Key('etape-$i')));
        await t.pumpAndSettle();
        await t.tap(find.byKey(Key('etape-$i')));
        await t.pump();
      }
      await t.ensureVisible(find.byKey(const Key('terminer')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('terminer')));
      await t.pumpAndSettle();
      expect(p.etoiles(a.num), 3);
      expect(find.text('Bravo, champion !'), findsOneWidget);
    });

    testWidgets('Renardeau 3D : changer d\'animation la rejoue dans la même scène', (t) async {
      final c = ControleurRenardeau();
      Widget ecran(String anim) => MaterialApp(home: Scaffold(body: Renardeau3D(controleur: c, animation: anim, pose2d: 'tableau', hauteur: 200)));
      await t.pumpWidget(ecran(Animations3D.coucou));
      final scene = t.state(find.byType(SceneWeb));
      await t.pumpWidget(ecran(Animations3D.bravo));
      expect(t.state(find.byType(SceneWeb)), same(scene), reason: 'la scène n\'est pas recréée');
      expect(c.journal, ['window.renardeau.jouer("Wave_One_Hand",{})', 'window.renardeau.jouer("Victory_Cheer",{})']);
      expect(find.byType(Image), findsOneWidget, reason: 'image 2D officielle sans WebView');
    });

    testWidgets('Renardeau t\'explique : plein écran, voix, pause, sous-titres, rejouer, fermer', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      final a = contenu.activites.firstWhere((a) => a.image != null);
      expect(p.lectureAuto, isTrue);
      await t.pumpWidget(MaterialApp(
        home: Builder(
          builder: (context) => TextButton(
            key: const Key('tout-ecouter'),
            onPressed: () => Navigator.of(context).push(EcranExplication.route(EcranExplication(parole: a.parole, image: a.image))),
            child: const Text('ouvrir'),
          ),
        ),
      ));
      await t.tap(find.byKey(const Key('tout-ecouter')));
      await t.pumpAndSettle();
      expect(find.byType(EcranExplication), findsOneWidget);
      expect(find.byKey(const Key('fond-explication')), findsOneWidget, reason: 'illustration de la leçon en fond');
      // pas de gros texte : les sous-titres sont coupés par défaut
      final phrases = EcranExplication.phrases(a.parole);
      expect(phrases, isNotEmpty);
      expect(find.text(phrases.first), findsNothing);
      await t.tap(find.byKey(const Key('sous-titres')));
      await t.pump();
      expect(find.text(phrases.first), findsOneWidget);
      // pause puis reprise
      await t.tap(find.byKey(const Key('pause-explication')));
      await t.pump();
      expect(find.text('Reprendre'), findsOneWidget);
      await t.tap(find.byKey(const Key('pause-explication')));
      await t.pump();
      expect(find.text('Pause'), findsOneWidget);
      await t.tap(find.byKey(const Key('rejouer-explication')));
      await t.pump();
      await t.tap(find.byKey(const Key('fermer-explication')));
      await t.pumpAndSettle();
      expect(find.byType(EcranExplication), findsNothing);
      expect(find.byKey(const Key('tout-ecouter')), findsOneWidget);
    });

    testWidgets('Renardeau t\'explique : il parle pendant la lecture, fait coucou à la fin, puis revient', (t) async {
      telephone(t);
      final c = ControleurRenardeau();
      const parole = 'Bonjour ! Aujourd\'hui, on apprend une chose. Une I.A. peut se tromper.';
      await t.pumpWidget(MaterialApp(
        home: Builder(
          builder: (context) => TextButton(onPressed: () => Navigator.of(context).push(EcranExplication.route(EcranExplication(parole: parole, controleur: c))), child: const Text('ouvrir')),
        ),
      ));
      await t.tap(find.text('ouvrir'));
      await t.pumpAndSettle();
      expect(EcranExplication.phrases(parole), hasLength(3));
      expect(c.journal.first, startsWith('window.renardeau.fond('));
      expect(c.journal, contains(startsWith('window.renardeau.parler(${jsonEncode(double.parse(Voix.estimation(parole).toStringAsFixed(2)))},')));
      expect(c.journal.where((j) => j.contains('Wave_One_Hand')), isEmpty);
      // sans moteur vocal, la durée estimée fait foi
      await t.pump(Duration(milliseconds: (Voix.estimation(parole) * 1000).round() + 1000));
      expect(c.journal.last, 'window.renardeau.jouer("Wave_One_Hand",{"boucle":false})');
      expect(find.byType(EcranExplication), findsOneWidget);
      await t.pump(const Duration(seconds: 3));
      await t.pumpAndSettle();
      expect(find.byType(EcranExplication), findsNothing);
      expect(find.text('ouvrir'), findsOneWidget);
    });

    testWidgets('une activité d\'anglais montre ses mots : une carte touchée fait entendre son enregistrement', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      final a = contenu.activites.firstWhere((a) => a.num == 84);
      await t.pumpWidget(MaterialApp(home: EcranActivite(contenu: contenu, progres: p, activite: a)));
      await t.ensureVisible(find.byKey(const Key('anglais-0')));
      await t.pumpAndSettle();
      expect(find.text("J'écoute et je répète"), findsOneWidget);
      expect(find.text('brown bear'), findsOneWidget);
      expect(find.text('ours brun'), findsOneWidget);
      for (var i = 0; i < a.anglais.length; i++) {
        expect(find.byKey(Key('anglais-$i')), findsOneWidget);
      }
      await t.tap(find.byKey(const Key('anglais-0'))); // sans moteur vocal dans les tests : rien ne casse
      await t.pump();

      // la carte joue le bon clip
      final entendus = <String>[];
      await t.pumpWidget(MaterialApp(home: Scaffold(body: ListView(children: [ListeAnglais(paires: a.anglais, couleur: Colors.blue, ecouter: (p) => entendus.add(p.clip))]))));
      await t.tap(find.byKey(const Key('anglais-4')));
      await t.tap(find.text('cat'));
      expect(entendus, ['en-cow', 'en-cat']);

      // une activité qui n'est pas d'anglais n'a pas de cartes
      await t.pumpWidget(MaterialApp(home: EcranActivite(contenu: contenu, progres: p, activite: contenu.activites.first)));
      expect(find.byKey(const Key('anglais')), findsNothing);
    });

    testWidgets('les jeux d\'anglais s\'ouvrent avec leur activité et acceptent les clips', (t) async {
      for (final (id, act) in [('pont-anglais', 84), ('montgolfiere-anglais', 83), ('wagons-anglais', 92), ('cuisine-anglais', 85)]) {
        final j = jeux.firstWhere((j) => j.id == id);
        expect(j.activite, act, reason: id);
        expect(contenu.activites.firstWhere((a) => a.num == act).anglais, isNotEmpty, reason: id);
      }
      final p = await progresAvec({'accueil_vu_v1': true});
      await p.noter(84, 2);
      expect(p.faites, [84]);
      await t.pumpWidget(MaterialApp(home: EcranJeu(jeu: jeux.firstWhere((j) => j.id == 'pont-anglais'), contenu: contenu, progres: p)));
      final etat = t.state(find.byType(EcranJeu)) as dynamic;
      // ignore: avoid_dynamic_calls
      await etat.recevoir('{"type":"clip","nom":"en-cat","texte":"cat"}');
      // ignore: avoid_dynamic_calls
      await etat.recevoir('{"type":"clip","nom":"../autre","texte":"x"}');
      // la question affichée : lue si elle est enregistrée, sinon silence
      // ignore: avoid_dynamic_calls
      await etat.recevoir('{"type":"lire","texte":"Une question sans enregistrement"}');
      // ignore: avoid_dynamic_calls
      await etat.recevoir('{"type":"lire","texte":""}');
      await t.pump();
      expect(find.byType(EcranJeu), findsOneWidget);
    });

    testWidgets('Renardeau présente chaque jeu ouvert, depuis l\'accueil aussi', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      await p.noter(1, 3);
      late BuildContext page;
      await t.pumpWidget(MaterialApp(home: Builder(builder: (c) {
        page = c;
        return const Scaffold();
      })));
      final jeu = jeux.first;
      unawaited(FicheJeu.ouvrir(page, jeu: jeu, contenu: contenu, progres: p, versActivites: () {}));
      await t.pumpAndSettle();
      final renard = t.widget<Renardeau3D>(find.byKey(const Key('presentateur')));
      expect(renard.suitVoix, isTrue);
      expect(find.text(jeu.regle), findsOneWidget);
      await t.tap(find.byKey(const Key('jouer')));
      await t.pumpAndSettle();
      expect(t.widget<EcranJeu>(find.byType(EcranJeu)).regleDite, isFalse); // rien n'a été entendu : le jeu dira la règle
    });

    testWidgets('Renardeau dit ce que la voix lit, et se tait avec elle', (t) async {
      final c = ControleurRenardeau();
      final v = Voix.instance;
      addTearDown(() => v.enCours = null);
      v.enCours = 'Bonjour les enfants';
      await c.suivre();
      expect(c.journal.last, allOf(startsWith('window.renardeau.parler('), contains('"bouche":"D"'))); // la voix n'a pas commencé
      v.sonne = true;
      await c.suivre();
      expect(c.journal.last, allOf(startsWith('window.renardeau.parler('), isNot(contains('bouche')))); // voix du téléphone
      v.enCours = null;
      await c.suivre();
      expect(c.journal.last, 'window.renardeau.jouer("Idle_11",{})');
    });

    testWidgets('un jeu fermé explique comment l\'ouvrir, un jeu ouvert enregistre la partie', (t) async {
      telephone(t);
      final p = await progresAvec({'accueil_vu_v1': true});
      await t.pumpWidget(RenardeauApp(contenu: contenu, progres: p, ongletInitial: 2));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('vers-circuit')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('jeu-course')));
      await t.pumpAndSettle();
      expect(find.textContaining('encore fermé'), findsOneWidget);
      await t.tap(find.byKey(const Key('vers-activites')));
      await t.pumpAndSettle();

      await p.noter(1, 3);
      await t.pumpWidget(MaterialApp(home: EcranJeu(jeu: jeux.first, contenu: contenu, progres: p)));
      final etat = t.state(find.byType(EcranJeu)) as dynamic;
      // ignore: avoid_dynamic_calls
      etat.recevoir('{"type":"fin","jeu":"course","score":27,"etoiles":3,"phrase":"Tu as ramassé 27 étoiles !"}');
      await t.pumpAndSettle();
      expect(find.text('Nouveau record !'), findsOneWidget);
      expect(p.recordJeu('course'), 27);
      expect(p.etoilesJeu('course'), 3);
    });
  });
}

