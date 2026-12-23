import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show rootBundle;

import '../jeux/catalogue.dart';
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
  const Kit({required this.id, required this.intro, required this.jeu, required this.titre, required this.accroche, required this.fabrique, required this.age, required this.minutes, required this.materiel, required this.etapes, required this.regle, this.contenu = '', String? modele}) : modele = modele ?? id;
  final String id, titre, accroche, regle;

  /// Ce que Renardeau dit pour commencer (les étapes et la règle sont lues ensuite).
  final String intro;

  /// Le patron utilisé (lib/widgets/modeles_kits.dart), et ce que ce jeu écrit dessus (tool/kits/kits.txt).
  final String modele, contenu;
  List<String> get lignes => contenu.split('; ');
  List<(String, String)> get paires => [for (final l in lignes) (l.split(' = ').first, l.split(' = ').last)];

  /// Le jeu de l'application qui le fait gagner (lib/jeux/catalogue.dart).
  final String jeu;
  final Fabrique fabrique;
  final int age, minutes;
  final List<String> materiel, etapes;

  String get image => 'assets/kits/kit-$id.webp';

  /// Chaque jeu a sa couleur : un arc-en-ciel qui plaît à tous.
  Color get couleur => const {
        'cocotte': Color(0xFFDB3F82), 'avion': Color(0xFF2F7FD6), 'bateau': Color(0xFF0E8F96), 'de': Color(0xFFE06A12), 'chateau': Color(0xFF7C55CC), 'volcan': Color(0xFFD5422F), //
        'saisons': Color(0xFF2B8F52), 'memory': Color(0xFFC2459B), 'dominos': Color(0xFFB97A00), 'oie': Color(0xFF4C8C1F), 'puzzle': Color(0xFF3563C4), 'horloge': Color(0xFF9A48C2), //
      }[id] ??
      const [Color(0xFF2F7FD6), Color(0xFFDB3F82), Color(0xFF2B8F52), Color(0xFFE06A12), Color(0xFF7C55CC), Color(0xFF0E8F96), Color(0xFFD5422F), Color(0xFFB97A00), Color(0xFFC2459B), Color(0xFF3563C4)][jeux.indexWhere((j) => j.id == jeu) % 10];

  /// Le nom des enregistrements : un jeu de modèle partage la voix de son modèle.
  String get voix => kitsDessines.contains(this) ? id : 'modele-${modele == 'drapeaux' ? 'paires' : modele}';

  /// Où en est le montage à la fin de chaque étape (lib/widgets/montage.dart).
  List<double> get tempos => const {
        'cocotte': [.13, .40, .85, .93, 1.0],
        'avion': [.10, .32, .56, .74, 1.0],
        'bateau': [.40, .66, .93, .97, 1.0],
        'de': [.15, .36, .46, .68, 1.0],
        'chateau': [.14, .52, .57, .92, 1.0],
        'volcan': [.15, .52, .60, .82, 1.0],
        'saisons': [.10, .16, .19, .50, 1.0],
        'memory': [.03, .15, .55, 1.0],
        'dominos': [.14, .17, .36, 1.0],
        'oie': [.17, .44, .52, 1.0],
        'puzzle': [.04, .10, .43, 1.0],
        'horloge': [.16, .19, .60, 1.0],
      }[id] ??
      _modeles[modele == 'drapeaux' ? 'paires' : modele]!.tempos;

  /// Le jeu en papier qu'une leçon fait gagner, par le jeu 3D qu'elle ouvre.
  static Kit? duCours(int lecon) => kits.where((k) => jeux.any((j) => j.id == k.jeu && j.activite == lecon)).firstOrNull;

  static Kit? duJeu(String jeu) => kits.where((k) => k.jeu == jeu).firstOrNull;
}

extension KitsGagnes on Progres {
  bool kitGagne(Kit k) => etoilesJeu(k.jeu) > 0;
  List<Kit> get kitsGagnes => kits.where(kitGagne).toList();

  /// Les jeux que l'enfant a vraiment fabriqués, à la maison.
  static const _fabriques = 'kits_fabriques_v1';
  bool kitFabrique(Kit k) => prefs.getStringList(cle(_fabriques))?.contains(k.id) ?? false;
  Future<void> fabriquer(Kit k, bool fait) async {
    final l = {...?prefs.getStringList(cle(_fabriques))};
    fait ? l.add(k.id) : l.remove(k.id);
    await prefs.setStringList(cle(_fabriques), l.toList());
    rafraichir();
  }

}

