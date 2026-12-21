# Plan des nouveaux jeux à générer avec l'API Claude

État au 21/12/2026 : 94 jeux branchés dans l'app, 296 leçons publiées. Objectif : **135 jeux et 346 leçons**.

Ce plan est la sortie de `python3 tool/claude/generer.py jeux --simuler` (et `cours --simuler`) : un jeu dont le fichier
`jeux-src/jeux/<id>.js` existe n'est jamais regénéré, un chapitre déjà dans `assets/data/ia-enfants.json` non plus.

## Ordre de travail

1. Cours : 10 chapitres (60 à 69), 50 leçons (297 à 346) — `generer.py cours`, puis `generer.py integrer-cours`.
   Les jeux de géographie, Terre et espace et sport s'ouvrent après ces leçons : les cours passent d'abord.
2. Jeux : 40 jeux en un lot — `generer.py jeux` (chaque jeu est testé par `tester.js` à la réception).
3. `generer.py corriger` : les jeux en échec repartent avec la sortie du test (2 tours au plus).
4. `generer.py integrer-jeux`, `npm run build`, `flutter analyze`, `flutter test`, relecture des captures.
5. Le puzzle (135e jeu) est codé à la main, hors API.
6. Voix des règles des nouveaux jeux (`assets/voix/jeu-<id>.mp3`) : à enregistrer ; sinon la voix du téléphone.

## Coût estimé (Opus 5.5, lot −50 %, tarifs lus le 21/12/2026)

