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
  ("grotte-peinte", "La grotte peinte", 273, "Éclairer une grotte avec une lampe pour découvrir des formes de peintures préhistoriques dessinées en code et répondre aux questions."),
 ],
 "techno": [
  ("objet-fonction", "À quoi ça sert ?", 277, "Associer chaque objet animé (parapluie, montre, ciseaux, lampe) à sa fonction."),
  ("matieres-objets", "De quoi c'est fait ?", 278, "Classer des objets par matériau : bois, métal, plastique, tissu."),
  ("circuit-ampoule", "Allume l'ampoule !", 282, "Relier pile, fils et ampoule dessinés en code pour fermer le circuit ; l'ampoule s'allume."),
  ("conducteur-isolant", "Conducteur ou isolant ?", 284, "Placer un objet dans le circuit : l'ampoule s'allume-t-elle ? Classer clé, crayon en bois, bille, gomme."),
  ("levier-balance", "Le levier", 287, "Déplacer le point d'appui d'une balançoire pour soulever un gros animal avec un petit."),
  ("engrenages", "Les engrenages", 289, "Placer des roues dentées pour faire tourner la dernière dans le sens demandé."),
  ("poulie-puits", "La poulie", 290, "Monter un seau avec ou sans poulie : comparer l'effort (jauge)."),
  ("robot-chemin", "Programme le robot", 293, "Le robot animé avance sur un quadrillage : l'enfant compose une suite de flèches (algorithme) pour atteindre l'étoile."),
  ("capteurs-robot", "Les capteurs du robot", 295, "Le robot doit éviter les obstacles : choisir le bon capteur (lumière, contact, distance) pour chaque situation."),
 ],
}
liste = [{"id": i, "titre": t, "matiere": m, "activite": a, "mecanique": mec} for m, jj in J.items() for i, t, a, mec in jj]
assert len(liste) == 50 and len({j["id"] for j in liste}) == 50
json.dump(liste, open("jeux-a-creer.json", "w"), ensure_ascii=False, indent=1)
print(len(liste), "jeux")
