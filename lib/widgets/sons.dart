import 'package:audioplayers/audioplayers.dart';

import 'voix.dart';

/// Les bruitages des fêtes (`assets/sons/<nom>.mp3`) : étoiles, carte, tampon, papier… Ils se mêlent à la voix et à la
/// musique, et se coupent avec les bruitages des jeux.
abstract final class Sons {
  /// Réglage de l'enfant (branché au démarrage).
  static bool Function() permis = () => true;

  /// Ce qui a été joué, pour les tests.
  static void Function(String nom)? temoin;
  static final _lecteurs = <AudioPlayer>[];
  static var _tour = 0;

  static Future<void> jouer(String nom, {double volume = .55}) async {
    temoin?.call(nom);
    if (!Voix.disponible || !permis()) return;
    try {
      // quatre lecteurs à tour de rôle : deux étoiles rapprochées ne se coupent pas
      if (_lecteurs.length < 4) {
        await Voix.melanger();
        _lecteurs.add(AudioPlayer(playerId: 'son-${_lecteurs.length}'));
      }
      final l = _lecteurs[_tour++ % _lecteurs.length];
      await l.stop();
      await l.play(AssetSource('sons/$nom.mp3'), volume: volume);
    } catch (_) {
      // pas de son sur cet appareil : la fête continue
    }
  }
}
