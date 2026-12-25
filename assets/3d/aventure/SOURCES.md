# D'où viennent les modèles 3D

Modèles **fabriqués pour ce projet** en code avec Blender (`tool/blender/atelier.py` et `decors_*.py`) : aucune image, aucun modèle ni service extérieur, donc aucune licence à respecter.

| Fichiers | Script |
|---|---|
| `bateau`, `ponton`, `pont-arc-en-ciel`, `montgolfiere`, `panneau-tresor`, `lanterne`, `puits`, `banc-route`, `arret-de-bus`, `pont-bois`, et `assets/3d/carte/coffre-tresor` (squelette et animations de l'ancien coffre) | `decors_a.py`, `greffer-coffre.mjs` |
| les 27 `maison-m-*` (lettres : police Baloo 2 de l'application, licence OFL) | `decors_b.py` |
| les 27 `meuble-m-*` | `decors_c.py` |
| les 12 `repere-*` et les 18 `bord-*-4..6` | `decors_d.py` |
| `maison-1..6`, `poteau`, `socle` (refaits, ne viennent plus de Kenney) | `decors_e.py` |
| `ruisseau`, `etang` | `decors_f.py` |
| `restaurant`, `marche`, `plat-*` | `decors_g.py` : bâtiment fait ici ; objets de cuisine, étals et vélo venus du jeu de restaurant de FoodEatUp (modélisés en code Blender pour FoodEatUp, même propriétaire) ; plats : Kenney « Food Kit », CC0 (https://kenney.nl) |
| `chateau-gateau`, `fete-jeux`, `potager`, `geant-*` (le pays Gourmand) | `decors_h.py`, quelques objets de FoodEatUp comme ci-dessus |

Images : `assets/jeux/aventure/carte.webp` (les onze mondes) est calculée par `tool/blender/carte_mondes.py` avec les modèles de ce dossier ; `arbre.webp` garde son image, avec la marmite du pays Gourmand ajoutée.

Faits avec **Meshy** (texte vers 3D, `meshy-t2.5`, compte du propriétaire du projet, décembre 2026, 15 crédits chacun), puis `preparer-meshy.mjs` : `chateau-princesse` et `repere-eau-2`. Droits : ceux de l'abonnement Meshy du compte.

Higgsfield : aucun fichier.

Les autres fichiers sont plus anciens ; leur source est dite en tête de leur script : Kenney « Nature Kit », CC0 (https://kenney.nl), pour `scene-*` et `bord-*-1..3` (`decors_3d.py`, `bords.py`).
