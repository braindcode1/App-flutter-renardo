# L'École de Riko · 25 enseignants cinéma V16

25 personnages originaux autonomes au format glTF 2.0 binaire : les 24 enseignants et leur proviseur Carotin. La mascotte Riko est livrée séparément. Chaque fichier porte son vrai costume de matière et sa géométrie cinématographique, distincts des profils mobiles qui ne sont pas remplacés.

## Utiliser le personnage
- Dans Blender : Fichier > Importer > glTF 2.0, puis ouvrir le `.glb` qui porte l'espèce du personnage. Sa peau, ses vêtements, ses yeux, sa bouche et ses accessoires sont embarqués. Les 18 animations d'origine et les 12 gestes de classe sont disponibles dans l’éditeur d'actions. Les nouveaux clips commencent par `Classe_`. Pour l’export vidéo, configurer caméra, éclairage, puis rendre l’animation. Aucun service en ligne n'est nécessaire.
- Dans un projet Three.js : charger le GLB avec GLTFLoader, créer un AnimationMixer pour `gltf.scene`, choisir l’un des mouvements de `gltf.animations` puis `clipAction(clip).play()`. Pour les morphs de visage, le dictionnaire du maillage porte les noms historiques.
- Les 25 rigs ont 52 articulations. Les 32 entrées de morph appliquées à cinq maillages correspondent à 16 noms d'expression distincts ; ce ne sont pas 32 nouveaux contrôles indépendants. Les 12 gestes sont des animations réutilisées sur les 25 personnages : 300 instances, pas 300 chorégraphies différentes.
- Les PBR et textures sont embarqués. La diffusion sous la surface réglée dans Cycles, les vrais cheveux éditables des animaux et un éclairage studio reproductible sont des enrichissements des scènes Blender, pas des propriétés du GLB standard. Le livre apparaissant dans certaines preuves vidéo est un accessoire de scène.

## Validation
Chaque GLB est testé par Khronos et placé dans cette archive seulement après une comparaison binaire des articulations, des liens, des 18 animations historiques, des mains et des morphs, puis une lecture des 12 animations de classe. Après compression une seconde lecture du CRC et de SHA-256 vérifie les 25 fichiers. Le manifeste fourni donne pour chaque personnage son rôle, le nombre de triangles et ses sommes de contrôle. Les avertissements Khronos de nœuds skinnés non racines sont hérités de la hiérarchie source, qui a été laissée intacte pour l'interopérabilité. Ces fichiers de studio ne sont pas un test de performances sur téléphone réel.
