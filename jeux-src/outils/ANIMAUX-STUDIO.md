# Compagnons 3D – finition studio

Les 18 compagnons **du jeu** (10 de la ferme et 8 de la forêt) restent les mêmes personnages et gardent leurs dix animations. Les nouveaux générateurs remplacent l'aspect plastique par une direction plus organique : iris striés, sourcils et paupières courbes, truffes arrondies, nuance des joues et du ventre directement dans le maillage, reflets discrets, microrelief de pelage/peau/plumes en PNG intégré au GLB, moustaches par espèce, plumes d'ailes et doigts du poussin. L'écureuil conserve sa palette officielle grise et blanche.

## Régénération

Depuis un dossier de travail situé sous jeux-src/outils (node_modules de jeux-src requis) :

```sh
node ../animaux-3d.mjs
node ../animaux-3d-v3.mjs
```

Les générateurs utilisent le module `animaux-finition.mjs`, exportent dans `out-v2/` et `out-v3/` et n'écrasent pas les ressources Android.

Comparer à une génération précédente (mêmes répertoires out-v2 et out-v3) :

```sh
node verifier-animaux-studio.mjs /ancienne /nouvelle
```

Le test vérifie les 18 noms, les 180 animations jusqu'aux données de chaque sampler, et la présence de textures et couleurs. Les nouveaux GLB ont aussi passé glTF Validator (0 erreur ; avertissements : génération de tangentes). Le pack représente 6,60 Mo bruts et environ 2,49 Mo deflate, contre 2,71 Mo / 0,64 Mo pour la génération d'origine. Ne remplacer les modèles embarqués qu'après vérification du budget AAB ; autrement publier les nouveaux modèles dans la bibliothèque studio en téléchargement optionnel. Le résultat est une amélioration des modèles stylisés adaptés au mobile, non une reproduction d'un concept GPT Images de cinéma.

## Optimisation mobile sans perte

Lancer `optimiser-animaux.mjs` (glTF Transform, weld/dedup/prune) dans un environnement Node de production d'assets. Résultat mesuré : 6 601 704 → 4 296 020 octets bruts (-35 %), 2 098 228 octets deflate, contre 676 222 avant la refonte. Les 180 clips et 1 271 pistes ont exactement les mêmes valeurs, noms et canaux ; 18 GLB sans erreur stricte. La CI doit toujours confirmer la taille signée avant publication.
