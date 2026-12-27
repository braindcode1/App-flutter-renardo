import 'dart:math';

import 'package:flutter/material.dart';

import '../data/boutique.dart';
import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import 'ecrans_jeux.dart';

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

  /// Icône du jeu (objet seul, fond transparent) ; si elle manque, [icone] sur la couleur du jeu.
  String get image => 'assets/jeux/icones/icone-$id.webp';

  /// Trois écrans du jeu, pris pendant une vraie partie (`tool/tuto-jeux/ecrans.py`) ; vide tant qu'ils n'existent pas.
  List<String> get ecrans => !jeuxAvecEcrans.contains(id) ? const [] : [for (var i = 1; i <= 3; i++) 'assets/jeux/ecrans/ecran-$id-$i.webp'];
}

/// `assets/jeux/affiches/affiche-<id>.webp`
String cheminAffiche(String id) => 'assets/jeux/affiches/affiche-$id.webp';

/// Les jeux, dans l'ordre où ils s'ouvrent. Les treize premiers illustrent une
/// idée du livre et s'ouvrent au fil des activités ; les suivants s'ouvrent
/// chacun avec une activité précise (créer un jeu, citoyenneté, géographie,
/// histoire, anglais).
/// Les jeux qui ne sont pas liés à une leçon : 5 de la récré, 8 petits jeux de cuisine, la grande cantine, le duel de cartes et l'aventure des six éléments.
const autresJeux = 5 + 8 + 1 + 1 + 1;

