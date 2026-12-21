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
  Future<void> dire(String texte, {String? clip, String langue = francais}) async {
    if (!disponible) return;
    try {
      await _preparer();
      if (enCours == texte) {
        await arreter();
        return;
      }
      await _taire();
      enPause = false;
      enCours = texte;
      _clipEnCours = clip;
      _langueEnCours = langue;
      notifyListeners();
      final nom = clip != null && _phraseDe.containsKey(clip) ? clip : _clipDe[_propre(texte)];
      _parClip = nom != null && _lecteur != null;
      if (_parClip) {
        try {
          await _lecteur!.play(AssetSource('voix/$nom.mp3'));
          return;
        } catch (_) {
          // enregistrement illisible : la voix du téléphone prend le relais
          _parClip = false;
        }
      }
      await _parler(langue == francais ? _propre(texte) : texte.trim(), langue);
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

/// La petite musique de fond : une boucle douce, incluse dans l'application.
/// Elle se coupe dans l'espace Parents et quand l'application passe à l'arrière-plan.
class Musique {
  Musique._();
  static final instance = Musique._();
  static const volume = .10;

  AudioPlayer? _lecteur;
  bool _joue = false;

  Future<void> jouer() async {
    if (!Voix.disponible || _joue) return;
    try {
      await Voix.melanger();
      _lecteur ??= AudioPlayer(playerId: 'musique');
      await _lecteur!.setReleaseMode(ReleaseMode.loop);
      await _lecteur!.play(AssetSource('voix/musique.mp3'), volume: volume);
      _joue = true;
    } catch (_) {
      // pas de son sur cet appareil : l'application reste utilisable
    }
  }

  Future<void> arreter() async {
    _joue = false;
    try {
      await _lecteur?.stop();
    } catch (_) {}
  }
}
