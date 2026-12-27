import 'dart:async';
import 'dart:convert';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

/// La voix de l'application : uniquement des enregistrements rangés dans `assets/voix/`, rien n'est téléchargé.
/// Jamais la voix du téléphone : une phrase sans enregistrement reste écrite à l'écran, en silence, et son bouton
/// « écouter » n'est pas montré ([existe]). Phrases à enregistrer : `python3 tool/voix/manquantes.py`.
/// L'application n'écoute jamais l'enfant : pas de micro (règle du projet Renardeau).
class Voix extends ChangeNotifier {
  Voix._();
  static final instance = Voix._();

  /// Coupé dans les tests (pas de son).
  static bool disponible = true;

  AudioPlayer? _lecteur;
  Future<void>? _chargement;
  String? enCours;

  /// phrase (nettoyée) → nom du clip, et nom du clip → phrase.
  final Map<String, String> _clipDe = {};
  final Map<String, String> _phraseDe = {};

  /// nom du clip → piste labiale (tool/bouches.py) : 20 images par seconde, un caractère par image.
  final Map<String, String> _boucheDe = {};

  /// Les enregistrements des « Langues du monde », dits par une voix de la langue : `zh-ni-hao`, `pt-ola`…
  static final motEtranger = RegExp(r'^(es|it|pt|de|ar|zh|ja|sw|hi|el|ru)-[a-z0-9-]+$');

  /// Les morceaux de l'atelier des mots (« ba », « ch », « le ») : ils se jouent par leur nom, jamais à la place d'une phrase.
  static final morceau = RegExp(r'^(syl|son|outil)-');

  static String _propre(String s) => s.replaceAll(RegExp(r'<[^>]+>'), '').replaceAll('IA', 'I.A.').replaceAll('\u00a0', ' ').trim();

  static bool _melange = false;

  /// La voix et la musique se mélangent, sans se couper l'une l'autre.
  static Future<void> melanger() async {
    if (_melange) return;
    _melange = true;
    await AudioPlayer.global.setAudioContext(AudioContextConfig(focus: AudioContextConfigFocus.mixWithOthers).build());
  }

  /// Durée estimée d'une lecture, en secondes (environ 14 caractères par seconde).
  static double estimation(String texte) => (texte.length / 14).clamp(2, 600).toDouble();

  /// Le texte d'un clip enregistré (pour l'afficher), ou null s'il n'existe pas.
  String? phrase(String clip) => _phraseDe[clip];

  /// Les mots étrangers déjà enregistrés (`en-…`, `zh-…`).
  List<String> get mots => [for (final c in _phraseDe.keys) if (c.startsWith('en-') || motEtranger.hasMatch(c)) c];

  /// Le nom de l'enregistrement qui dit [texte], ou null.
  String? clipPour(String texte) => _nom(texte, null);

  /// Vrai si [texte] (ou [clip]) a un enregistrement. Vrai aussi dans les tests sans son, où rien n'est chargé.
  bool existe(String texte, {String? clip}) => !disponible || _nom(texte, clip) != null;

  String? _nom(String texte, String? clip) => clip != null && _phraseDe.containsKey(clip) ? clip : _clipDe[_propre(texte)];

  /// Charge la liste des enregistrements (une seule fois), puis prévient les boutons « écouter ».
  Future<void> preparer() => _chargement ??= _charger();

  Future<void> _charger() async {
    try {
      final index = jsonDecode(await rootBundle.loadString('assets/voix/index.json')) as Map<String, dynamic>;
      index.forEach((clip, texte) {
        _phraseDe[clip] = '$texte';
        // un mot étranger se joue par son nom : écrit pareil, il ne remplace pas une phrase française
        if (!motEtranger.hasMatch(clip) && !clip.startsWith('avatar-') && !clip.startsWith('recre-') && !clip.startsWith('aliment-') && !morceau.hasMatch(clip)) _clipDe[_propre('$texte')] = clip;
      });
      final bouches = jsonDecode(await rootBundle.loadString('assets/voix/bouches.json')) as Map<String, dynamic>;
      bouches.forEach((clip, piste) => _boucheDe[clip] = '$piste');
      await melanger();
      _lecteur = AudioPlayer(playerId: 'voix');
      _lecteur!.onPlayerComplete.listen((_) => _fin());
    } catch (_) {
      // pas de son sur cet appareil : l'application reste utilisable, tout est écrit
    }
    notifyListeners();
  }

