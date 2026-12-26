TERMINÉ

# La bibliothèque de Riko

Branche : `claude/fervent-bohr-lbgz4n` (même nom dans `App-flutter-renardo` et `l-cole-de-riko`). Tout le chantier est dans `tool/livres/`.

## Avant de fusionner
- **Fusionner sans écraser l'historique** (« merge », jamais « squash » ni « rebase »). Les 1 787 livres sont lus en ligne au commit `f1a598358216f3755819473d0d774663dfc150c2`. Si ce commit sort de l'historique, plus aucun livre ne s'ouvre. Une étiquette Git posée sur ce commit le protégerait pour de bon.
- Le dossier `en-ligne/bibliotheque/` (1,7 Go) est retiré des fichiers actuels exprès : il reste dans l'historique, et le projet se télécharge plus vite.
- Le site et l'application se publient séparément. Le site a son propre catalogue : le refaire avec `site.py` si les livres changent.
- Rien n'est publié ni envoyé sur Google Play sans le « oui » du propriétaire.

## Ce que c'est
1 787 livres sur 37 étagères, de 3 à 11 ans et plus : histoires, mangas, BD, saga des cinq éléments (60 livres, 5 saisons), fables, poèmes, chansons, cuisine, aliments, voyages chez les amis, France, dictionnaires, élections, « C'est facile ! », méga livres, jeux et coloriages.

| Où | Quoi |
|---|---|
| Application | `lib/ecrans/bibliotheque.dart`, `liseuse.dart`, `lib/data/cartes_lecteur.dart` ; catalogue `assets/data/bibliotheque.json`, petites couvertures `assets/bibliotheque/` |
| Grand Monde | `jeux-src/grand-bibliotheque.js` (après un changement : `npm run build` dans `jeux-src/`) |
| Site | page `/bibliotheque` : lecture, favoris, PDF fabriqué dans le navigateur |
| Figma | https://www.figma.com/design/kv5e6pe6bDvxXDji0DqFFY : tous les livres, et 32 modèles à modifier |
| Fiche Google Play | `play/bibliotheque/` : 8 images de téléphone, 8 de tablette, la vidéo, le texte proposé |

## Les outils
| Fichier | Rôle |
|---|---|
| `catalogue.py`, `livres.json`, `textes/` | le catalogue et les histoires |
| `donnees.py`, `extraire.py` | leçons, série, recettes, cartes, voix, images déjà faites |
| `pages.py`, `jeux.py`, `recettes.py`, `saga.py`, `chants.py`, `nouveaux.py`, `voyages.py`, `style.css` | un gabarit par genre |
| `essai.py id…` | quelques livres en planche-contact |
| `verifie.py` | images, voix, mots interdits, bulles vides |
| `fabrique.py`, `rendre.cjs` | tous les livres (`.livre`, PDF, couverture) |
| `voix.py`, `ecoute.py`, `silences.py`, `sonoriser.py`, `voix_app.py` | les voix enregistrées, recoupées puis ajoutées aux livres |
| `application.py`, `site.py`, `planche_monde.py`, `planches_figma.py` | ranger les livres dans l'application, le site, le Grand Monde, Figma |
| `film/` | la vidéo de présentation |
| `node tool/fiche-store.cjs livres` | les images de la fiche Google Play |
| `node jeux-src/outils/film-aventure.cjs bibliotheque` | des images de la bibliothèque du Grand Monde |

Ajouter un livre : `.claude/skills/livre-riko/SKILL.md`.

## Règles
- Les combats de la saga suivent `lib/data/familles.dart` ; le tirage est cherché, jamais truqué. Univers original : ne citer ni copier aucune autre série.
- Riko est un lapin. Rien d'effrayant, science exacte, typographie française. Textes d'auteurs : domaine public seulement.
- Une page n'a une voix que si tout son texte a une voix.
- Application : ni compte, ni publicité, ni traceur, ni micro ; contrôle parental avant tout lien externe.

## À relire par un adulte
- Poèmes repris sans pouvoir comparer mot à mot à une édition : `manteau`, `jeanne`, `printemps-hugo`, `vanneur`, `avril`, `ulysse`, `papillon-lamartine`, `mignonne`.
- Les livres sur la France, les élections, les religions et l'histoire des aliments.
- Voix : 11 153 pages sur 20 942 (53 %). Presque pas de voix espagnole. Les chansons ont une musique et les syllabes qui s'allument, sans chanteur.

## Sources
- Images, voix et leçons : ce dépôt, `stockvisionai` et `print-foodie-studio` (en lecture seule), dessins des fables et chansons créés dans Figma. Les images tirées des vidéos ne sont pas dans Git : `extraire.py` les refait.
- Carte des départements : `@svg-maps/france.departments`, Victor Cazanave, licence CC BY 4.0. La mention est sur les pages : ne pas l'enlever.
