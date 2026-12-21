"""Écrit jeux-a-creer.json : 50 jeux 3D (three.js, moteur de jeux-src) pour les 6 nouvelles matières.
Chaque jeu s'ouvre avec la leçon `activite` et suit jeux-src/CONSIGNES.md (modèles 3D officiels seulement)."""
import json

# (id, titre, activite, mécanique : ce que fait l'enfant)
J = {
 "espagnol": [
  ("hola-amigos", "¡Hola, los animales!", 177, "Chaque animal officiel salue (Hola / Adiós / Buenos días) : l'enfant touche le panneau de la bonne traduction."),
  ("numeros-estrellas", "Los números", 179, "Renardeau dit un nombre de 1 à 10 en espagnol (voix du téléphone, es-ES) : l'enfant touche le tas avec autant d'étoiles."),
  ("colores-lampions", "Los colores", 181, "Des lampions s'allument dans une couleur : l'enfant choisit le mot espagnol (rojo, azul, verde, amarillo)."),
  ("granja-espanol", "La granja", 183, "Les animaux de la ferme apparaissent un à un : l'enfant choisit leur nom en espagnol parmi 3 panneaux."),
  ("casa-pieces", "Mi casa", 184, "Renardeau doit ranger des objets animés (lit, table, tasse, lampe) dans la bonne pièce nommée en espagnol."),
  ("semana-train", "El tren de la semana", 187, "Un train de wagons à remettre dans l'ordre des jours en espagnol."),
  ("tiempo-meteo", "¿Qué tiempo hace?", 189, "Un décor change (soleil, nuage, pluie, neige) : l'enfant choisit la phrase espagnole de la météo."),
  ("cuerpo-renardeau", "El cuerpo", 194, "Renardeau montre une partie du corps (tête, bras, jambes, pieds) : l'enfant touche le mot espagnol."),
 ],
 "biologie": [
  ("vivant-ou-pas", "Vivant ou pas ?", 197, "Des éléments défilent (animaux, fleur, arbre, robot, voiture, crayon) : l'enfant les classe dans 2 paniers : vivant / non vivant."),
  ("graine-plante", "De la graine à la fleur", 200, "Remettre dans l'ordre les étapes de croissance d'une plante (graine, pousse, plante, fleur) dessinées en code."),
  ("menu-animaux", "Le menu des animaux", 202, "Chaque animal a faim : herbe, viande ou graines ? L'enfant donne le bon repas (herbivore, carnivore, granivore)."),
  ("cycle-poule", "De l'œuf au poussin", 204, "Remettre dans l'ordre : œuf, poussin, poule ; puis repérer qui naît d'un œuf parmi les animaux officiels."),
  ("milieux-animaux", "Chacun chez soi", 206, "Placer chaque animal dans son milieu (pré, mare, forêt) dessiné en code."),
  ("squelette-puzzle", "Le puzzle du squelette", 207, "Un squelette en formes simples à compléter : crâne, côtes, bras, jambes, au bon endroit."),
  ("assiette-equilibree", "L'assiette équilibrée", 210, "Remplir une assiette équilibrée avec les aliments animés (pain, fruits, légumes, chocolat avec modération)."),
  ("chaine-alimentaire", "Qui mange qui ?", 212, "Relier dans l'ordre une chaîne alimentaire : plante → mouton → loup ; plusieurs manches."),
  ("classer-animaux", "Plumes, poils ou écailles ?", 213, "Trier les animaux officiels selon ce qu'ils ont : plumes, poils, carapace."),
 ],
 "chimie": [
  ("trois-etats", "Solide, liquide, gaz", 217, "Des objets et substances apparaissent : l'enfant les range en 3 bocaux (solide, liquide, gaz)."),
  ("glacon-fond", "Le glaçon voyageur", 218, "Faire passer un glaçon (dessiné en code) au chaud ou au froid pour obtenir glace, eau ou vapeur demandée."),
  ("flotte-coule", "Ça flotte ou ça coule ?", 221, "Lâcher des objets (bois, clé, plume, bille, pomme) dans un bassin : prédire puis voir."),
  ("filtre-eau", "L'eau propre", 224, "Construire un filtre en empilant sable, cailloux, coton dans le bon ordre pour rendre l'eau claire."),
  ("melange-sucre", "Où est passé le sucre ?", 223, "Choisir ce qui se dissout dans l'eau (sucre, sel) et ce qui ne se dissout pas (sable, bille)."),
  ("thermometre", "Le thermomètre", 227, "Lire un grand thermomètre en code : l'enfant fait monter la colonne à la température demandée."),
  ("cycle-eau", "Le voyage de la goutte", 230, "Suivre la goutte : mer → évaporation → nuage → pluie → rivière, en touchant l'étape suivante."),
  ("pictogrammes", "Danger ou pas danger ?", 235, "Associer des pictogrammes (dessinés en code) à leur signification ; repérer les produits à ne pas toucher."),
 ],
 "emc": [
  ("emotions-amis", "La météo des émotions", 237, "Un animal ami montre une émotion (Bravo, Oups, FouRire…) avec une situation dite : l'enfant choisit l'émotion."),
  ("regles-classe", "Les règles de la classe", 239, "Vrai ou faux en passant par la bonne porte : des comportements en classe sont-ils respectueux ?"),
  ("devise-republique", "Liberté, Égalité, Fraternité", 242, "Reconstituer la devise et associer chaque mot à une situation simple."),
  ("drapeau-tricolore", "Le drapeau", 243, "Peindre le drapeau français dans le bon ordre (bleu, blanc, rouge) puis reconnaître Marianne et le 14 Juillet par questions."),
  ("cooperer-pont", "Le pont de la coopération", 247, "Plusieurs animaux doivent porter des planches ensemble : l'enfant choisit qui aide qui pour finir le pont."),
  ("vote-classe", "On vote !", 249, "Les animaux votent pour une sortie : compter les bulletins dans l'urne et trouver la majorité."),
  ("non-harcelement", "Je réagis", 250, "Des situations courtes : l'enfant choisit la bonne réaction (en parler à un adulte, aider, ne pas se moquer)."),
  ("ecrans-malins", "Les écrans malins", 255, "Choisir les bons réflexes avec les écrans : demander à un adulte, ne pas donner son adresse, faire des pauses."),
 ],
 "art": [
  ("primaires-melange", "Le mélange des couleurs", 258, "Mélanger deux pots de couleurs primaires pour obtenir la couleur demandée (orange, vert, violet)."),
  ("chaud-froid", "Chaud ou froid ?", 259, "Trier des tâches de couleur dans 2 paniers : couleurs chaudes / couleurs froides."),
  ("rythme-tambour", "Le rythme du tambour", 261, "Le tambour animé joue un rythme : l'enfant le répète en touchant au bon moment (sans chrono stressant)."),
  ("musee-renardeau", "Au musée", 262, "Dans un musée dessiné en code, reconnaître portrait, paysage ou nature morte (cadres construits avec objets officiels)."),
  ("familles-instruments", "Les familles d'instruments", 267, "Classer des instruments dessinés en code : cordes, vents, percussions."),
  ("aigu-grave", "Aigu ou grave ?", 268, "Écouter un son généré (WebAudio, pas de fichier) : aigu ou grave ? fort ou doux ?"),
  ("orchestre-chef", "Chef d'orchestre", 270, "Renardeau dirige : l'enfant fait jouer les animaux dans l'ordre d'une partition simple."),
  ("grotte-peinte", "La grotte peinte", 272, "Éclairer une grotte avec une lampe pour découvrir des formes de peintures préhistoriques dessinées en code et répondre aux questions."),
 ],
 "techno": [
  ("objet-fonction", "À quoi ça sert ?", 277, "Associer chaque objet animé (parapluie, montre, ciseaux, lampe) à sa fonction."),
  ("matieres-objets", "De quoi c'est fait ?", 278, "Classer des objets par matériau : bois, métal, plastique, tissu."),
  ("circuit-ampoule", "Allume l'ampoule !", 282, "Relier pile, fils et ampoule dessinés en code pour fermer le circuit ; l'ampoule s'allume."),
  ("conducteur-isolant", "Conducteur ou isolant ?", 285, "Placer un objet dans le circuit : l'ampoule s'allume-t-elle ? Classer clé, crayon en bois, bille, gomme."),
  ("levier-balance", "Le levier", 287, "Déplacer le point d'appui d'une balançoire pour soulever un gros animal avec un petit."),
  ("engrenages", "Les engrenages", 289, "Placer des roues dentées pour faire tourner la dernière dans le sens demandé."),
  ("poulie-puits", "La poulie", 290, "Monter un seau avec ou sans poulie : comparer l'effort (jauge)."),
  ("robot-chemin", "Programme le robot", 293, "Le robot animé avance sur un quadrillage : l'enfant compose une suite de flèches (algorithme) pour atteindre l'étoile."),
  ("capteurs-robot", "Les capteurs du robot", 294, "Le robot doit éviter les obstacles : choisir le bon capteur (lumière, contact, distance) pour chaque situation."),
 ],
}
NOUVEAUX = {
 "maths": [
  ("paquets-de-dix", "Les paquets de dix", 128, "Des pommes arrivent en vrac : l'enfant les met par paquets de 10 dans des paniers, puis choisit le nombre obtenu parmi 3 (dizaines et unités de 11 à 99)."),
  ("marche-monnaie", "Le marché de Renardeau", 135, "Un animal achète un objet en euros entiers (1 à 20 €) : l'enfant pose des pièces et billets dessinés en code (1, 2, 5, 10 €) pour faire le prix juste ; dans les dernières manches, il rend la monnaie. Plusieurs combinaisons sont acceptées."),
  ("fusee-tables", "La fusée des tables", 139, "Une multiplication s'affiche (tables de 2, 5 et 10, puis 3 et 4) : chaque bon résultat parmi 3 remplit le réservoir ; la fusée animée décolle à la fin. Une erreur est expliquée par l'addition répétée."),
  ("pizzeria-fractions", "La pizzeria des fractions", 141, "Un animal commande 1/2, 1/4 ou 3/4 de pizza : l'enfant touche les parts égales pour servir la bonne fraction, puis valide."),
  ("balance-kilos", "La balance du marché", 145, "Une balance à plateaux dessinée en code : l'enfant pose des masses de 100 g, 200 g, 500 g et 1 kg pour l'équilibrer. Rappel : 1 kg = 1 000 g."),
  ("horloge-village", "L'horloge du village", 146, "Renardeau dit une heure : l'enfant règle la petite et la grande aiguille avec de gros boutons (heures justes, puis demi-heures et quarts). La petite aiguille avance aussi entre deux heures."),
  ("diagramme-foret", "Le diagramme de la forêt", 151, "Des animaux votent pour leur goûter : l'enfant monte les barres du diagramme à la bonne hauteur, puis répond à une question de lecture (le plus, le moins, combien de plus)."),
  ("miroir-magique", "Le miroir magique", 155, "La moitié d'un motif est dessinée sur un quadrillage de grandes cases : l'enfant touche les cases symétriques de l'autre côté de l'axe vertical, puis horizontal."),
  ("roue-hasard", "La roue du hasard", 161, "Une roue à secteurs égaux de couleurs : avant de la lancer, l'enfant dit si une couleur est impossible, possible ou certaine, puis quelle couleur a le plus de chances. Jamais d'argent, de mise ni de gain au hasard : seules les bonnes réponses comptent."),
  ("potager-aires", "Le potager de Renardeau", 164, "Sur un quadrillage, l'enfant agrandit un potager rectangulaire pour obtenir l'aire demandée en carreaux, puis compte la clôture (le périmètre). Tout rectangle qui convient est accepté."),
 ],
 "geographie": [
  ("facteur-quartier", "Le facteur du quartier", 298, "Un plan simple du quartier, vu de dessus : Renardeau livre une lettre en suivant des consignes (tout droit, à gauche, à droite) jusqu'à l'école, la mairie ou la boulangerie."),
  ("ville-campagne", "Ville, village, campagne ?", 303, "Des éléments de paysage arrivent (immeuble, champ, ferme, place du village) : l'enfant les pose dans le bon paysage parmi trois."),
  ("champ-assiette", "Du champ à l'assiette", 312, "Remettre dans l'ordre le voyage du pain, puis d'autres aliments : champ, moulin, boulangerie, magasin, assiette."),
 ],
 "terre": [
  ("theatre-ombres", "Le théâtre d'ombres", 324, "Une lampe, un objet et un écran : l'enfant approche ou éloigne la lampe pour que l'ombre ait la taille demandée. Plus la lampe est près de l'objet, plus l'ombre est grande."),
  ("station-meteo", "La station météo", 326, "Un relevé simple (thermomètre, pluviomètre, girouette) dessiné en code : l'enfant choisit l'instrument utile, puis lit la bonne valeur."),
  ("voyage-planetes", "Voyage dans l'espace", 327, "Ranger les huit planètes de la plus proche à la plus éloignée du Soleil : Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune. Renardeau précise que les tailles et les distances ne sont pas à l'échelle."),
  ("alerte-volcan", "Alerte volcan", 332, "Un volcan dessiné en code fume : l'enfant choisit les bons gestes (écouter les consignes, s'éloigner avec un adulte, se protéger des cendres). Personne n'est blessé."),
  ("petit-paleontologue", "Le petit paléontologue", 334, "L'enfant frotte le sable avec le doigt pour découvrir un fossile en formes simples (ammonite, feuille, empreinte de pas), puis choisit son nom."),
 ],
 "sport": [
  ("gym-renardeau", "La gym de Renardeau", 340, "Renardeau enchaîne des mouvements avec ses animations d'origine (Hop_with_Arms_Raised, Bubble_Dance, Clapping_Run, Wave_One_Hand) : l'enfant retient la suite et touche les cartes des mouvements dans l'ordre."),
 ],
 "ia": [
  ("oeil-machine", "L'œil de la machine", 5, "Une grille cache un objet officiel : les cases s'ouvrent une à une, comme des indices. L'enfant devine l'objet parmi 3 le plus tôt possible. Rappel : une IA reconnaît une image à partir d'exemples et peut se tromper."),
  ("trois-sources", "Le détective des sources", 9, "Renardeau lit une affirmation simple et vérifiable. L'enfant interroge trois animaux, chacun avec une source (livre, adulte, site), puis choisit : confirmé, faux ou à vérifier."),
  ("coffre-secrets", "Le coffre aux secrets", 10, "Des cartes arrivent (nom de famille, adresse, mot de passe, couleur préférée, animal préféré) : l'enfant met au coffre ce qu'on ne donne jamais à une IA et laisse le reste dehors."),
 ],
 "temps": [
  ("ronde-des-mois", "La ronde des mois", 43, "Douze stands en cercle : l'enfant replace les mois manquants dans l'ordre, puis trouve le mois d'avant et le mois d'après."),
 ],
 "histoire": [
  ("mosaique-romaine", "La mosaïque romaine", 50, "Un motif romain géométrique est incomplet : l'enfant pose les carreaux de la bonne couleur. Entre deux motifs, une question sur la vie à Rome tirée de la leçon."),
  ("colonnes-romaines", "Les colonnes romaines", 69, "Un siècle est demandé (de 1 à 21) : l'enfant construit son nombre romain avec des blocs I, V et X. Le code calcule l'écriture correcte (IV, IX, XIV, XIX) et l'explique."),
  ("pyramide-pharaon", "La pyramide du pharaon", 73, "Chaque bonne réponse sur l'Égypte des pharaons (questions tirées de la leçon) pose un bloc ; la pyramide se termine à la dernière manche."),
 ],
 "anglais": [
  ("wolf-time", "What's the time, Mr Wolf?", 87, "Le loup officiel dit une heure juste en anglais : l'enfant touche la bonne horloge parmi 3 et avance d'un pas. Le loup est drôle, jamais effrayant."),
  ("city-walk", "Where is the museum?", 96, "Une petite ville vue de haut : Renardeau entend turn left, turn right ou go straight on et l'enfant le guide jusqu'au musée."),
 ],
 "francais": [
  ("chantier-phrase", "Le chantier de la phrase", 102, "Des mots sur des briques sont mélangés : l'enfant les remet dans l'ordre. Le mot avec la majuscule va au début, le point à la fin. Accepte tous les ordres corrects."),
  ("pont-contraires", "Le pont des contraires", 104, "Un mot est écrit sur une rive : l'enfant touche son contraire parmi 3 planches pour faire avancer le pont."),
  ("aimants-sujet", "Les aimants du verbe", 108, "Une phrase courte s'affiche : l'enfant attrape le verbe, puis son sujet, avec l'aimant. Aide : « Qui est-ce qui… ? »"),
  ("gare-des-temps", "La gare des temps", 114, "Une phrase arrive en train : l'enfant l'envoie sur le quai Hier (passé), Aujourd'hui (présent) ou Demain (futur)."),
 ],
 "espagnol": [
  ("mercado-comida", "El mercado", 190, "Un animal demande un aliment en espagnol (el pan, la manzana, la naranja, el plátano, el limón, la fresa) : l'enfant met le bon dans le panier."),
 ],
 "biologie": [
  ("jardinier-plante", "Le petit jardinier", 199, "Une plante a besoin d'eau, de lumière et de sels minéraux : l'enfant observe l'indice et donne ce qui manque pour la faire grandir. Trop d'eau n'aide pas."),
  ("metamorphose", "La métamorphose", 205, "Remettre dans l'ordre œuf, chenille, chrysalide, papillon, puis œuf, têtard, grenouille : les étapes sont des cartes à symboles simples ; seul le papillon officiel est un modèle 3D."),
  ("voyage-pomme", "Le voyage de la pomme", 208, "L'enfant guide la pomme dans un tube digestif schématique : bouche, œsophage, estomac, intestin grêle, gros intestin, et associe chaque étape à son rôle."),
 ],
 "chimie": [
  ("tri-dechets", "Le centre de tri", 236, "Des déchets arrivent sur le tapis : verre, emballages et papiers, biodéchets, le reste. Pas de couleur de bac présentée comme universelle : Renardeau rappelle que les consignes changent selon la commune."),
 ],
 "emc": [
  ("appel-112", "J'appelle le 112", 254, "Un adulte a un malaise, sans rien montrer de choquant : l'enfant choisit dans l'ordre les bons réflexes (se mettre en sécurité, prévenir un adulte ou appeler le 112, dire où l'on est et ce qui se passe, ne pas raccrocher le premier). Rappel : on n'appelle jamais pour jouer."),
 ],
 "art": [
  ("atelier-formes", "L'atelier des formes", 260, "Renardeau décrit un tableau abstrait (trois lignes courbes, un grand cercle…) : l'enfant choisit et pose les bonnes formes, puis regarde son tableau encadré."),
 ],
 "techno": [
  ("rampe-inclinee", "La rampe", 291, "Une caisse doit monter sur un quai : l'enfant choisit une rampe courte et raide ou longue et douce, puis compare l'effort sur une jauge. Plus la pente est douce, moins on force, mais plus le chemin est long."),
 ],
}
for m, jj in NOUVEAUX.items():
    J.setdefault(m, []).extend(jj)
