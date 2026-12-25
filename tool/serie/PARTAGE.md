# Qui fait quoi : la série à plusieurs sessions

| Saisons | Session | Crédits ElevenLabs au plus |
|---|---|---|
| 1 et 2 | session principale | le reste |
| 3 et 4 | session d'aide A | 1 500, puis demander |
| 5 et 6 | session d'aide B | 1 500, puis demander |

Le compte ElevenLabs est commun : avant chaque lot, lire ce qui reste (`account_get_usage`). Un épisode neuf coûte environ 600 crédits. Au plafond, continuer sans rien dépenser : dialogues, objets et décors des épisodes suivants, et demander des crédits à l'utilisateur.

- Chacun écrit seulement les épisodes de ses saisons : `dialogues/sSSeNN.json`, `episodes/sSSeNN.mjs`, `public/voix-riko/serie/sSSeNN/` sur le site.
- Fichiers communs : `objets.js`, `comediens.mjs`, `voix.json`, `realises.json`, `extraits.json`, et `src/data/serie*` sur le site. On ajoute, on ne modifie ni n'enlève rien de l'autre. Le nom d'un objet finit par son épisode (`pont_s03e04`). Avant chaque envoi : `git fetch`, puis fusionner la dernière version de `claude/renardeau-payant` (application) ou de `main` (site). Un conflit se règle en gardant les deux ajouts ; `serie.json` et `serie/sNN.json` se refont avec l'étape 3 de la livraison (GUIDE-EPISODE.md, partie « Livrer »).
- Une même voix pour un même personnage dans toute la série : la prendre dans `voix.json`.
- Un seul envoi Lovable à la fois, plusieurs films par envoi, puis une publication. Si une autre demande tourne, attendre.
- Les 3D des personnages sont protégées : jamais dans ce dépôt, qui est public. Aucun MP4 dans Git.

## Préparer un épisode sans crédit
`attente.py` fabrique des voix d'attente (muettes, à la bonne durée) : on règle tout le film, on le regarde, puis on paie les voix une seule fois. La fiche attend dans `fiches/sSSeNN.json` ; on ne la range avec `fiche.py` qu'une fois les vraies voix posées, après avoir recalé les secondes des extraits. Jamais de `.pret` dans la vraie file avec des voix d'attente.
