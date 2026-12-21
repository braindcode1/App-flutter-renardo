import 'package:flutter/material.dart';
import 'package:model_viewer_plus/model_viewer_plus.dart';

import 'anim.dart';
import 'communs.dart';

/// Renardeau en 3D : le modèle officiel du projet (public/renardeau/3d/renardeau.glb,
/// jamais redessiné) et ses animations d'origine. Tant que la 3D charge, ou si
/// elle n'est pas disponible, l'image officielle 2D prend sa place.
class Renardeau3D extends StatelessWidget {
  const Renardeau3D({super.key, this.animation = Animations3D.repos, this.hauteur = 260, this.pose2d = 'eleve-marche'});
  final String animation, pose2d;
  final double hauteur;

  /// Coupé dans les tests (pas de WebView).
  static bool actif = true;

  @override
  Widget build(BuildContext context) {
    final image = Flotte(child: Renardeau(pose2d, hauteur: hauteur));
    if (!actif) return SizedBox(height: hauteur, child: Center(child: image));
    return SizedBox(
      height: hauteur,
      child: ModelViewer(
        key: ValueKey(animation),
        src: 'assets/3d/renardeau.glb',
        alt: 'Renardeau en 3D',
        animationName: animation,
        autoPlay: true,
        animationCrossfadeDuration: 300,
        cameraControls: true,
        disableZoom: true,
        disablePan: true,
        interactionPrompt: InteractionPrompt.none,
        cameraOrbit: '0deg 80deg auto',
        shadowIntensity: .8,
        backgroundColor: Colors.transparent,
        loading: Loading.eager,
      ),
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