V3 = {
 "logique": [
  ("enquete-foret", "L'enquête de la forêt", 349, "Un goûter a disparu : quatre animaux officiels sont suspects. À chaque indice (« il a des plumes »), l'enfant écarte ceux qui ne correspondent pas, jusqu'au dernier. Le code vérifie qu'une seule solution reste."),
  ("sudoku-fruits", "Le sudoku des fruits", 350, "Une grille 4 × 4 avec quatre fruits : chaque fruit une seule fois par ligne, par colonne et par carré. Grilles créées et vérifiées par le code (solution unique). Une erreur est expliquée en montrant la ligne concernée."),
  ("derniere-etoile", "La dernière étoile", 351, "Jeu de Nim contre un animal : chacun prend 1, 2 ou 3 étoiles, celui qui prend la dernière gagne. L'animal joue d'abord au hasard, puis Renardeau montre l'astuce des multiples de 4."),
  ("chemin-cavalier", "Le chemin du cavalier", 354, "Sur un petit échiquier 5 × 5, l'enfant déplace le cavalier en L pour ramasser les étoiles. Les cases possibles s'éclairent. Le code vérifie que chaque niveau est réalisable."),
  ("echec-et-mat", "Échec et mat !", 355, "De petits problèmes de mat en 1 coup sur un échiquier 8 × 8 : l'enfant touche une pièce, puis sa case. Les coups légaux et le mat sont calculés par le code. Tout coup qui fait mat est accepté."),
 ],
 "apprendre": [
  ("phare-attention", "Le phare de l'attention", 357, "Renardeau annonce une cible (par exemple les étoiles bleues) : l'enfant ne touche que la cible et laisse passer les distractions. La consigne change à mi-partie. Pas de chrono affiché."),
  ("palais-memoire", "Le palais de la mémoire", 358, "Renardeau place des objets dans les pièces d'une maison. Ils se cachent, puis il demande où est chacun. L'enfant répond de mémoire avant de vérifier, d'abord 3 objets, puis 5."),
  ("jardin-revisions", "Le jardin des révisions", 359, "Chaque plante est une petite question ; il faut l'arroser un peu, plusieurs jours de suite. L'enfant répartit les arrosages sur un calendrier de jeu et voit qu'une révision espacée fait mieux pousser que tout le même jour."),
  ("cartable-demain", "Le cartable de demain", 362, "L'emploi du temps du lendemain est montré en images : l'enfant met les bonnes affaires dans le cartable et laisse le superflu."),
  ("consigne-piege", "La bonne consigne", 364, "Une consigne à deux étapes est lue et écrite (« touche le plus petit, puis le rouge ») : l'enfant la suit dans l'ordre. Les mots importants s'éclairent après une erreur."),
 ],
 "securite": [
  ("traverse-renardeau", "Traverse avec Renardeau", 367, "Au passage piéton, l'enfant choisit les gestes dans l'ordre : s'arrêter, donner la main à un adulte, regarder à gauche, à droite, encore à gauche, écouter, traverser sans courir. Aucun accident n'est montré."),
  ("permis-velo", "Le permis vélo", 369, "L'enfant équipe le vélo (casque, freins, lumières, sonnette, gilet), puis suit un petit parcours en respectant le feu et le stop."),
  ("perdu-trouve", "Si je suis perdu", 371, "Dans un parc, Renardeau est séparé de son adulte : l'enfant choisit les bons réflexes (rester sur place, appeler, demander de l'aide à une personne qui travaille là, ne suivre personne). Le ton reste rassurant."),
  ("maison-dangers", "La maison sans danger", 372, "Dans une cuisine dessinée en code, l'enfant repère ce qui n'est pas sûr (manche de casserole qui dépasse, produit ouvert, couteau au bord) et choisit la bonne correction, faite par un adulte."),
  ("numeros-urgence", "Le bon numéro", 376, "Une situation est lue : l'enfant choisit le numéro français utile (15 santé, 17 police, 18 pompiers, 112 partout en Europe, 119 enfance en danger). Le 112 est accepté pour toute urgence vitale. Rappel : jamais pour jouer."),
 ],
 "argent": [
  ("besoin-envie", "Besoin ou envie ?", 377, "Des cartes arrivent (manger, se loger, un jouet, des bonbons, un manteau) : l'enfant les range. Certaines cartes dépendent de la situation : les deux choix sont alors acceptés et expliqués."),
  ("juste-prix", "Le meilleur prix", 379, "Deux offres sont comparées (3 pommes pour 2 € ou 6 pommes pour 3 €) : l'enfant trouve la moins chère à l'unité avec l'aide d'un dessin. Les prix sont inventés et calculés par le code, sans marque."),
  ("tirelire-projet", "La tirelire du projet", 381, "L'enfant veut un cerf-volant : chaque semaine de jeu, il choisit d'épargner ou de dépenser un peu, et voit la barre du projet avancer. Aucun choix n'est moqué. Aucun argent réel, aucun achat dans l'app."),
  ("detective-pub", "Le détective des pubs", 382, "Des affiches inventées et sans marque défilent : l'enfant trouve l'astuce utilisée (couleurs vives, « vite, plus que 2 », un personnage amusant) et dit si c'est une publicité ou une information."),
  ("kermesse-ecole", "La kermesse de l'école", 386, "L'enfant tient un stand : il choisit les achats, fixe un prix juste, sert des animaux et compte ce qui reste pour la classe. Dépenses, recettes et bénéfice sont calculés par le code et montrés avec des pièces."),
 ],
 "cuisine": [
  ("labo-saveurs", "Le labo des saveurs", 387, "Un aliment apparaît : l'enfant choisit sa saveur principale parmi sucré, salé, acide et amer. Les exemples sont nets (citron, chocolat noir, chips, miel) et expliqués."),
  ("marche-saisons", "Le marché des saisons", 388, "Un panier par saison : l'enfant range fraise, cerise, melon, pomme, poire, citrouille, poireau, orange selon la saison habituelle en France. Quand plusieurs saisons conviennent, elles sont toutes acceptées."),
  ("mains-propres", "Les mains propres", 390, "Remettre les étapes dans l'ordre : mouiller, savonner, frotter partout pendant 30 secondes, rincer, sécher. L'enfant frotte ensuite l'écran pour faire disparaître les taches."),
  ("recette-ordre", "La recette en ordre", 392, "Une recette illustrée est mélangée (crêpes, puis salade de fruits, puis pain) : l'enfant remet les étapes dans l'ordre. Les ordres équivalents sont acceptés. Couteau, four et feu : toujours avec un adulte."),
  ("frigo-malin", "Le frigo malin", 395, "L'enfant choisit quoi manger en premier dans le frigo, puis invente un plat avec des restes. Il apprend que « à consommer jusqu'au » doit être respecté et que « à consommer de préférence avant » indique surtout la qualité."),
 ],
 "contes": [
  ("conte-en-ordre", "Le conte en ordre", 397, "Un conte raconté avec nos mots est découpé en 5 tableaux : début, problème, aventures, solution, fin. L'enfant les remet dans l'ordre et les relie sur un grand livre."),
  ("qui-dans-conte", "Qui est-ce dans le conte ?", 398, "Renardeau donne des indices sur un conte de Perrault (une chaussure de verre, des bottes, des cailloux) : l'enfant touche le bon objet et retrouve le titre."),
  ("morale-fable", "La morale de la fable", 399, "Une fable de La Fontaine est résumée en deux phrases avec les animaux officiels : l'enfant choisit la leçon à retenir parmi trois phrases simples."),
  ("labyrinthe-minotaure", "Le fil d'Ariane", 403, "Dans un labyrinthe vu de haut, l'enfant déroule le fil jusqu'au centre, prend l'étoile, puis suit le fil pour ressortir. Le Minotaure n'est pas montré : Renardeau raconte. Labyrinthes générés et vérifiés par le code."),
  ("grand-forum-metiers", "Le forum des métiers", 404, "Un problème arrive (un mal de dents, un animal malade, un départ de feu, une personne à secourir en mer) : l'enfant appelle le bon métier. Les métiers sont toujours nommés au féminin et au masculin."),
 ],
}
for m, jj in V3.items():
    J.setdefault(m, []).extend(jj)

liste = [{"id": i, "titre": t, "matiere": m, "activite": a, "mecanique": mec} for m, jj in J.items() for i, t, a, mec in jj]
assert len(liste) == 120 and len({j["id"] for j in liste}) == 120
json.dump(liste, open("jeux-a-creer.json", "w"), ensure_ascii=False, indent=1)
print(len(liste), "jeux")
