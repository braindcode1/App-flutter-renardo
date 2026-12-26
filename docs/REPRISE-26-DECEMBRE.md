# Reprise du 26 décembre 2026

## Pour l'agent qui teste et publie
- Tout est dans `claude/renardeau-payant` (jamais `main`). La fusion lance « Build Android » (environ 15 min), qui refait la pré-version
  `payant-latest` : `renardeau-payant.aab` signé, `renardeau.apk`, visuels `play-*`.
- Google Play : package `com.braindcode.renardeau.payant`. Le prompt Muse à jour est dans `docs/PROMPT-MUSE.md`, les textes dans `play/`.
  Rien n'est envoyé en examen sans le « oui » de Mika.
- À essayer sur un téléphone, avec le son : les fêtes et saisons (Parents > thèmes, bouton aperçu), la carte d'anniversaire et de rentrée de
  chaque classe, « Ma saison », la page musique, la salle IA, le Grand Monde, la récré à deux.
- À voir avant l'envoi : les 7 amis IA rappellent des marques (présentés « Personnages inventés, non officiels », sans logo).
- Ne pas toucher : `assets/data/ia-enfants.json` ; ne jamais dessiner de renard (Riko est un lapin) ; aucune planche à imprimer ni lien direct public.

- **Taille** : un téléphone télécharge environ 496 Mo, et « Build Android » s'arrête au-dessus de 500 Mo. Il reste donc environ 4 Mo pour tout ajout
  (auto-école comprise). Mettre les vidéos et les grandes images sur le site, pas dans l'application ; sons longs en Ogg Vorbis (`-q:a 0`).

## Ce qui reste, et qui n'exige pas de nouvelle version de l'application
Les films arrivent par le site : tant qu'un clip n'a pas de film, l'application montre « Bientôt ».
1. Neuf clips (`tool/clips/clips.mjs`, un rendu par `CLIP=<id>`) : rendre, regarder, compresser (crf 27, faststart), déposer sur le site dans
   `src/assets/musique/clip-<id>.mp4`, ajouter taille et sha256 dans `musique.json` (site et application), publier le site.
2. Brochure (31 pages) et grande vidéo de présentation (6 min 04) : faites et sur le site, avec toutes les nouveautés. La suite est
   dans la partie « Auto-école : faite ».
3. Miamonde, saison 2 : 30 épisodes à rendre (`tool/serie/episodes/m02eNN.mjs`), génériques, affiches, catalogue.
4. Jeux IA : `tool/riko/lots/tutos.txt` et `papier.txt` contiennent les quatre jeux ; les ateliers `tutos-riko.yml` et `papier-riko.yml` partent à la
   fusion. Ensuite : `assets/data/tutos-jeux.json`, écrans et site.

## Auto-école : faite
- Brochure de 34 pages et vidéo de 6 min 44 : une journée à l'école de Riko en sept étapes (8 h en classe, 10 h la récré, midi à table, 14 h l'aventure,
  16 h les cartes, le soir en famille, toute l'année). Riko avance sur un chemin, au bas de chaque page et de chaque image. Une seule de chaque, sur le site.
  L'auto-école tient en une page et 12 s, la bibliothèque de Riko en une page et 15 s (« Bientôt » tant que ses livres ne sont pas dans l'application) ; carnets, cahiers et grand livre ne passent qu'une fois. Pour ajouter une nouveauté : la mettre dans son étape
  (`SUITE` et `Q` de `tool/carnets/brochure-video/fil_monter.py`, `ORDRE` de `fil_pdf.py`), jamais à la fin.
- Livre du code, cahiers de vacances, lecture à l'écran, clip « Permis de Riko », tutoriels des jeux de la route : faits, films sur le site.
- Voix : les 312 phrases de la route sont enregistrées (Simon, `eleven_v4`), dans `assets/voix`. Rien à régénérer.
  Vidéos des leçons 751 à 765 : scénarios et voix faits par `tool/permis/videos.py` (textes dans `videos.txt`), montées par « Leçons du monde »
  (`lots-profs/route.txt`) ; les regarder, les mettre en ligne, puis relancer `tool/riko/liste-videos.py`.
- À voir avant l'envoi sur Google Play : les logos des marques de voitures (marques déposées).
- Animations à réutiliser : `tool/campagne/kit/animations.js` et `animations.json`, aperçus par `tool/campagne/apercus-animations.cjs`,
  visibles sur `/agenda/animations`. Toute nouvelle animation s'ajoute là, puis se copie dans `public/kit-video/` du site.

## Auto-école : une seule vidéo TikTok et une seule brochure (consigne d'origine, faite ; gardée pour les règles)
Demande de Mika : la grande vidéo de présentation reste **la seule vidéo TikTok complète**, et la brochure **la seule brochure complète**.
L'auto-école s'ajoute dedans ; on ne publie pas de deuxième vidéo ni de deuxième brochure.

Point de départ, dans le dépôt privé du site (`public/`) :
- `presentation-riko/presentation.mp4` : verticale 720 × 1280, 24 images/s, 364,3 s (8 744 images). C'est la vidéo TikTok complète.
- `presentation-riko/brochure.mp4` : la même en paysage 1280 × 720, même durée et même son.
- `presentation-riko/brochure.pdf` (31 pages) et `brochure-riko/01.webp` à `31.webp` ; réglages dans `src/data/presentation.json`.
- `presentation-riko/nouveautes.mp4` (1 min 55) n'est qu'un extrait déjà contenu dans la grande vidéo.

Où ajouter : juste avant la page de fin « On commence ? », qui débute à l'image 8 511 (354,6 s) et reste la dernière. Dans la brochure,
l'auto-école prend les pages 31 et suivantes, et la page de fin passe à la suite.

Comment faire (`tool/carnets/brochure-video/`) :
1. Copier `nouveautes.py` : il décrit les pages paysage et les scènes verticales. Vrais écrans de l'auto-école, même charte, titres courts.
2. `filmer.cjs` tourne les deux films ; regarder une planche avant de tout rendre.
3. `nouveautes_monter.py` coud image et son. Mettre `DE = 8493` et `A = 8511` (le passage est entre les deux) et la nouvelle `DUREE`.
4. `nouveautes_pages.cjs` puis `nouveautes_pdf.py` : pages et PDF ; adapter les numéros et le contrôle « 23 pages » en « 31 pages ».
5. Mettre à jour `presentation.json` (`brochurePages`, `?v=`), lancer les tests du site, publier, puis regarder et écouter les deux vidéos en entier.

Règles : la voix de la présentation est celle des vidéos actuelles ; demander à Mika avant de dépenser des crédits (il en reste environ 4).
Vidéos compressées (crf 27, faststart). Riko est un lapin, jamais un renard. Ne promettre que ce que l'application fait vraiment :
elle prépare et entraîne, elle ne remplace pas une auto-école agréée. Une seule personne à la fois modifie ces fichiers : `git pull` avant.
