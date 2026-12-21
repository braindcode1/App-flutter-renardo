import 'dart:convert';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_tts/flutter_tts.dart';

/// La voix de l'application. Les phrases prévues (accueil, tutoriel, cours,
/// consigne des jeux) sont des enregistrements rangés dans `assets/voix/` :
/// ils sont dans l'application, rien n'est téléchargé. Toute autre phrase est
/// lue par la synthèse vocale DU TÉLÉPHONE. L'application n'écoute jamais
/// l'enfant : pas de micro (règle du projet Renardeau).
class Voix extends ChangeNotifier {
  Voix._();
  static final instance = Voix._();

  /// Coupé dans les tests (pas de moteur vocal).
  static bool disponible = true;

  FlutterTts? _tts;
  AudioPlayer? _lecteur;
  bool _pret = false;
  String? enCours;

  /// phrase (nettoyée) → nom du clip, et nom du clip → phrase.
  final Map<String, String> _clipDe = {};
  final Map<String, String> _phraseDe = {};

  /// nom du clip → piste labiale (tool/bouches.py) : 20 images par seconde, un caractère par image.
  final Map<String, String> _boucheDe = {};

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

  Future<void> _preparer() async {
    if (_pret) return;
    _pret = true;
    try {
      final index = jsonDecode(await rootBundle.loadString('assets/voix/index.json')) as Map<String, dynamic>;
      index.forEach((clip, texte) {
        _phraseDe[clip] = '$texte';
        _clipDe[_propre('$texte')] = clip;
      });
      final bouches = jsonDecode(await rootBundle.loadString('assets/voix/bouches.json')) as Map<String, dynamic>;
      bouches.forEach((clip, piste) => _boucheDe[clip] = '$piste');
      await melanger();
      _lecteur = AudioPlayer(playerId: 'voix');
      _lecteur!.onPlayerComplete.listen((_) => _fin());
    } catch (_) {
      // pas d'enregistrements : la voix du téléphone lit tout
    }
    try {
      _tts = FlutterTts();
      await _tts!.setLanguage('fr-FR');
      await _tts!.setSpeechRate(.45);
      await _tts!.setPitch(1.15);
      _tts!.setCompletionHandler(() => _fin());
      _tts!.setCancelHandler(() => _fin());
    } catch (_) {
      _tts = null;
    }
  }

  /// Vrai pendant une pause (la phrase en cours n'est pas terminée).
  bool enPause = false;

  /// Vrai si la phrase en cours est un enregistrement (et non la voix du téléphone).
  bool _parClip = false;
  String? _nomEnCours;

  /// Vrai dès que le son de la phrase en cours est lancé (les abonnés sont prévenus à ce moment-là aussi).
  bool sonne = false;

  /// La piste labiale de l'enregistrement en cours, ou null (voix du téléphone, silence).
  String? get bouche => _parClip && enCours != null ? _boucheDe[_nomEnCours] : null;
  String _langueEnCours = francais;
  String? _clipEnCours;

  void _fin() {
    if (enPause) return; // la voix du téléphone signale une fin quand on la met en pause
    enCours = null;
    notifyListeners();
  }

  /// Lit [texte]. Un second appui sur le même texte arrête la lecture.
  /// [clip] force un enregistrement précis (sinon il est retrouvé par le texte).
  /// [langue] : la langue de la voix du téléphone, quand aucun enregistrement n'existe.
  /// [telephone] faux : jamais la voix du téléphone, le silence s'il n'y a pas d'enregistrement (« Mon école »).
  Future<void> dire(String texte, {String? clip, String langue = francais, bool telephone = true}) async {
    if (!disponible) return;
    try {
      await _preparer();
      if (enCours == texte) {
        await arreter();
        return;
      }
      await _taire();
      enPause = false;
      sonne = _parClip = false;
      enCours = texte;
      _clipEnCours = clip;
      _langueEnCours = langue;
      notifyListeners();
      final nom = clip != null && _phraseDe.containsKey(clip) ? clip : _clipDe[_propre(texte)];
      _nomEnCours = nom;
      _parClip = nom != null && _lecteur != null;
      if (_parClip) {
        try {
          await _lecteur!.play(AssetSource('voix/$nom.mp3'));
          _sonner(texte);
          return;
        } catch (_) {
          // enregistrement illisible : la voix du téléphone prend le relais
          _parClip = false;
        }
      }
      if (!telephone) return _fin();
      await _parler(langue == francais ? _propre(texte) : texte.trim(), langue);
      _sonner(texte);
    } catch (_) {
      _fin(); // pas de moteur vocal sur l'appareil : l'application reste utilisable
    }
  }

