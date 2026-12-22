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
