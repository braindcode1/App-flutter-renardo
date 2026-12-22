# Outils Blender : carte de l'école et Renardeau

Scripts utilisés pour retravailler `assets/3d/carte/*.glb` et `assets/3d/renardeau.glb` (Blender 5.2).
Captures avant/après : `captures-blender/`.

| Script | Rôle |
|---|---|
| `pipeline_carte.py` | Allège les pièces lourdes, fusionne par matériau les pièces qui bougent ensemble (animations identiques), précalcule les ombres de contact dans la couleur des sommets, rend les tuiles jointives. |
| `emblemes_salles.py` | Ajoute un emblème au-dessus de la porte de 13 salles (symbole en matériau « Accent », donc à la couleur de la salle). |
| `renardeau_anims.py` | Anime la queue, les oreilles, la mâchoire et les doigts dans les 15 clips, ferme les coutures de boucle, ajoute « Oui », « Non », « Tete_penchee ». Maillage et textures inchangés. |
| `compresser.mjs` | Quantification des maillages (KHR_mesh_quantization, lue nativement par three.js), animations non touchées. |
| `verifier_compression.py` | Compare deux dossiers de GLB : même boîte de chaque pièce à 4 instants de chaque animation. |
| `glb_info.py`, `anim_info.py` | Inventaire d'un GLB ; analyse des clips (durée, couture de boucle, dérive). |
| `serveur-apercu.mjs` | Sert la carte comme `lib/jeux/serveur.dart` pour la voir dans un navigateur. |

Ordre : `pipeline_carte.py` (traiter_tout) → `emblemes_salles.py` (traiter_salles) → `compresser.mjs` → `verifier_compression.py`.
Pour Renardeau : importer à 30 images/s (`scene.render.fps = 30`) avant `renardeau_anims.ameliorer(armature)`, sinon l'export raccourcit les clips.

## Cinématique « Bienvenue dans mon école »

`assets/videos/ecole-intro.mp4` (14,7 s, 1280×720, 30 i/s) : Renardeau présente l'école sur sa voix `ecole-intro.mp3`
(vue aérienne → Renardeau salue → travelling devant les classes → le drapeau de la visite → vue d'ensemble).
La mâchoire suit l'ouverture de bouche de `assets/voix/bouches.json`. Musique de fond : `nature.mp3` à faible volume.

```
blender -b --factory-startup -P cinematique_ecole.py -- <dépôt> ecole.blend
blender -b ecole.blend -P rendre_cinematique.py -- images 1-440 100
ffmpeg -framerate 30 -i images/f%04d.png -i assets/voix/ecole-intro.mp3 (voix décalée de 2 s) ... ecole-intro.mp4
```
La vidéo n'est pas encore lue par l'appli (il faudrait un lecteur vidéo dans `lib/ecrans/ecole.dart`).
