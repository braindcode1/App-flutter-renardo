import '../data/contenu.dart';
import '../data/ecole.dart';
import '../data/progres.dart';
import 'scene_web.dart';
import 'voix.dart';

/// Pilote de la carte 3D « Mon école » (jeux-src/scene-carte.js), dans une [SceneWeb]. Comme pour la scène de
/// Renardeau, les commandes envoyées avant que la carte soit prête sont gardées puis rejouées.
///
/// Protocole — commandes (Flutter → carte) : `maj(salles)` (données de chaque salle, voir [salleVersCarte]),
/// `choisir(id)` (Renardeau marche jusqu'à la salle et la présente), `parler(secondes)` (il parle en la présentant,
/// via [lire]). Messages (carte → Flutter) : `pret`, `salle {id}` (l'enfant a touché une salle), `arrivee {id}`,
/// `animation {nom}`, `erreur {message}`.
class ControleurCarte extends ControleurScene {
  ControleurCarte() : super('carte');

  /// Envoie les salles et leurs résultats à la carte (à chaque changement de progression).
  void maj(Contenu contenu, Progres progres) => envoyer('maj', [
        [for (final s in contenu.salles) salleVersCarte(s, StatsSalle.de(s, progres))],
      ]);

  /// Renardeau marche jusqu'à la salle [id] et la présente.
  void choisir(String id) => envoyer('choisir', [id]);

  /// Renardeau parle pendant [secondes] en présentant la salle, puis revient au repos.
  void parler(double secondes) => envoyer('parler', [double.parse(secondes.toStringAsFixed(2))]);

  /// Lit [texte] avec la voix de l'application pendant que Renardeau parle sur la carte ; renvoie la durée (s).
  Future<double> lire(String texte, {String? clip}) async {
    var duree = Voix.estimation(texte);
    parler(duree);
    await Voix.instance.dire(texte, clip: clip);
    final reelle = await Voix.instance.duree();
    if (reelle != null && reelle > Duration.zero) {
      duree = reelle.inMilliseconds / 1000;
      parler(duree);
    }
    return duree;
  }
}
