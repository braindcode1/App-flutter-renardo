# Miamonde • Végéfruités cinéma V7 (studio uniquement)

Générateur **indépendant** du jeu mobile historique : ce dossier n'écrase aucun fichier de `tool/glb` ou `assets`. Les GLB vidéo contiennent les 163 animations source et leurs 20 alias historiques, soit 183 clips et cinq morphs de visage sur le rig original. Le nuage Fadasse n'a pas de squelette humanoïde : un GLB statique et un GLB studio à 6 clips de transformation sont fournis séparément. Édition V7 de 30 hôtes, deux cartes bonus (Ananasia, Nuagine), Fadasse V5 ; pas 750 cartes redessinées.

## Reproduire les exports

Dépendances : Blender 4.3.2, Python embarqué Blender compatible avec `numpy`, `scipy`, `scikit-image`, `Pillow`. Pour les vérifications, Python 3 + Pillow. Un environnement testé utilise Python 3.13 (numpy 2.5.5, scipy 1.18.1, scikit-image 0.26.0, Pillow 13.0.0). Si nécessaire préparer un dossier de modules correspondant **exactement** au Python de Blender avec `python3.13 -m pip install --target /chemin/deps -r requirements.txt` et `export MIAMONDE_PYTHONPATH=/chemin/deps`. Ne pas installer des dépendances dans le runtime mobile.

```bash
# Depuis la racine du dépôt ; destination externe/versionnée obligatoire.
S=tool/studio-cinema/vegefruits/v7
bash "$S/export_studio.sh" "$PWD" /tmp/riko-miamonde-v7 citronella
bash "$S/export_studio.sh" "$PWD" /tmp/riko-miamonde-v7-tous
# Reprendre un export interrompu : même sortie ; les GLB terminés sont conservés.
```

Le wrapper vérifie les SHA-256 des **quatre seules entrées du dépôt** : cartes.json, ia-enfants.json, fraise.bin, gestes.bin. L'identité des deux fichiers binaires du rig original est contrôlée avant tout export ; si le catalogue ou le rig évolue, mettre à jour le contrôle et refaire les tests d'ABI après inspection. Aucune copie ni modification d'un fichier du dépôt en place. Le wrapper refuse notamment les destinations assets/lib/web/tool/glb. Pour les scripts spécifiques, `RIKO_REPO_ROOT=/chemin/depot` indique le dépôt d'origine ; le dossier source est relogeable. Les 32 atlas sources PNG et leurs SHA-256 sont intégrés dans ce dossier. Le profil de texture n'utilise aucun service externe, aucune clé, aucun appel réseau. Les références sources sont des images GPT de matériaux botaniques authentiques ; l'objet GLB est généré par maillage et textures calculés. Les sources PNG sont des matériaux de départ, pas des captures de rendu. Voir README-MACRO-V7.md pour la géométrie des espèces.

## Développement et contrôle

```bash
export RIKO_REPO_ROOT="$PWD"
python3 "$S/repo_config.py"
PYTHONPATH="${MIAMONDE_PYTHONPATH:-}" blender -b -t 1 --python-use-system-env --python "$S/verifier_anatomies.py"
python3 "$S/verifier_miamonde_hd.py" /tmp/riko-miamonde-v7-tous --extras ananasia nuagine --reference /chemin/edition-v5
# Optionnel : valider tous les fichiers via le Khronos glTF Validator (Node CLI).
# Un seul modèle de basse définition pour contrôle de silhouette, non livrable :
MIAMONDE_PREVIEW=1 bash "$S/export_studio.sh" "$PWD" /tmp/riko-test ananasia
```

Les sorties V7 utilisent texture albedo, normale et carte AO/rugosité/métal (2048²) et textures des feuilles. Les paramètres de sous-surface spécifiques du studio Blender sont réservés au rendu de scènes ; **pas d'extension de rendu propriétaire prétendument portable** dans le GLB. Les assets vidéo sont plus volumineux et plus détaillés que les assets mobiles. Le générateur `cartes.py --cinema-v7 --macro-only` est optionnel pour les cartes végétales à matière source documentée ; ne pas relancer l'ensemble de la collection en production sans profilage et validation éditoriale.

Pour le studio Blender, importer un GLB V7, choisir une pose, régler les variantes de caméra et éclairage avec `studio_miamonde_hd.py`, et exporter une scène .blend distincte. Les planches générées à partir de captures Three.js doivent être identifiées comme rendus réels des GLB, distinctes des concepts GPT Images.