const jeux = [
  Jeu(id: 'course', titre: 'La course aux étoiles', accroche: 'Cours avec Riko !', regle: 'Ramasse les étoiles et évite les champignons. Appuie sur les grosses flèches pour changer de chemin.', pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.directions_run_rounded, seuil: 1),
  // La salle IA : les sept amis IA (jeux-src/salon-ia.js). Personnages inventés, non officiels ; aucune IA dans ces jeux.
  Jeu(id: 'amis-ia', titre: "Les 7 amis IA", accroche: "Qui est qui ? Que demander ?", regle: "Rencontre sept I.A. célèbres. Pour chaque demande, choisis : on l'envoie, ou on ne l'envoie pas ?", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.groups_rounded, seuil: 1, activite: 1),
  Jeu(id: 'chatbot-agent', titre: "Chatbot ou agent ?", accroche: "Il répond, ou il agit ?", regle: "Un chatbot répond avec des mots. Un agent agit, avec des outils. Pour chaque travail, choisis le bon !", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.smart_toy_rounded, seuil: 1, activite: 2),
  Jeu(id: 'atelier-prompt', titre: "L'atelier du prompt", accroche: "Construis ta demande", regle: "Un prompt, c'est ta demande à l'I.A. Construis-le en trois morceaux : qui tu es, ce que tu veux, et comment.", pose: 'eleve-tablette', couleur: Couleurs.orange, icone: Icons.edit_note_rounded, seuil: 1, activite: 7),
  Jeu(id: 'prise-mcp', titre: "La prise magique du MCP", accroche: "Branche l'IA aux outils", regle: "Un MCP, c'est une prise entre une I.A. et des outils. Branche-la avec un adulte, puis fabrique ton épisode !", pose: 'eleve-tablette', couleur: Couleurs.vert, icone: Icons.power_rounded, seuil: 1, activite: 30),
  Jeu(id: 'tri', titre: "J'entraîne ma machine", accroche: 'Animal ou objet ?', regle: 'Une I.A. apprend avec des exemples. Montre-lui douze exemples : animal, ou objet ?', pose: 'eleve-tablette', couleur: Couleurs.violet, icone: Icons.smart_toy_rounded, seuil: 2),
  Jeu(id: 'intrus', titre: "L'erreur de la machine", accroche: "Trouve l'intrus !", regle: "La machine a rangé quatre objets ensemble, mais elle s'est trompée une fois. Touche l'intrus : celui qui ne va pas avec les trois autres.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.search_rounded, seuil: 4),
  Jeu(id: 'memoire', titre: 'Les lampions magiques', accroche: "Répète la suite de lumières", regle: "Regarde bien les lampions s'allumer, puis touche-les dans le même ordre. La suite s'allonge à chaque manche réussie.", pose: 'lecture', couleur: Couleurs.rouge, icone: Icons.lightbulb_rounded, seuil: 6),
  Jeu(id: 'portes', titre: 'Les portes du vrai et du faux', accroche: 'Vrai ou faux ?', regle: 'Écoute la phrase, puis passe par la bonne porte : vrai, ou faux.', pose: 'tableau', couleur: Couleurs.vert, icone: Icons.door_sliding_rounded, seuil: 8),
  Jeu(id: 'lucioles', titre: 'Attrape les lucioles', accroche: "Regarde bien avant de toucher", regle: "Touche les lucioles pour les mettre dans le bocal de Riko. Les papillons, on les laisse voler : regarde bien avant de toucher !", pose: 'applaudit', couleur: Couleurs.sapin, icone: Icons.auto_awesome_rounded, seuil: 10),
  Jeu(id: 'devinette', titre: 'Devine ce que je décris', accroche: "Écoute, puis touche !", regle: "Riko décrit un objet en une phrase. Écoute bien, puis touche le bon objet parmi les trois.", pose: 'dictee', couleur: Couleurs.orange, icone: Icons.record_voice_over_rounded, seuil: 12),
  Jeu(id: 'paires', titre: 'Les paires cachées', accroche: "Retiens où c'est caché !", regle: "Touche deux gobelets pour voir ce qu'ils cachent. Si les deux objets sont pareils, tu as trouvé une paire : retrouve les 7 paires !", pose: 'eleve-livre', couleur: Couleurs.violet, icone: Icons.grid_view_rounded, seuil: 14),
  Jeu(id: 'saut', titre: 'Saute, Riko !', accroche: "Saute au bon moment !", regle: "Riko court sur le chemin. Appuie sur le gros bouton pour sauter par-dessus les champignons et attraper les étoiles en l'air.", pose: 'eleve-marche', couleur: Couleurs.bleu, icone: Icons.keyboard_double_arrow_up_rounded, seuil: 16),
  Jeu(id: 'suite', titre: 'La suite logique', accroche: "Devine ce qui vient après", regle: "Regarde bien la suite d'objets : quelque chose se répète. Touche, en bas, l'objet qui vient après.", pose: 'reflechit', couleur: Couleurs.rouge, icone: Icons.timeline_rounded, seuil: 18),
  Jeu(id: 'gobelet', titre: 'Le gobelet magique', accroche: "Suis l'étoile des yeux", regle: "L'étoile se cache sous un gobelet, puis les gobelets changent de place. Suis bien le bon gobelet des yeux, puis touche-le !", pose: 'cartable', couleur: Couleurs.vert, icone: Icons.visibility_rounded, seuil: 21),
  Jeu(id: 'panier', titre: 'Le goûter qui tombe du ciel', accroche: "Attrape ce qui se mange !", regle: "Déplace Riko avec les grosses flèches pour attraper dans sa boîte ce qui se mange. Laisse tomber ce qui ne se mange pas, sinon tu perds un cœur.", pose: 'famille', couleur: Couleurs.orange, icone: Icons.cookie_rounded, seuil: 24),
  Jeu(id: 'robot', titre: 'Je programme Riko', accroche: "Écris son chemin en flèches", regle: "Choisis les flèches pour amener Riko jusqu'à l'étoile, sans toucher les champignons. Puis appuie sur le bouton vert : il fait exactement ce que tu as écrit.", pose: 'eleve-trophee', couleur: Couleurs.sapin, icone: Icons.route_rounded, seuil: 27),
  Jeu(id: 'blocs', titre: "Les briques de Riko", accroche: "Remplis des lignes !", regle: "Des pièces de cubes tombent dans le puits : déplace-les, tourne-les et pose-les pour remplir une ligne en entier. Une ligne pleine disparaît et te donne un point.", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.view_comfy_alt_rounded, seuil: 1, activite: 31),
  Jeu(id: 'fruits', titre: "La salade de fruits", accroche: "Coupe les fruits au vol !", regle: "Les fruits sautent des paniers : glisse ton doigt dessus pour les couper. Ne coupe pas ce qui n'est pas un fruit !", pose: 'applaudit', couleur: Couleurs.rouge, icone: Icons.content_cut_rounded, seuil: 1, activite: 32),
  Jeu(id: 'kart', titre: "La course de karts", accroche: "Fonce sur la piste !", regle: "Appuie sur les grosses flèches pour tourner et reste sur la route. Attrape les étoiles pour aller plus vite et tourne avant les champignons !", pose: 'eleve-trophee', couleur: Couleurs.violet, icone: Icons.sports_motorsports_rounded, seuil: 1, activite: 33),
  Jeu(id: 'republique', titre: 'Qui travaille où ?', accroche: 'Mairie, Sénat, Élysée…', regle: 'Écoute la question de Riko, puis touche le bon panneau. Si tu veux réentendre la question, touche Riko.', pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.account_balance_rounded, seuil: 1, activite: 34),
  Jeu(id: 'election', titre: 'La grande élection de la forêt', accroche: 'Vote et compte les voix !', regle: "Écoute les candidats, vote en secret, puis range chaque bulletin sur le bon candidat. Il y a deux tours, comme pour élire le président en France.", pose: 'applaudit', couleur: Couleurs.rouge, icone: Icons.how_to_vote_rounded, seuil: 1, activite: 35),
  Jeu(id: 'globe', titre: 'Le tour du monde', accroche: 'Continents et océans', regle: "Riko te demande un continent ou un océan. Fais tourner le globe avec ton doigt, puis touche le bon endroit !", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.public_rounded, seuil: 1, activite: 37),
  Jeu(id: 'paysages', titre: 'Les paysages', accroche: 'Trouve le bon paysage !', regle: "Écoute l'indice de Riko, puis touche la bonne carte postale. Son nom s'affiche ensuite.", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.landscape_rounded, seuil: 1, activite: 38),
  Jeu(id: 'drapeaux', titre: 'Les drapeaux du monde', accroche: 'Reconnais les drapeaux !', regle: "Riko te demande le drapeau d'un pays : touche le bon drapeau. Une fois sur deux, c'est toi qui choisis le nom du pays.", pose: 'tableau', couleur: Couleurs.orange, icone: Icons.flag_rounded, seuil: 1, activite: 39),
  Jeu(id: 'capitales', titre: 'Le voyage des capitales', accroche: 'Trouve la capitale !', regle: "Le globe t'emmène dans un pays. Choisis sa capitale parmi les trois villes !", pose: 'eleve-marche', couleur: Couleurs.violet, icone: Icons.location_city_rounded, seuil: 1, activite: 40),
  Jeu(id: 'saisons', titre: "La roue des saisons", accroche: "Printemps, été, automne…", regle: "Écoute la phrase, puis touche la bonne saison. À la fin, dis si c'est le jour ou la nuit !", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.wb_sunny_rounded, seuil: 1, activite: 42),
  Jeu(id: 'frise', titre: "La frise magique", accroche: "Range les grandes périodes", regle: "Touche une carte, puis sa place sur la frise. Le plus ancien va à gauche, le plus récent à droite !", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.view_timeline_rounded, seuil: 1, activite: 46),
  Jeu(id: 'grotte', titre: "La grotte aux peintures", accroche: "Éclaire les peintures !", regle: "Glisse ton doigt pour déplacer la lumière de Riko dans la grotte. Quand une peinture s'éclaire, touche-la pour la découvrir !", pose: 'reflechit', couleur: Couleurs.rouge, icone: Icons.flashlight_on_rounded, seuil: 1, activite: 48),
  Jeu(id: 'voie', titre: "La voie romaine", accroche: "Bâtis une route romaine !", regle: "Pose une dalle sur la route, puis réponds à la question de Riko. Chaque bonne réponse fait avancer la voie romaine jusqu'à la borne d'arrivée !", pose: 'eleve-marche', couleur: Couleurs.sapin, icone: Icons.add_road_rounded, seuil: 1, activite: 51),
  Jeu(id: 'chateau', titre: "Le chantier du château", accroche: "Bâtis un château fort !", regle: "Riko décrit une partie du château fort : choisis son nom, et la pièce vient s'empiler sur la colline. À la fin, une question sur les paysans et le seigneur.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.castle_rounded, seuil: 1, activite: 54),
  Jeu(id: 'jardins', titre: "Les jardins du roi", accroche: "Trouve les 3 symboles !", regle: "Choisis une allée à chaque carrefour pour trouver les trois symboles cachés sous les étoiles dorées. Pour chacun, dis à quel roi il appartient !", pose: 'eleve-marche', couleur: Couleurs.vert, icone: Icons.park_rounded, seuil: 1, activite: 57),
  Jeu(id: 'caravelle', titre: "La caravelle", accroche: "Navigue avec la boussole !", regle: "Tourne le bateau jusqu'à ce que la flèche orange de la boussole montre le cap demandé, puis appuie sur le bateau vert pour avancer vers l'île.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.sailing_rounded, seuil: 1, activite: 58),
  Jeu(id: 'doleances', titre: "L'année 1789", accroche: "Doléances et frise de 1789", regle: "Lis chaque feuille du cahier : est-ce une vraie plainte de 1789 ? Ensuite, remets les évènements de 1789 dans l'ordre.", pose: 'cartable', couleur: Couleurs.violet, icone: Icons.history_edu_rounded, seuil: 1, activite: 60),
  Jeu(id: 'train', titre: "Le grand chemin de fer", accroche: "Pose les rails, en voiture !", regle: "Pose les rails morceau par morceau jusqu'à la gare bleue, puis regarde la locomotive rouler. À chaque gare, réponds à une question sur le XIXe siècle.", pose: 'eleve-marche', couleur: Couleurs.rouge, icone: Icons.train_rounded, seuil: 1, activite: 64),
  Jeu(id: 'machine', titre: "La machine à remonter le temps", accroche: "Voyage dans les 5 périodes", regle: "Un évènement s'affiche : choisis sa période parmi les cinq gros boutons. Si c'est juste, la machine de Riko t'y emmène !", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.hourglass_top_rounded, seuil: 1, activite: 67),
  Jeu(id: 'scribe', titre: "L'atelier des scribes", accroche: "Chaque écriture à sa place", regle: "Un objet arrive sur le tapis : touche la table de son pays, la Mésopotamie, l'Égypte ou la Grèce. À la fin, remets trois évènements dans l'ordre.", pose: 'cartable', couleur: Couleurs.orange, icone: Icons.edit_note_rounded, seuil: 1, activite: 72),
  Jeu(id: 'oppidum', titre: "Bâtis ta cité", accroche: "Athènes et l'oppidum celte", regle: "Touche un bâtiment, puis sa place dans la cité d'Athènes, et écoute à quoi il sert. Après l'activité sur les Celtes, tu bâtiras aussi un oppidum !", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.foundation_rounded, seuil: 1, activite: 76),
  // Anglais (chapitres 16 à 20) : on écoute et on touche, jamais de micro. La cuisine s'ouvre avec les pancakes
  // (activité 85) ; la recette du shortbread s'y ajoute quand l'activité 93 est faite.
  Jeu(id: 'pont-anglais', titre: 'Le pont des mots', accroche: "Écoute et trouve l'image !", regle: "Écoute le mot anglais, puis touche la pierre qui porte la bonne image : le pont avance. Parfois, c'est l'image qui s'allume : écoute les trois mots, puis choisis !", pose: 'eleve-marche', couleur: Couleurs.bleu, icone: Icons.hearing_rounded, seuil: 1, activite: 84),
  Jeu(id: 'montgolfiere-anglais', titre: 'La montgolfière des phrases', accroche: 'Traduis la phrase !', regle: "Écoute la phrase anglaise, puis touche le ballon qui dit la même chose en français. Chaque bon ballon fait monter la montgolfière !", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.cloud_rounded, seuil: 1, activite: 83),
  Jeu(id: 'wagons-anglais', titre: 'Le train des phrases', accroche: 'Range les mots anglais !', regle: "Lis la phrase en français, puis touche les wagons dans le bon ordre pour l'écrire en anglais. Quand c'est juste, le train part !", pose: 'tableau', couleur: Couleurs.vert, icone: Icons.tram_rounded, seuil: 1, activite: 92),
  Jeu(id: 'cuisine-anglais', titre: 'La cuisine de Riko', accroche: 'Une recette en anglais', regle: "Écoute l'étape de la recette en anglais, puis touche le bon ingrédient. D'abord des crêpes, puis des biscuits écossais !", pose: 'famille', couleur: Couleurs.rouge, icone: Icons.restaurant_rounded, seuil: 1, activite: 85),
  Jeu(id: 'peche-syllabes', titre: 'La pêche aux syllabes', accroche: 'Pêche la bonne syllabe !', regle: "Regarde l'image et écoute le mot, puis pêche le poisson qui porte sa première syllabe. À la fin, assemble les syllabes pour fabriquer le mot !", pose: 'lecture', couleur: Couleurs.bleu, icone: Icons.phishing_rounded, seuil: 1, activite: 100),
  Jeu(id: 'caisses-mots', titre: 'Les trois caisses', accroche: 'Nom, verbe ou adjectif ?', regle: "Un mot arrive sur l'étal de Riko : range-le dans la bonne caisse, celle des noms, des verbes ou des adjectifs.", pose: 'tableau', couleur: Couleurs.orange, icone: Icons.inventory_2_rounded, seuil: 1, activite: 107),
  Jeu(id: 'collier-accords', titre: 'Le collier des accords', accroche: 'Enfile les bonnes perles !', regle: "Regarde s'il y a un objet ou plusieurs, puis choisis les bons mots pour écrire le groupe nominal, perle après perle.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.link_rounded, seuil: 1, activite: 113),
  Jeu(id: 'grue-phrases', titre: 'La grue des phrases', accroche: 'Déplace le bon morceau !', regle: "Touche le morceau de phrase qu'on peut déplacer ou enlever sans abîmer la phrase : la grue de Riko le soulève !", pose: 'tableau', couleur: Couleurs.rouge, icone: Icons.construction_rounded, seuil: 1, activite: 118),
  Jeu(id: 'ports-complements', titre: 'Les trois ports', accroche: 'Quand ? Où ? Pourquoi ?', regle: "Lis le complément surligné en or sur la voile, puis envoie le bateau au bon port : Quand ?, Où ? ou Pourquoi ?", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.anchor_rounded, seuil: 1, activite: 124),
  Jeu(id: 'solides', titre: 'Les solides', accroche: 'Cube, boule ou cône ?', regle: "Écoute Riko, puis touche le bon solide. Regarde bien les faces plates, les pointes… et ce qui roule ! Touche Riko pour réentendre la question.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.category_rounded, seuil: 1, activite: 132),
  Jeu(id: 'vivant-ou-pas', titre: "Vivant ou pas ?", accroche: "Range le vivant et l'objet", regle: "Regarde ce qui arrive sur le tapis. Touche « Vivant » ou « Non vivant » pour le ranger dans le bon panier.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.eco_rounded, seuil: 1, activite: 197),
  Jeu(id: 'circuit-ampoule', titre: "Allume l'ampoule !", accroche: "Ferme le circuit !", regle: "L'ampoule est éteinte : trouve ce qui coupe le circuit et touche-le pour le réparer. Quand le circuit est fermé, l'ampoule s'allume !", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.lightbulb_rounded, seuil: 1, activite: 282),
  // Nouvelles matières (espagnol, biologie, chimie, EMC, arts, technologie) : chaque jeu s'ouvre avec sa leçon.
  Jeu(id: 'hola-amigos', titre: "¡Hola, los animales!", accroche: "Salue en espagnol !", regle: "Un animal te salue en espagnol : touche le panneau qui dit la même chose en français.", pose: 'famille', couleur: Couleurs.orange, icone: Icons.waving_hand_rounded, seuil: 1, activite: 177),
  Jeu(id: 'numeros-estrellas', titre: "Los números", accroche: "Compte en espagnol !", regle: "Lis le nombre écrit en espagnol, puis touche le tas qui a autant d'étoiles.", pose: 'tableau', couleur: Couleurs.orange, icone: Icons.looks_one_rounded, seuil: 1, activite: 179),
  Jeu(id: 'colores-lampions', titre: "Los colores", accroche: "Rojo, azul, verde…", regle: "Un lampion s'allume : touche le nom de sa couleur en espagnol.", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.palette_rounded, seuil: 1, activite: 181),
  Jeu(id: 'granja-espanol', titre: "La granja", accroche: "Les animaux en espagnol", regle: "Un animal arrive dans la ferme : choisis son nom en espagnol parmi les trois boutons.", pose: 'famille', couleur: Couleurs.orange, icone: Icons.pets_rounded, seuil: 1, activite: 183),
  Jeu(id: 'casa-pieces', titre: "Mi casa", accroche: "Les pièces de la maison", regle: "Un objet arrive : touche la pièce de la maison où le ranger. Les pièces sont écrites en espagnol !", pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.house_rounded, seuil: 1, activite: 184),
  Jeu(id: 'semana-train', titre: "El tren de la semana", accroche: "Les jours en espagnol", regle: "Il manque un wagon : touche le jour de la semaine, en espagnol, qui va à la place vide.", pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.train_rounded, seuil: 1, activite: 187),
  Jeu(id: 'tiempo-meteo', titre: "¿Qué tiempo hace?", accroche: "La météo en espagnol", regle: "Regarde le ciel du tableau, puis touche la phrase espagnole qui dit le temps qu'il fait.", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.wb_cloudy_rounded, seuil: 1, activite: 189),
  Jeu(id: 'cuerpo-renardeau', titre: "El cuerpo", accroche: "Le corps en espagnol", regle: "Riko montre une partie de son corps : touche son nom en espagnol.", pose: 'applaudit', couleur: Couleurs.orange, icone: Icons.accessibility_new_rounded, seuil: 1, activite: 194),
  Jeu(id: 'graine-plante', titre: "De la graine à la fleur", accroche: "Range les pots !", regle: "Touche les pots dans l'ordre : la graine, la pousse, la plante, puis la fleur.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.local_florist_rounded, seuil: 1, activite: 200),
  Jeu(id: 'menu-animaux', titre: "Le menu des animaux", accroche: "Qui mange quoi ?", regle: "Un animal a faim : donne-lui de l'herbe, de la viande ou des graines.", pose: 'famille', couleur: Couleurs.vert, icone: Icons.restaurant_menu_rounded, seuil: 1, activite: 202),
  Jeu(id: 'cycle-poule', titre: "De l'œuf au poussin", accroche: "Œuf, poussin, poule !", regle: "Remets la vie de la poule dans l'ordre, puis dis quels animaux naissent d'un œuf.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.egg_rounded, seuil: 1, activite: 204),
  Jeu(id: 'milieux-animaux', titre: "Chacun chez soi", accroche: "Le pré, la mare, la forêt…", regle: "Un animal arrive sur la colline : touche le milieu où il vit.", pose: 'eleve-marche', couleur: Couleurs.vert, icone: Icons.forest_rounded, seuil: 1, activite: 206),
  Jeu(id: 'squelette-puzzle', titre: "Le puzzle du squelette", accroche: "Place chaque os !", regle: "Riko présente un os : touche sa place sur le squelette.", pose: 'tableau', couleur: Couleurs.vert, icone: Icons.accessibility_rounded, seuil: 1, activite: 207),
  Jeu(id: 'assiette-equilibree', titre: "L'assiette équilibrée", accroche: "Un repas bien choisi", regle: "Riko prépare un repas : choisis ce qu'il faut pour que l'assiette soit équilibrée.", pose: 'famille', couleur: Couleurs.vert, icone: Icons.dinner_dining_rounded, seuil: 1, activite: 210),
  Jeu(id: 'chaine-alimentaire', titre: "Qui mange qui ?", accroche: "La chaîne alimentaire", regle: "Touche les êtres vivants dans l'ordre de la chaîne : qui est mangé par qui ?", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.link_rounded, seuil: 1, activite: 212),
  Jeu(id: 'classer-animaux', titre: "Plumes, poils ou écailles ?", accroche: "Qu'a-t-il sur le corps ?", regle: "Un animal arrive : touche ce qui couvre son corps, des plumes, des poils ou des écailles.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.category_rounded, seuil: 1, activite: 213),
  Jeu(id: 'trois-etats', titre: "Solide, liquide, gaz", accroche: "Range dans le bon bocal", regle: "Un objet ou une substance apparaît : range-le dans le bocal Solide, Liquide ou Gaz.", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.science_rounded, seuil: 1, activite: 217),
  Jeu(id: 'glacon-fond', titre: "Le glaçon voyageur", accroche: "Glace, eau ou vapeur ?", regle: "Appuie sur « Chauffer » ou « Refroidir » pour obtenir la glace, l'eau ou la vapeur demandée.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.ac_unit_rounded, seuil: 1, activite: 218),
  Jeu(id: 'flotte-coule', titre: "Ça flotte ou ça coule ?", accroche: "Devine, puis regarde !", regle: "Un objet va tomber dans le bassin : devine s'il flotte ou s'il coule, puis regarde.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.water_rounded, seuil: 1, activite: 221),
  Jeu(id: 'filtre-eau', titre: "L'eau propre", accroche: "Construis un filtre !", regle: "Empile les couches dans la bouteille, du coton aux cailloux, pour rendre l'eau claire.", pose: 'eleve-tablette', couleur: Couleurs.bleu, icone: Icons.filter_alt_rounded, seuil: 1, activite: 224),
  Jeu(id: 'melange-sucre', titre: "Où est passé le sucre ?", accroche: "Ça disparaît ou pas ?", regle: "Riko met quelque chose dans l'eau : devine si ça se dissout ou si ça reste visible.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.local_drink_rounded, seuil: 1, activite: 223),
  Jeu(id: 'thermometre', titre: "Le thermomètre", accroche: "Lis la température", regle: "Écoute la situation, fais monter ou descendre le thermomètre avec les flèches, puis valide.", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.thermostat_rounded, seuil: 1, activite: 227),
  Jeu(id: 'cycle-eau', titre: "Le voyage de la goutte", accroche: "Le cycle de l'eau", regle: "Suis la goutte d'eau : touche l'étape suivante de son voyage, de la mer au nuage et à la rivière.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.water_drop_rounded, seuil: 1, activite: 230),
  Jeu(id: 'pictogrammes', titre: "Danger ou pas danger ?", accroche: "Lis les pictogrammes", regle: "Regarde le losange rouge : dis ce qu'il veut dire, puis choisis le bon réflexe.", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.warning_rounded, seuil: 1, activite: 235),
  Jeu(id: 'emotions-amis', titre: "La météo des émotions", accroche: "Joie, peur, colère…", regle: "Écoute ce qui arrive à l'animal, puis touche son émotion : joie, tristesse, colère ou peur.", pose: 'famille', couleur: Couleurs.rouge, icone: Icons.emoji_emotions_rounded, seuil: 1, activite: 237),
  Jeu(id: 'regles-classe', titre: "Les règles de la classe", accroche: "Respectueux ou pas ?", regle: "Écoute la situation, puis passe par la porte verte si c'est respectueux, rouge sinon.", pose: 'cartable', couleur: Couleurs.rouge, icone: Icons.rule_rounded, seuil: 1, activite: 239),
  Jeu(id: 'devise-republique', titre: "Liberté, Égalité, Fraternité", accroche: "La devise de la République", regle: "Reconstruis la devise sur le fronton, puis trouve le mot qui va avec chaque situation.", pose: 'tableau', couleur: Couleurs.rouge, icone: Icons.account_balance_rounded, seuil: 1, activite: 242),
  Jeu(id: 'drapeau-tricolore', titre: "Le drapeau", accroche: "Bleu, blanc, rouge !", regle: "Peins le drapeau bande par bande, puis réponds aux questions sur les symboles de la République.", pose: 'tableau', couleur: Couleurs.rouge, icone: Icons.flag_rounded, seuil: 1, activite: 243),
  Jeu(id: 'cooperer-pont', titre: "Le pont de la coopération", accroche: "Ensemble, on y arrive !", regle: "Un ami a besoin d'aide : choisis l'ami dont la force convient pour poser la planche du pont.", pose: 'famille', couleur: Couleurs.rouge, icone: Icons.handshake_rounded, seuil: 1, activite: 247),
  Jeu(id: 'vote-classe', titre: "On vote !", accroche: "Compte les bulletins", regle: "Les animaux votent pour une sortie : regarde le dépouillement, puis trouve la sortie qui gagne ou compte les voix.", pose: 'applaudit', couleur: Couleurs.rouge, icone: Icons.how_to_vote_rounded, seuil: 1, activite: 249),
  Jeu(id: 'non-harcelement', titre: "Je réagis", accroche: "Dire non au harcèlement", regle: "Lis la situation, puis touche la bonne réaction : ne pas se moquer, aider, en parler à un adulte.", pose: 'famille', couleur: Couleurs.rouge, icone: Icons.diversity_1_rounded, seuil: 1, activite: 250),
  Jeu(id: 'ecrans-malins', titre: "Les écrans malins", accroche: "Les bons réflexes", regle: "Une situation s'affiche sur la tablette : choisis le bon réflexe avec les écrans.", pose: 'eleve-tablette', couleur: Couleurs.rouge, icone: Icons.tablet_android_rounded, seuil: 1, activite: 255),
  Jeu(id: 'primaires-melange', titre: "Le mélange des couleurs", accroche: "Rouge + jaune = ?", regle: "Le tableau montre une couleur : touche les deux pots qu'il faut mélanger dans le bocal pour la fabriquer.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.format_paint_rounded, seuil: 1, activite: 258),
  Jeu(id: 'chaud-froid', titre: "Chaud ou froid ?", accroche: "Range les couleurs !", regle: "Une tache de couleur apparaît : range-la avec les couleurs chaudes ou les couleurs froides.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.thermostat_auto_rounded, seuil: 1, activite: 259),
  Jeu(id: 'rythme-tambour', titre: "Le rythme du tambour", accroche: "Répète le rythme !", regle: "Écoute le rythme du tambour, sons courts et sons longs, puis répète-le en touchant le tambour.", pose: 'applaudit', couleur: Couleurs.violet, icone: Icons.music_note_rounded, seuil: 1, activite: 261),
  Jeu(id: 'musee-renardeau', titre: "Au musée", accroche: "Portrait, paysage…", regle: "Riko te fait visiter le musée : dis si chaque tableau est un portrait, un paysage ou une nature morte.", pose: 'eleve-marche', couleur: Couleurs.violet, icone: Icons.museum_rounded, seuil: 1, activite: 262),
  Jeu(id: 'familles-instruments', titre: "Les familles d'instruments", accroche: "Cordes, vents, percussions", regle: "Un instrument tourne sur son socle : range-le dans sa famille.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.piano_rounded, seuil: 1, activite: 267),
  Jeu(id: 'aigu-grave', titre: "Aigu ou grave ?", accroche: "Écoute bien les sons", regle: "Écoute les trois notes, puis dis si le son est aigu ou grave, fort ou doux.", pose: 'lecture', couleur: Couleurs.violet, icone: Icons.graphic_eq_rounded, seuil: 1, activite: 268),
  Jeu(id: 'orchestre-chef', titre: "Chef d'orchestre", accroche: "Dirige les musiciens !", regle: "Écoute la partition de Riko, puis touche les musiciens dans l'ordre pour jouer le morceau.", pose: 'applaudit', couleur: Couleurs.violet, icone: Icons.queue_music_rounded, seuil: 1, activite: 270),
  Jeu(id: 'grotte-peinte', titre: "La grotte peinte", accroche: "Éclaire les peintures !", regle: "La lampe éclaire la paroi de la grotte : regarde les peintures, puis réponds aux questions.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.flashlight_on_rounded, seuil: 1, activite: 272),
  Jeu(id: 'objet-fonction', titre: "À quoi ça sert ?", accroche: "Chaque objet sa fonction", regle: "Un objet s'allume sur l'étagère : touche le bouton qui dit à quoi il sert.", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.build_rounded, seuil: 1, activite: 277),
  Jeu(id: 'matieres-objets', titre: "De quoi c'est fait ?", accroche: "Bois, métal, plastique…", regle: "Un objet arrive sur la colline : touche le matériau dont il est fait.", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.handyman_rounded, seuil: 1, activite: 278),
  Jeu(id: 'conducteur-isolant', titre: "Conducteur ou isolant ?", accroche: "L'ampoule s'allume ?", regle: "On met un objet dans le circuit : devine si l'ampoule s'allume, puis regarde.", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.electric_bolt_rounded, seuil: 1, activite: 285),
  Jeu(id: 'levier-balance', titre: "Le levier", accroche: "Fais monter le gros !", regle: "Déplace le point d'appui avec les flèches, puis appuie sur « Saute ! » : le petit animal peut-il faire monter le gros ?", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.balance_rounded, seuil: 1, activite: 287),
  Jeu(id: 'engrenages', titre: "Les engrenages", accroche: "Fais tourner la roue !", regle: "Place les roues dentées entre la manivelle et la roue bleue, pour qu'elle tourne dans le sens de la flèche verte.", pose: 'tableau', couleur: Couleurs.sapin, icone: Icons.settings_rounded, seuil: 1, activite: 289),
  Jeu(id: 'poulie-puits', titre: "La poulie", accroche: "Remonte le seau !", regle: "Regarde le puits et réponds : dans quel sens tirer, et avec quelle poulie c'est plus facile ?", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.vertical_align_top_rounded, seuil: 1, activite: 290),
  Jeu(id: 'robot-chemin', titre: "Programme le robot", accroche: "Écris son chemin !", regle: "Choisis les flèches pour amener le robot jusqu'à l'étoile, puis lance ton programme.", pose: 'eleve-tablette', couleur: Couleurs.sapin, icone: Icons.smart_toy_rounded, seuil: 1, activite: 293),
  Jeu(id: 'capteurs-robot', titre: "Les capteurs du robot", accroche: "Quel capteur choisir ?", regle: "Le robot rencontre une situation : choisis le capteur qui l'aide, de lumière, de contact ou de distance.", pose: 'eleve-tablette', couleur: Couleurs.sapin, icone: Icons.sensors_rounded, seuil: 1, activite: 294),
  Jeu(id: 'puzzle-images', titre: "Le puzzle des images", accroche: "Refais l'image !", regle: "Touche deux carrés pour les échanger, jusqu'à refaire l'image du modèle. La dernière est faite de gros points de couleur, comme la voit un ordinateur.", pose: 'eleve-tablette', couleur: Couleurs.sapin, icone: Icons.extension_rounded, seuil: 1, activite: 296),
  Jeu(id: 'mercado-comida', titre: "El mercado", accroche: "Me gusta… au marché !", regle: "Un animal te dit en espagnol l'aliment qu'il aime. Touche la bonne caisse pour le mettre dans son panier.", pose: 'tableau', couleur: Couleurs.rouge, icone: Icons.shopping_basket_rounded, seuil: 1, activite: 190),
  Jeu(id: 'jardinier-plante', titre: "Le petit jardinier", accroche: "Fais pousser ta plante", regle: "Regarde bien ta plante et lis l'indice. Touche ce qui lui manque pour grandir : de l'eau, de la lumière, de la chaleur ou de l'engrais.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.local_florist_rounded, seuil: 1, activite: 199),
  Jeu(id: 'metamorphose', titre: "La métamorphose", accroche: "De l'œuf au papillon !", regle: "Touche les étapes de la vie du papillon, puis de la grenouille, dans le bon ordre. Attention à l'intrus !", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.bug_report_rounded, seuil: 1, activite: 205),
  Jeu(id: 'voyage-pomme', titre: "Le voyage de la pomme", accroche: "De la bouche au sang !", regle: "Aide la pomme à voyager dans le tube digestif. Choisis où elle va, puis ce qui se passe dans chaque organe.", pose: 'eleve-livre', couleur: Couleurs.vert, icone: Icons.restaurant_rounded, seuil: 1, activite: 208),
  Jeu(id: 'tri-dechets', titre: "Le centre de tri", accroche: "Chaque déchet dans son bac !", regle: "Des déchets arrivent sur le tapis. Choisis le bon bac : verre, emballages et papiers, compost ou le reste.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.recycling_rounded, seuil: 1, activite: 236),
  Jeu(id: 'appel-112', titre: "J'appelle le 112", accroche: "Protéger, alerter, secourir", regle: "Imagine : au parc, Mamie ne se sent pas bien. Choisis le bon réflexe à chaque étape avec les gros boutons.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.phone_in_talk_rounded, seuil: 1, activite: 254),
  Jeu(id: 'atelier-formes', titre: "L'atelier des formes", accroche: "Peins avec lignes et formes", regle: "Écoute Riko décrire un tableau. Touche la bonne ligne ou la bonne forme pour la peindre sur la toile.", pose: 'tableau', couleur: Couleurs.or, icone: Icons.palette_rounded, seuil: 1, activite: 260),
  Jeu(id: 'rampe-inclinee', titre: "La rampe", accroche: "Monte la caisse sur le quai", regle: "Une caisse doit monter sur le quai. Choisis la bonne rampe avec les boutons, puis regarde l'effort sur la jauge.", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.construction_rounded, seuil: 1, activite: 291),
  Jeu(id: 'paquets-de-dix', titre: "Les paquets de dix", accroche: "Range les pommes par dix", regle: "Range les pommes par paquets de dix dans les paniers. Puis choisis le nombre de pommes : les paniers sont les dizaines, les pommes seules sont les unités.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.calculate_rounded, seuil: 1, activite: 128),
  Jeu(id: 'marche-monnaie', titre: "Le marché de Riko", accroche: "Paye le prix juste en euros", regle: "Touche les pièces et les billets pour payer le prix juste. À la fin, c'est toi qui rends la monnaie aux clients !", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.euro_rounded, seuil: 1, activite: 135),
  Jeu(id: 'fusee-tables', titre: "La fusée des tables", accroche: "Remplis le réservoir !", regle: "Lis la multiplication et touche le bon résultat parmi les trois. Chaque bonne réponse remplit le réservoir de la fusée !", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.rocket_launch_rounded, seuil: 1, activite: 139),
  Jeu(id: 'pizzeria-fractions', titre: "La pizzeria des fractions", accroche: "Sers la bonne part !", regle: "Un animal commande une fraction de pizza. Touche les parts pour la servir, puis appuie sur Servir.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.local_pizza_rounded, seuil: 1, activite: 141),
  Jeu(id: 'balance-kilos', titre: "La balance du marché", accroche: "Équilibre les plateaux !", regle: "Un produit du marché est posé sur un plateau. Touche les masses 100 g, 200 g, 500 g ou 1 kg pour que la balance soit en équilibre.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.scale_rounded, seuil: 1, activite: 145),
  Jeu(id: 'horloge-village', titre: "L'horloge du village", accroche: "Règle les aiguilles !", regle: "Riko dit une heure. Tourne la petite aiguille avec les boutons bleus et la grande avec le bouton orange, puis valide !", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.schedule_rounded, seuil: 1, activite: 146),
  Jeu(id: 'diagramme-foret', titre: "Le diagramme de la forêt", accroche: "Monte les barres des votes", regle: "Lis le tableau des votes et touche la bonne hauteur pour chaque barre. Ensuite, lis le diagramme pour répondre à la question.", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.bar_chart_rounded, seuil: 1, activite: 151),
  Jeu(id: 'miroir-magique', titre: "Le miroir magique", accroche: "Complète l'autre moitié !", regle: "Une moitié du dessin est déjà coloriée. Touche les cases de l'autre côté de l'axe, à la même distance, pour compléter la figure.", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.flip_rounded, seuil: 1, activite: 155),
  Jeu(id: 'roue-hasard', titre: "La roue du hasard", accroche: "Impossible, possible, certain", regle: "Avant que la roue tourne, dis si une couleur est impossible, possible ou certaine, ou laquelle a le plus de chances. Seules tes bonnes réponses comptent.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.pie_chart_rounded, seuil: 1, activite: 161),
  Jeu(id: 'potager-aires', titre: "Le potager de Riko", accroche: "Aire et clôture du potager", regle: "Touche un carreau pour agrandir le potager jusqu'au bon nombre de carreaux, puis valide. Ensuite, compte les morceaux de clôture qui font le tour.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.grid_on_rounded, seuil: 1, activite: 164),
  Jeu(id: 'ville-campagne', titre: "Ville, village, campagne ?", accroche: "Range chaque paysage !", regle: "Un élément arrive sur le socle : un immeuble, un champ, une ferme… Touche Ville, Village ou Campagne pour le ranger dans le bon paysage.", pose: 'eleve-marche', couleur: Couleurs.vert, icone: Icons.location_city_rounded, seuil: 1, activite: 303),
  Jeu(id: 'champ-assiette', titre: "Du champ à l'assiette", accroche: "Le grand voyage du pain", regle: "Remets dans l'ordre le voyage de chaque aliment. Touche les étapes, de la première à la dernière.", pose: 'tableau', couleur: Couleurs.vert, icone: Icons.agriculture_rounded, seuil: 1, activite: 312),
  Jeu(id: 'theatre-ombres', titre: "Le théâtre d'ombres", accroche: "Fais grandir les ombres !", regle: "Approche ou éloigne la lampe pour que l'ombre remplisse juste le cadre orange. Quand c'est bon, appuie sur Valider.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.lightbulb_rounded, seuil: 1, activite: 324),
  Jeu(id: 'station-meteo', titre: "La station météo", accroche: "Relève la météo du jour", regle: "Choisis le bon instrument : thermomètre, pluviomètre ou girouette. Puis lis bien la mesure !", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.thermostat_rounded, seuil: 1, activite: 326),
  Jeu(id: 'voyage-planetes', titre: "Voyage dans l'espace", accroche: "Range les huit planètes", regle: "Range les huit planètes, de la plus proche à la plus éloignée du Soleil : touche le nom de la bonne planète. Attention, les tailles et les distances ne sont pas à l'échelle.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.rocket_launch_rounded, seuil: 1, activite: 327),
  Jeu(id: 'alerte-volcan', titre: "Alerte volcan", accroche: "Le volcan se réveille !", regle: "Le volcan fume ! Écoute Riko, puis touche la bonne réponse : ce qu'est une éruption, et les bons gestes pour rester à l'abri.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.volcano_rounded, seuil: 1, activite: 332),
  Jeu(id: 'petit-paleontologue', titre: "Le petit paléontologue", accroche: "Frotte le sable, trouve !", regle: "Frotte le sable avec ton doigt pour découvrir un fossile caché. Ensuite, touche son nom : ammonite, feuille, empreinte, coquillage, dent ou os.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.terrain_rounded, seuil: 1, activite: 334),
  Jeu(id: 'gym-renardeau', titre: "La gym de Riko", accroche: "Retiens sa danse !", regle: "Regarde bien l'enchaînement de Riko. Ensuite, touche les mouvements dans le même ordre.", pose: 'applaudit', couleur: Couleurs.rouge, icone: Icons.sports_gymnastics_rounded, seuil: 1, activite: 340),
  Jeu(id: 'oeil-machine', titre: "L'œil de la machine", accroche: "Devine avec peu d'indices", regle: "Un objet est caché derrière des cases qui s'ouvrent une à une. Devine-le le plus tôt possible en touchant le bon bouton !", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.visibility_rounded, seuil: 1, activite: 5),
  Jeu(id: 'trois-sources', titre: "Le détective des sources", accroche: "Vérifie avec 3 sources", regle: "Une IA te dit quelque chose. Touche le livre, la maîtresse et le site pour les interroger, puis choisis : confirmé, faux ou à vérifier.", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.fact_check_rounded, seuil: 1, activite: 9),
  Jeu(id: 'coffre-secrets', titre: "Le coffre aux secrets", accroche: "Garde tes secrets au coffre", regle: "Une carte arrive : si c'est un secret, mets-la au coffre. Sinon, laisse-la dehors.", pose: 'eleve-tablette', couleur: Couleurs.orange, icone: Icons.lock_rounded, seuil: 1, activite: 10),
  Jeu(id: 'ronde-des-mois', titre: "La ronde des mois", accroche: "Les 12 mois dans l'ordre", regle: "Remets les mois qui manquent à leur place, dans l'ordre. Ensuite, trouve le mois juste avant ou juste après.", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.calendar_month_rounded, seuil: 1, activite: 43),
  Jeu(id: 'mosaique-romaine', titre: "La mosaïque romaine", accroche: "Pose les bons carreaux", regle: "Complète les motifs : choisis la couleur du carreau qui manque, le motif est pareil des deux côtés. Entre deux motifs, réponds à une question sur la vie à Rome.", pose: 'tableau', couleur: Couleurs.rouge, icone: Icons.account_balance_rounded, seuil: 1, activite: 50),
  Jeu(id: 'colonnes-romaines', titre: "Les colonnes romaines", accroche: "Écris les siècles en romain", regle: "Riko te donne un siècle. Pose les blocs I, V et X pour l'écrire en chiffres romains, puis touche Valider.", pose: 'tableau', couleur: Couleurs.rouge, icone: Icons.account_balance_rounded, seuil: 1, activite: 69),
  Jeu(id: 'pyramide-pharaon', titre: "La pyramide du pharaon", accroche: "Bâtis-la bloc par bloc !", regle: "Écoute la question sur l'Égypte et touche la bonne réponse. Chaque bonne réponse pose un bloc de la pyramide.", pose: 'eleve-livre', couleur: Couleurs.rouge, icone: Icons.account_balance_rounded, seuil: 1, activite: 73),
  Jeu(id: 'wolf-time', titre: "What's the time, Mr Wolf?", accroche: "Écoute l'heure du loup", regle: "Le loup dit une heure en anglais. Touche l'horloge qui montre cette heure, et Riko avance d'un pas !", pose: 'eleve-marche', couleur: Couleurs.violet, icone: Icons.schedule_rounded, seuil: 1, activite: 87),
  Jeu(id: 'city-walk', titre: "Where is the museum?", accroche: "Guide Riko en ville", regle: "Écoute : turn left, turn right ou go straight ahead. Touche la bonne flèche pour guider Riko jusqu'au musée.", pose: 'eleve-marche', couleur: Couleurs.violet, icone: Icons.directions_walk_rounded, seuil: 1, activite: 96),
  Jeu(id: 'chantier-phrase', titre: "Le chantier de la phrase", accroche: "Remets les mots en ordre", regle: "Touche les briques dans le bon ordre pour construire une phrase. Le mot avec la majuscule va au début, le point à la fin.", pose: 'tableau', couleur: Couleurs.orange, icone: Icons.construction_rounded, seuil: 1, activite: 102),
  Jeu(id: 'pont-contraires', titre: "Le pont des contraires", accroche: "Trouve le mot inverse !", regle: "Un mot est écrit sur le panneau de la rive. Touche la planche qui porte son contraire pour construire le pont.", pose: 'lecture', couleur: Couleurs.orange, icone: Icons.swap_horiz_rounded, seuil: 1, activite: 104),
  Jeu(id: 'aimants-sujet', titre: "Les aimants du verbe", accroche: "Attrape verbe et sujet !", regle: "Lis la phrase. Avec l'aimant, attrape d'abord le verbe, puis son sujet : demande-toi « Qui est-ce qui… ? ».", pose: 'tableau', couleur: Couleurs.orange, icone: Icons.spellcheck_rounded, seuil: 1, activite: 108),
  Jeu(id: 'gare-des-temps', titre: "La gare des temps", accroche: "Passé, présent ou futur ?", regle: "Un train arrive avec une phrase. Regarde le verbe et envoie le train au bon quai : Hier, Aujourd'hui ou Demain.", pose: 'tableau', couleur: Couleurs.orange, icone: Icons.train_rounded, seuil: 1, activite: 114),
  Jeu(id: 'facteur-quartier', titre: "Le facteur du quartier", accroche: "Livre les lettres !", regle: "Aide Riko à porter la lettre jusqu'au bon bâtiment. À chaque carrefour, choisis : à gauche, tout droit ou à droite.", pose: 'eleve-marche', couleur: Couleurs.vert, icone: Icons.local_post_office_rounded, seuil: 1, activite: 298),
  Jeu(id: 'enquete-foret', titre: "L'enquête de la forêt", accroche: "Qui a mangé le goûter ?", regle: "Un goûter a disparu ! À chaque indice, touche les animaux qui ne vont pas avec l'indice, jusqu'à ce qu'il n'en reste qu'un.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.search_rounded, seuil: 1, activite: 349),
  Jeu(id: 'sudoku-fruits', titre: "Le sudoku des fruits", accroche: "Un fruit par ligne !", regle: "Chaque fruit va une seule fois dans chaque ligne, chaque colonne et chaque carré. Trouve le fruit caché sous le point d'interrogation.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.grid_view_rounded, seuil: 1, activite: 350),
  Jeu(id: 'derniere-etoile', titre: "La dernière étoile", accroche: "Prends la dernière étoile !", regle: "Chacun ton tour, prends 1, 2 ou 3 étoiles. Celui qui prend la dernière étoile gagne !", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.lightbulb_rounded, seuil: 1, activite: 351),
  Jeu(id: 'chemin-cavalier', titre: "Le chemin du cavalier", accroche: "Saute en L sur les étoiles", regle: "Touche une case orange pour faire sauter le cavalier en L. Ramasse toutes les étoiles en le moins de sauts possible !", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.extension_rounded, seuil: 1, activite: 354),
  Jeu(id: 'echec-et-mat', titre: "Échec et mat !", accroche: "Trouve le coup gagnant", regle: "Les blancs jouent. Touche une pièce blanche, puis la case où elle va, pour mettre le roi noir échec et mat.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.grid_on_rounded, seuil: 1, activite: 355),
  Jeu(id: 'phare-attention', titre: "Le phare de l'attention", accroche: "Éclaire seulement la cible", regle: "Touche seulement ce que Riko demande et laisse passer tout le reste. Attention : à mi-partie, la consigne change !", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.lightbulb_rounded, seuil: 1, activite: 357),
  Jeu(id: 'palais-memoire', titre: "Le palais de la mémoire", accroche: "Range, cache, retrouve !", regle: "Regarde où Riko range les objets dans la maison. Quand elle est fermée, dis de mémoire où est chacun, puis vérifie !", pose: 'reflechit', couleur: Couleurs.sapin, icone: Icons.psychology_rounded, seuil: 1, activite: 358),
  Jeu(id: 'jardin-revisions', titre: "Le jardin des révisions", accroche: "Arrose un peu chaque jour", regle: "Chaque plante est une question : place ses arrosages sur les jours de la semaine, puis touche Arroser. Un peu chaque jour, sur des jours différents, la fait fleurir !", pose: 'eleve-livre', couleur: Couleurs.sapin, icone: Icons.local_florist_rounded, seuil: 1, activite: 359),
  Jeu(id: 'cartable-demain', titre: "Le cartable de demain", accroche: "Prends ce qu'il faut !", regle: "Regarde l'emploi du temps de demain et touche les affaires à mettre dans le cartable. Laisse le reste, puis appuie sur « C'est prêt ».", pose: 'cartable', couleur: Couleurs.sapin, icone: Icons.backpack_rounded, seuil: 1, activite: 362),
  Jeu(id: 'consigne-piege', titre: "La bonne consigne", accroche: "Lis bien, puis agis !", regle: "Écoute et lis la consigne en entier. Choisis l'action en bas, entoure ou souligne, puis touche le bon solide, dans l'ordre demandé.", pose: 'lecture', couleur: Couleurs.sapin, icone: Icons.fact_check_rounded, seuil: 1, activite: 364),
  Jeu(id: 'traverse-renardeau', titre: "Traverse avec Riko", accroche: "Les bons gestes dans l'ordre", regle: "Au passage piéton, choisis les bons gestes, un par un, dans l'ordre. Papi Mouton, l'adulte, traverse avec toi.", pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.directions_walk_rounded, seuil: 1, activite: 367),
  Jeu(id: 'permis-velo', titre: "Le permis vélo", accroche: "Casque, freins… et en route", regle: "Écoute l'indice et choisis le bon équipement pour ton vélo. Ensuite, sur la piste, choisis ce qu'il faut faire au feu, au stop et pour tourner.", pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.pedal_bike_rounded, seuil: 1, activite: 369),
  Jeu(id: 'perdu-trouve', titre: "Si je suis perdu", accroche: "Les bons réflexes au parc", regle: "Au parc, Riko ne voit plus son adulte. Aide-le : à chaque situation, choisis le bon réflexe.", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.family_restroom_rounded, seuil: 1, activite: 371),
  Jeu(id: 'maison-dangers', titre: "La maison sans danger", accroche: "Repère ce qui peut brûler", regle: "Dans la cuisine, touche ce qui n'est pas sûr. Puis choisis le bon geste, fait par un adulte.", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.kitchen_rounded, seuil: 1, activite: 372),
  Jeu(id: 'numeros-urgence', titre: "Le bon numéro", accroche: "15, 17, 18 ou 112 ?", regle: "Écoute la situation, puis touche le bon numéro d'urgence. Le 112 marche pour toute urgence grave.", pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.phone_in_talk_rounded, seuil: 1, activite: 376),
  Jeu(id: 'besoin-envie', titre: "Besoin ou envie ?", accroche: "Range les cartes !", regle: "Une carte arrive : est-ce un besoin ou une envie ? Touche le bon bac, et réfléchis bien, parfois ça dépend !", pose: 'reflechit', couleur: Couleurs.or, icone: Icons.savings_rounded, seuil: 1, activite: 377),
  Jeu(id: 'juste-prix', titre: "Le meilleur prix", accroche: "Qui vend le moins cher ?", regle: "Deux stands vendent la même chose. Touche le stand le moins cher, et attention à la quantité !", pose: 'reflechit', couleur: Couleurs.or, icone: Icons.euro_rounded, seuil: 1, activite: 379),
  Jeu(id: 'tirelire-projet', titre: "La tirelire du projet", accroche: "Épargne pour un cerf-volant", regle: "Chaque semaine, tu reçois 2 € pour de faux : garde-les ou dépense 1 € pour une petite envie. Puis calcule ce qu'il y a dans la tirelire !", pose: 'reflechit', couleur: Couleurs.or, icone: Icons.savings_rounded, seuil: 1, activite: 381),
  Jeu(id: 'detective-pub', titre: "Le détective des pubs", accroche: "Repère les astuces des pubs", regle: "Regarde chaque affiche : est-ce une publicité ou une information ? Si c'est une pub, trouve l'astuce qui donne envie d'acheter.", pose: 'reflechit', couleur: Couleurs.or, icone: Icons.campaign_rounded, seuil: 1, activite: 382),
  Jeu(id: 'kermesse-ecole', titre: "La kermesse de l'école", accroche: "Tiens le stand de gâteaux !", regle: "Tu tiens le stand de gâteaux de ta classe. Calcule les dépenses, fixe un prix juste, rends la monnaie et compte ce qui reste pour la sortie.", pose: 'eleve-tablette', couleur: Couleurs.or, icone: Icons.storefront_rounded, seuil: 1, activite: 386),
  Jeu(id: 'labo-saveurs', titre: "Le labo des saveurs", accroche: "Sucré, salé, acide, amer", regle: "Un aliment apparaît sur le plateau du labo. Touche sa saveur principale : sucré, salé, acide ou amer.", pose: 'reflechit', couleur: Couleurs.rouge, icone: Icons.restaurant_rounded, seuil: 1, activite: 387),
  Jeu(id: 'marche-saisons', titre: "Le marché des saisons", accroche: "Range fruits et légumes", regle: "Range chaque fruit ou légume dans le panier de sa saison : printemps, été, automne ou hiver. Touche le bon panier ou le bouton de la saison.", pose: 'reflechit', couleur: Couleurs.rouge, icone: Icons.shopping_basket_rounded, seuil: 1, activite: 388),
  Jeu(id: 'recette-ordre', titre: "La recette en ordre", accroche: "Remets les étapes en ordre", regle: "Lis la recette avec Riko, puis touche les étapes dans le bon ordre. Le couteau, le four et le feu, c'est toujours avec un adulte.", pose: 'lecture', couleur: Couleurs.rouge, icone: Icons.restaurant_menu_rounded, seuil: 1, activite: 392),
  Jeu(id: 'frigo-malin', titre: "Le frigo malin", accroche: "Lis les dates du frigo !", regle: "Regarde les étiquettes du frigo et choisis ce qu'on mange en premier. Ensuite, trouve un plat pour les restes.", pose: 'famille', couleur: Couleurs.rouge, icone: Icons.kitchen_rounded, seuil: 1, activite: 395),
  Jeu(id: 'conte-en-ordre', titre: "Le conte en ordre", accroche: "Remets l'histoire en ordre", regle: "Touche le tableau qui vient ensuite pour remettre le conte en ordre dans le grand livre. Les petits mots « un jour », « alors », « enfin » t'aident, et Riko lit les tableaux si tu le touches.", pose: 'lecture', couleur: Couleurs.bleu, icone: Icons.auto_stories_rounded, seuil: 1, activite: 397),
  Jeu(id: 'qui-dans-conte', titre: "Qui est-ce dans le conte ?", accroche: "Les contes de Perrault", regle: "Écoute l'indice et touche le bon objet. Puis choisis le titre du conte de Perrault.", pose: 'lecture', couleur: Couleurs.bleu, icone: Icons.auto_stories_rounded, seuil: 1, activite: 398),
  Jeu(id: 'morale-fable', titre: "La morale de la fable", accroche: "Trouve la leçon cachée !", regle: "Écoute la fable jouée par les animaux. Touche le panneau qui donne sa morale, la leçon à retenir.", pose: 'lecture', couleur: Couleurs.bleu, icone: Icons.auto_stories_rounded, seuil: 1, activite: 399),
  Jeu(id: 'labyrinthe-minotaure', titre: "Le fil d'Ariane", accroche: "Guide Thésée au labyrinthe", regle: "Touche les flèches pour guider Thésée jusqu'à l'étoile, au centre du labyrinthe. Réponds à la question, puis suis le fil rouge pour ressortir.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.auto_stories_rounded, seuil: 1, activite: 403),
  Jeu(id: 'grand-forum-metiers', titre: "Le forum des métiers", accroche: "Appelle le bon métier !", regle: "Un problème arrive : touche le panneau du métier qui peut aider. À la fin, trouve le bon numéro d'urgence.", pose: 'famille', couleur: Couleurs.bleu, icone: Icons.health_and_safety_rounded, seuil: 1, activite: 404),
  Jeu(id: 'karaoke', titre: "Le karaoké de la forêt", accroche: "Chante en rythme !", regle: "Choisis une chanson, chante, et touche le bouton à chaque syllabe qui s'allume.", pose: 'applaudit', couleur: Couleurs.violet, icone: Icons.mic_external_on_rounded, seuil: 1, activite: 595),
  Jeu(id: 'fabrique-chanson', titre: "La fabrique à chansons", accroche: "Écris ta chanson !", regle: "Crée une chanson, une comptine ou une histoire animée, avec les images des cartes. Choisis tes personnages, puis regarde-les jouer !", pose: 'dictee', couleur: Couleurs.orange, icone: Icons.lyrics_rounded, seuil: 1, activite: 613),
  Jeu(id: 'studio-boucles', titre: "Le studio des boucles", accroche: "Compose un morceau !", regle: "Empile des boucles de batterie, de basse, d'accords et de mélodie pour créer ton morceau.", pose: 'eleve-tablette', couleur: Couleurs.encre, icone: Icons.equalizer_rounded, seuil: 1, activite: 627),
  Jeu(id: 'piano-magique', titre: "Le piano magique", accroche: "Suis les notes !", regle: "Les notes descendent vers les touches. Joue celle du bas, à ton rythme.", pose: 'applaudit', couleur: Couleurs.bleu, icone: Icons.piano_rounded, seuil: 1, activite: 602),
  Jeu(id: 'guitare-feu-camp', titre: "La guitare du feu de camp", accroche: "Gratte le bon accord !", regle: "Choisis l'accord demandé, puis gratte les cordes pour accompagner la chanson.", pose: 'applaudit', couleur: Couleurs.orange, icone: Icons.music_note_rounded, seuil: 1, activite: 606),
  Jeu(id: 'flute-charmeur', titre: "La flûte enchantée des bois", accroche: "Bouche les bons trous !", regle: "Bouche les trous de la flûte, puis souffle pour jouer la note demandée.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.air_rounded, seuil: 1, activite: 605),
  Jeu(id: 'batterie-tonnerre', titre: "La batterie du tonnerre", accroche: "Refais le rythme !", regle: "Écoute les coups de la batterie, puis refais-les dans le même ordre.", pose: 'applaudit', couleur: Couleurs.rouge, icone: Icons.album_rounded, seuil: 1, activite: 604),
  Jeu(id: 'qui-fait-ce-son', titre: "Qui fait ce son ?", accroche: "Ouvre tes oreilles !", regle: "Écoute l'instrument et trouve son nom.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.hearing_rounded, seuil: 1, activite: 599),
  Jeu(id: 'memory-sons', titre: "Le memory des sons", accroche: "Trouve les paires !", regle: "Touche deux cartes. Si elles font le même son, tu as trouvé une paire.", pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.grid_view_rounded, seuil: 1, activite: 594),
  Jeu(id: 'dictee-rythmes', titre: "La dictée de rythmes", accroche: "Écris ce que tu entends !", regle: "Écoute le rythme, puis écris-le avec la noire, les deux croches et le soupir.", pose: 'dictee', couleur: Couleurs.bleu, icone: Icons.queue_music_rounded, seuil: 1, activite: 608),
  Jeu(id: 'escalier-notes', titre: "L'escalier des notes", accroche: "Ça monte ou ça descend ?", regle: "Écoute les notes : montent-elles ou descendent-elles ? Puis pose-les sur la portée.", pose: 'eleve-marche', couleur: Couleurs.vert, icone: Icons.stairs_rounded, seuil: 1, activite: 609),
  Jeu(id: 'xylophone-couleurs', titre: "Le xylophone des couleurs", accroche: "Répète la mélodie !", regle: "Écoute la mélodie et répète-la. Elle grandit d'une note à chaque tour.", pose: 'applaudit', couleur: Couleurs.orange, icone: Icons.view_week_rounded, seuil: 1, activite: 601),
  Jeu(id: 'tour-monde-musiques', titre: "Le tour du monde des musiques", accroche: "D'où vient ce son ?", regle: "Écoute chaque instrument et trouve le continent d'où il vient.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.travel_explore_rounded, seuil: 1, activite: 611),
  Jeu(id: 'musique-humeur', titre: "La musique et l'humeur", accroche: "Fais la musique du film !", regle: "Choisis la musique qui va avec chaque scène, puis règle sa vitesse et sa force.", pose: 'reflechit', couleur: Couleurs.rouge, icone: Icons.theater_comedy_rounded, seuil: 1, activite: 620),
  Jeu(id: 'proprietes-angles', titre: "Le rapporteur du pirate", accroche: "Vise le trésor !", regle: "Lis l'angle sur le rapporteur, ou règle le trait orange pour viser le trésor.", pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.architecture_rounded, seuil: 1, activite: 468),
  Jeu(id: 'marche-pourcentages', titre: "Le marché des pourcentages", accroche: "10, 25 ou 50 % ?", regle: "Coupe la barre en parts égales, puis calcule pour servir chaque client.", pose: 'eleve-marche', couleur: Couleurs.vert, icone: Icons.percent_rounded, seuil: 1, activite: 466),
  Jeu(id: 'balance-inconnue', titre: "La balance du nombre mystère", accroche: "Que cache la boîte ?", regle: "Enlève la même chose des deux côtés de la balance pour trouver le nombre caché.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.balance_rounded, seuil: 1, activite: 475),
  Jeu(id: 'theatre-repliques', titre: "Le théâtre des répliques", accroche: "Qui parle ?", regle: "Rends chaque réplique à son personnage, et repère les didascalies.", pose: 'lecture', couleur: Couleurs.rouge, icone: Icons.theater_comedy_rounded, seuil: 1, activite: 432),
  Jeu(id: 'microscope-cellules', titre: "Le microscope des cellules", accroche: "Regarde de tout près !", regle: "Tourne la vis pour avoir une image nette, puis reconnais ce que tu observes.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.biotech_rounded, seuil: 1, activite: 505),
  Jeu(id: 'abeille-pollen', titre: "L'abeille au travail", accroche: "De la fleur au fruit !", regle: "Prends le pollen d'une fleur et dépose-le sur une autre fleur de la même sorte.", pose: 'applaudit', couleur: Couleurs.orange, icone: Icons.emoji_nature_rounded, seuil: 1, activite: 507),
  Jeu(id: 'colonne-liquides', titre: "La colonne des liquides", accroche: "Lequel va au fond ?", regle: "Compare 100 millilitres de chaque liquide, puis verse du plus lourd au plus léger.", pose: 'reflechit', couleur: Couleurs.bleu, icone: Icons.science_rounded, seuil: 1, activite: 520),
  Jeu(id: 'metropole-batisseur', titre: "Bâtis ta métropole", accroche: "Construis la ville !", regle: "Place les logements, le tram, l'école et le parc pour que chacun vive bien.", pose: 'eleve-tablette', couleur: Couleurs.violet, icone: Icons.location_city_rounded, seuil: 1, activite: 534),
  Jeu(id: 'eau-robinet', titre: "Le voyage de l'eau du robinet", accroche: "De la nature au verre !", regle: "Remets les étapes du voyage de l'eau dans l'ordre, puis trouve les fuites.", pose: 'eleve-livre', couleur: Couleurs.bleu, icone: Icons.water_drop_rounded, seuil: 1, activite: 529),
  Jeu(id: 'assemblee-delegues', titre: "Le conseil des délégués", accroche: "Décide pour tous !", regle: "Écoute chaque demande, puis choisis la décision qui est bonne pour tous.", pose: 'famille', couleur: Couleurs.orange, icone: Icons.how_to_vote_rounded, seuil: 1, activite: 560),
  Jeu(id: 'terre-saisons', titre: "La Terre et les saisons", accroche: "Voyage dans l'année !", regle: "Déplace la Terre autour du Soleil pour trouver la bonne saison.", pose: 'eleve-tablette', couleur: Couleurs.violet, icone: Icons.wb_sunny_rounded, seuil: 1, activite: 541),
  Jeu(id: 'mercado-pregunta', titre: "El mercado", accroche: "¡Hola! ¿Qué quieres?", regle: "Demande poliment en espagnol, comprends le prix, puis paie le bon compte.", pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.storefront_rounded, seuil: 1, activite: 485),
  // Le monde et nous
  Jeu(id: 'tour-des-bonjours', titre: "Le tour des bonjours", accroche: "Dix langues, dix bonjours !", regle: "Lis le bonjour, puis touche sa langue. Le globe tourne pour te montrer où on la parle.", pose: 'applaudit', couleur: Couleurs.violet, icone: Icons.waving_hand_rounded, seuil: 1, activite: 633),
  Jeu(id: 'ecritures-du-monde', titre: "Les écritures du monde", accroche: "Fais voler les mots !", regle: "Reconnais l'écriture portée par chaque montgolfière, puis trie les étiquettes.", pose: 'dictee', couleur: Couleurs.bleu, icone: Icons.translate_rounded, seuil: 1, activite: 641),
  Jeu(id: 'pont-de-la-paix', titre: "Le pont de la paix", accroche: "Des mots qui rapprochent", regle: "Lis la dispute, puis choisis la phrase qui apaise. Chaque bonne phrase pose une planche du pont.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.handshake_rounded, seuil: 1, activite: 643),
  Jeu(id: 'valise-du-voyageur', titre: "La valise du voyageur", accroche: "Prépare ton voyage !", regle: "Choisis deux pays. Pour chacun, prends quatre objets utiles, puis trouve les gestes de respect.", pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.luggage_rounded, seuil: 1, activite: 659),
  Jeu(id: 'calendrier-des-fetes', titre: "Le calendrier des fêtes", accroche: "Toute l'année en fête !", regle: "Lis la fête, puis touche son mois ou sa saison. La roue de l'année tourne et la fête prend sa place.", pose: 'applaudit', couleur: Couleurs.violet, icone: Icons.celebration_rounded, seuil: 1, activite: 719),
  Jeu(id: 'course-du-zodiaque', titre: "La course du zodiaque", accroche: "Douze animaux, une rivière !", regle: "Lis l'indice de la légende, puis touche l'animal qui arrive. Aide les douze à traverser la rivière.", pose: 'reflechit', couleur: Couleurs.rouge, icone: Icons.pets_rounded, seuil: 1, activite: 721),
  // L'auto-école : le code de la route des enfants (données dans assets/data/permis.json, scènes dans jeux-src/auto-ecole.js).
  Jeu(id: 'panneaux-route', titre: "Les panneaux de la route", accroche: "Que dit ce panneau ?", regle: "Regarde le panneau, puis touche ce qu'il veut dire. Sa forme et sa couleur t'aident.", pose: 'reflechit', couleur: Couleurs.rouge, icone: Icons.signpost_rounded, seuil: 1, activite: 751),
  Jeu(id: 'conduite-riko', titre: "Riko prend le volant", accroche: "Feu, stop, rond-point !", regle: "Conduis la petite voiture. À chaque situation, choisis le bon geste, puis regarde ce qui se passe.", pose: 'eleve-marche', couleur: Couleurs.bleu, icone: Icons.directions_car_rounded, seuil: 1, activite: 762),
  Jeu(id: 'marques-voitures', titre: "Les marques de voitures", accroche: "Quel est ce logo ?", regle: "Regarde le logo de la voiture, puis touche le nom de sa marque.", pose: 'applaudit', couleur: Couleurs.vert, icone: Icons.time_to_leave_rounded, seuil: 1, activite: 763),
  Jeu(id: 'permis-riko', titre: "Le permis de Riko", accroche: "Vingt questions, comme au vrai code", regle: "Réponds aux vingt questions du code. La correction arrive à la fin. Avec dix-sept bonnes réponses, tu as ton permis !", pose: 'dictee', couleur: Couleurs.violet, icone: Icons.badge_rounded, seuil: 1, activite: 765),
];

/// Le jeu de chaque leçon (numéro → jeu) : le sien s'il y en a un ; sinon un jeu de son chapitre, à tour de rôle ;
/// sinon le jeu de la même matière dont la leçon est la plus proche. Les premiers chapitres (l'I.A.) se partagent les
/// jeux qui s'ouvrent au fil des activités.
Map<int, Jeu> jeuxDesCours(Contenu contenu) => _jeuxDesCours[contenu] ??= () {
      final parLecon = {for (final j in jeux) if (j.activite != null) j.activite!: j};
      final libres = [for (final j in jeux) if (j.activite == null) j];
      final matiere = {for (final c in contenu.chapitres) c.n: c.matiere};
      final r = <int, Jeu>{};
      for (final c in contenu.chapitres) {
        final lecons = contenu.duChapitre(c.n);
        final siens = [for (final a in lecons) ?parLecon[a.num]];
        final voisins = [for (final a in contenu.activites) if (matiere[a.chap] == c.matiere && parLecon.containsKey(a.num)) a];
        var tour = 0;
        for (final a in lecons) {
          final Jeu j;
          if (parLecon[a.num] != null) {
            j = parLecon[a.num]!;
          } else if (siens.isNotEmpty && c.matiere != null && c.matiere != 'ia') { // les leçons d'IA gardent leurs jeux, sauf celles qui ont le leur
            j = siens[tour++ % siens.length];
          } else if (c.matiere == null || c.matiere == 'ia' || voisins.isEmpty) {
            j = libres[(a.num - 1) % libres.length];
          } else {
            j = parLecon[voisins.reduce((x, y) => (x.num - a.num).abs() <= (y.num - a.num).abs() ? x : y).num]!;
          }
          r[a.num] = j;
        }
      }
      return r;
    }();
final _jeuxDesCours = Expando<Map<int, Jeu>>();

/// Les leçons qui proposent ce jeu, la sienne comprise.
List<Activite> leconsDuJeu(Jeu j, Contenu contenu) {
  final parLecon = jeuxDesCours(contenu);
  return [for (final a in contenu.activites) if (a.num == j.activite || parLecon[a.num] == j) a];
}

/// Les jeux d'une classe : ceux que ses leçons ouvrent.
Set<Jeu> jeuxDeLaClasse(int age, Contenu contenu) => {
      for (final j in jeux)
        if (j.activite != null && leconsDuJeu(j, contenu).any((a) => a.ageMin == age)) j,
    };

extension JeuxOuverts on Progres {
  /// Le jeu est ouvert : par sa leçon, par le nombre d'activités, ou par une autre leçon qui le propose.
  /// Un jeu suit sa leçon : il est dans les classes de toutes les leçons qui le proposent (docs/MODELE-ECONOMIQUE.md). Classe
  /// fermée, jeu fermé, même si la leçon avait été faite.
  bool ouvert(Jeu j, Contenu contenu) =>
      jeuDeSesClasses(j, contenu) &&
      (jeuOuvert(j.seuil, activite: j.activite) || leconsDuJeu(j, contenu).any((a) => faite(a.num) && leconOuverte(a)));

  /// Le jeu est dans une classe ouverte. Les jeux sans leçon s'ouvrent avec le nombre d'activités, dans toutes les classes.
  bool jeuDeSesClasses(Jeu j, Contenu contenu) => accesComplet || j.activite == null || leconsDuJeu(j, contenu).any(leconOuverte);

  /// La leçon qui ouvre le jeu : la sienne, ou celle d'une classe ouverte qui le propose aussi.
  Activite? leconQuiOuvre(Jeu j, Contenu contenu) {
    if (j.activite == null) return null;
    final lecons = leconsDuJeu(j, contenu), sienne = lecons.where((a) => a.num == j.activite).firstOrNull;
    if (sienne == null || leconOuverte(sienne)) return sienne;
    return lecons.where(leconOuverte).firstOrNull ?? sienne;
  }
}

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

/// Les ambiances musicales des jeux (`assets/musique/<ambiance>.mp3`) ; un jeu absent d'ici a la musique calme de réflexion.
const ambiances = {
  'action': {
    'course', 'saut', 'panier', 'fruits', 'kart', 'blocs', 'lucioles', 'train', 'facteur-quartier', 'fusee-tables', 'gym-renardeau',
  },
  'aventure': {
    'globe', 'paysages', 'drapeaux', 'capitales', 'frise', 'grotte', 'voie', 'chateau', 'jardins', 'caravelle', 'doleances', 'machine', 'scribe',
    'oppidum', 'republique', 'election', 'mosaique-romaine', 'colonnes-romaines', 'pyramide-pharaon', 'petit-paleontologue', 'alerte-volcan', 'voyage-planetes', 'grotte-peinte', 'musee-renardeau', 'devise-republique', 'drapeau-tricolore', 'ville-campagne',
  },
  'langues': {
    'pont-anglais', 'montgolfiere-anglais', 'wagons-anglais', 'cuisine-anglais', 'hola-amigos', 'numeros-estrellas', 'colores-lampions', 'granja-espanol',
    'casa-pieces', 'semana-train', 'tiempo-meteo', 'cuerpo-renardeau', 'mercado-comida', 'wolf-time', 'city-walk', 'ronde-des-mois', 'mercado-pregunta',
    'tour-des-bonjours', 'ecritures-du-monde',
  },
  'nature': {
    'saisons', 'vivant-ou-pas', 'graine-plante', 'menu-animaux', 'cycle-poule', 'milieux-animaux', 'squelette-puzzle', 'assiette-equilibree', 'chaine-alimentaire', 'classer-animaux', 'jardinier-plante', 'metamorphose', 'voyage-pomme', 'tri-dechets', 'potager-aires', 'champ-assiette', 'station-meteo', 'cycle-eau', 'glacon-fond', 'thermometre', 'abeille-pollen', 'eau-robinet', 'microscope-cellules',
  },
  'atelier': {
    'tri', 'robot', 'circuit-ampoule', 'trois-etats', 'flotte-coule', 'filtre-eau', 'melange-sucre', 'objet-fonction', 'matieres-objets', 'conducteur-isolant', 'levier-balance', 'engrenages', 'poulie-puits', 'robot-chemin', 'capteurs-robot', 'rampe-inclinee', 'theatre-ombres', 'oeil-machine', 'grue-phrases', 'chantier-phrase', 'primaires-melange', 'atelier-formes', 'balance-kilos', 'horloge-village', 'colonne-liquides',
  },
  'ambiances/ambiance-scene': {'theatre-repliques', 'assemblee-delegues', 'pont-de-la-paix'},
  'ambiances/ambiance-monde': {'metropole-batisseur', 'terre-saisons', 'marche-pourcentages', 'valise-du-voyageur', 'calendrier-des-fetes', 'course-du-zodiaque'},
};

/// Les jeux où il faut écouter des sons : pas de musique.
const jeuxSansMusique = {'rythme-tambour', 'aigu-grave', 'familles-instruments', 'orchestre-chef', 'karaoke', 'fabrique-chanson', 'studio-boucles', 'piano-magique', 'guitare-feu-camp', 'flute-charmeur', 'batterie-tonnerre', 'qui-fait-ce-son', 'memory-sons', 'dictee-rythmes', 'escalier-notes', 'xylophone-couleurs', 'tour-monde-musiques', 'musique-humeur'};

/// La boucle d'un jeu, ou null s'il se joue sans musique.
String? musiqueDuJeu(String id) {
  if (jeuxSansMusique.contains(id)) return null;
  for (final e in ambiances.entries) {
    if (e.value.contains(id)) return 'musique/${e.key}.mp3';
  }
  return 'musique/reflexion.mp3';
}
