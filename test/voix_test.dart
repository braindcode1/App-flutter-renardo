import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/version.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/ecrans/accueil.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/voix.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  final phrases = (jsonDecode(File('tool/voix/phrases.json').readAsStringSync()) as Map<String, dynamic>).cast<String, String>();
  final index = jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>;
  // pas encore enregistrées : écrites à l'écran, en silence (tool/voix/a_enregistrer.py)
  final manquent = jsonDecode(File('tool/voix/a-enregistrer.json').readAsStringSync()) as Map<String, dynamic>;

  final mots = jsonDecode(File('tool/voix/mots-a-enregistrer.json').readAsStringSync()) as Map<String, dynamic>;

  test('jamais la voix du téléphone', () {
    expect(File('pubspec.yaml').readAsStringSync(), isNot(contains('flutter_tts')));
    expect(File('android/app/src/main/AndroidManifest.xml').readAsStringSync(), isNot(contains('TTS_SERVICE')));
    for (final f in Directory('lib').listSync(recursive: true).whereType<File>()) {
      expect(f.readAsStringSync(), isNot(contains('FlutterTts')), reason: f.path);
    }
    for (final f in Directory('jeux-src').listSync().followedBy(Directory('jeux-src/jeux').listSync()).whereType<File>()) {
      expect(utf8.decode(f.readAsBytesSync(), allowMalformed: true), isNot(contains('speechSynthesis')), reason: f.path);
    }
  });

  test('chaque enregistrement annoncé existe ; leçons, jeux et mots anglais sont tous enregistrés', () {
    for (final clip in index.keys) {
      expect(File('assets/voix/$clip.mp3').existsSync(), isTrue, reason: clip);
    }
    final contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    expect(manquent.keys.where(index.containsKey), isEmpty, reason: 'relancer tool/voix/a_enregistrer.py');
    final connus = {...index, ...manquent};
    for (final a in contenu.activites) {
      expect(connus, contains('cours-${a.num.toString().padLeft(2, '0')}'));
      for (final p in a.anglais) {
        // les langues du monde attendent une voix de chaque langue : la carte se lit, sans bouton pour écouter
        expect(p.anglaise ? index : {...index, ...mots}, contains(p.clip));
      }
    }
    for (final j in jeux) {
      expect(connus, contains('jeu-${j.id}'));
    }
  });

  test('toutes les phrases des quiz ont leur voix, avec leur texte exact', () {
    final contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    final dites = {for (final t in index.values) '$t'.trim()};
    for (final a in contenu.activites.where((a) => a.type == 'vraifaux')) {
      for (final i in a.items) {
        expect(dites, contains(i.replaceAll('IA', 'I.A.').trim()), reason: 'leçon ${a.num}');
      }
    }
  });

  test('les phrases fixes à enregistrer sont exactement celles des écrans', () {
    expect(phrases['accueil'], phraseAccueil);
    final ecrans = ['atelier', 'quiz'].map((e) => File('lib/ecrans/$e.dart').readAsStringSync().replaceAll(r"\'", "'")).join();
    for (final MapEntry(:key, :value) in phrases.entries) {
      if (RegExp(r'^atelier-(parent|copain|famille)$').hasMatch(key)) {
        expect(ecrans, contains("('${key.substring(8)}',"), reason: key);
        expect(ecrans, contains(value.substring(value.indexOf('téléphone ') + 10, value.indexOf(' !'))), reason: key);
      } else if (key.startsWith('atelier-') || key == 'quiz-juste') {
        expect(ecrans, contains(value), reason: key);
      }
    }
  });

  test('un texte sans enregistrement n\'a pas de bouton « écouter »', () async {
    final v = Voix.instance;
    await v.preparer();
    expect(v.existe('Une phrase que personne n\'a enregistrée.'), isFalse);
    expect(v.existe('${index['cours-34']}'), isTrue);
    expect(v.existe('peu importe', clip: 'cours-34'), isTrue);
    await v.dire('Une phrase que personne n\'a enregistrée.');
    expect(v.enCours, isNull);
  });

  test('les phrases variables des jeux : réussi, raté, ou rien', () {
    expect(Voix.reactionDe('Bravo ! 7 fois 8 font 56.'), 'reaction-juste');
    expect(Voix.reactionDe('Bien joué, c\'est la mer.'), 'reaction-juste');
    expect(Voix.reactionDe('Presque ! Regarde encore.'), 'reaction-presque');
    expect(Voix.reactionDe('Raté ! On recommence.'), 'reaction-presque');
    expect(Voix.reactionDe('Où est le chat ?'), isNull);
    expect(Voix.reactionDe('Nonante, c\'est quatre-vingt-dix.'), isNull);
  });

  test('avec ou sans Internet : la vidéo du site a sa place dans l\'application', () {
    final videos = VideoSite.depuisJson(File('assets/data/videos-cours.json').readAsStringSync());
    expect(videos[34]!.embarquee, 'assets/videos-cours/lecon-34.mp4');
    expect(File('pubspec.yaml').readAsStringSync(), contains('- path: assets/videos-cours/\n      flavors: [horsligne]'));
    expect(Version.horsLigne, isFalse);
  });
}
