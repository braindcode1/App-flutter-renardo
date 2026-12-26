# Studio des professeurs : complément V22
Ce dossier produit et contrôle les personnages 3D de L’École de Riko. Les concepts de référence ne sont pas des captures du jeu. Tous les rendus de preuve et toute la séquence de cantine proviennent des véritables modèles ; aucun service d’IA ni accès au réseau n'est nécessaire pour les rejouer, une fois les outils installés.

## Utiliser le complément (sans Blender)
Conserver le pack d'origine **Riko_25_Professeurs_V16_30_Gestes_GLB.zip**, sans l'extraire ni le modifier. Il s’agit du pack de studio, pas du profil mobile. Le complément contient une retouche zstd par professeur pour ne pas redistribuer le poids des deux versions. Python 3 et zstd suffisent :
```sh
python appliquer_retouches.py Riko_25_Professeurs_V16_30_Gestes_GLB.zip Riko_Retouches_Cinema.zip export ours fraise
# Sans identifiants en fin de commande : reconstituer tout le catalogue.
```
Le résultat est un GLB **autonome**, lisible directement dans Blender ou Three.js, avec textures intégrées, 52 articulations, 32 entrées de morph (16 contrôles nommés), 18 mouvements historiques et 12 gestes de classe. Après sa création il ne dépend ni de ce complément ni du pack V16. La reconstruction vérifie SHA-256 pour l'archive de départ, chaque source, la retouche et le résultat. Un fichier personnalisé déjà présent n'est jamais écrasé.

## Recherche et itérations
V17–V19 : boutons de Broco, fibres et lamelles de Champi, piquants de Pico, toison continue et oreilles articulées de Laina, parementure prélevée dans l’atlas original de chaque uniforme. V20 : nouveau dessin de la truffe et des pavillons de Bruno, modelé clair du museau, nouvelles fibres éditables sur les paupières ; la première passe des nouveaux iris était trop terne. V21 : akènes en loges plus petits, deux couronnes de sépales à nervation et pédoncule sectionné de Fraisie, véritables mèches bouclées sur la surface de Laina. V22 : reflet principal perceptible, iris retravaillé et monture ajustée pour laisser le nez et l'expression se lire en trois quarts. Les arts restent une interprétation stylisée, pas une reconstitution photographique ni une équivalence avec un studio de cinéma.

## Régénérer à partir des 25 sources d’origine
Voir **REPRODUIRE_V16.md** pour préparer les GLB autonomes d’origine, les dépendances, le fichier des matières et la banque de gestes. Garder la version V16 figée pour reproduire exactement la livraison historique. Pour reconstruire un GLB de cette édition à partir des sources, sans complément :
```sh
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MALLOC_ARENA_MAX=2
export RIKO_NODE_PACKAGES="/chemin/vers/le/projet-node"
python pilote_sans_doublon.py /chemin/vers/GLB_origine etude 12-gestes-enseignants.npz 22 ours fraise
```
Le répertoire `etude/mouvements` contient les GLB autonomes. Le programme teste les 18 pistes avant l’insertion de la banque et lance le validateur Khronos sur les fichiers à 30 pistes ; il termine par une projection CPU de contrôle. Les dépendances de calcul sont NumPy, SciPy, Pillow (versions dans requirements.txt), un petit compilateur C et, pour les vérifications, Node avec gltf-validator. zstd n'est nécessaire qu'à la création / application du complément.
```sh
python lot_retouches.py Riko_25_Professeurs_V16_30_Gestes_GLB.zip /chemin/vers/GLB_origine 12-gestes-enseignants.npz complement --version 22
```
Le producteur assemble un personnage à la fois, compare ses 30 animations point par point avec V16, vérifie nœuds, peau, morphs, mains et inverse bind matrices, teste Khronos, code la retouche, reconstruit **réellement** le GLB puis vérifie son SHA avant d'écrire l'archive. Les modifications portent sur les formes, les shaders, la couture et l’expression, pas sur les données des 30 gestes.

## Tourner réellement une leçon et une galerie d'expressions
Pour le film de la cantine : `node film_cantine.mjs Riko_25_Professeurs_V16_30_Gestes_GLB.zip sortie`. Instructions et cadrage dans `Refaire_la_sequence.md`. Démo d'une leçon de partage des six fraises, sans audio. Les légendes et accessoires peuvent être modifiés dans le code.
```sh
blender -b -t 1 --python-exit-code 20 -P studio.py -- etude/mouvements/ours.glb preuves --native --save --blenddir scenes --views none
blender -b scenes/ours.blend -t 1 --python-exit-code 21 -P verifier_blend.py -- validation-ours.json
blender -b scenes/ours.blend -t 1 --python-exit-code 22 -P rendre_blend.py -- preuves 3q,profil 536 28 neutre
blender -b scenes/ours.blend -t 1 --python-exit-code 24 -P portrait_acteur.py -- portraits ecouter 555 28
```
Le dernier exemple applique le vrai geste de classe, les morphs et les commandes de regard dans la scène et choisit un cadrage contenant la tête et les mains. Les variantes sont `ecouter`, `inviter`, `bravo`, `expliquer`. L'original .blend n'est pas réécrit. En interchangeant les identifiants des personnages, la même procédure fonctionne pour tous les rigs de ce catalogue.
