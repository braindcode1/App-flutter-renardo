import 'package:flutter/material.dart';

import '../jeux/serveur.dart';
import 'anim.dart';
import 'communs.dart';
import 'scene_web.dart';
import 'voix.dart';

/// Pilote de la scène 3D de Renardeau (jeux-src/scene-renardeau.js). Les commandes envoyées avant que la scène
/// soit prête sont gardées puis rejouées dans l'ordre : on peut appeler [jouer] ou [parler] tout de suite.
class ControleurRenardeau extends ControleurScene {
  ControleurRenardeau() : super('renardeau');

  /// Joue une animation d'origine du modèle ; [boucle] null : la scène choisit (repos et parole en boucle).
  void jouer(String animation, {bool? boucle}) => envoyer('jouer', [animation, {'boucle': ?boucle}]);

  /// Renardeau parle pendant [secondes] (gestes de parole au hasard), puis revient au repos.
  void parler(double secondes) => envoyer('parler', [double.parse(secondes.toStringAsFixed(2))]);

  /// Lit [texte] avec la voix de l'application pendant que Renardeau parle. Renvoie la durée de la lecture en
  /// secondes : celle de l'enregistrement si elle est connue, sinon une estimation.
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

  /// Bravo (réponse juste) ou encouragement, joué une seule fois.
  void reagir(bool juste) => envoyer('reagir', [juste]);

  /// Fond de la scène : une couleur et/ou l'illustration d'une leçon (assets/images/…), floutée.
  void fond({Color? couleur, String? image}) => envoyer('fond', [
        {'couleur': couleur == null ? null : '#${(couleur.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}', 'image': ServeurJeux.adresseFond(image)},
      ]);
}

/// Renardeau en 3D dans une seule WebView persistante : le modèle officiel est chargé une fois, puis les
/// animations s'enchaînent en fondu. Tant que la scène charge, ou si WebGL ou le modèle échouent, l'image
/// officielle 2D ([pose2d]) est affichée à sa place.
class SceneRenardeau extends StatelessWidget {
  const SceneRenardeau({super.key, required this.controleur, this.pose2d = 'eleve-marche', this.plein = false, this.entree = false, this.hauteur2d});
  final ControleurRenardeau controleur;
  final String pose2d;

  /// Plein écran (place gardée pour les boutons) plutôt qu'un encadré.
  final bool plein;

  /// Renardeau arrive en marchant puis fait coucou.
  final bool entree;

  /// Hauteur de l'image 2D de repli (par défaut : toute la place disponible).
  final double? hauteur2d;

  /// Coupé dans les tests (pas de WebView) : l'image 2D est affichée.
  static bool get actif => SceneWeb.actif;
  static set actif(bool v) => SceneWeb.actif = v;

  @override
  Widget build(BuildContext context) => SceneWeb(
        controleur: controleur,
        adresse: (serveur) => serveur.adresseScene(cadre: plein ? 'plein' : 'boite', entree: entree),
        repli: LayoutBuilder(
          builder: (context, c) => Center(child: Flotte(child: Renardeau(pose2d, hauteur: hauteur2d ?? c.maxHeight * (plein ? .62 : .95)))),
        ),
      );
}
