# Qui fait quoi : la série à plusieurs sessions

| Saisons | Session | Branche | Crédits ElevenLabs au plus |
|---|---|---|---|
| 1 et 2 | session principale | `claude/wonderful-goodall-9crklu` | 18 000 |
| 3 et 4 | session d'aide | la sienne | 9 000 |

- Chacun écrit seulement les épisodes de ses saisons : `dialogues/sSSeNN.json`, `episodes/sSSeNN.mjs`, `public/voix-riko/serie/sSSeNN/` sur le site.
- Fichiers communs : `objets.js`, `comediens.mjs`, `voix.json`, `realises.json`, `extraits.json`, et `src/data/serie*` sur le site. On ajoute, on ne modifie ni n'enlève rien de l'autre. Le nom d'un objet finit par son épisode (`pont_s03e04`). Avant chaque envoi : `git fetch`, puis fusionner la dernière version. Un conflit se règle en gardant les deux ajouts ; `serie.json` et `serie/sNN.json` se refont avec `assembler.py` puis `voix-site.py`.
- Une même voix pour un même personnage dans toute la série : la prendre dans `voix.json`.
- Un film fini est regardé en entier (planche et niveau du son) avant d'aller sur le site.
- Un seul envoi Lovable à la fois, plusieurs films par envoi, puis une publication.
