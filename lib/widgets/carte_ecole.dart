import '../data/contenu.dart';
import '../data/ecole.dart';
import '../data/progres.dart';
import 'scene_renardeau.dart';
import 'scene_web.dart';

/// Pilote de la carte 3D « Mon école » (jeux-src/scene-carte.js), dans une [SceneWeb]. Comme pour la scène de
/// Renardeau, les commandes envoyées avant que la carte soit prête sont gardées puis rejouées.
///
/// Protocole — commandes (Flutter → carte) : `maj(salles)` (données de chaque salle, voir [salleVersCarte]),
/// `choisir(id)` (Renardeau marche jusqu'à la salle et la présente), `parler(secondes, {bouche, debut})` (il parle en
/// la présentant, via [lire], ses lèvres suivent l'enregistrement), `presenter(geste)`, `gros()` (gros plan sur lui),
/// `ensemble()` (toutes les classes à l'écran). Messages (carte → Flutter) : `pret`, `salle {id}` (l'enfant a touché une salle), `arrivee {id}`,
/// `animation {nom}`, `erreur {message}`.
class ControleurCarte extends ControleurScene with RenardeauQuiParle {
  ControleurCarte() : super('carte');

  /// Envoie les salles et leurs résultats à la carte (à chaque changement de progression).
  void maj(Contenu contenu, Progres progres) => envoyer('maj', [
        [for (final s in contenu.salles) salleVersCarte(s, StatsSalle.de(s, progres, contenu))],
      ]);

  /// Renardeau marche jusqu'à la salle [id] et la présente.
  void choisir(String id) => envoyer('choisir', [id]);

  /// Gros plan sur Renardeau.
  void gros() => envoyer('gros', []);

  /// Recule jusqu'à montrer toutes les classes à la fois.
  void ensemble() => envoyer('ensemble', []);
}
