# Studio Riko — export bibliothèque optimisé

Les GLB de jeu et leurs banques partagées restent inchangés. Pour la bibliothèque de création, exporter avec les textures standard et les 150 clips :

```sh
python tool/serie/export_avatar.py /tmp/riko-eleves --desktop
```

Dans un environnement d'authoring Node avec glTF Transform 4.5.1 (packages `@gltf-transform/core`, `@gltf-transform/functions`, `@gltf-transform/extensions`), utiliser `optimiser_eleves.mjs` depuis un dossier ayant accès aux dépendances. Pas de dépendance supplémentaire dans Flutter.

```sh
node optimiser_eleves.mjs /tmp/riko-eleves /tmp/riko-eleves-optimises
node verifier_clips.mjs /tmp/riko-eleves /tmp/riko-eleves-optimises
node verifier_maillages.mjs /tmp/riko-eleves /tmp/riko-eleves-optimises
```

Déduplication et suppression des objets inutilisés uniquement : pas de simplification ni compression des textures. Les vérifications décodent explicitement les accessors creux (morphs) et intercalés, vérifient les noms, canaux, poids, positions, textures UV, valeurs et durée des animations. Validation glTF stricte et rendu Three.js obligatoires avant livraison.

La version cinéma Blender (`studio_cinema.py`) n'altère pas les GLB mobiles. Le pont `a2f_visage.py` accepte des coefficients ARKit pré-calculés et les adapte aux morphs Riko. Les formes manquantes doivent être sculptées avant de prétendre à une compatibilité ARKit complète.
