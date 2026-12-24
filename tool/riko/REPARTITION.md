# L'école de Riko : partage du travail entre les 20 sessions

Les vidéos sont fabriquées par les machines de GitHub (`videos-riko.yml`, `tutos-riko.yml`, `lecons-neuves.yml`) et rangées dans la version **videos-riko** :
`https://github.com/braindcode1/App-flutter-renardo/releases/download/videos-riko/lecon-<num>-<prof>.mp4` et `tuto-<jeu>.mp4`.
Une session **relit** sa part et **refait** ce qui manque ou ce qui est raté. Elle ne refait jamais une vidéo déjà bonne.

## Règles pour toutes les sessions
- Lire la branche `claude/renardeau-payant`. Ne rien pousser dessus, ni sur `main` : la session principale rassemble tout.
- Pour chaque vidéo de sa part : elle existe, durée image = durée son (à 0,2 s près), au moins 45 s pour une leçon et 15 s pour un tutoriel, et 6 images regardées : bon prof, aucun renard, aucun nom « Renardeau » à l'écran, bouche et gestes vivants, texte lisible.
- Refaire une leçon : `cd jeux-src && npm ci`, `bash tool/riko/voix.sh`, puis `node tool/riko/refaire.mjs <num> <prof>` (environ 3 à 6 minutes). Leçon neuve (407–439, 477–492, 570–577, 588–591) : `tool/riko/rendre-neuve.sh`. Tutoriel : `filmer.cjs <jeu> 20`, `monter.py <jeu>`, `niveau.py <jeu>` dans `tool/tuto-jeux`.
- Remplacer une vidéo : `curl` ou `gh api` vers la version videos-riko si la session en a le droit ; sinon donner la liste à la session principale.
- **Interdit** : ElevenLabs, Lovable, Google Play, toute API payante, toute fusion, changer un numéro, un titre ou un texte de leçon.
- Finir par un compte rendu court en français simple : vidéos vues, vidéos refaites, vidéos encore ratées et pourquoi.

## 5 h 40 : dix sessions pour les leçons
| Session | Matières | Profs | Leçons | Numéros |
|---|---|---|---|---|
| 1 | Français | souris | 60 | 100–126, 407–439 |
| 2 | Maths et logique | ours, herisson | 60 | 127–176, 347–356 |
| 3 | Biologie et cuisine | ecureuil, fraise | 48 | 197–216, 387–396, 493–510 |
| 4 | Géographie, monde, temps | faon, blaireau, marmotte | 44 | 37–44, 297–316, 524–539 |
| 5 | Histoire et citoyenneté | loup, brocoli | 36 | 34–36, 45–77 |
| 6 | I.A. et techno | chat, castor | 53 | 1–33, 277–296 |
| 7 | Anglais et espagnol | myrtille, tomate | 58 | 78–99, 177–196, 477–492 |
| 8 | Vie ensemble, sécurité, argent | mouton, raton, pomme | 50 | 237–256, 367–386, 553–562 |
| 9 | Terre, chimie, sport | champignon, citron, orange | 53 | 217–236, 317–346, 540–542 |
| 10 | Art, musique, contes, méthodes | aubergine, petitpois, citrouille, poire | 52 | 257–276, 357–366, 397–406, 570–577, 588–591 |

Leçons à part : 15, 18 et 22 (`sans-nom.py`, le nom « Renardeau » est coupé), 34 (`SANS_OBJETS=1`).

## 10 h 40 : dix sessions pour les tutoriels des jeux
| Session | Jeux |
|---|---|
| 11 | aigu-grave, capitales, chemin-cavalier, conte-en-ordre, devise-republique, enquete-foret, glacon-fond, hola-amigos, labyrinthe-minotaure, menu-animaux, numeros-estrellas, paysages, portes, regles-classe, semana-train, train, voyage-planetes |
| 12 | aimants-sujet, capteurs-robot, circuit-ampoule, cooperer-pont, diagramme-foret, facteur-quartier, globe, horloge-village, levier-balance, mercado-comida, numeros-urgence, peche-syllabes, ports-complements, republique, solides, traverse-renardeau, voyage-pomme |
| 13 | alerte-volcan, caravelle, city-walk, course, doleances, familles-instruments, gobelet, intrus, lucioles, metamorphose, objet-fonction, perdu-trouve, potager-aires, robot, squelette-puzzle, tri, wagons-anglais |
| 14 | appel-112, cartable-demain, classer-animaux, cuerpo-renardeau, drapeau-tricolore, filtre-eau, graine-plante, jardin-revisions, machine, milieux-animaux, oeil-machine, permis-velo, poulie-puits, robot-chemin, station-meteo, tri-dechets, wolf-time |
| 15 | assiette-equilibree, casa-pieces, coffre-secrets, cuisine-anglais, drapeaux, flotte-coule, grand-forum-metiers, jardinier-plante, maison-dangers, miroir-magique, oppidum, petit-paleontologue, primaires-melange, ronde-des-mois, sudoku-fruits, trois-etats |
| 16 | atelier-formes, chaine-alimentaire, collier-accords, cycle-eau, echec-et-mat, frigo-malin, granja-espanol, jardins, marche-monnaie, montgolfiere-anglais, orchestre-chef, phare-attention, puzzle-images, roue-hasard, suite, trois-sources |
| 17 | balance-kilos, champ-assiette, colonnes-romaines, cycle-poule, ecrans-malins, frise, grotte, juste-prix, marche-saisons, morale-fable, paires, pictogrammes, pyramide-pharaon, rythme-tambour, theatre-ombres, ville-campagne |
| 18 | besoin-envie, chantier-phrase, colores-lampions, derniere-etoile, election, fruits, grotte-peinte, kart, matieres-objets, mosaique-romaine, palais-memoire, pizzeria-fractions, qui-dans-conte, saisons, thermometre, vivant-ou-pas |
| 19 | blocs, chateau, conducteur-isolant, detective-pub, emotions-amis, fusee-tables, grue-phrases, kermesse-ecole, melange-sucre, musee-renardeau, panier, pont-anglais, rampe-inclinee, saut, tiempo-meteo, voie |
| 20 | caisses-mots, chaud-froid, consigne-piege, devinette, engrenages, gare-des-temps, gym-renardeau, labo-saveurs, memoire, non-harcelement, paquets-de-dix, pont-contraires, recette-ordre, scribe, tirelire-projet, vote-classe |

## Ensuite (session principale)
`python3 tool/riko/liste-videos.py` met les nouvelles adresses dans l'application, puis tests, envoi, et mise à jour des vidéos du site.
