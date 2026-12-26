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

## Ce qui reste, et qui n'exige pas de nouvelle version de l'application
Les films arrivent par le site : tant qu'un clip n'a pas de film, l'application montre « Bientôt ».
1. Neuf clips (`tool/clips/clips.mjs`, un rendu par `CLIP=<id>`) : rendre, regarder, compresser (crf 27, faststart), déposer sur le site dans
   `src/assets/musique/clip-<id>.mp4`, ajouter taille et sha256 dans `musique.json` (site et application), publier le site.
2. Brochure (31 pages) et vidéo TikTok : `tool/carnets/brochure-video/nouveautes.py`, `filmer.cjs`, puis `nouveautes_monter.py` ; ensuite le PDF,
   les images de pages et `presentation.json` du site.
3. Miamonde, saison 2 : 30 épisodes à rendre (`tool/serie/episodes/m02eNN.mjs`), génériques, affiches, catalogue.
4. Jeux IA : `tool/riko/lots/tutos.txt` et `papier.txt` contiennent les quatre jeux ; les ateliers `tutos-riko.yml` et `papier-riko.yml` partent à la
   fusion. Ensuite : `assets/data/tutos-jeux.json`, écrans et site.
