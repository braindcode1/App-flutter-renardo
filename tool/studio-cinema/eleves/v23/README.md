# Riko — pipeline studio des élèves V22 / V23

Cette chaîne part exclusivement des GLB exportés par le générateur original, avec les 150 clips, et de `tool/enfants/enfants.py` du dépôt. Elle est distincte du mode mobile. Aucun asset GLB généré ou archive lourde ne doit être commité dans Git ; conserver les modèles distribués en artefacts séparés.

## Préparation

Placer les scripts listés ci-dessous ensemble dans un dossier `tool/studio-cinema/eleves/v23/` (ou tout autre dossier). Depuis la racine du dépôt, définir des chemins **relatifs** :

```bash
STUDIO=tool/studio-cinema/eleves/v23
SOURCE=tool/enfants/enfants.py
ORIGINALS=build/eleves-originals
BUILD=build/eleves-studio
mkdir -p "$BUILD/v17" "$BUILD/guides_v17" "$BUILD/v22" "$BUILD/guides_v22" "$BUILD/v23"
python -m pip install numpy scipy Pillow
```

`ORIGINALS` doit contenir exactement les 28 GLB déjà exportés avec 150 animations chacun (ex. `lina.glb`, `noe.glb`, `awa.glb`, `kenji.glb`). Les scripts n'exportent pas les clips originaux et ne les inventent pas ; utiliser le pipeline auteur du dépôt pour ce prérequis. Les entrées ne sont jamais modifiées sur disque.

## Reproduction du pack V22 puis V23

```bash
RIKO_LOD=studio RIKO_GUIDES="$BUILD/guides_v17" \
 python "$STUDIO/sculpt_groom_integrated_cinema_v17_family.py" \
 "$SOURCE" "$ORIGINALS" "$BUILD/v17"
python "$STUDIO/validate_rig.py" "$ORIGINALS" "$BUILD/v17"

python "$STUDIO/build_family_next.py" \
 "$SOURCE" "$ORIGINALS" "$BUILD/v17" "$BUILD/v22" "$BUILD/guides_v22" \
 --groom v22 --v17-guides "$BUILD/guides_v17" --resume
python "$STUDIO/validate_rig.py" "$ORIGINALS" "$BUILD/v22"
python "$STUDIO/validate_v22_full.py" "$SOURCE" "$ORIGINALS" "$BUILD/v17" "$BUILD/v22"

python "$STUDIO/build_family_v23.py" \
 "$SOURCE" "$ORIGINALS" "$BUILD/v22" "$BUILD/v23" --resume
python "$STUDIO/validate_rig.py" "$ORIGINALS" "$BUILD/v23"
python "$STUDIO/validate_v22_full.py" "$SOURCE" "$ORIGINALS" "$BUILD/v17" "$BUILD/v23"
python "$STUDIO/validate_v23_final.py" "$BUILD/v22" "$BUILD/v23"
```

Pour ne construire qu'un sous-ensemble, ajouter par exemple `--ids lina noe awa kenji` aux deux orchestrateurs. Chaque modèle est traité dans sa propre copie temporaire, puis déplacé atomiquement en destination seulement après les validations nécessaires. `--resume` saute les GLB déjà présents ; pour une nouvelle validation explicite, lancer les validateurs externes sur tout le dossier.

### Ordre exact des passes

1. V17 : `sculpt_groom_integrated_cinema_v17_family.py` — sculpture, paupières, groom/UV et matériaux portables.
2. V22 `build_family_next.py` : régénère les familles boucles/puffs avec `sculpt_groom_integrated_cinema_v22_family.py`, conserve les 18 autres grooms V17 ; `skin_material_v18.py`, `mouth_seal_v19.py`, `face_sculpt_v20.py`, `fix_lip_winding_v20.py`.
3. V23 `build_family_v23.py` : `face_brow_v23.py` (orbite), `brow_rebuild_v23.py` (nouvelle primitive sourcil, transfert des 2 morphs originaux, optimisation buffer après BIN source), `skin_detail_v23.py` (3 textures POT 512). Contrôles `validate_brow_v23.py` et `validate_rig.py` par élève.
4. Finition mains/poignets du dépôt peut être appliquée **après** V23 dans une copie séparée, sans remplacer la source V23.

## Scripts indispensables

- `sculpt_groom_integrated_cinema.py`
- `sculpt_groom_integrated_cinema_v17_family.py`
- `sculpt_groom_integrated_cinema_v22_family.py`
- `skin_material_v18.py`, `mouth_seal_v19.py`, `face_sculpt_v20.py`, `fix_lip_winding_v20.py`
- `build_family_next.py`
- `face_brow_v23.py`, `brow_rebuild_v23.py`, `skin_detail_v23.py`, `build_family_v23.py`
- `validate_rig.py`, `validate_mouth_v19.py`, `validate_v22_full.py`, `validate_brow_v23.py`, `validate_v23_final.py`

