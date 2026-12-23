import 'package:flutter/material.dart';

import 'progres.dart';

/// Comment on fabrique : en pliant, en découpant et collant, ou en découpant pour jouer.
enum Fabrique {
  plier('À plier', Icons.change_history_rounded, Color(0xFF2864B7)),
  construire('À construire', Icons.view_in_ar_rounded, Color(0xFFE8731A)),
  jouer('À découper', Icons.content_cut_rounded, Color(0xFF2E8B57));

  const Fabrique(this.nom, this.icone, this.couleur);
  final String nom;
  final IconData icone;
  final Color couleur;
}

/// Un jeu en papier à imprimer et à fabriquer. On le gagne en terminant le jeu 3D qui lui correspond.
class Kit {
  const Kit({required this.id, required this.jeu, required this.titre, required this.accroche, required this.fabrique, required this.age, required this.minutes, required this.materiel, required this.etapes, required this.regle});
  final String id, titre, accroche, regle;

  /// Le jeu de l'application qui le fait gagner (lib/jeux/catalogue.dart).
  final String jeu;
  final Fabrique fabrique;
  final int age, minutes;
  final List<String> materiel, etapes;

  String get image => 'assets/kits/kit-$id.webp';

  static Kit? duJeu(String jeu) => kits.where((k) => k.jeu == jeu).firstOrNull;
}

extension KitsGagnes on Progres {
  bool kitGagne(Kit k) => etoilesJeu(k.jeu) > 0;
  List<Kit> get kitsGagnes => kits.where(kitGagne).toList();
}

const _ciseaux = 'des ciseaux à bouts ronds', _colle = 'un bâton de colle', _attache = 'une attache parisienne';

