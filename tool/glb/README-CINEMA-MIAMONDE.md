# Miamonde — bibliothèque cinéma HD

Le profil d'export cinéma enrichit les hôtes des épisodes de Miamonde et les Végéfruités des cartes, en conservant la nomenclature du squelette, les cinq morphs de bouche et les 163 gestes du moteur `tool/glb`. Ce sont de **vrais GLB animés**, pas des images IA transformées arbitrairement en modèles. Les planches GPT Images sont des références artistiques ; les rendus Blender montrent les vrais maillages.

## Profils séparés

- Le générateur compact existant (`creer.py`, `cartes.py` sans option) reste disponible et conserve ses assets WebP et sa structure historique.
- `cinema_hd=True` ajoute géométrie et atlas plus détaillés, concavité du sourire, bords de paupières inférieurs, matières PBR séparées (fruit cireux, peau, tissu, cuir, feuillage, akènes), microtexture et vrais akènes de la fraise. Textures JPEG/PNG standard, clearcoat/sheens/specular optionnels glTF et pas de dépendance extérieure au GLB. Les maillages et le rig sont calculés pour chaque personnage.
- Le studio Blender ajoute le SSS, le microrelief procédural, l'éclairage de plateau et une scène éditable. Le SSS de Blender n'est pas garanti dans le GLB portable : l'extension Khronos `KHR_materials_scatter` est encore un projet en discussion, et nous ne l'imposons pas aux lecteurs existants.

## Installer et reproduire

Un environnement Blender 4.x avec Python compatible et `numpy`, `scipy`, `scikit-image` et `Pillow` est nécessaire. Le profil HD rasterise les UV par blocs de 32 000 texels et le runner crée un processus neuf par héros pour limiter la RAM. Les sources utilisent les fichiers existants `assets/3d/profs/fraise.bin`, `gestes.bin`, `assets/data/cartes.json`, `ia-enfants.json`.

```bash
# Dossier neuf versionné : ne pas écraser la bibliothèque actuelle.
bash tool/glb/exporter_miamonde_lot.sh sortie/miamonde-hd-v1
# Option : les quatre héros d'abord. Le runner réouvre Blender par personnage et reprend les fichiers terminés.
# MIAMONDE_PYTHONPATH=/chemin/dependances permet d'utiliser des packages installés à part.
blender -b --python tool/glb/miamonde_hd.py -- sortie/miamonde-hd-v1 tomatina carotin fraisie chef-potiron
# Nuage Fadasse (statique historique + prop animé original + scène Blender).
blender -b --python tool/glb/fadasse_hd.py -- sortie/miamonde-hd-v1/fadasse
cp sortie/miamonde-hd-v1/fadasse/*.glb sortie/miamonde-hd-v1/
python tool/glb/miamonde_compat.py sortie/miamonde-hd-v1
python tool/glb/verifier_miamonde_hd.py sortie/miamonde-hd-v1
```

La bibliothèque propose les 29 hôtes végétaux/assimilés distincts de la Saison 1, plus Carotine (version carte différente du Carotin de la série) et Fadasse. Noé conserve le modèle élève déjà géré par `tool/serie`. Violette (yaourt) et Cacahuète n'ont pas d'espèce équivalente dans le catalogue historique ; ce sont de nouveaux gardiens originaux, à valider artistiquement. Fadasse garde son apparence de nuage violet-gris, éclair jaune, petites bottes indigo. Sa version statique reste compatible avec `chose()`, sa version studio possède six animations d'objet (pas de squelette humanoïde ni de gestes artificiellement annoncés à 163).

Les hôtes riggés ont 163 mouvements distincts et 20 aliases des noms historiques (183 entrées glTF). Les aliases renvoient à des mouvements correspondant au sens du geste, pas à une copie exacte de l'ancien mouvement. Les fichiers sont vérifiés par structure (rig identique, 5 morphs, clips, matières, textures) et ont passé le validateur officiel Khronos : 32 fichiers, 0 erreur. Les avertissements de tangentes générées par le lecteur et de maillages skinnés non racines sont documentés dans le journal joint. Le manifeste fourni calcule le SHA-256 et la taille de chaque vrai fichier.