Dépendances : Python 3, NumPy, SciPy, Pillow. Les scripts ne nécessitent aucune API externe ou donnée d'une photo/film. Les validations préservent original BIN prefix, JSON de 150 animations, nœuds, matriciels skin, IDs de sourcils, matériaux et morphs. Les nouvelles primitives sont inspectées séparément sans affaiblir les contrôles historiques. Khronos glTF Validator doit être exécuté sur les GLB résultants ; Node package `gltf-validator` et script `validate_khronos.mjs` fourni en option. Les 28 V23 livrés ont passé 0 erreur, 9 avertissements/fichier hérités (dont tangentes générées).

## Guides et rendu studio (optionnel)

Blender 4.3+ :

```bash
blender -b -t 2 --python "$STUDIO/blender_groom_guides.py" -- \
 "$BUILD/guides_v22" "$BUILD/groom_studio_28_v22.blend" --all
python "$STUDIO/render_subset_glb.py" "$BUILD/v23/lina.glb" "$BUILD/lina_render_temp.glb" Idle_11
blender -b -t 2 --python "$STUDIO/blender_studio_portrait_v23_final.py" -- \
 "$BUILD/lina_render_temp.glb" "$BUILD/lina_portrait.png" Idle_11 18 18
```

`render_subset_glb.py` enlève uniquement les clips non utilisés d'une **copie temporaire rendu** afin d'économiser la RAM ; ne jamais distribuer cette dérivée à la place des modèles 150 clips. Les shaders SSS sont uniquement dans Blender. Les modèles glTF utilisent des textures albedo/roughness/normal portables, sans SSS prétendu.

## Archive finale, mains et poignets

Après validation du lot V23 : installez le paquet Node Khronos dans un dossier de travail, puis lancez :

```bash
python tool/studio-cinema/eleves/assembler_finitions_studio.py "$BUILD/v23" "$BUILD/eleves-v23-finitions.zip" --validator /chemin/vers/node_modules/gltf-validator
```

Le script vérifie les 150 clips, le préfixe BIN de l'original V23, les poids, les triangles, la géométrie des ongles et des poignets, et Khronos pour chaque élève. Il relit le CRC et le SHA-256 de chaque GLB en streaming avant de livrer le ZIP. Option --ids pour fractionner la livraison. Le molleton expérimental est facultatif (--fleece), désactivé dans les deux packs validés. Les GLB sources restent intacts.

**Validation de reproduction** : le dossier ORIGINALS doit être l'export complet **150 clips** de la même base qui a servi à la V17 et la V22 (les anciens exports 118 clips ne conviennent pas). Un Noé V23 reconstruit avec cette chaîne a fourni le même SHA-256 que le modèle validé : 757ea6f829d5aa976e4c12429b3355253143695e67ff5bf05883f0d5f499d479.

Pour obtenir exactement les entrées historiques de cette édition, exporter dans une copie de travail Git détachée du commit distant 0ac4d73864a2fc0d96c12df2ff0d4f48fa50b5e1 (arbre daf3adc99d71a0752ed91cfc94802c2011f478bf) :

```bash
git worktree add --detach ../riko-base-v23 0ac4d73864a2fc0d96c12df2ff0d4f48fa50b5e1
(cd ../riko-base-v23 && python tool/serie/export_avatar.py /chemin/vers/eleves-originals --desktop)
```

Sans portrait expérimental, aucun accessoire, étape par défaut 0. Exemple de preuve : Noé original SHA-256 8e9c0ccd6c530e80d12cb3bc794a60090fce42718bcad789d0d5fefcc38b7b2a, 150 clips, taille 13 781 468 octets. Un ancien export 118 animations ne peut pas servir de référence pour une V22/V23 existante.

Le fichier ORIGINALS_SHA256.txt permet de contrôler les 28 entrées historiques par sha256sum -c depuis le dossier des GLB exportés. Les 28 empreintes ont été confirmées en reconstruisant les fichiers à la révision indiquée.

La finition pigmentaire facultative V24 s'active avec --harmonise-teinte dans assembler_finitions_studio.py. Elle ne modifie que les textures des mains et des ongles, sans changer l'identité, les poids, la géométrie ou les 150 clips. Les deux archives V23 de la première livraison ne l'incluent pas.

## Regard caméra facultatif (151e clip, variantes séparées)
Pour un avatar de film qui regarde réellement la caméra, créer un fichier séparé à 151 clips, sans remplacer le pack 150 clips :

```bash
python "$STUDIO/append_regard_camera.py" /chemin/vers/lina-finitions-150.glb /chemin/vers/lina-regard-151.glb
python "$STUDIO/validate_regard_camera.py" /chemin/vers/lina-finitions-150.glb /chemin/vers/lina-regard-151.glb
```

Le clip Regard_Camera de 1,867 s réutilise le corps Idle_11 et les expressions existantes, ajuste la rotation de tête et les poids de regard/paupières (caméra eye level, azimut 9° par défaut). Les 150 clips, les squelettes, les matériaux, les maillages et le BIN existant sont conservés à l'identique. Pour Kenji seulement, --kenji-alert ajuste légèrement l'ouverture de repos sans changer l'identité. Variante testée sur Lina avec mains/poignets et harmonie pigmentaire V24, 0 erreur Khronos. Non activée sur mobile ou dans les packs 150 clips.
