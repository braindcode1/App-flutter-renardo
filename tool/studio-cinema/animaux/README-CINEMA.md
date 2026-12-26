# L'école de Riko — pipeline des compagnons cinéma

Cette pipeline n'est pas un remplacement des ressources embarquées GLB : c'est une
variante artistique Blender autonome destinée à créer des épisodes vidéo, illustrations
et cinématiques hors temps réel. Les 18 fichiers GLB mobiles gardent leurs budgets.

## Ce qui est modélisé et rendu réellement

- Relief et raccord organique du museau par union lissée de champs de distance (SDF) dans le pivot de tête,
  avec transfert de la couleur du maillage original. Les sources restent présentes,
  masquées pour les retrouver si nécessaire.
- Orbites sculptées, bords de paupières charnus, iris/pupille et reflets physiques,
  truffe à microrelief, sillon du museau, pavillons d'oreille en creux, relief des pattes.
- Groom Hair Curves natif Cycles : racines distribuées avec pondération par aire,
  couleur transférée de la peau, orientation anatomique, variation de longueur,
  rayon effilé, profils par espèce et par partie du corps. Pelage plus long sur
  la crinière du lion et la queue de l'écureuil; duvet court des oisillons,
  peau finement texturée du cochon et de la tortue.
- Plumes lamellaires modélisées sur les ailes et le poitrail de la chouette.
  Piquants fins complémentaires pour le hérisson.
- Eclairage de studio, fond cyclorama, caméra de portrait et ombres.
- 10 clips GLB gardés sous forme de pistes NLA (marqueurs nommés sur la timeline).
  Les valeurs des Actions Blender sont hachées avant et après. Les poils/plumes
  sont solidaires du support et suivent les articulations dans chaque geste.

Les concepts GPT Images sont une direction artistique, pas une prétention
d'égalité avec un rendu de cinéma réalisé par des artistes humains.

## Construire un compagnon

Blender 4.3+ avec NumPy inclus :

```sh
blender -b -t 2 -P studio_animaux.py -- \
  /chemin/ours.glb /chemin/sortie --density 23000 --res 768 --samples 80 --before
```

Option `--no-render` : produit uniquement le .blend et le rapport de tests.
Option `--pose Saut --fraction 0.53` : portrait d'une pose d'animation.
Tous les paramètres restent modifiables dans Blender; pas de script Python
à exécuter automatiquement lorsqu'on ouvre le fichier.

## Débruitage

Sur un Blender officiel avec OIDN intégré, il suffit d'activer le débruitage
Cycles. Sur la version cloud Blender 4.3.2 sans OIDN, option :

```sh
--oidn /chemin/oidnDenoise
```

Elle utilise le débruiteur Intel Open Image Denoise officiel (Apache-2.0),
avec le HDR linéaire et les passes albédo/normales ray-tracées, avant
la conversion AgX. Le PNG brut est conservé comme preuve du rendu réel.
Documentation : https://github.com/RenderKit/oidn/blob/master/doc/examples.md
Distribution de test : https://github.com/RenderKit/oidn/releases/tag/v2.3.3
Le binaire n'est pas distribué avec les fichiers Riko.

## Lire les scènes

1. Ouvrir `<animal>-cinema.blend`, Blender 4.3+.
2. Choisir la vue caméra et le marqueur de timeline du geste voulu.
3. À chaque marqueur, le clip commence, durée identique au GLB; les pistes
   NLA ont été placées successivement. Un aperçu Repos est prêt.
4. Cycles pour rendu natif Hair Curves. Pour une vidéo, définir un range
   de frames, enregistrer une séquence PNG puis composer.
5. Pour le jeu mobile, utiliser le GLB léger séparé : les Hair Curves natives
   ne sont pas un format d'échange glTF, et une conversion en milliers de
   maillages de poils augmenterait le poids sans intérêt temps-réel.

## Vérification d'un .blend sauvegardé

```sh
blender -b animal-cinema.blend -t 1 --python verifier_blend.py
```

Contrôle : dix marqueurs/pistes, valeurs des Actions identiques au hash
pré-sculpture, mouvement des dix clips à cinq instants, parentage des poils et
plumes invariant à cinquante instants, images embarquées, fichier autonome.

## Piloter une séquence depuis Claude ou un agent IA

```sh
blender -b ours-cinema.blend -t 2 -P rendre_clip_cinema.py -- Coucou sortie --poster .5
blender -b ours-cinema.blend -t 2 -P rendre_clip_cinema.py -- Saut sortie --sequence --step 1
```

Le script cadre tout le geste (saut, roulade, danse) et utilise les marqueurs
du fichier. Les images PNG sont exportées sans musique ni bande sonore. Elles
peuvent ensuite être montées avec les scènes, voix et décors de l'école.