  /// Vrai pendant une pause (la phrase en cours n'est pas terminée).
  bool enPause = false;

  String? _nomEnCours;

  /// Vrai dès que le son de la phrase en cours est lancé (les abonnés sont prévenus à ce moment-là aussi).
  bool sonne = false;

  /// La piste labiale de l'enregistrement en cours, ou null (silence).
  String? get bouche => enCours != null ? _boucheDe[_nomEnCours] : null;

  void _fin() {
    enCours = null;
    notifyListeners();
  }

  /// Lit [texte], s'il a un enregistrement ; sinon, silence. Un second appui sur le même texte arrête la lecture.
  /// [clip] force un enregistrement précis (sinon il est retrouvé par le texte).
  Future<void> dire(String texte, {String? clip}) {
    _suite++;
    return _dire(texte, clip: clip);
  }

  /// La suite en cours ([direSuite]) : dire autre chose, ou se taire, l'arrête.
  int _suite = 0;

  /// Joue plusieurs enregistrements l'un après l'autre. Le fil du bouton d'aide des devoirs : « Je suis là », le cours…
  /// Se termine à la fin du dernier, ou dès qu'autre chose est dit.
  Future<void> direSuite(List<String> clips) async {
    if (!disponible) return;
    await arreter();
    final moi = ++_suite;
    await preparer();
    for (final clip in clips) {
      final texte = _phraseDe[clip];
      if (moi != _suite) return;
      if (texte == null) continue;
      await _dire(texte, clip: clip);
      while (moi == _suite && enCours == texte) {
        final change = Completer<void>();
        void signal() => change.isCompleted ? null : change.complete();
        addListener(signal);
        await change.future;
        removeListener(signal);
      }
    }
  }

  Future<void> _dire(String texte, {String? clip}) async {
    if (!disponible) return;
    try {
      await preparer();
      if (enCours == texte) {
        await _taire();
        return _fin();
      }
      await _taire();
      enPause = sonne = false;
      final nom = _nom(texte, clip);
      if (nom == null || _lecteur == null) return _fin();
      enCours = texte;
      _nomEnCours = nom;
      notifyListeners();
      await _lecteur!.play(AssetSource('voix/$nom.mp3'));
      _sonner(texte);
    } catch (_) {
      _fin(); // enregistrement illisible : l'application reste utilisable
    }
  }

  /// Joue un enregistrement par son nom.
  Future<void> direClip(String clip) async {
    if (!disponible) return;
    await preparer();
    await dire(_phraseDe[clip] ?? '', clip: clip);
  }

  /// Une phrase dite par un jeu. Beaucoup changent à chaque partie et ne peuvent pas être enregistrées : elles sont
  /// écrites à l'écran, et Renardeau dit seulement si c'est réussi ou non.
  Future<void> reagir(String texte) async {
    if (!disponible) return;
    await preparer();
    await dire(texte, clip: _nom(texte, null) ?? reactionDe(texte));
  }

  static String? reactionDe(String texte) => switch (texte) {
        _ when RegExp(r'^(Bravo|Bien joué|Oui|Super|Parfait|Gagné)(?![a-zà-ÿ])').hasMatch(texte) => 'reaction-juste',
        _ when RegExp(r'^(Pas tout à fait|Presque|Essaie|Non|Oups|Raté|Regarde bien)(?![a-zà-ÿ])').hasMatch(texte) => 'reaction-presque',
        _ => null,
      };

  void _sonner(String texte) {
    if (enCours != texte || sonne) return;
    sonne = true;
    notifyListeners();
  }

