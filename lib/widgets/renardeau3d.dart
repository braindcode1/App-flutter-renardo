import 'package:flutter/material.dart';

import 'scene_renardeau.dart';
import 'voix.dart';

/// Renardeau en 3D : le modèle officiel du projet (assets/3d/renardeau.glb, jamais redessiné) et ses animations
/// d'origine, dans la scène three.js de l'application ([SceneRenardeau]). La WebView est créée une fois : changer
/// [animation] enchaîne la nouvelle animation en fondu, sans recharger le modèle. Tant que la 3D charge, ou si elle
/// n'est pas disponible, l'image officielle 2D ([pose2d]) prend sa place.
class Renardeau3D extends StatefulWidget {
  const Renardeau3D({super.key, this.animation = Animations3D.repos, this.hauteur = 260, this.pose2d = 'eleve-marche', this.controleur, this.suitVoix = false, this.montre, this.perso});

  /// Le prof à montrer ; null : le guide choisi par l'enfant.
  final String? perso;
  final String animation, pose2d;
  final double hauteur;

  /// Pour piloter Renardeau de l'extérieur (parler, réagir) ; sinon un contrôleur interne est utilisé.
  final ControleurRenardeau? controleur;

  /// Il dit lui-même tout ce que la voix de l'application lit sur l'écran : gestes de parole, et lèvres calées sur
  /// l'enregistrement.
  final bool suitVoix;

  /// Le geste par lequel il montre ce dont il parle (l'image à côté de lui…), entre deux gestes de parole.
  final String? montre;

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
    if (widget.montre != null) controleur.presenter(widget.montre);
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
    if (ancien.montre != widget.montre) controleur.presenter(widget.montre);
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);
    return SizedBox(
      height: widget.hauteur,
      child: SceneRenardeau(controleur: controleur, perso: widget.perso, pose2d: widget.pose2d, hauteur2d: widget.hauteur),
    );
  }
}

/// Noms des animations contenues dans le modèle officiel, puis des gestes ajoutés (jeux-src/gestes.js) ; gauche et
/// droite sont celles de Renardeau : sa gauche est à droite pour l'enfant.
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

  static const leverLesBras = 'LeverLesBras';
  static const leverLaMain = 'LeverLaMain';
  static const applaudir = 'Applaudir';
  static const grimace = 'Grimace';
  static const grimaceJoues = 'GrimaceJoues';
  static const jouesGonflees = 'JouesGonflees';
  static const presenterAGauche = 'PresenterAGauche';
  static const presenterADroite = 'PresenterADroite';
  static const presenterEcran = 'PresenterEcran';
  static const montrerEnHaut = 'MontrerEnHaut';
  static const montrerEnBas = 'MontrerEnBas';
  static const pouceLeve = 'PouceLeve';
  static const deuxPouces = 'DeuxPouces';
  static const compter = 'Compter';
  static const idee = 'Idee';
  static const surpris = 'Surpris';
  static const rire = 'Rire';
  static const chatouilles = 'Chatouilles';
  static const coeur = 'Coeur';
  static const bisou = 'Bisou';
  static const chut = 'Chut';
  static const reflechir = 'Reflechir';
  static const triste = 'Triste';
  static const fache = 'Fache';
  static const fort = 'Fort';
  static const hourra = 'Hourra';
  static const reverence = 'Reverence';
  static const bailler = 'Bailler';
  static const dormir = 'Dormir';
  static const lire = 'Lire';
  static const topLa = 'TopLa';
  static const timide = 'Timide';
  static const tourner = 'Tourner';

  /// Les gestes ajoutés, dans l'ordre de jeux-src/gestes.js.
  static const gestes = [
    leverLesBras, leverLaMain, applaudir, grimace, grimaceJoues, jouesGonflees, presenterAGauche, presenterADroite, presenterEcran, //
    montrerEnHaut, montrerEnBas, pouceLeve, deuxPouces, compter, idee, surpris, rire, chatouilles, coeur, bisou, chut, reflechir, //
    triste, fache, fort, hourra, reverence, bailler, dormir, lire, topLa, timide, tourner,
  ];
}
