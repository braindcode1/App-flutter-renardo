# Riko — version cinéma Blender

Cette scène part du vrai personnage lapin Riko de L'école de Riko, son pull vert et ses lunettes, et de son modèle mobile existant. Le fichier mobile GLB demeure séparé. Le fichier Blender est autonome : les textures sont embarquées et le studio est inclus.

## Ouvrir et animer

1. Ouvrir `Riko_Cinema_Natif_Final.blend` avec Blender 4.3 ou ultérieur.
2. Sélectionner l'objet Armature dans la collection **01 • RIKO / modèle et rig**.
3. Dans Dope Sheet → Action Editor, choisir l'une des 18 animations originales, par exemple `Wave_One_Hand_Armature`, `Idle_11_Armature`, `Talk_with_Hands_Open_Armature`.
4. Pour travailler rapidement, sélectionner le calque **Animation légère • sans groom** dans View Layer, puis revenir à **Cinéma • rendu complet** avant le rendu.
5. Pour produire une image, utiliser la caméra portrait et le moteur Cycles. Pour une vidéo, définir la plage d'images de l'action et lancer Render Animation.

## Ce qui a changé

- Sous-poil, poils de garde, duvet des oreilles, sourcils, mains et microfibres du pull : 189 500 cheveux natifs Blender Hair Curves effilés (568 500 points), six zones de pelage et les sourcils. Les supports filaires invisibles au rendu portent les poids interpolés sur le modèle d'origine. Geometry Nodes copie les positions de ces supports après Armature vers les vraies courbes, avec rayon et couleur par fibre, et le shader cheveux Cycles réalise le rendu.
- Atlas cinéma des deux iris en 3072 × 3072 : regard recentré, iris radiaux ambrés, pupilles profondes et reflets doux. La projection barycentrique continue de chaque texel sur les vrais triangles 3D préserve la forme des iris jusque dans les coutures UV. Le reste de l'atlas d'identité est conservé.
- Formes du visage adoucies avec soudures de positions pour éviter les coutures UV; ouverture légèrement détendue, narines et sourire projetés sur la surface et riggés.
- Fourrure crème et beige, intérieur des oreilles velouté, nez cacao satiné, monture noire, pull vert à microrelief physique, moustaches légèrement allongées.
- Éclairage studio physique avec quatre lumières et cyclorama ivoire continu, caméra portrait.

Le groom cinéma natif est optimisé par courbes, mais reste volontairement plus lourd que le fichier destiné au téléphone. Le fichier intermédiaire Riko_Cinema.blend, constitué de tubes polygonaux skinnés, est un point de reconstruction, pas le fichier cinéma recommandé. Les poils sont skinnés : il ne s'agit pas d'une simulation dynamique de cheveux. Les animations restent celles du personnage fourni. Les yeux sont améliorés par atlas haute définition et géométrie locale, pas par l'ajout d'une nouvelle armature de regard. Les rendus réels améliorent le modèle existant; la planche GPT Images reste une référence artistique cinématique, pas une capture du modèle.

## Reproduire et vérifier

Dans le même dossier que le GLB `Riko_Lapin_Studio.glb` :

```bash
blender -b -t 2 --python probe_eyes.py -- Riko_Lapin_Studio.glb eye_geometry.npz
python iris_projection_riko.py Riko_Lapin_Studio.glb eye_geometry.npz Riko_Cinema_yeux.png
blender -b -t 5 --python cinema_riko.py -- Riko_Lapin_Studio.glb cinema-final --build-only
blender -b cinema-final/Riko_Cinema.blend -t 3 --python courbes_natives_riko.py -- cinema-final/Riko_Cinema_Natif_Final.blend
blender -b cinema-final/Riko_Cinema_Natif_Final.blend -t 3 --python verifier_courbes_natives.py
blender -b cinema-final/Riko_Cinema_Natif_Final.blend -t 3 --python rendu_cinema.py -- face
blender -b cinema-final/Riko_Cinema_Natif_Final.blend -t 3 --python rendu_cinema.py -- trois_quarts
```

Dépendances du premier script : Python, Pillow, NumPy. Le second s'exécute dans Blender et utilise NumPy fourni par Blender. Ajouter `--preview` à la commande de génération pour utiliser environ 24 % des fibres et une résolution réduite. Pour les machines avec une RAM limitée, le mode --build-only sépare la fabrication du fichier et le rendu : chaque angle s'effectue dans un nouveau processus Blender. Le fichier livré peut être rendu à 1200 × 1500 ou plus sur un poste adapté. Le moteur Cycles produit les rendus; ils ne sont pas des images générées séparément.