| Lot | Demandes | Estimation |
|---|---|---|
| Cours | 10 | 0,41 à 0,45 $ (jusqu'à 1,26 $ si la réflexion double la sortie) |
| Jeux | 40 | 1,97 à 4,85 $ (jusqu'à 8,45 $) |
| Corrections | selon les échecs | non compté |

## La clé

`generer.py` lit `RENARDEAU_API_KEY`, sinon `ANTHROPIC_API_KEY`. Jamais dans le dépôt ni dans une conversation.
Dans une session cloud : variable d'environnement de l'environnement, puis nouvelle session. Sinon, sur un ordinateur.

## Les 40 jeux

### Espagnol (1)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `mercado-comida` | El mercado | 190 « La comida : ce que j'aime manger » | Un animal demande un aliment en espagnol (el pan, la manzana, la naranja, el plátano, el limón, la fresa) : l'enfant met le bon dans le panier. |

### Le vivant (3)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `jardinier-plante` | Le petit jardinier | 199 « Les besoins d'une plante » | Une plante a besoin d'eau, de lumière et de sels minéraux : l'enfant observe l'indice et donne ce qui manque pour la faire grandir. Trop d'eau n'aide pas. |
| `metamorphose` | La métamorphose | 205 « La métamorphose du papillon et de la grenouille » | Remettre dans l'ordre œuf, chenille, chrysalide, papillon, puis œuf, têtard, grenouille : les étapes sont des cartes à symboles simples ; seul le papillon officiel est un modèle 3D. |
| `voyage-pomme` | Le voyage de la pomme | 208 « Le trajet des aliments : la digestion » | L'enfant guide la pomme dans un tube digestif schématique : bouche, œsophage, estomac, intestin grêle, gros intestin, et associe chaque étape à son rôle. |

### Chimie (1)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `tri-dechets` | Le centre de tri | 236 « Trier et recycler les matériaux » | Des déchets arrivent sur le tapis : verre, emballages et papiers, biodéchets, le reste. Pas de couleur de bac présentée comme universelle : Renardeau rappelle que les consignes changent selon la commune. |

### EMC (1)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `appel-112` | J'appelle le 112 | 254 « Les gestes qui sauvent et le 112 » | Un adulte a un malaise, sans rien montrer de choquant : l'enfant choisit dans l'ordre les bons réflexes (se mettre en sécurité, prévenir un adulte ou appeler le 112, dire où l'on est et ce qui se passe, ne pas raccrocher le premier). Rappel : on n'appelle jamais pour jouer. |

### Arts (1)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `atelier-formes` | L'atelier des formes | 260 « Lignes et formes » | Renardeau décrit un tableau abstrait (trois lignes courbes, un grand cercle…) : l'enfant choisit et pose les bonnes formes, puis regarde son tableau encadré. |

### Technologie (1)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `rampe-inclinee` | La rampe | 291 « Le plan incliné » | Une caisse doit monter sur un quai : l'enfant choisit une rampe courte et raide ou longue et douce, puis compare l'effort sur une jauge. Plus la pente est douce, moins on force, mais plus le chemin est long. |

### Maths (10)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `paquets-de-dix` | Les paquets de dix | 128 « Dizaines et unités » | Des pommes arrivent en vrac : l'enfant les met par paquets de 10 dans des paniers, puis choisit le nombre obtenu parmi 3 (dizaines et unités de 11 à 99). |
| `marche-monnaie` | Le marché de Renardeau | 135 « La monnaie » | Un animal achète un objet en euros entiers (1 à 20 €) : l'enfant pose des pièces et billets dessinés en code (1, 2, 5, 10 €) pour faire le prix juste ; dans les dernières manches, il rend la monnaie. Plusieurs combinaisons sont acceptées. |
| `fusee-tables` | La fusée des tables | 139 « Le signe × » | Une multiplication s'affiche (tables de 2, 5 et 10, puis 3 et 4) : chaque bon résultat parmi 3 remplit le réservoir ; la fusée animée décolle à la fin. Une erreur est expliquée par l'addition répétée. |
| `pizzeria-fractions` | La pizzeria des fractions | 141 « Les fractions d'un tout » | Un animal commande 1/2, 1/4 ou 3/4 de pizza : l'enfant touche les parts égales pour servir la bonne fraction, puis valide. |
| `balance-kilos` | La balance du marché | 145 « Grammes et kilogrammes » | Une balance à plateaux dessinée en code : l'enfant pose des masses de 100 g, 200 g, 500 g et 1 kg pour l'équilibrer. Rappel : 1 kg = 1 000 g. |
| `horloge-village` | L'horloge du village | 146 « Lire l'heure » | Renardeau dit une heure : l'enfant règle la petite et la grande aiguille avec de gros boutons (heures justes, puis demi-heures et quarts). La petite aiguille avance aussi entre deux heures. |
| `diagramme-foret` | Le diagramme de la forêt | 151 « Les tableaux et les diagrammes » | Des animaux votent pour leur goûter : l'enfant monte les barres du diagramme à la bonne hauteur, puis répond à une question de lecture (le plus, le moins, combien de plus). |
| `miroir-magique` | Le miroir magique | 155 « L'axe de symétrie » | La moitié d'un motif est dessinée sur un quadrillage de grandes cases : l'enfant touche les cases symétriques de l'autre côté de l'axe vertical, puis horizontal. |
| `roue-hasard` | La roue du hasard | 161 « Le hasard et les probabilités » | Une roue à secteurs égaux de couleurs : avant de la lancer, l'enfant dit si une couleur est impossible, possible ou certaine, puis quelle couleur a le plus de chances. Jamais d'argent, de mise ni de gain au hasard : seules les bonnes réponses comptent. |
| `potager-aires` | Le potager de Renardeau | 164 « Les aires » | Sur un quadrillage, l'enfant agrandit un potager rectangulaire pour obtenir l'aire demandée en carreaux, puis compte la clôture (le périmètre). Tout rectangle qui convient est accepté. |

### Géographie (3)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `facteur-quartier` | Le facteur du quartier | 298 « Le chemin de l'école » | Un plan simple du quartier, vu de dessus : Renardeau livre une lettre en suivant des consignes (tout droit, à gauche, à droite) jusqu'à l'école, la mairie ou la boulangerie. |
| `ville-campagne` | Ville, village, campagne ? | 303 « Ville, village ou campagne ? » | Des éléments de paysage arrivent (immeuble, champ, ferme, place du village) : l'enfant les pose dans le bon paysage parmi trois. |
| `champ-assiette` | Du champ à l'assiette | 312 « Du champ à l'assiette » | Remettre dans l'ordre le voyage du pain, puis d'autres aliments : champ, moulin, boulangerie, magasin, assiette. |

### La Terre et l'espace (5)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `theatre-ombres` | Le théâtre d'ombres | 324 « Comment se forme une ombre ? » | Une lampe, un objet et un écran : l'enfant approche ou éloigne la lampe pour que l'ombre ait la taille demandée. Plus la lampe est près de l'objet, plus l'ombre est grande. |
| `station-meteo` | La station météo | 326 « La station météo » | Un relevé simple (thermomètre, pluviomètre, girouette) dessiné en code : l'enfant choisit l'instrument utile, puis lit la bonne valeur. |
| `voyage-planetes` | Voyage dans l'espace | 327 « Les huit planètes » | Ranger les huit planètes de la plus proche à la plus éloignée du Soleil : Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune. Renardeau précise que les tailles et les distances ne sont pas à l'échelle. |
| `alerte-volcan` | Alerte volcan | 332 « Les volcans » | Un volcan dessiné en code fume : l'enfant choisit les bons gestes (écouter les consignes, s'éloigner avec un adulte, se protéger des cendres). Personne n'est blessé. |
| `petit-paleontologue` | Le petit paléontologue | 334 « Les fossiles racontent le passé » | L'enfant frotte le sable avec le doigt pour découvrir un fossile en formes simples (ammonite, feuille, empreinte de pas), puis choisit son nom. |

### Sport et corps (1)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `gym-renardeau` | La gym de Renardeau | 340 « Danser et suivre un rythme » | Renardeau enchaîne des mouvements avec ses animations d'origine (Hop_with_Arms_Raised, Bubble_Dance, Clapping_Run, Wave_One_Hand) : l'enfant retient la suite et touche les cartes des mouvements dans l'ordre. |

### L'I.A. (3)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `oeil-machine` | L'œil de la machine | 5 « Comment l'IA reconnaît un chat » | Une grille cache un objet officiel : les cases s'ouvrent une à une, comme des indices. L'enfant devine l'objet parmi 3 le plus tôt possible. Rappel : une IA reconnaît une image à partir d'exemples et peut se tromper. |
| `trois-sources` | Le détective des sources | 9 « Vérifie avec 3 sources » | Renardeau lit une affirmation simple et vérifiable. L'enfant interroge trois animaux, chacun avec une source (livre, adulte, site), puis choisit : confirmé, faux ou à vérifier. |
| `coffre-secrets` | Le coffre aux secrets | 10 « Mes secrets restent secrets » | Des cartes arrivent (nom de famille, adresse, mot de passe, couleur préférée, animal préféré) : l'enfant met au coffre ce qu'on ne donne jamais à une IA et laisse le reste dehors. |

### Le temps (1)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `ronde-des-mois` | La ronde des mois | 43 « Le calendrier » | Douze stands en cercle : l'enfant replace les mois manquants dans l'ordre, puis trouve le mois d'avant et le mois d'après. |

### Histoire (3)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `mosaique-romaine` | La mosaïque romaine | 50 « Vivre à Rome » | Un motif romain géométrique est incomplet : l'enfant pose les carreaux de la bonne couleur. Entre deux motifs, une question sur la vie à Rome tirée de la leçon. |
| `colonnes-romaines` | Les colonnes romaines | 69 « Les siècles en chiffres romains » | Un siècle est demandé (de 1 à 21) : l'enfant construit son nombre romain avec des blocs I, V et X. Le code calcule l'écriture correcte (IV, IX, XIV, XIX) et l'explique. |
| `pyramide-pharaon` | La pyramide du pharaon | 73 « L'Égypte des pharaons » | Chaque bonne réponse sur l'Égypte des pharaons (questions tirées de la leçon) pose un bloc ; la pyramide se termine à la dernière manche. |

### Anglais (2)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `wolf-time` | What's the time, Mr Wolf? | 87 « What's the time, Mr Wolf ? » | Le loup officiel dit une heure juste en anglais : l'enfant touche la bonne horloge parmi 3 et avance d'un pas. Le loup est drôle, jamais effrayant. |
| `city-walk` | Where is the museum? | 96 « Excuse me, where is the museum ? » | Une petite ville vue de haut : Renardeau entend turn left, turn right ou go straight on et l'enfant le guide jusqu'au musée. |

### Français (4)

| Jeu | Titre | Leçon | Ce que fait l'enfant |
|---|---|---|---|
| `chantier-phrase` | Le chantier de la phrase | 102 « La phrase » | Des mots sur des briques sont mélangés : l'enfant les remet dans l'ordre. Le mot avec la majuscule va au début, le point à la fin. Accepte tous les ordres corrects. |
| `pont-contraires` | Le pont des contraires | 104 « Les contraires et les familles de mots » | Un mot est écrit sur une rive : l'enfant touche son contraire parmi 3 planches pour faire avancer le pont. |
| `aimants-sujet` | Les aimants du verbe | 108 « Qui fait l'action ? Le sujet et le verbe » | Une phrase courte s'affiche : l'enfant attrape le verbe, puis son sujet, avec l'aimant. Aide : « Qui est-ce qui… ? » |
| `gare-des-temps` | La gare des temps | 114 « Hier, aujourd'hui, demain : les temps du verbe » | Une phrase arrive en train : l'enfant l'envoie sur le quai Hier (passé), Aujourd'hui (présent) ou Demain (futur). |