  /// Joue un enregistrement par son nom ; [secours] est lu par le téléphone s'il manque,
  /// en anglais pour les clips d'anglais (`en-…`), en français sinon.
  Future<void> direClip(String clip, {required String secours}) async {
    if (!disponible) return;
    await _preparer();
    await dire(_phraseDe[clip] ?? secours, clip: clip, langue: clip.startsWith('en-') ? anglais : francais);
  }

  void _sonner(String texte) {
    if (enCours != texte || sonne) return;
    sonne = true;
    notifyListeners();
  }

  static const francais = 'fr-FR', anglais = 'en-GB';
  String _langue = francais;

  /// La voix du téléphone, dans la bonne langue.
  Future<void> _parler(String texte, String langue) async {
    final tts = _tts;
    if (tts == null) {
      _fin();
      return;
    }
    if (langue != _langue) {
      _langue = langue;
      await tts.setLanguage(langue);
    }
    await tts.speak(texte);
  }

  Future<void> _taire() async {
    try {
      await _lecteur?.stop();
    } catch (_) {}
    try {
      await _tts?.stop();
    } catch (_) {}
  }

  Future<void> arreter() async {
    enPause = false;
    await _taire();
    _fin();
  }

  /// Durée de l'enregistrement en cours, si elle est connue (null pour la voix du téléphone).
  Future<Duration?> duree() async {
    if (!_parClip || enCours == null) return null;
    try {
      return await _lecteur?.getDuration();
    } catch (_) {
      return null;
    }
  }

  /// Où en est l'enregistrement en cours (null pour la voix du téléphone).
  Future<Duration?> position() async {
    if (!_parClip || enCours == null) return null;
    try {
      return await _lecteur?.getCurrentPosition();
    } catch (_) {
      return null;
    }
  }

  /// Met la phrase en cours en pause (un enregistrement reprend où il s'était arrêté).
  Future<void> pause() async {
    if (enCours == null || enPause) return;
    enPause = true;
    notifyListeners();
    try {
      _parClip ? await _lecteur?.pause() : await _tts?.stop();
    } catch (_) {}
  }

  /// Reprend après [pause] ; la voix du téléphone relit la phrase depuis le début.
  Future<void> reprendre() async {
    final texte = enCours;
    if (!enPause || texte == null) return;
    enPause = false;
    notifyListeners();
    try {
      if (_parClip) {
        await _lecteur?.resume();
      } else {
        enCours = null;
        await dire(texte, clip: _clipEnCours, langue: _langueEnCours);
      }
    } catch (_) {
      _fin();
    }
  }
}

/// La musique de fond : des boucles incluses dans l'application, une douce pour l'accueil et les leçons, et une par
/// ambiance de jeu ([changer]). Elle baisse quand Renardeau parle, et se coupe dans l'espace Parents et quand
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

  double get _niveau => Voix.instance.enCours != null && !Voix.instance.enPause ? volumeVoix : (_enCours == accueil ? volume : volumeJeu);

  void _suivreLaVoix() {
    if (_enCours != null) _lecteur?.setVolume(_niveau).ignore();
  }

  Future<void> _faire() async {
    final cible = _voulue && Voix.disponible ? _piste : null;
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
