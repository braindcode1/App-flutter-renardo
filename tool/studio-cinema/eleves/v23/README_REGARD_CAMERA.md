# Regard_Camera — variante GLB studio opt-in, 151e clip

Ne remplace pas les 150 clips d'origine ni le pack V23. Crée un **nouveau fichier GLB séparé** à partir de n'importe quel élève studio V23 à 150 clips (y compris après finition mains/poignets, si cette entrée reste 150 clips). Les deux exemples Lina et Kenji ont été faits depuis V23 avant finition mains, à titre de pilotes non destructifs.

Le vrai clip Idle_11 a une inclinaison de tête vers le bas d'environ -14,46°, au-delà du cône vertical des morphs du regard. Regard_Camera réutilise tous les gestes corporels et la bouche du clip Idle original, conserve clignements complets et sourcils, et produit seulement de nouvelles samples Head rotation / quatre gaze weights / réglage de paupières pour **son** clip additionnel. Une micro variation naturelle de pitch +/-0,4° est conservée. Le regard est calculé dans le repère du crâne réellement posé, selon l'azimut caméra (9° par défaut), à hauteur des yeux. Les deux pupilles gardent la convergence légère originale ; mesure géométrique de proxy sur scène Lina : écart vers caméra 0,416° et 1,558°. Sur le vrai 151e clip à frame18, sans override de pose : Lina 0,350° / 1,635°, Kenji 0,367° / 1,669° (fit ellipsoïde ocular et centroïde UV pupille).

## Utilisation (séparée, facultative)

```bash
python append_regard_camera.py V23_150.glb V23_151_REGARD_CAMERA.glb --camera-yaw 9
python validate_regard_camera.py V23_150.glb V23_151_REGARD_CAMERA.glb
node validate_khronos.mjs V23_151_REGARD_CAMERA.glb
```

Pour Kenji, expression un peu plus alerte, préserver forme amande : `--kenji-alert` (réglage conservateur) ou `--lid-rest -.14` (pilote avec ouverture plus lisible). Le paramètre reste limité à [-.18,.08], et n'affecte que le repos du nouveau clip ; les clignements complets et clins unilatéraux restent exacts (le réglage de repos s’annule dès une clé de fermeture complète). La source 150 clips est intacte.

## Preuves
- Les deux variantes possèdent 151 clips, les 150 JSON animations d'origine et le préfixe BIN sont strictement identiques à leur V23, nœuds, skin, textures, meshes et matériaux exacts. Le 151e clip ne change que Head/yeux/lids ; les autres tracks, y compris bouche, sont réutilisés exactement. Khronos 0 erreurs, 9 avertissements hérités.
- `preuve_regard_camera_clip.png` : rendu du vrai 151e clip (frame18), sans neutralisation manuelle de la pose ni remplacement des weights.
- Pour vidéo/Claude : sélectionner le clip `Regard_Camera`, caméra fixe eye-level à azimut +9° relatif au personnage. Ne pas tourner le modèle à +9° en gardant caméra fixe à 0° : ce serait l'orientation inverse.

## Prévisualisation réelle (facultatif)
```
python render_subset_glb.py V23_151_REGARD_CAMERA.glb TEMP_REGARD.glb Regard_Camera
blender -b -t 2 --python blender_studio_portrait_regard_camera_clip.py -- TEMP_REGARD.glb portrait.png Regard_Camera 18 9
# npm dependencies: three, playwright, @sparticuz/chromium (Linux renderer)
node render_regard_camera_preview.mjs TEMP_REGARD.glb frames 9 18
ffmpeg -framerate 18 -i frames/%04d.png -c:v libx264 -pix_fmt yuv420p -an preview.mp4
```
Le fichier temporaire n'a qu'un clip (Regard_Camera) pour économiser la RAM; ne jamais distribuer cette dérivée à la place du 151-clips optionnel. Le clip ne comporte aucun audio ou musique et ne remplace pas une animation de dialogue complète.

## Pose native Blender Kenji (option supplémentaire)

`kenji_alert_native.blend` est une vraie scène de portrait contrôlable, indépendante des GLB 150/151. À partir du 151e clip et de sa frame 18, elle ajoute un correctif orbital coordonné à la géométrie des yeux, peau et paupières : 4 375 vertices de Tete et 3 036 vertices de Paupieres déplacés, sans toucher les GLB livrés. Dans Blender, régler la propriété custom de scène `Portrait_Alert_Strength` entre 0 et 1 (défaut 0.85). Les deux shape keys natives `Portrait_Alert` sont pilotées ensemble; le driver se désactive au clignement complet ou clin gauche/droit. Le fichier sauvegardé a été réouvert et testé : slider 0 -> valeurs 0/0, slider 1 -> 1/1, chaque fermeture complète -> 0/0. C'est une référence de pose éditable, pas un remplacement de la bibliothèque de clips complète.

```
python render_subset_glb.py kenji_regard_camera_151.glb TEMP_REGARD.glb Regard_Camera
blender -b -t 2 --python blender_kenji_alert_scene.py -- TEMP_REGARD.glb kenji_alert_native.png Regard_Camera 18 9 kenji_alert_native.blend
blender -b -t 2 kenji_alert_native.blend --python validate_kenji_alert_scene.py
```
