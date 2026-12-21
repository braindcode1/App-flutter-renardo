import 'package:flutter/material.dart';

import 'scene_renardeau.dart';
import 'voix.dart';

/// Renardeau en 3D : le modèle officiel du projet (assets/3d/renardeau.glb, jamais redessiné) et ses animations
/// d'origine, dans la scène three.js de l'application ([SceneRenardeau]). La WebView est créée une fois : changer
/// [animation] enchaîne la nouvelle animation en fondu, sans recharger le modèle. Tant que la 3D charge, ou si elle
/// n'est pas disponible, l'image officielle 2D ([pose2d]) prend sa place.
class Renardeau3D extends StatefulWidget {
  const Renardeau3D({super.key, this.animation = Animations3D.repos, this.hauteur = 260, this.pose2d = 'eleve-marche', this.controleur, this.suitVoix = false});
  final String animation, pose2d;
  final double hauteur;

  /// Pour piloter Renardeau de l'extérieur (parler, réagir) ; sinon un contrôleur interne est utilisé.
  final ControleurRenardeau? controleur;

  /// Il dit lui-même tout ce que la voix de l'application lit sur l'écran : gestes de parole, et lèvres calées sur
  /// l'enregistrement.
  final bool suitVoix;

  /// Coupé dans les tests (pas de WebView).
  static bool get actif => SceneRenardeau.actif;
  static set actif(bool v) => SceneRenardeau.actif = v;

  @override
  State<Renardeau3D> createState() => _Renardeau3DState();
}

class _Renardeau3DState extends State<Renardeau3D> with AutomaticKeepAliveClientMixin {
  late final controleur = widget.controleur ?? ControleurRenardeau();

  @override
  void initState() {
    super.initState();
    controleur.jouer(widget.animation);
    if (widget.suitVoix) {
      Voix.instance.addListener(controleur.suivre);
      controleur.suivre();
    }
  }

  @override
  void dispose() {
    if (widget.suitVoix) Voix.instance.removeListener(controleur.suivre);
    super.dispose();
  }

  /// Dans une page qui défile, un Renardeau qui raconte reste chargé quand il sort de l'écran.
  @override
  bool get wantKeepAlive => widget.suitVoix;

  @override
  void didUpdateWidget(Renardeau3D ancien) {
    super.didUpdateWidget(ancien);
    if (ancien.animation != widget.animation) controleur.jouer(widget.animation);
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);
    return SizedBox(
      height: widget.hauteur,
      child: SceneRenardeau(controleur: controleur, pose2d: widget.pose2d, hauteur2d: widget.hauteur),
    );
  }
}

/// Noms des animations contenues dans le modèle officiel.
abstract final class Animations3D {
  static const repos = 'Idle_11';
  static const coucou = 'Wave_One_Hand';
  static const parle = 'Talk_with_Hands_Open';
  static const parleGauche = 'Talk_with_Left_Hand_Raised';
  static const parleDroite = 'Talk_with_Right_Hand_Open';
  static const daccord = 'Agree_Gesture';
  static const ecoute = 'Listening_Gesture';
  static const bravo = 'Victory_Cheer';
  static const courage = 'Motivational_Cheer';
  static const danse = 'Bubble_Dance';
  static const saute = 'Hop_with_Arms_Raised';
  static const doute = 'Confused_Scratch';
}