const kits = [
  Kit(
    id: 'cocotte',
    jeu: 'portes',
    titre: 'La cocotte vrai ou faux',
    accroche: 'Choisis une couleur, puis réponds !',
    fabrique: Fabrique.plier,
    age: 6,
    minutes: 15,
    materiel: [_ciseaux],
    etapes: [
      'Découpe le grand carré.',
      'Pose le carré à l\'envers, dessins contre la table. Rabats les quatre coins au centre.',
      'Retourne la feuille. Rabats encore les quatre coins au centre.',
      'Plie en deux dans un sens, puis dans l\'autre, pour bien marquer les plis.',
      'Glisse tes doigts sous les quatre carrés de couleur, et pousse vers le haut.',
    ],
    regle: 'Un ami choisit une couleur : ouvre et ferme la cocotte autant de fois qu\'il y a de lettres. Il choisit ensuite un numéro et répond vrai ou faux. Soulève le rabat pour vérifier !',
  ),
  Kit(
    id: 'avion',
    jeu: 'globe',
    titre: 'L\'avion du tour du monde',
    accroche: 'Plie, vise et fais le tour du monde !',
    fabrique: Fabrique.plier,
    age: 6,
    minutes: 10,
    materiel: ['rien d\'autre que tes mains !'],
    etapes: [
      'Pose la feuille à l\'envers, dessins contre la table. Plie en deux dans la longueur, puis rouvre.',
      'Rabats les deux coins du haut sur le pli du milieu.',
      'Rabats encore les deux bords sur le pli du milieu : la pointe devient fine.',
      'Plie l\'avion en deux, dessins à l\'extérieur.',
      'Rabats une aile de chaque côté, le long de la ligne. Ton avion est prêt !',
    ],
    regle: 'Pose des feuilles par terre : chacune est un continent. Lance ton avion. Là où il atterrit, nomme un pays, un animal ou une ville : tu gagnes un point.',
  ),
  Kit(
    id: 'bateau',
    jeu: 'caravelle',
    titre: 'La caravelle en papier',
    accroche: 'Un vrai bateau qui flotte',
    fabrique: Fabrique.plier,
    age: 7,
    minutes: 15,
    materiel: ['une bassine d\'eau pour l\'essayer'],
    etapes: [
      'Pose la feuille avec les vagues vers toi. Plie-la en deux, le haut sur le bas.',
      'Rabats les deux coins du pli vers le milieu : tu vois une maison.',
      'Relève la bande du bas, devant et derrière : c\'est un chapeau.',
      'Ouvre le chapeau et aplatis-le en losange. Relève la pointe du bas, devant et derrière.',
      'Ouvre encore et aplatis en losange, puis tire doucement les deux pointes du haut : voilà le bateau !',
    ],
    regle: 'Faites la course dans une bassine : on souffle, sans toucher. Le premier bateau qui touche l\'autre bord a découvert une île. Le vainqueur lui donne un nom !',
  ),
  Kit(
    id: 'de',
    jeu: 'roue-hasard',
    titre: 'Le dé des défis',
    accroche: 'Lance le dé, relève le défi !',
    fabrique: Fabrique.construire,
    age: 6,
    minutes: 20,
    materiel: [_ciseaux, _colle],
    etapes: [
      'Découpe tout le tour, sans couper les languettes grises.',
      'Plie le long de tous les pointillés, dessins à l\'extérieur.',
      'Mets de la colle sur les languettes grises.',
      'Relève les côtés et colle-les : le cube se forme.',
      'Ferme le couvercle et appuie jusqu\'à dix.',
    ],
    regle: 'Chacun lance le dé et fait le défi de la face du dessus. Défi réussi : un point. Le premier à cinq points gagne.',
  ),
  Kit(
    id: 'chateau',
    jeu: 'chateau',
    titre: 'Le château fort',
    accroche: 'Quatre tours, un pont-levis',
    fabrique: Fabrique.construire,
    age: 8,
    minutes: 45,
    materiel: [_ciseaux, _colle, 'un peu de ficelle pour le pont-levis'],
    etapes: [
      'Découpe les quatre tours et les quatre murs, avec leurs créneaux.',
      'Plie chaque tour le long des pointillés et colle la languette : tu obtiens un tube carré.',
      'Plie les languettes des murs.',
      'Colle les murs entre les tours, pour former un carré.',
      'Découpe le pont-levis et colle-le devant la porte.',
    ],
    regle: 'Cache un trésor de papier dans une tour. L\'autre joueur pose trois questions pour deviner laquelle : tu réponds seulement par oui ou par non !',
  ),
  Kit(
    id: 'volcan',
    jeu: 'alerte-volcan',
    titre: 'Le volcan sur son île',
    accroche: 'Roule le cône, il gronde déjà',
    fabrique: Fabrique.construire,
    age: 7,
    minutes: 25,
    materiel: [_ciseaux, _colle, 'une boule de coton pour la fumée'],
    etapes: [
      'Découpe le volcan et l\'île.',
      'Roule le volcan pour faire un cône, et colle la languette grise.',
      'Plie les petites dents du bas vers l\'extérieur.',
      'Mets de la colle sous les dents et pose le volcan au milieu de l\'île.',
      'Pose un peu de coton dans le cratère : il fume !',
    ],
    regle: 'Montre le cratère, la cheminée et la coulée de lave, puis explique à ta famille comment un volcan se réveille.',
  ),
  Kit(
    id: 'saisons',
    jeu: 'saisons',
    titre: 'La roue des saisons',
    accroche: 'Tourne, et l\'année défile',
    fabrique: Fabrique.construire,
    age: 5,
    minutes: 20,
    materiel: [_ciseaux, _attache],
    etapes: [
      'Découpe les deux grands disques.',
      'Découpe la fenêtre du disque du dessus.',
      'Avec un adulte, fais un petit trou au centre des deux disques.',
      'Pose le disque à fenêtre sur l\'autre, et passe l\'attache dans les trous.',
      'Ouvre l\'attache derrière, et tourne !',
    ],
    regle: 'Ferme les yeux et tourne la roue. Dis trois choses qu\'on voit, qu\'on mange ou qu\'on fait pendant cette saison.',
  ),
  Kit(
    id: 'memory',
    jeu: 'paires',
    titre: 'Le memory des animaux',
    accroche: 'Vingt cartes, dix paires',
    fabrique: Fabrique.jouer,
    age: 5,
    minutes: 15,
    materiel: [_ciseaux, 'une feuille cartonnée si tu en as une'],
    etapes: [
      'Imprime les deux pages en recto verso.',
      'Découpe les vingt cartes.',
      'Mélange-les bien.',
      'Pose-les face cachée, en cinq rangées de quatre.',
    ],
    regle: 'Retourne deux cartes. Même animal ? Tu gardes la paire et tu rejoues. Sinon, remets-les au même endroit et c\'est à l\'autre. Celui qui a le plus de paires gagne.',
  ),
  Kit(
    id: 'dominos',
    jeu: 'pizzeria-fractions',
    titre: 'Les dominos des fractions',
    accroche: 'Une part de pizza, une fraction',
    fabrique: Fabrique.jouer,
    age: 9,
    minutes: 15,
    materiel: [_ciseaux],
    etapes: [
      'Découpe les douze dominos, sans couper la ligne du milieu.',
      'Mélange-les et donne le même nombre à chaque joueur.',
      'Pose un domino au milieu de la table.',
      'À ton tour, relie une fraction à la pizza qui la montre.',
    ],
    regle: 'Tu ne peux pas jouer ? Passe ton tour. Le premier qui n\'a plus de dominos gagne. Astuce : tout seul, les douze dominos forment une grande boucle !',
  ),
  Kit(
    id: 'oie',
    jeu: 'course',
    titre: 'Le parcours des étoiles',
    accroche: 'Un jeu de l\'oie dans la forêt',
    fabrique: Fabrique.jouer,
    age: 5,
    minutes: 25,
    materiel: [_ciseaux, _colle],
    etapes: [
      'Garde le plateau entier. Découpe les quatre pions et le petit dé.',
      'Plie chaque pion en deux, puis plie les pieds vers l\'extérieur : il tient debout.',
      'Plie le dé le long des pointillés, puis colle les languettes grises.',
      'Pose les pions sur la case Départ.',
    ],
    regle: 'Lance le dé et avance. Étoile : rejoue ! Champignon : recule de deux cases. Pont : avance de trois cases. Le premier arrivé gagne.',
  ),
  Kit(
    id: 'puzzle',
    jeu: 'capitales',
    titre: 'Le puzzle du monde',
    accroche: 'Douze pièces pour toute la Terre',
    fabrique: Fabrique.jouer,
    age: 6,
    minutes: 25,
    materiel: [_ciseaux, _colle, 'un carton de céréales'],
    etapes: [
      'Colle la feuille sur un carton de céréales et laisse sécher.',
      'Découpe le tour de la carte.',
      'Découpe les douze pièces en suivant les courbes.',
      'Mélange, puis reconstruis le monde !',
    ],
    regle: 'Chronomètre-toi, puis essaie de battre ton record. Quand une pièce est posée, nomme un pays ou un océan que tu y vois.',
  ),
  Kit(
    id: 'horloge',
    jeu: 'horloge-village',
    titre: 'Mon horloge à aiguilles',
    accroche: 'Apprends l\'heure en la tournant',
    fabrique: Fabrique.construire,
    age: 6,
    minutes: 20,
    materiel: [_ciseaux, _attache, 'une feuille cartonnée si tu en as une'],
    etapes: [
      'Découpe le cadran, les deux aiguilles et les cartes.',
      'Avec un adulte, fais un petit trou au centre du cadran et au bout rond des aiguilles.',
      'Pose la grande aiguille, puis la petite, sur le cadran.',
      'Passe l\'attache dans les trois trous et ouvre-la derrière.',
    ],
    regle: 'Tire une carte et mets les aiguilles à la bonne heure. La petite montre les heures, la grande montre les minutes. L\'autre joueur vérifie.',
  ),
];