const _ciseaux = 'des ciseaux à bouts ronds', _colle = 'un bâton de colle', _attache = 'une attache parisienne';

/// Tous les jeux en papier : ceux dessinés un par un, puis ceux des modèles.
List<Kit> kits = kitsDessines;

/// Ce qui est commun à tous les jeux d'un même modèle.
typedef _Modele = ({Fabrique fabrique, int minutes, List<String> materiel, List<String> etapes, String regle, List<double> tempos, String intro});

const _modeles = <String, _Modele>{
  'tri': (
    fabrique: Fabrique.construire,
    minutes: 25,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe les cartes et les boîtes.', 'Relève les murs de chaque boîte et colle les coins.', 'Mélange bien toutes les cartes.', 'Lis chaque carte et range-la dans la bonne boîte.'],
    regle: 'À tour de rôle, tire une carte et range-la. Les autres disent s\'ils sont d\'accord. Bien rangée : un point ! À la fin, videz les boîtes et recommencez plus vite.',
    tempos: [.14, .42, .48, 1.0],
    intro: 'Voici un jeu de tri. On fabrique les boîtes, puis on range tout au bon endroit !',
  ),
  'ordre': (
    fabrique: Fabrique.construire,
    minutes: 25,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe les cartes et les bandes.', 'Colle les bandes bout à bout et plie-les en accordéon.', 'Mélange les cartes, puis remets-les dans le bon ordre.', 'Vérifie avec un adulte, et colle chaque carte à sa place.'],
    regle: 'Avant de coller, jouez avec les cartes : l\'un les mélange, l\'autre les remet dans l\'ordre. Combien de temps te faut-il ? Ensuite, ta frise te sert à raconter l\'histoire.',
    tempos: [.14, .42, .74, 1.0],
    intro: 'Voici une frise qui se déplie. À toi de tout remettre dans le bon ordre !',
  ),
  'paires': (
    fabrique: Fabrique.jouer,
    minutes: 15,
    materiel: [_ciseaux, 'une feuille cartonnée si tu en as une'],
    etapes: ['Imprime les deux pages en recto verso.', 'Découpe les vingt cartes.', 'Mélange-les bien.', 'Pose-les face cachée, en cinq rangées de quatre.'],
    regle: 'Retourne deux cartes. Elles vont ensemble ? Tu les gardes et tu rejoues. Sinon, remets-les au même endroit et c\'est à l\'autre. Celui qui a le plus de paires gagne.',
    tempos: [.03, .15, .55, 1.0],
    intro: 'Voici un memory. Vingt cartes, dix paires, et une bonne mémoire !',
  ),
  'eclair': (
    fabrique: Fabrique.jouer,
    minutes: 15,
    materiel: [_ciseaux],
    etapes: ['Imprime les deux pages en recto verso.', 'Découpe les douze cartes.', 'Fais un tas, questions vers le haut.', 'Lis la question, réponds, puis retourne la carte.'],
    regle: 'Un joueur lit la question. Le premier qui trouve la bonne réponse garde la carte. Quand le tas est vide, celui qui a le plus de cartes gagne.',
    tempos: [.03, .15, .50, 1.0],
    intro: 'Voici des cartes éclair. Question devant, réponse derrière !',
  ),
  'roue': (
    fabrique: Fabrique.construire,
    minutes: 20,
    materiel: [_ciseaux, _attache],
    etapes: ['Découpe les deux grands disques.', 'Découpe les deux fenêtres du disque du dessus.', 'Avec un adulte, fais un petit trou au centre des deux disques.', 'Pose le disque à fenêtres sur l\'autre, et passe l\'attache dans les trous.', 'Ouvre l\'attache derrière, et tourne !'],
    regle: 'Cache la petite fenêtre avec ton doigt. Tourne la roue, lis en haut, et réponds. Enlève ton doigt : as-tu trouvé ? Une bonne réponse, un point.',
    tempos: [.10, .16, .19, .50, 1.0],
    intro: 'Voici une roue à questions. Tourne, réponds, et vérifie !',
  ),
  'de': (
    fabrique: Fabrique.construire,
    minutes: 20,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe tout le tour, sans couper les languettes grises.', 'Plie le long de tous les pointillés, dessins à l\'extérieur.', 'Mets de la colle sur les languettes grises.', 'Relève les côtés et colle-les : le cube se forme.', 'Ferme le couvercle et appuie jusqu\'à dix.'],
    regle: 'Chacun lance le dé et fait ce qui est écrit sur la face du dessus. C\'est réussi ? Un point. Le premier à cinq points gagne.',
    tempos: [.15, .36, .46, .68, 1.0],
    intro: 'Voici un gros dé à fabriquer. On découpe, on plie, on colle, et on joue !',
  ),
  'boite': (
    fabrique: Fabrique.construire,
    minutes: 20,
    materiel: [_ciseaux, _colle, 'des petits papiers'],
    etapes: ['Découpe tout le tour, sans couper les languettes grises.', 'Avec un adulte, ouvre la fente du dessus.', 'Plie le long de tous les pointillés, dessins à l\'extérieur.', 'Mets de la colle sur les languettes grises, puis monte les côtés.', 'Ferme la boîte et appuie jusqu\'à dix.'],
    regle: 'Glissez vos petits papiers par la fente. Quand tout le monde a joué, ouvrez la boîte et lisez les papiers ensemble.',
    tempos: [.15, .17, .40, .70, 1.0],
    intro: 'Voici une boîte à fente. Elle garde tes petits papiers !',
  ),
  'coffre': (
    fabrique: Fabrique.construire,
    minutes: 20,
    materiel: [_ciseaux, _colle, 'des petits papiers'],
    etapes: ['Découpe tout le tour, sans couper les languettes grises.', 'Avec un adulte, ouvre la fente du dessus.', 'Plie le long de tous les pointillés, dessins à l\'extérieur.', 'Mets de la colle sur les languettes grises, puis monte les côtés.', 'Ferme la boîte et appuie jusqu\'à dix.'],
    regle: 'Lis chaque face de ton coffre. Glisse à l\'intérieur tes papiers ou tes pièces, puis range-le dans un endroit sûr. Tu l\'ouvriras avec un adulte.',
    tempos: [.15, .17, .40, .70, 1.0],
    intro: 'Voici un coffre en papier. Il garde ce qui est précieux !',
  ),
  'dominos': (
    fabrique: Fabrique.jouer,
    minutes: 15,
    materiel: [_ciseaux],
    etapes: ['Découpe les douze dominos, sans couper la ligne du milieu.', 'Mélange-les et donne le même nombre à chaque joueur.', 'Pose un domino au milieu de la table.', 'À ton tour, relie deux côtés qui vont ensemble.'],
    regle: 'Tu ne peux pas jouer ? Passe ton tour. Le premier qui n\'a plus de dominos gagne. Astuce : tout seul, les douze dominos forment une grande boucle !',
    tempos: [.14, .17, .36, 1.0],
    intro: 'Voici des dominos. Chaque côté cherche son ami !',
  ),
  'cocotte': (
    fabrique: Fabrique.plier,
    minutes: 15,
    materiel: [_ciseaux],
    etapes: ['Découpe le grand carré.', 'Pose le carré à l\'envers, dessins contre la table. Rabats les quatre coins au centre.', 'Retourne la feuille. Rabats encore les quatre coins au centre.', 'Plie en deux dans un sens, puis dans l\'autre, pour bien marquer les plis.', 'Glisse tes doigts sous les quatre carrés de couleur, et pousse vers le haut.'],
    regle: 'Un ami choisit une couleur : ouvre et ferme la cocotte autant de fois qu\'il y a de lettres. Il choisit ensuite un numéro et répond vrai ou faux. Soulève le rabat pour vérifier !',
    tempos: [.13, .40, .85, .93, 1.0],
    intro: 'Voici une cocotte à questions. Prends ta feuille, on plie !',
  ),
  'parcours': (
    fabrique: Fabrique.jouer,
    minutes: 30,
    materiel: [_ciseaux, _colle],
    etapes: ['Garde le plateau entier. Découpe les pions, le dé et les cartes.', 'Plie chaque pion en deux, puis plie les pieds vers l\'extérieur : il tient debout.', 'Plie le dé et colle ses languettes grises. Plie les cartes en deux.', 'Pose les pions sur la case Départ, et les cartes en tas.'],
    regle: 'Lance le dé et avance. Sur une étoile, tire une carte : bonne réponse, tu rejoues ! Champignon : recule de deux cases. Pont : avance de trois cases. Le premier arrivé gagne.',
    tempos: [.17, .44, .52, 1.0],
    intro: 'Voici un jeu de parcours. Prépare tes pions, ton dé et tes cartes !',
  ),
  'marionnettes': (
    fabrique: Fabrique.construire,
    minutes: 20,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe les six personnages.', 'Plie chaque bande en deux : l\'image devant, le nom derrière.', 'Plie les pieds vers l\'extérieur.', 'Pose-les sur la table : ils tiennent debout !'],
    regle: 'Choisis un personnage et fais-le parler. Invente une petite histoire avec un problème et une fin heureuse. Le soir, une lampe derrière eux fait de grandes ombres sur le mur.',
    tempos: [.14, .50, .62, 1.0],
    intro: 'Voici un petit théâtre. Les acteurs tiennent debout tout seuls !',
  ),
  'puzzle': (
    fabrique: Fabrique.jouer,
    minutes: 25,
    materiel: [_ciseaux, _colle, 'un carton de céréales'],
    etapes: ['Colle la feuille sur un carton de céréales et laisse sécher.', 'Découpe le tour de l\'image.', 'Découpe les douze pièces en suivant les courbes.', 'Mélange, puis reconstruis l\'image !'],
    regle: 'Chronomètre-toi, puis essaie de battre ton record. Quand l\'image est finie, raconte tout ce que tu y vois.',
    tempos: [.04, .10, .43, 1.0],
    intro: 'Voici un puzzle. Douze pièces, et une belle image à retrouver !',
  ),
  'maison': (
    fabrique: Fabrique.construire,
    minutes: 30,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe les murs et le toit.', 'Plie les murs le long des pointillés, dessins à l\'extérieur.', 'Colle la languette grise : les quatre murs tiennent debout.', 'Plie le toit en deux et colle-le sur le dessus.'],
    regle: 'Fais le tour de la maison et lis le nom de chaque pièce. Que fait-on dans cette pièce ? À quoi faut-il faire attention ? Dessine ensuite les habitants !',
    tempos: [.14, .44, .54, 1.0],
    intro: 'Voici une maison en papier. Quatre murs, un toit, et on emménage !',
  ),
  'temple': (
    fabrique: Fabrique.construire,
    minutes: 30,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe les murs et le toit.', 'Plie les murs le long des pointillés, dessins à l\'extérieur.', 'Colle la languette grise : le temple tient debout.', 'Plie le toit en deux et colle-le sur le dessus.'],
    regle: 'Pose ton temple sur une boîte : les Grecs les construisaient souvent en hauteur. Lis les mots écrits sur les murs et raconte ce que tu sais de chacun.',
    tempos: [.14, .44, .54, 1.0],
    intro: 'Voici un temple grec. Compte bien ses colonnes !',
  ),
  'pyramide': (
    fabrique: Fabrique.construire,
    minutes: 20,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe tout le tour, avec les languettes grises.', 'Plie les quatre triangles vers l\'arrière.', 'Mets de la colle sur les languettes grises.', 'Relève les triangles : les quatre pointes se rejoignent.'],
    regle: 'Glisse un petit trésor sous ta pyramide. L\'autre joueur choisit une face et raconte ce qu\'il sait du mot écrit dessus. Trois bonnes idées, et le trésor est à lui !',
    tempos: [.15, .45, .55, 1.0],
    intro: 'Voici une pyramide à monter. Quatre faces montent vers le ciel !',
  ),
  'solides': (
    fabrique: Fabrique.construire,
    minutes: 30,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe les deux patrons, avec les languettes grises.', 'Plie le long de tous les pointillés, dessins à l\'extérieur.', 'Mets de la colle sur les languettes grises.', 'Monte le cube, puis la pyramide.'],
    regle: 'Ferme les yeux et touche un solide. Est-ce le cube ou la pyramide ? Compte ses faces du bout du doigt, puis cherche dans la maison un objet qui a la même forme.',
    tempos: [.15, .40, .50, 1.0],
    intro: 'Voici deux solides à monter. Du papier plat devient un volume !',
  ),
  'fusee': (
    fabrique: Fabrique.construire,
    minutes: 25,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe le corps, la pointe et les quatre ailerons.', 'Roule le grand rectangle en tube et colle la languette.', 'Roule le demi-disque en chapeau pointu et colle-le.', 'Pose la pointe et colle les ailerons en bas.'],
    regle: 'Avant chaque décollage, donne le résultat des calculs écrits sur la fusée sans les regarder. Tout est juste ? Dix, neuf, huit… décollage !',
    tempos: [.14, .46, .66, 1.0],
    intro: 'Voici une fusée en papier. Prépare le compte à rebours !',
  ),
  'phare': (
    fabrique: Fabrique.construire,
    minutes: 25,
    materiel: [_ciseaux, _colle],
    etapes: ['Découpe la tour, le toit et le rocher.', 'Roule le grand rectangle en tube et colle la languette.', 'Roule le demi-disque en chapeau pointu et colle-le.', 'Pose le phare sur son rocher, puis son toit.'],
    regle: 'Pose le phare sur ta table avant de travailler. Tourne-le et suis ses quatre conseils, un par un. Quand tu as fini, éteins le phare et fais une pause !',
    tempos: [.14, .46, .66, 1.0],
    intro: 'Voici un phare en papier. Il éclaire ton attention !',
  ),
  'train': (
    fabrique: Fabrique.construire,
    minutes: 35,
    materiel: [_ciseaux, _colle, 'un peu de laine'],
    etapes: ['Découpe les trois wagons, avec leurs languettes grises.', 'Plie le long de tous les pointillés, dessins à l\'extérieur.', 'Mets de la colle sur les languettes et monte les trois boîtes.', 'Accroche les wagons avec un brin de laine.'],
    regle: 'Fais le tour de la maison avec ton train. À chaque gare, un voyageur te pose une question. Si tu sais répondre, le train repart !',
    tempos: [.15, .38, .66, 1.0],
    intro: 'Voici un petit train. En voiture, s\'il vous plaît !',
  ),
  'engrenages': (
    fabrique: Fabrique.construire,
    minutes: 25,
    materiel: [_ciseaux, 'deux attaches parisiennes', 'un carton épais'],
    etapes: ['Colle la feuille sur un carton, puis découpe les deux roues dentées.', 'Avec un adulte, fais un petit trou au centre de chaque roue.', 'Pose les roues côte à côte, dents contre dents.', 'Fixe-les avec les attaches, et tourne !'],
    regle: 'Fais faire un tour à la grande roue. Combien de tours fait la petite ? Et dans quel sens tourne-t-elle ? Devine d\'abord, vérifie ensuite.',
    tempos: [.15, .20, .50, 1.0],
    intro: 'Voici deux engrenages. Quand l\'un tourne, l\'autre répond !',
  ),
  'tangram': (
    fabrique: Fabrique.jouer,
    minutes: 15,
    materiel: [_ciseaux],
    etapes: ['Découpe le grand carré.', 'Découpe les sept pièces.', 'Mélange-les sur la table.', 'Remets-les en carré, puis invente une figure !'],
    regle: 'Choisis une figure et construis-la avec les sept pièces, sans les superposer. L\'autre joueur devine ce que c\'est. Puis on échange !',
    tempos: [.06, .14, .45, 1.0],
    intro: 'Voici un tangram. Sept pièces, et des milliers de dessins !',
  ),
  'symetrie': (
    fabrique: Fabrique.plier,
    minutes: 15,
    materiel: [_ciseaux],
    etapes: ['Découpe les quatre rectangles.', 'Plie chaque rectangle sur l\'axe bleu, dessins à l\'extérieur.', 'Coupe le long du trait plein, à travers les deux épaisseurs.', 'Ouvre doucement : la moitié devient un entier !'],
    regle: 'Prends une feuille blanche, plie-la, et découpe une forme à ton tour. L\'autre joueur doit deviner ce qui va apparaître avant que tu ouvres !',
    tempos: [.12, .45, .60, 1.0],
    intro: 'Voici un miroir de papier. Un pli, et la moitié devient un entier !',
  ),
  'billets': (
    fabrique: Fabrique.jouer,
    minutes: 20,
    materiel: [_ciseaux],
    etapes: ['Découpe les billets, les pièces et les étiquettes.', 'Partage l\'argent entre les joueurs.', 'Pose les étiquettes devant de vrais objets, ou des dessins.', 'Le magasin est ouvert !'],
    regle: 'L\'un vend, l\'autre achète. Le client paie, la marchande rend la monnaie. Tout le monde vérifie le compte ! Puis on échange les rôles.',
    tempos: [.15, .45, .70, 1.0],
    intro: 'Voici un magasin en papier. Prépare ta monnaie !',
  ),
  'sudoku': (
    fabrique: Fabrique.jouer,
    minutes: 15,
    materiel: [_ciseaux],
    etapes: ['Garde le plateau entier.', 'Découpe tous les jetons.', 'Pose quelques jetons sur le plateau.', 'À toi de jouer !'],
    regle: 'Lis la règle écrite sous le plateau. Joue lentement, et explique ton choix à voix haute : c\'est ta stratégie !',
    tempos: [.05, .16, .45, 1.0],
    intro: 'Voici un jeu de réflexion. On prend son temps, et on réfléchit !',
  ),
  'echiquier': (
    fabrique: Fabrique.jouer,
    minutes: 20,
    materiel: [_ciseaux],
    etapes: ['Garde le plateau entier.', 'Découpe les trente-deux pièces.', 'Place les grandes pièces sur la première rangée.', 'Mets les pions devant, et les blancs commencent !'],
    regle: 'Chacun joue une pièce à son tour. La façon d\'avancer de chaque pièce est écrite sous le plateau. Quand le roi est attaqué et ne peut plus s\'échapper : échec et mat !',
    tempos: [.05, .16, .60, 1.0],
    intro: 'Voici un échiquier à emporter. Protège bien ton roi !',
  ),
  'labyrinthe': (
    fabrique: Fabrique.jouer,
    minutes: 20,
    materiel: [_ciseaux, _colle, 'un crayon et une gomme'],
    etapes: ['Garde le labyrinthe entier. Découpe les pions et le dé.', 'Plie chaque pion en deux, puis plie les pieds vers l\'extérieur.', 'Plie le dé et colle ses languettes grises.', 'Pose ton pion sur le départ.'],
    regle: 'Lance le dé et avance dans les couloirs. Trace ton chemin au crayon, comme le fil d\'Ariane. Le premier qui touche l\'étoile puis ressort a gagné !',
    tempos: [.17, .44, .52, 1.0],
    intro: 'Voici un labyrinthe. Garde bien ton fil !',
  ),
};

