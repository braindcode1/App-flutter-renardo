# Studio cinéma des professeurs de L’École de Riko · V16

Pipeline hors ligne, reproductible à partir des 25 modèles animés historiques. Cette distribution ne remplace jamais les assets mobiles de l’application. Les photographies générées ou concepts de direction artistique ne sont pas inclus dans les rendus documentaires. Ce dossier peut être ajouté tel quel sous `tool/studio-cinema/professeurs` du dépôt.

## Environnement ayant produit le lot
- Python 3.12.16 ; NumPy 2.3.5 ; SciPy 1.17.0 ; Pillow 13.0.0. Bibliothèque standard + compilateur C + libm pour le raster de contrôle (`cc`).
- Node.js ; Three 0.187.0 ; Playwright 1.66.1 ; Chromium compatible importé via `@sparticuz/chromium@158.0.1` ; `gltf-validator@2.0.0-dev.3.10`. Seuls les contrôles Khronos et WebGL en ont besoin.
- Blender 4.3.2 déjà installé, Cycles CPU. Le binaire Intel Open Image Denoise 2.3.3 est facultatif pour lisser les preuves sans altérer la scène. Les scripts ne téléchargent aucun modèle, aucune photo, aucune texture, aucun service tiers.

## 1. Les entrées
Utiliser les GLB autonomes d’origine, **pas** les GLB du profil mobile. Ils proviennent de l’outil officiel `tool/glb/export_professeurs.py` ; sa propre notice décrit la préparation par `textures_profs.py --preview`. Mettre les 25 modèles dans le même répertoire `entrees`. Le modèle historique Carotin, `carotte.glb`, est nécessaire pour la segmentation du costume, même si on ne construit que Champi. Le manifeste fourni avec le ZIP final enregistre le SHA-256 de chaque GLB de départ.

## 2. Régénérer un professeur ou l’ensemble du pack
```sh
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MALLOC_ARENA_MAX=2
python -m pip install -r requirements.txt
npm install --prefix outils-node three@0.187.0 playwright@1.66.1 @sparticuz/chromium@158.0.1 gltf-validator@2.0.0-dev.3.10
export RIKO_NODE_PACKAGES="$PWD/outils-node"
mkdir -p essai/18 essai/30
python prof_cinema.py entrees essai/18 champignon --version 16
python inserer_gestes.py essai/18/champignon.glb 12-gestes-enseignants.npz essai/30/champignon.glb
node valider_khronos.mjs essai/30/champignon.glb

mkdir -p lot && cp LIRE-MOI-livraison.md lot/LIRE-MOI.md
python production_30_gestes.py entrees /chemin/depot/lib/data/personnages.dart 12-gestes-enseignants.npz lot --version 16
# Si l'on n'a besoin que des noms et des matières, utiliser catalogue_professeurs.dart fourni à la place du fichier Dart du dépôt.
```
Le fichier `Riko_25_Professeurs_V16_30_Gestes_GLB.zip` résultant est vérifié à sa fermeture : contrôle Khronos, égalité binaire des 18 animations d’origine, mains et inverse bind matrices, normalisation des quaternions, 52 os et 53 canaux (rotations + translation du bassin) par nouveau geste, relecture SHA+CRC de chaque membre. Le générateur n'accède pas au réseau. Les 12 gestes sont des animations stylisées, pas des captures de mouvement d'acteurs.

## 3. Vérifier WebGL et bâtir les scènes natives
```sh
mkdir -p controles
export RIKO_NODE_PACKAGES="$PWD/outils-node" RIKO_RENDER_THREADS=1
python qa_webgl_archive.py lot "$PWD/controles/atelier.lock"
python scenes_depuis_archive.py lot "$PWD/controles/atelier.lock" /chemin/optionnel/vers/oidnDenoise
python portfolio_catalogue.py lot CPU
python portfolio_catalogue.py lot Cycles
```
Le premier script applique, dans un moteur WebGL, le clin d’œil, la parole, le salut et les douze nouveaux gestes à chaque exemplaire sorti du ZIP. Le second crée les scènes Blender, les rouvre dans un processus neuf, vérifie le rig, cinq poses, six regards dirigés, les racines des fibres animales, et 7 évaluations par nouveau geste. Les nouveaux examens ne désactivent temporairement que le calcul du duvet déjà vérifié ; les os et leurs positions sont effectivement évalués. Pour un seul modèle, les scripts `studio.py`, `rendre_blend.py` et `verifier_blend.py` permettent les mêmes opérations. Exemple :
```sh
blender -b -t 1 --python-exit-code 20 -P studio.py -- essai/30/champignon.glb essais-photos --native --save --blenddir scenes --views none
blender -b scenes/champignon.blend -t 1 --python-exit-code 21 -P verifier_blend.py -- controles/champi.json
blender -b scenes/champignon.blend -t 1 --python-exit-code 22 -P rendre_blend.py -- essais-photos 3q,profil,contre-plongee 600 32 neutre
```
Le shader de peau utilise une diffusion sous la surface native ; les animaux ont de vraies courbes de fourrure attachées aux sommets des surfaces déformées par des coordonnées barycentriques. Les scènes incluent les textures. Les matières PBR standards et les formes animées sont dans le GLB ; la fourrure éditable, le plateau, les commandes de regard et les réglages Cycles se trouvent dans le `.blend`.

## 4. Recadrer une preuve et réutiliser les gestes
```sh
python rendu_cpu.py essai/30/champignon.glb portrait.jpg 22 610
python rendu_cpu.py essai/30/champignon.glb lamelles.jpg 25 610 -.50 macro-lamelles
python gestes_classe.py entrees/ours.glb banque-regénérée.npz
python exporter_banque_glb.py essai/30/champignon.glb banque-seule.glb
```
Le raster CPU est un moteur de contrôle géométrique : perspective, rig/squelette réels, profondeur, tangentes, textures et rugosité PBR. Ce n'est pas le moteur Cycles. Les images 2D et les scènes téléchargeables sont explicitement distinguées dans les planches. `REFERENCES_BOTANIQUES.md` et `REFERENCES_STUDIO.md` documentent les observations de forme et les méthodes de profil cinéma sans redistribuer de photos de référence.
