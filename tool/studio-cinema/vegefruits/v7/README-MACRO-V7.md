# Miamonde V7 — Matières botaniques macro et anatomies complexes

**Édition vidéo séparée.** Aucun asset mobile, carte, ancien GLB V5/V6e ni CDN n'est basculé automatiquement. Les images GPT Images sont des **matériaux macro d'origine générée**, pas des images présentées comme des captures du personnage. Le résultat demeure un vrai GLB skinné, à 163 clips distincts, 20 aliases et 5 morphs de bouche.

## Atlas physique original

Trente-deux matériaux locaux originaux sont présentement disponibles dans `textures_botaniques/manifest.json`, avec le SHA-256 de chaque swatch. Les planches sources sont divisées en quatre zones (tomate/carotte/courge/fraise ; citron/orange/pomme/poire ; aubergine/concombre/courgette/avocat ; ananas/brocoli/chou-fleur/maïs ; pois/pois chiche/lentille/arachide ; champignon/myrtille/banane/kiwi ; betterave/épinard/menthe/poireau ; blé/cacao/yaourt/artichaut). **Chacun des 30 hôtes et des deux cartes complexes possède un swatch macro identifié** (Carotin et Carotine partagent la matière carotte, artichaut bonus). Le test Blender a vérifié 288 rayons du visage et les 32 identités de matière. Pour d'autres cartes hors de cette sélection, un fruit dont le swatch n'est pas encore présent garde un matériau procédural distinct, jamais une prétendue texture photographique.

La projection cylindrique est continue par répétition miroir et déphasée pour les motifs diagonaux. Une reprojection plane près des pôles évite les singularités. Le canal diffuse conserve les nuances chromatiques d'origine, mélangées aux pigments de la fiche. Le relief normal est dérivé des bandes de fréquence utiles (pas des ombres de grande échelle). Le canal G de `AO_Rugosite_Botanique_Metal0` contient la rugosité locale variable ; le R est une approximation d'occlusion locale issue du champ de distance à deux échelles, et le canal B est zéro (non métallique). L'AO n'est plus cuite dans la couleur du fruit. Clearcoat et spéculaire restent séparés par espèce. L'édition V7 est à atlas 2048² (formats JPEG/PNG portables), et le GLB incorpore la texture : aucune URL ni dépendance au matériau source pour l'afficher.

Les feuilles portent des UV réels et trois textures locales 512² (albedo neutre multiplié par coloration de l'espèce, réseau de veinules dans la normal map, roughness). Les feuilles V7 ont des contours fermés et un maillage plus fin. Les tiges sont extrudées dans un repère transporté le long de la courbe, évitant la rupture quand la tangente devient verticale. La carotte porte en plus de vrais petits poils racinaires sur son écorce, sélectionnés dans les détails de son matériau et hors du visage.

## Fruits complexes

- Ananasia : carte #30 originale. Fruit ovoïde continu, vrais sillons et écailles déplacés géométriquement suivant les détails du swatch macro ananas, petites bractées ligneuses réelles, couronne 26 feuilles individuelles en trois rangs. Les yeux et le sourire restent intégrés, sans renflement de joue ni nez humain. L'asset indique les extrema de déplacement réellement générés et le nombre de bractées.
- Broco : hôte Miamonde dérivé de la carte Brocolivre #112. Stipe/visage vert clair et plus lisse, grand bouquet irrégulier composé de 14 volumes fusionnés et 2100 microbourgeons physiques répartis par aire surfacique. Matériau macro spécifiques aux fleurettes, relief atténué sur le stipe pour ne pas rendre le visage reptilien.
- Nuagine : carte Chou-fleur #321 originale. Bouquets serrés crémeux, 17 volumes et 2310 microbourgeons réels, feuilles périphériques ; visage sans bosses humanoïdes.
- Fraisie : akènes et fossettes réellement sculptées, peau rouge alvéolée, calice nervuré, lunettes laiton/cuir. Le nombre d'akènes est inscrit dans les métadonnées.
- Cornelio (maïs) : vrais grains déplacés géométriquement suivant la texture originale, gaine feuillée, visage lissé.

Les accessoires flottants de cours sont retirés de la **version cinéma** Ananasia/Broco/Nuagine pour préserver une silhouette botanique lisible ; les cartes, fiches et accessoires historiques ne sont pas modifiés. Les nombres et noms des os/clips sont vérifiés contre V5, les modèles de cartes supplémentaires partagent le même rig et les mêmes clips de studio.

## Reproduction

```sh
python tool/glb/importer_swatches.py planche.png id1 id2 id3 id4
blender -b --python tool/glb/verifier_anatomies.py
# Pilote carte supplémentaire (les cartes extra ne sont pas exportées par défaut)
MIAMONDE_V7=1 bash tool/glb/exporter_miamonde_lot.sh sortie/miamonde-v7 ananasia broco nuagine fraisie
# Lot des 30 hôtes avec matériaux disponibles, édition distincte
MIAMONDE_V7=1 bash tool/glb/exporter_miamonde_lot.sh sortie/miamonde-v7
# Fadasse n'est pas botanique : reprendre statique et studio validés V5
cp sortie/v5/fadasse-*.glb sortie/miamonde-v7/
python tool/glb/miamonde_compat.py sortie/miamonde-v7
python tool/glb/verifier_miamonde_hd.py sortie/miamonde-v7 --reference sortie/v5 --extras ananasia nuagine
```

L'option `MIAMONDE_PREVIEW=1` sort 4 clips et une texture 768² pour contrôler le dessin rapidement : **jamais** livrable final. La validation structurelle de production exige au moins 2048² pour l'ORM, les matériaux et UV foliaires, le SHA de la matière macro, les animations, morphs et os et, pour les complexes, des mesures de microgéométrie explicites. Elle est complétée par le validateur officiel Khronos et l'inspection visuelle de vrais rendus de chaque fichier. Les rendus réels et concepts GPT sont étiquetés distinctement.

Studio Blender : voir `README-BOTANIQUE-V6.md`, `MIAMONDE_STUDIO_STYLE=botanique`, `MIAMONDE_STUDIO_PORTRAIT=1`, angle et débruitage réglables. La diffusion sous la surface (SSS) de Blender reste dans la scène éditable, **pas** promise en GLB portable. Sources principales : [Khronos glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [Blender Principled BSDF 4.5](https://docs.blender.org/manual/en/4.5/render/shader_nodes/shader/principled.html), [Pixar RenderMan Louise](https://renderman.pixar.com/louise). On peut exporter séparément des cartes via `cartes.py dossier 0 1 --cinema-v7 --macro-only` ; ceci ne constitue pas un export complet des 750 cartes. Le but est une peau crédible et un personnage enfantin ; pas une reproduction exacte d'un concept généré ni un scan physique d'un fruit réel.
