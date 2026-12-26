# La bibliothèque de Riko : suivi

Branche de travail : `claude/fervent-bohr-lbgz4n` (même nom dans les trois dépôts). Tout le chantier est dans `tool/livres/`.

## Ce que c'est
1 310 livres numériques fabriqués avec les images, les textes et les voix qui existent déjà : 25 rayons de 50 livres, plus « La saga des cinq éléments » (5 saisons de 12 épisodes, un boss par saison, le Grand Brumeux en boss final). Les designs ont été validés par le propriétaire ; les planches sont dans `maquettes/`.

## Où regarder
| Fichier | Rôle |
|---|---|
| `livres.json` | le catalogue (id, rayon, âge, genre, titre, résumé, personnages, leçons) |
| `catalogue.py` | fabrique `livres.json` et vérifie les comptes |
| `donnees.py` | charge leçons, série, recettes, cartes, voix, personnages |
| `pages.py`, `jeux.py`, `recettes.py`, `saga.py` | un gabarit par genre |
| `style.css` | le design |
| `textes/` | les histoires écrites pour ces livres |
| `rendre.cjs` | page HTML vers image, avec contrôle des débordements |
| `essai.py id…` | rend quelques livres en planche-contact |
| `maquette.html`, `maquette.py` | prototype : bibliothèque, liseuse, fête de fin |

## Règles
- Les combats de la saga suivent `lib/data/familles.dart` ; le tirage est cherché, jamais truqué. Univers original : ne citer ni copier aucune autre série.
- Riko est un lapin. Rien d'effrayant, science exacte, typographie française.
- Une page n'a une voix que si tout son texte a une voix.
- Application : ni compte, ni publicité, ni traceur, ni micro ; contrôle parental avant tout lien externe.

## État
- [x] Catalogue de 1 250 livres, gabarits, épisode pilote S1E12, prototype
- [ ] Saga (`textes/saga.txt`) : saisons 1 à 3 écrites (36 épisodes, à contrôler au rendu), saisons 4 et 5 à écrire
- [ ] Rendu en série : pages, audio, PDF, couvertures
- [ ] Dépôt des livres dans Figma et sur les versions GitHub
- [ ] Site : page bibliothèque, liseuse, téléchargement
- [ ] Application : bibliothèque, liseuse, hors ligne, « J'ai lu ce livre ! », favoris, à lire
- [ ] Vérifications, puis accord du propriétaire avant toute mise en ligne

## Limite
Le rendu lit aussi des images extraites des vidéos de leçons et des dépôts `stockvisionai` et `print-foodie-studio`. Elles ne sont pas dans Git : une nouvelle machine doit les extraire à nouveau (`extraire.py`).
