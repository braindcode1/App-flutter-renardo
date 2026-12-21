import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';

/// Un jeu 3D de l'application.
class Jeu {
  const Jeu({required this.id, required this.titre, required this.accroche, required this.regle, required this.pose, required this.couleur, required this.icone, required this.seuil, this.activite});
  final String id, titre, accroche, regle, pose;
  final Color couleur;
  final IconData icone;

  /// Nombre d'activités à terminer pour ouvrir le jeu : on apprend d'abord,
  /// on joue ensuite. Un jeu ne bloque jamais une activité.
  final int seuil;

  /// Numéro de l'activité qui ouvre ce jeu, pour les jeux du chapitre
  /// « Je crée mon jeu avec l'IA » (sinon le jeu s'ouvre au [seuil]).
  final int? activite;

  /// Affiche du jeu (image carrée, tiers inférieur gauche laissé libre pour Renardeau), déduite de l'id. Si elle
  /// manque, l'application et le circuit dessinent une affiche de repli (couleur du jeu, icône, Renardeau 2D).
  String get affiche => cheminAffiche(id);
}

/// `assets/jeux/affiches/affiche-<id>.webp`
String cheminAffiche(String id) => 'assets/jeux/affiches/affiche-$id.webp';

/// Les jeux, dans l'ordre où ils s'ouvrent. Les treize premiers illustrent une
/// idée du livre et s'ouvrent au fil des activités ; les suivants s'ouvrent
/// chacun avec une activité précise (créer un jeu, citoyenneté, géographie,
/// histoire, anglais).
const jeux = [
  Jeu(id: 'course', titre: 'La course aux étoiles', accroche: 'Cours avec Renardeau !', regle: 'Ramasse les étoiles et évite les champignons. Appuie sur les grosses flèches pour changer de chemin.', pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.directions_run_rounded, seuil: 1),
  Jeu(id: 'tri', titre: "J'entraîne ma machine", accroche: 'Animal ou objet ?', regle: 'Une I.A. apprend avec des exemples. Montre-lui douze exemples : animal, ou objet ?', pose: 'eleve-tablette', couleur: Couleurs.violet, icone: Icons.smart_toy_rounded, seuil: 2),
  Jeu(id: 'intrus', titre: "L'erreur de la machine", accroche: "Trouve l'intrus !", regle: "La machine a rangé quatre objets ensemble, mais elle s'est trompée une fois. Touche l'intrus : celui qui ne va pas avec les trois autres.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.search_rounded, seuil: 4),
  Jeu(id: 'memoire', titre: 'Les lampions magiques', accroche: "Répète la suite de lumières", regle: "Regarde bien les lampions s'allumer, puis touche-les dans le même ordre. La suite s'allonge à chaque manche réussie.", pose: 'lecture', couleur: Couleurs.rouge, icone: Icons.lightbulb_rounded, seuil: 6),
  Jeu(id: 'portes', titre: 'Les portes du vrai et du faux', accroche: 'Vrai ou faux ?', regle: 'Écoute la phrase, puis passe par la bonne porte : vrai, ou faux.', pose: 'tableau', couleur: Couleurs.vert, icone: Icons.door_sliding_rounded, seuil: 8),
  Jeu(id: 'lucioles', titre: 'Attrape les lucioles', accroche: "Regarde bien avant de toucher", regle: "Touche les lucioles pour les mettre dans le bocal de Renardeau. Les papillons, on les laisse voler : regarde bien avant de toucher !", pose: 'applaudit', couleur: Couleurs.sapin, icone: Icons.auto_awesome_rounded, seuil: 10),
  Jeu(id: 'devinette', titre: 'Devine ce que je décris', accroche: "Écoute, puis touche !", regle: "Renardeau décrit un objet en une phrase. Écoute bien, puis touche le bon objet parmi les trois.", pose: 'dictee', couleur: Couleurs.orange, icone: Icons.record_voice_over_rounded, seuil: 12),
  Jeu(id: 'paires', titre: 'Les paires cachées', accroche: "Retiens où c'est caché !", regle: "Touche deux gobelets pour voir ce qu'ils cachent. Si les deux objets sont pareils, tu as trouvé une paire : retrouve les 7 paires !", pose: 'eleve-livre', couleur: Couleurs.violet, icone: Icons.grid_view_rounded, seuil: 14),
  Jeu(id: 'saut', titre: 'Saute, Renardeau !', accroche: "Saute au bon moment !", regle: "Renardeau court sur le chemin. Appuie sur le gros bouton pour sauter par-dessus les champignons et attraper les étoiles en l'air.", pose: 'eleve-marche', couleur: Couleurs.bleu, icone: Icons.keyboard_double_arrow_up_rounded, seuil: 16),
  Jeu(id: 'suite', titre: 'La suite logique', accroche: "Devine ce qui vient après", regle: "Regarde bien la suite d'objets : quelque chose se répète. Touche, en bas, l'objet qui vient après.", pose: 'reflechit', couleur: Couleurs.rouge, icone: Icons.timeline_rounded, seuil: 18),
  Jeu(id: 'gobelet', titre: 'Le gobelet magique', accroche: "Suis l'étoile des yeux", regle: "L'étoile se cache sous un gobelet, puis les gobelets changent de place. Suis bien le bon gobelet des yeux, puis touche-le !", pose: 'cartable', couleur: Couleurs.vert, icone: Icons.visibility_rounded, seuil: 21),
  Jeu(id: 'panier', titre: 'Le goûter qui tombe du ciel', accroche: "Attrape ce qui se mange !", regle: "Déplace Renardeau avec les grosses flèches pour attraper dans sa boîte ce qui se mange. Laisse tomber ce qui ne se mange pas, sinon tu perds un cœur.", pose: 'famille', couleur: Couleurs.orange, icone: Icons.cookie_rounded, seuil: 24),
  Jeu(id: 'robot', titre: 'Je programme Renardeau', accroche: "Écris son chemin en flèches", regle: "Choisis les flèches pour amener Renardeau jusqu'à l'étoile, sans toucher les champignons. Puis appuie sur le bouton vert : il fait exactement ce que tu as écrit.", pose: 'eleve-trophee', couleur: Couleurs.sapin, icone: Icons.route_rounded, seuil: 27),
  Jeu(id: 'blocs', titre: "Les briques de Renardeau", accroche: "Remplis des lignes !", regle: "Des pièces de cubes tombent dans le puits : déplace-les, tourne-les et pose-les pour remplir une ligne en entier. Une ligne pleine disparaît et te donne un point.", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.view_comfy_alt_rounded, seuil: 1, activite: 31),
  Jeu(id: 'fruits', titre: "La salade de fruits", accroche: "Coupe les fruits au vol !", regle: "Les fruits sautent des paniers : glisse ton doigt dessus pour les couper. Ne coupe pas ce qui n'est pas un fruit !", pose: 'applaudit', couleur: Couleurs.rouge, icone: Icons.content_cut_rounded, seuil: 1, activite: 32),
  Jeu(id: 'kart', titre: "La course de karts", accroche: "Fonce sur la piste !", regle: "Appuie sur les grosses flèches pour tourner et reste sur la route. Attrape les étoiles pour aller plus vite et tourne avant les champignons !", pose: 'eleve-trophee', couleur: Couleurs.violet, icone: Icons.sports_motorsports_rounded, seuil: 1, activite: 33),
  Jeu(id: 'republique', titre: 'Qui travaille où ?', accroche: 'Mairie, Sénat, Élysée…', regle: 'Écoute la question de Renardeau, puis touche le bon panneau. Si tu veux réentendre la question, touche Renardeau.', pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.account_balance_rounded, seuil: 1, activite: 34),
  Jeu(id: 'election', titre: 'La grande élection de la forêt', accroche: 'Vote et compte les voix !', regle: "Écoute les candidats, vote en secret, puis range chaque bulletin sur le bon candidat. Il y a deux tours, comme pour élire le président en France.", pose: 'applaudit', couleur: Couleurs.rouge, icone: Icons.how_to_vote_rounded, seuil: 1, activite: 35),
  Jeu(id: 'globe', titre: 'Le tour du monde', accroche: 'Continents et océans', regle: "Renardeau te demande un continent ou un océan. Fais tourner le globe avec ton doigt, puis touche le bon endroit !", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.public_rounded, seuil: 1, activite: 37),
  Jeu(id: 'paysages', titre: 'Les paysages', accroche: 'Trouve le bon paysage !', regle: "Écoute l'indice de Renardeau, puis touche la bonne carte postale. Son nom s'affiche ensuite.", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.landscape_rounded, seuil: 1, activite: 38),
  Jeu(id: 'drapeaux', titre: 'Les drapeaux du monde', accroche: 'Reconnais les drapeaux !', regle: "Renardeau te demande le drapeau d'un pays : touche le bon drapeau. Une fois sur deux, c'est toi qui choisis le nom du pays.", pose: 'tableau', couleur: Couleurs.orange, icone: Icons.flag_rounded, seuil: 1, activite: 39),
  Jeu(id: 'capitales', titre: 'Le voyage des capitales', accroche: 'Trouve la capitale !', regle: "Le globe t'emmène dans un pays. Choisis sa capitale parmi les trois villes !", pose: 'eleve-marche', couleur: Couleurs.violet, icone: Icons.location_city_rounded, seuil: 1, activite: 40),
  Jeu(id: 'saisons', titre: "La roue des saisons", accroche: "Printemps, été, automne…", regle: "Écoute la phrase, puis touche la bonne saison. À la fin, dis si c'est le jour ou la nuit !", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.wb_sunny_rounded, seuil: 1, activite: 42),
  Jeu(id: 'frise', titre: "La frise magique", accroche: "Range les grandes périodes", regle: "Touche une carte, puis sa place sur la frise. Le plus ancien va à gauche, le plus récent à droite !", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.view_timeline_rounded, seuil: 1, activite: 46),
  Jeu(id: 'grotte', titre: "La grotte aux peintures", accroche: "Éclaire les peintures !", regle: "Glisse ton doigt pour déplacer la lumière de Renardeau dans la grotte. Quand une peinture s'éclaire, touche-la pour la découvrir !", pose: 'reflechit', couleur: Couleurs.rouge, icone: Icons.flashlight_on_rounded, seuil: 1, activite: 48),
  Jeu(id: 'voie', titre: "La voie romaine", accroche: "Bâtis une route romaine !", regle: "Pose une dalle sur la route, puis réponds à la question de Renardeau. Chaque bonne réponse fait avancer la voie romaine jusqu'à la borne d'arrivée !", pose: 'eleve-marche', couleur: Couleurs.sapin, icone: Icons.add_road_rounded, seuil: 1, activite: 51),
  Jeu(id: 'chateau', titre: "Le chantier du château", accroche: "Bâtis un château fort !", regle: "Renardeau décrit une partie du château fort : choisis son nom, et la pièce vient s'empiler sur la colline. À la fin, une question sur les paysans et le seigneur.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.castle_rounded, seuil: 1, activite: 54),
  Jeu(id: 'jardins', titre: "Les jardins du roi", accroche: "Trouve les 3 symboles !", regle: "Choisis une allée à chaque carrefour pour trouver les trois symboles cachés sous les étoiles dorées. Pour chacun, dis à quel roi il appartient !", pose: 'eleve-marche', couleur: Couleurs.vert, icone: Icons.park_rounded, seuil: 1, activite: 57),
  Jeu(id: 'caravelle', titre: "La caravelle", accroche: "Navigue avec la boussole !", regle: "Tourne le bateau jusqu'à ce que la flèche orange de la boussole montre le cap demandé, puis appuie sur le bateau vert pour avancer vers l'île.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.sailing_rounded, seuil: 1, activite: 58),
  Jeu(id: 'doleances', titre: "L'année 1789", accroche: "Doléances et frise de 1789", regle: "Lis chaque feuille du cahier : est-ce une vraie plainte de 1789 ? Ensuite, remets les évènements de 1789 dans l'ordre.", pose: 'cartable', couleur: Couleurs.violet, icone: Icons.history_edu_rounded, seuil: 1, activite: 60),
  Jeu(id: 'train', titre: "Le grand chemin de fer", accroche: "Pose les rails, en voiture !", regle: "Pose les rails morceau par morceau jusqu'à la gare bleue, puis regarde la locomotive rouler. À chaque gare, réponds à une question sur le XIXe siècle.", pose: 'eleve-marche', couleur: Couleurs.rouge, icone: Icons.train_rounded, seuil: 1, activite: 64),
  Jeu(id: 'machine', titre: "La machine à remonter le temps", accroche: "Voyage dans les 5 périodes", regle: "Un évènement s'affiche : choisis sa période parmi les cinq gros boutons. Si c'est juste, la machine de Renardeau t'y emmène !", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.hourglass_top_rounded, seuil: 1, activite: 67),
  Jeu(id: 'scribe', titre: "L'atelier des scribes", accroche: "Chaque écriture à sa place", regle: "Un objet arrive sur le tapis : touche la table de son pays, la Mésopotamie, l'Égypte ou la Grèce. À la fin, remets trois évènements dans l'ordre.", pose: 'cartable', couleur: Couleurs.orange, icone: Icons.edit_note_rounded, seuil: 1, activite: 72),
  Jeu(id: 'oppidum', titre: "Bâtis ta cité", accroche: "Athènes et l'oppidum celte", regle: "Touche un bâtiment, puis sa place dans la cité d'Athènes, et écoute à quoi il sert. Après l'activité sur les Celtes, tu bâtiras aussi un oppidum !", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.foundation_rounded, seuil: 1, activite: 76),
  // Anglais (chapitres 16 à 20) : on écoute et on touche, jamais de micro. La cuisine s'ouvre avec les pancakes
  // (activité 85) ; la recette du shortbread s'y ajoute quand l'activité 93 est faite.
  Jeu(id: 'pont-anglais', titre: 'Le pont des mots', accroche: "Écoute et trouve l'image !", regle: "Écoute le mot anglais, puis touche la pierre qui porte la bonne image : le pont avance. Parfois, c'est l'image qui s'allume : écoute les trois mots, puis choisis !", pose: 'eleve-marche', couleur: Couleurs.bleu, icone: Icons.hearing_rounded, seuil: 1, activite: 84),
  Jeu(id: 'montgolfiere-anglais', titre: 'La montgolfière des phrases', accroche: 'Traduis la phrase !', regle: "Écoute la phrase anglaise, puis touche le ballon qui dit la même chose en français. Chaque bon ballon fait monter la montgolfière !", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.cloud_rounded, seuil: 1, activite: 83),
  Jeu(id: 'wagons-anglais', titre: 'Le train des phrases', accroche: 'Range les mots anglais !', regle: "Lis la phrase en français, puis touche les wagons dans le bon ordre pour l'écrire en anglais. Quand c'est juste, le train part !", pose: 'tableau', couleur: Couleurs.vert, icone: Icons.tram_rounded, seuil: 1, activite: 92),
  Jeu(id: 'cuisine-anglais', titre: 'La cuisine de Renardeau', accroche: 'Une recette en anglais', regle: "Écoute l'étape de la recette en anglais, puis touche le bon ingrédient. D'abord des crêpes, puis des biscuits écossais !", pose: 'famille', couleur: Couleurs.rouge, icone: Icons.restaurant_rounded, seuil: 1, activite: 85),
  Jeu(id: 'peche-syllabes', titre: 'La pêche aux syllabes', accroche: 'Pêche la bonne syllabe !', regle: "Regarde l'image et écoute le mot, puis pêche le poisson qui porte sa première syllabe. À la fin, assemble les syllabes pour fabriquer le mot !", pose: 'lecture', couleur: Couleurs.bleu, icone: Icons.phishing_rounded, seuil: 1, activite: 100),
  Jeu(id: 'caisses-mots', titre: 'Les trois caisses', accroche: 'Nom, verbe ou adjectif ?', regle: "Un mot arrive sur l'étal de Renardeau : range-le dans la bonne caisse, celle des noms, des verbes ou des adjectifs.", pose: 'tableau', couleur: Couleurs.orange, icone: Icons.inventory_2_rounded, seuil: 1, activite: 107),
  Jeu(id: 'collier-accords', titre: 'Le collier des accords', accroche: 'Enfile les bonnes perles !', regle: "Regarde s'il y a un objet ou plusieurs, puis choisis les bons mots pour écrire le groupe nominal, perle après perle.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.link_rounded, seuil: 1, activite: 113),
  Jeu(id: 'grue-phrases', titre: 'La grue des phrases', accroche: 'Déplace le bon morceau !', regle: "Touche le morceau de phrase qu'on peut déplacer ou enlever sans abîmer la phrase : la grue de Renardeau le soulève !", pose: 'tableau', couleur: Couleurs.rouge, icone: Icons.construction_rounded, seuil: 1, activite: 118),
  Jeu(id: 'ports-complements', titre: 'Les trois ports', accroche: 'Quand ? Où ? Pourquoi ?', regle: "Lis le complément surligné en or sur la voile, puis envoie le bateau au bon port : Quand ?, Où ? ou Pourquoi ?", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.anchor_rounded, seuil: 1, activite: 124),
  Jeu(id: 'solides', titre: 'Les solides', accroche: 'Cube, boule ou cône ?', regle: "Écoute Renardeau, puis touche le bon solide. Regarde bien les faces plates, les pointes… et ce qui roule ! Touche Renardeau pour réentendre la question.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.category_rounded, seuil: 1, activite: 132),
  Jeu(id: 'vivant-ou-pas', titre: "Vivant ou pas ?", accroche: "Range le vivant et l'objet", regle: "Regarde ce qui arrive sur le tapis. Touche « Vivant » ou « Non vivant » pour le ranger dans le bon panier.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.eco_rounded, seuil: 1, activite: 197),
  Jeu(id: 'circuit-ampoule', titre: "Allume l'ampoule !", accroche: "Ferme le circuit !", regle: "L'ampoule est éteinte : trouve ce qui coupe le circuit et touche-le pour le réparer. Quand le circuit est fermé, l'ampoule s'allume !", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.lightbulb_rounded, seuil: 1, activite: 282),
];

/// Phrases en plus pour le jeu des portes, écrites à partir des cinq règles
/// d'or et des explications du livre (rien de nouveau n'y est affirmé).
const phrasesEnPlus = <(String, bool)>[
  ('Une IA peut se tromper.', true),
  ('Je vérifie toujours ce que dit une IA.', true),
  ('Je donne mon adresse à une IA.', false),
  ('J\'utilise une IA avec un adulte à côté de moi.', true),
  ('Une IA peut inventer des choses fausses.', true),
  ('Une IA est mon amie comme un vrai copain.', false),
  ('Une IA peut aider à inventer une histoire.', true),
  ('Une IA sait tout sur moi.', false),
  ('C\'est moi qui décide, pas la machine.', true),
  ('Une image faite par une IA est toujours une vraie photo.', false),
  ('Je donne mon mot de passe à une IA.', false),
];

/// Questions du jeu des portes : les « vrai ou faux » sur l'IA (chapitres 1 à 6), mélangés.
List<Map<String, Object>> questionsPortes(Contenu contenu, {int nombre = 8, Random? hasard}) {
  final toutes = [
    for (final a in contenu.activites)
      if (a.quiz && a.chap <= 6)
        for (var i = 0; i < a.items.length; i++) {'phrase': a.items[i], 'vrai': a.reponses[i]},
    for (final (phrase, vrai) in phrasesEnPlus) {'phrase': phrase, 'vrai': vrai},
  ]..shuffle(hasard ?? Random());
  return toutes.take(nombre).toList();
}
