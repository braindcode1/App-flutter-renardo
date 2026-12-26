# Direction artistique du regard et des mouvements

Objectif : personnages accueillants, lisibles sur un petit écran, avec un style de dessin animé cohérent. Il ne faut pas viser le photoréalisme d'un enfant réel.

## Recherche
- Karl F. MacDorman et al., *Too real for comfort? Uncanny responses to computer generated faces*, Computers in Human Behavior (2009), [étude](https://pmc.ncbi.nlm.nih.gov/articles/PMC4264966/) : les dimensions atypiques et le décalage entre le réalisme des yeux et du reste du visage peuvent susciter un malaise. Nous réduisons donc l'ouverture, les reflets et l'intensité de l'œil sans modifier arbitrairement l'identité.
- MacDorman et Chattopadhyay, *Reducing consistency in human realism increases the uncanny valley effect*, Cognition (2016), [étude](https://pubmed.ncbi.nlm.nih.gov/26435049/) : garder un niveau de stylisation homogène entre peau, yeux, cils et bouche.
- Hoffman et al., *Pixar's Inside Out 2: Character Rig Challenges and Techniques* (SIGGRAPH 2024), [publication Pixar](https://research.pixar.com/docs/2024.SiggraphTalks.HNSZ.pdf) : contrôler les paupières et la cohérence du regard des deux yeux plutôt qu'un globe isolé.
- [Blender — Shape Keys](https://docs.blender.org/manual/en/5.2/animation/shape_keys/introduction.html) : les morphs relatifs permettent de mélanger expressions, clignements et poses correctives. Un export glTF utilise les mêmes cibles.
- [RenderMan — Louise](https://prod.renderman.pixar.com/louise) : ombrer le blanc de l'œil et maîtriser le reflet ; adapté ici à un PBR léger pour mobile, sans shader photoréaliste supplémentaire.

## Réalisation
`regard_avatar.dart` et `regard_avatar.py` : ouverture des yeux moins haute, déformation coordonnée de l'orbite et de la peau, arc de paupière recalculé, sourcils rapprochés, sourire initial moins large, quatre reflets réduits, iris officiels adoucis en WebP. Les quatre directions de regard tournent les globes autour de leur propre centre, avec les deux yeux coordonnés. Les expressions peuvent se combiner aux mouvements de tête. Pas de nouveau visage issu d'une photo.

Le moteur IK conserve les 18 clips originaux, les identifiants des 84 gestes connus, leurs articulations et leur durée. Il affine la respiration, les retards des doigts et de la tête, les transitions vers/depuis le repos ; les boucles et les poses assises intentionnelles restent traitées séparément. 48 gestes du studio couvrent les ateliers, la vie quotidienne, la motricité, l'école et les interactions. Les exports contiennent les expressions et regards avec les clips de création.

## Reproduire
- `python tool/avatar/regards.py` : 28 iris ; `python tool/avatar/sourcils.py` : les indices des composants.
- `node tool/avatar/gestes_studio.mjs <eleve.glb>` : clips et expressions (playwright, esbuild, three).
- `python tool/serie/export_avatar.py <dossier> --desktop --etape 0` : les 28 élèves et les 150 clips. Choisir `--etape 1..5` pour CE1 à 6e.
- Contrôler avec GLTF Validator (sans limite de messages), Blender, Three.js et les tests Flutter. Regarder les yeux de face, trois-quarts, en mouvement et à petite taille. Ne pas considérer le seul export technique comme une validation esthétique définitive.

Contrôle du squelette : correction de la pronation du poignet au passage de ±π, repli orthonormal des axes de la main si presque colinéaires et limite de vitesse angulaire bidirectionnelle. Les boucles sont traitées circulairement. Le test `gestes-studio.test.mjs` examine les quaternions quantifiés et leur variation à 12 images/s, sans modifier le nom ni la durée des clips.