/// Ajoute les jeux des modèles (assets/data/kits.json, écrit par tool/kits/kits.py).
Future<void> chargerKits() async => lireKits(await rootBundle.loadString('assets/data/kits.json'));
void lireKits(String json) {
  kits = [
    ...kitsDessines,
    for (final k in jsonDecode(json) as List)
      if (_modeles[k['modele'] == 'drapeaux' ? 'paires' : k['modele']] case final m?)
        Kit(
          id: k['id'] as String,
          jeu: k['id'] as String,
          modele: k['modele'] as String,
          titre: k['titre'] as String,
          accroche: k['accroche'] as String,
          contenu: k['contenu'] as String,
          age: k['age'] as int,
          fabrique: m.fabrique,
          minutes: m.minutes,
          materiel: m.materiel,
          etapes: m.etapes,
          regle: m.regle,
          intro: m.intro,
        ),
  ];
}

const kitsDessines = [
  Kit(
    id: 'cocotte',
    intro: 'Voici la cocotte vrai ou faux. Prends ta feuille, je te montre comment la plier !',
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
    intro: 'Voici l\'avion du tour du monde. En cinq plis, il s\'envole !',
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
    intro: 'Voici la caravelle en papier. Bientôt, tu seras capitaine !',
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
    intro: 'Voici le dé des défis. On découpe, on plie, on colle, et on joue !',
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
    intro: 'Voici le château fort. C\'est un grand chantier : fais-le avec un adulte !',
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
    intro: 'Voici le volcan sur son île. Attention, il gronde déjà !',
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
    intro: 'Voici la roue des saisons. Un petit tour, et l\'année défile !',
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
    intro: 'Voici le memory des animaux. Vingt cartes, dix paires, et une bonne mémoire !',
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
    intro: 'Voici les dominos des fractions. Qui a faim de pizza ?',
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
    intro: 'Voici le parcours des étoiles. Prépare tes pions et ton dé !',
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
    intro: 'Voici le puzzle du monde. Toute la Terre tient dans douze pièces !',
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
    intro: 'Voici ton horloge à aiguilles. Bientôt, tu sauras lire l\'heure !',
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
