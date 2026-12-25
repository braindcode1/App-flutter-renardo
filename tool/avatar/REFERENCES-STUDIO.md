# Direction artistique Riko — références de recherche

Le but n'est pas de reproduire un personnage ou un film Pixar. Utiliser des
principes techniques documentés pour concevoir les visages originaux de Riko ;
les planches GPT Images distinctes sont le cap artistique et les GLB rendus
sont la preuve d'avancement.

| Source primaire | Application au studio Riko |
|---|---|
| [Pixar, Inside Out 2: Character Rig Challenges and Techniques (SIGGRAPH 2024)](https://research.pixar.com/docs/2024.SiggraphTalks.HNSZ.pdf) | Déformer les bords supérieur et inférieur des paupières indépendamment ; maintenir le regard cohérent en trois-quarts ; préserver les coins des lèvres et les dents lors du sourire ; utiliser des formes correctives qui gardent du volume. |
| [Pixar — bibliothèque de recherche, notamment Face Rigging through Curvenet Parametrization et Blazing a New Trail of Curls](https://research.pixar.com/) | Retenir les approches de guides de déformation, de courbes capillaires et de contrôles fins ; pour Riko, créer des guides de mèches et des correctifs compatibles avec le squelette existant. |
| [Pixar, Crafting Feathers for the Bird Kingdom in Hoppers (SIGGRAPH 2026)](https://research.pixar.com/docs/2026.SiggraphTalks.PCB.pdf) | Séparer silhouette, guides, plumes et variations de matière ; les grandes plumes des ailes peuvent suivre les mouvements sans simuler chaque fibre sur téléphone. |
| [Pixar, recherche sur les matériaux et la diffusion de lumière](https://research.pixar.com/?q=Christophe+Hery) | Distinguer peau, cheveux, textile, métal et cornée ; diffusion sous-cutanée et anisotropie dans la version cinéma, PBR simple en mobile. |
| [Blender Multiresolution](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/multiresolution.html) | Sculpter une subdivision détaillée, puis transférer le relief vers la texture du modèle léger ; ne pas remesher l'unique exemplaire animé. |
| [Blender Attach Hair Curves to Surface](https://docs.blender.org/manual/en/dev/modeling/geometry_nodes/hair/utility/attach_hair_curves_to_surface.html) | Les fibres suivent réellement la surface animée ; utiliser des guides, variations de densité, mèches principales et sous-couche sans trous. |
| [NVIDIA Audio2Face SDK](https://github.com/NVIDIA/Audio2Face-3D) | Générer les coefficients faciaux sur GPU si disponibles, adapter à nos morphs. Le pont local ne fait pas encore une inférence ni 52 formes complètes. |
| [glTF Transform](https://gltf-transform.dev/cli), [glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | Vérifier les fichiers, conserver rig et animation ; déduplication sans perte ; comparer les valeurs réelles avant/après, pas seulement la taille. |

## Validation par personnage
- Portrait neutre et 3/4 (expression, arc du nez, orbites et commissures), profil
  (truffe/nez, lèvres, oreilles) et silhouette complète.
- Regard ciblé à droite/gauche, blink et demi-closure sans traverser l'iris,
  sourire et phonème rond/large, sourire rétracté sans dent visible au repos.
- Cheveux : racine attachée, silhouette reconnue, pas de mèches traversant
  l'oreille ou le front, détail de fibre sans bruit ou motif graphique.
- Peau : matière naturelle et teint original, narines et lèvres nuancées,
  pas de rendu plastique ni d'œil lumineux artificiel.
- Morphs, poids, articulations et transitions de clip vérifiés après export.
- Deux niveaux de qualité : mobile léger pour le jeu, cinéma et création de
  vidéo dans un fichier studio séparé. Le critère de livraison est la validation
  de **vrais modèles**, pas une illustration de concept.

## Passe supplémentaire — réalisme organique des élèves et Végéfruités (25/12)
- [Pixar's Foundation for Materials, SIGGRAPH 2017](https://graphics.pixar.com/library/PxrMaterialsCourse2017/paper.pdf) : raisonner en couches de matériau (diffus, spéculaire, clearcoat et diffusion sous-surface) plutôt qu'en matériau universel brillant ; utiliser les lobs et échelles à l'avantage du caractère. Reprendre la méthode, pas les personnages d'un film.
- [Blender 4.5, Principled BSDF](https://docs.blender.org/manual/fr/4.5/render/shader_nodes/shader/principled.html) : employer des distances de diffusion à l'échelle réelle sur les maillages fermés (Random Walk Skin pour la peau lorsque le modèle le permet), distinguer les couches de rugosité et normales de surface ; la peau ne doit pas ressembler à du plastique. La diffusion volumique du studio ne doit pas être présentée comme une propriété universellement portable du GLB.
- Contrôle artistique : observer le vrai modèle en face/profil/trois-quarts avec le même objectif/cadrage/lumière. Rejeter les iris louchés, contours de lunettes qui traversent la peau, dents/langue visibles en stries au repos, paupières non conformes, silhouettes de cheveux en corde ou trous. Respecter les identités des élèves, pas de lissage uniforme. Pour chaque fruit/espèce, contrôler forme et asymétrie naturelle, zones de pigmentation, rugosité spécifique (cire de tomate/pomme, fibres de carotte, akènes de fraise, peau de courge, nervures réelles) plutôt qu'une brillance identique.
- Contrôle technique : nombre de clips exact, noms/rig/poids/inverse bind matrices, morphs et indices valides ; poses de repos, clignement unilatéral, joie, tristesse, phonèmes ouverts et gestes. Les rendus comparatifs doivent provenir du GLB réel ou du .blend généré et les concepts restent identifiés. Le modèle HD est un export distinct : conserver le profil mobile compact et ses ressources existantes.