Pour toutes les cartes Végéfruités, en lot versionné :

```bash
# Une seule variante par espèce, trois gestes, pour comparer visuellement.
python tool/glb/cartes.py sortie/veges-hd-especes 0 1 --especes --cinema-hd
# Exemple complet (répartir 0..3 dans 4 processus selon la mémoire/CPU).
python tool/glb/cartes.py sortie/veges-hd-v1 0 4 --cinema-hd
```

Ce profil de cartes applique les finitions aux 750 variantes et 127 espèces, sans attribuer les nouveaux noms de série aux cartes existantes. Un export complet des 750 doit être exécuté et validé avant publication : les contrôles de fiches ne valent pas une régénération binaire complète.

## Atelier cinéma Blender

```bash
blender -b --python tool/glb/studio_miamonde_hd.py -- sortie/Studio_Miamonde sortie/miamonde-hd-v1/tomatina.glb:Coucou sortie/miamonde-hd-v1/carotin.glb:Repos_Mains_Hanches sortie/miamonde-hd-v1/chef-potiron.glb:Parle_Explique sortie/miamonde-hd-v1/fadasse-static.glb:Repos:.62
```

La scène `.blend` importée conserve les animations. Elle utilise des matériaux SSS/velours réels, des sources lumineuses studio et une caméra cadrée sur les vrais sommets skinnés (pas sur les widgets d'armature). `MIAMONDE_STUDIO_WIDTH` et `MIAMONDE_STUDIO_SAMPLES` règlent la résolution et les samples Cycles. Le PNG est un rendu du fichier 3D et non une illustration GPT Images.

## Intégration de rendu Miamonde, sur demande

Utiliser `MIAMONDE_HD=/chemin/sortie/miamonde-hd-v1` avec les scripts des épisodes Miamonde. Le module `tool/serie/miamonde-assets.mjs` mappe les anciens identifiants `prof()` vers les hôtes HD. Si la variable n'est pas définie ou si le fichier manque, `profM()` et `choseM()` renvoient le modèle historique. Aucun autre épisode, avatar professeur Flutter ni CDN n'est basculé par défaut.

Ne pas promettre que les changements de source ont déjà remplacé tous les fichiers historiques : publier ensuite dans une nouvelle version d'assets, vérifier les liens de catalogue et seulement basculer le rendu/l'application après validation.

### Passe artistique V5 optionnelle
Le Chef Potiron et Fadasse possèdent une révision V5 optionnelle pour tester les orbites plus intégrées et les yeux moins ronds/blancs. Toujours générer dans un autre dossier avant de remplacer la V4 validatée :

```bash
blender -b --python tool/glb/miamonde_hd.py -- sortie/miamonde-v5 chef-potiron --v5
blender -b --python tool/glb/fadasse_hd.py -- sortie/fadasse-v5 --v5
```

Les exportations V4 ont été conservées. Deux versions des yeux du Chef ont été réellement rendues ; la V5b plus petite et plus enfoncée a été retenue. Fadasse V5 projette ses sourcils et paupières sur le vrai volume du nuage ; l’iris épouse la sclère. Ces trois fichiers ont passé les contrôles face, trois-quarts et profil et la validation glTF. Ils ont été copiés avec les autres modèles V4 dans un dossier final indépendant. Le dossier V4 original reste non modifié. Les captures des 31 personnages et les quatre poses testées de Fadasse sont des rendus des GLB.

## Références techniques
- [Spécification glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) — PBR portable, matériaux et textures standard.
- [KHR_materials_sheen](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_sheen/README.md) — couche de brillance des microfibres pour les étoffes.
- [KHR_materials_clearcoat](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_clearcoat/README.md) — revêtement diélectrique des surfaces cireuses.
- [Blender Principled BSDF](https://docs.blender.org/manual/fr/4.2/render/shader_nodes/shader/principled.html) — diffusion sous la surface, utilisée dans les scènes cinéma.
- [Projet KHR_materials_scatter](https://github.com/KhronosGroup/glTF/pull/2579) — extension de diffusion en cours de discussion, non exigée par les fichiers portables.