  Future<void> _taire() async {
    try {
      await _lecteur?.stop();
    } catch (_) {}
  }

  Future<void> arreter() async {
    _suite++;
    enPause = false;
    await _taire();
    _fin();
  }

  /// Durée de l'enregistrement en cours, si elle est connue.
  Future<Duration?> duree() async {
    if (enCours == null) return null;
    try {
      return await _lecteur?.getDuration();
    } catch (_) {
      return null;
    }
  }

  /// Où en est l'enregistrement en cours.
  Future<Duration?> position() async {
    if (enCours == null) return null;
    try {
      return await _lecteur?.getCurrentPosition();
    } catch (_) {
      return null;
    }
  }

  /// Met la phrase en cours en pause ; [reprendre] repart au même endroit.
  Future<void> pause() async {
    if (enCours == null || enPause) return;
    enPause = true;
    notifyListeners();
    try {
      await _lecteur?.pause();
    } catch (_) {}
  }

  Future<void> reprendre() async {
    if (!enPause || enCours == null) return;
    enPause = false;
    notifyListeners();
    try {
      await _lecteur?.resume();
    } catch (_) {
      _fin();
    }
  }
}

/// La musique de fond : des boucles incluses dans l'application, une douce pour l'accueil et les leçons (celle du
/// [theme] les jours de fête : grelots à Noël…), et une par ambiance de jeu ([changer]). Elle baisse quand Renardeau parle, et se coupe dans l'espace Parents et quand
/// l'application passe à l'arrière-plan.
class Musique {
  Musique._();
  static final instance = Musique._();
  static const accueil = 'voix/musique.mp3';

  /// Volume de l'accueil, d'un jeu, et sous la voix.
  static const volume = .10, volumeJeu = .16, volumeVoix = .05;

  AudioPlayer? _lecteur;
  bool _voulue = false;
  String? _enCours;
  Future<void> _file = Future.value();

  /// La boucle choisie (relative à `assets/`), ou null : silence.
  String? get piste => _piste;
  String? _piste = accueil;

  /// La boucle de la fête du jour (assets/musique/fetes/) : elle remplace celle de l'accueil, jamais celle d'un jeu.
  String? get theme => _theme;
  String? _theme;
  Future<void> habiller(String? theme) {
    _theme = theme;
    return _appliquer();
  }

  /// Ce qu'on entend vraiment : la boucle choisie, habillée par la fête.
  String? get entendue => _piste == accueil ? _theme ?? accueil : _piste;

  Future<void> jouer() {
    _voulue = true;
    return _appliquer();
  }

  Future<void> arreter() {
    _voulue = false;
    return _appliquer();
  }

  /// Change de boucle ; null : silence (les jeux où il faut écouter). Sans effet sonore si la musique est coupée.
  Future<void> changer(String? piste) {
    _piste = piste;
    return _appliquer();
  }

  /// Un changement à la fois : ouvrir puis fermer un jeu très vite ne laisse jamais la mauvaise boucle.
  Future<void> _appliquer() => _file = _file.then((_) => _faire());

  double get _niveau => Voix.instance.enCours != null && !Voix.instance.enPause ? volumeVoix : (_piste == accueil ? volume : volumeJeu);

  void _suivreLaVoix() {
    if (_enCours != null) _lecteur?.setVolume(_niveau).ignore();
  }

  Future<void> _faire() async {
    final cible = _voulue && Voix.disponible ? entendue : null;
    if (cible == _enCours) return;
    try {
      if (_lecteur == null) {
        await Voix.melanger();
        _lecteur = AudioPlayer(playerId: 'musique');
        await _lecteur!.setReleaseMode(ReleaseMode.loop);
        Voix.instance.addListener(_suivreLaVoix);
      }
      await _lecteur!.stop();
      _enCours = cible;
      if (cible != null) await _lecteur!.play(AssetSource(cible), volume: _niveau);
    } catch (_) {
      _enCours = null; // pas de son sur cet appareil : l'application reste utilisable
    }
  }
}
