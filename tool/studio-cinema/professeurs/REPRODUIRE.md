# Reproduire et tester le studio des professeurs

Prérequis de construction : Python 3, NumPy, SciPy, Pillow. Pour les scènes natives : Blender 4.3.2 et NumPy fourni avec Blender. Pour la vérification WebGL : Node, `three@0.187.0`, `playwright@1.66.1`, un Chromium compatible (ou `@sparticuz/chromium@158.0.1`) ; pour la validation normative `gltf-validator@2.0.0-dev.3.10`. Le moteur n’utilise pas d’API d’images ou de service externe. Les références artistiques sont séparées des rendus de preuve.

## Entrées
Les 25 GLB autonomes d’origine, fournis par `tool/glb/export_professeurs.py` du dépôt Flutter de Riko. Les placer ensemble sous `entrees/`, avec leur nom d’espèce (par exemple `carotte.glb`, `fraise.glb`). `carotte.glb` est toujours nécessaire, même si on ne régénère qu’une espèce : ses coordonnées textiles aident à séparer les parties du vêtement et de la tête dans le scan existant. Ne pas utiliser les fichiers légers du client à la place des GLB historiques. Chaque empreinte de source attendue est inscrite dans le manifeste.

## Construire, importer et vérifier
```sh
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
python prof_cinema.py entrees sortie/glb --version 9
python verifier.py entrees sortie/glb sortie/identite.json

export RIKO_NODE_PACKAGES="$PWD/outils-node"
# Les dépendances de test résident dans outils-node/node_modules.
node valider_khronos.mjs sortie/glb/*.glb > sortie/khronos.jsonl
export RIKO_WEBGL_CAPTURES="$PWD/sortie/poses"
node verifier_webgl.mjs sortie/glb sortie/webgl.json

export ATELIER="$PWD/sortie" MODELES="$PWD/sortie/glb"
export TAILLE=532 SAMPLES=32 VUES=3q
bash sequentiel.sh ours fraise carotte souris
# Rendu final et vérification de la scène sauvegardée dans deux processus séparés, pour limiter la mémoire.
blender -b sortie/blend/ours.blend -t 1 --python-exit-code 24 -P rendre_blend.py -- sortie/angles face,3q,profil 532 32 neutre
```

Le script `sequentiel.sh` reprend un fichier déjà traité. En cas de changement de version, choisir un nouveau répertoire ATELIER : il ne faut pas substituer silencieusement les fichiers d’un autre lot. En production simultanée, partager un chemin `VERROU_BLENDER` entre toutes les tâches. Les scènes sont recalculables sans les images de présentation.

## Banque facultative de douze gestes corporels
```sh
python gestes_classe.py sortie/glb/ours.glb banque.npz
python inserer_gestes.py sortie/glb/souris.glb banque.npz Plume_30_gestes.glb
node valider_khronos.mjs Plume_30_gestes.glb
blender -b -t 1 --python-exit-code 25 -P gestes_blender.py -- Plume_30_gestes.glb Gestes_classe_12.blend
blender -b sortie/blend/souris.blend -t 1 --python-exit-code 25 -P test_gestes_blender.py -- Gestes_classe_12.blend sortie/essai-gestes.json
```

Le script refuse l’écrasement de l’entrée et vérifie que les 52 noms de joint sont rigoureusement ceux de l’armature prévue. La chorégraphie conserve les appuis et anime la flexion locale des doigts. Les nouveaux clips ajoutés peuvent être mélangés avec d’autres expressions dans un logiciel de montage. Pour le pack GLB standard, les dix-huit animations sources restent inchangées.
