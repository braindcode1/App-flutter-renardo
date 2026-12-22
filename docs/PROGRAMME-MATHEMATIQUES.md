# Les cours de mathématiques (CP → CM2)

50 leçons (activités 127 à 176, chapitres 26 à 35), deux chapitres par classe : un chapitre « nombres et calcul »,
un chapitre « géométrie et mesures ». Le contenu est écrit dans `tool/maths/cours_maths.py` ; le lancer réécrit
`assets/data/ia-enfants.json` et `tool/maths/prompts-images.json` (les scènes demandées à Lovable).

| Classe | Chapitre | Leçons |
|---|---|---|
| CP | 26 Je compte jusqu'à 100 · 27 Formes, longueurs et monnaie | 127–136 |
| CE1 | 28 Les nombres jusqu'à 1 000 · 29 Géométrie et mesures du CE1 | 137–146 |
| CE2 | 30 Les nombres jusqu'à 10 000 · 31 Solides, symétrie et contenances | 147–156 |
| CM1 | 32 Grands nombres et décimaux · 33 Périmètres, angles et parallèles | 157–166 |
| CM2 | 34 Jusqu'au milliard… presque ! · 35 Aires, angles et solides du CM2 | 167–176 |

## Sources (programmes officiels)
- Cycle 2 (CP, CE1, CE2) — arrêté du 22 octobre 2024 :
  https://www.education.gouv.fr/sites/default/files/ensel135_annexe4.pdf
- Cycle 3 (CM1, CM2, 6e) — arrêté du 10 avril 2025, BO n° 16 du 17 avril 2025 (CM1 dès la rentrée 2025, CM2 à la
  rentrée 2026) : https://www.education.gouv.fr/sites/default/files/ensel620_annexe2-v2.pdf

Repères suivis : nombres jusqu'à 100 (CP), 1 000 (CE1), 10 000 (CE2), 999 999 (CM1), 999 999 999 (CM2) ; addition
posée au CP, soustraction posée au CE1, multiplication posée au CE2, division euclidienne au CM1 ; fractions d'un tout
au CE1, sur une bande graduée au CE2, décimales au CM1, fraction d'une quantité au CM2 ; solides, figures, angle droit,
symétrie, longueurs, masses, contenances, durées, monnaie, périmètre, aire, angles en degrés au CM2. Les pourcentages
restent en 6e.

## Images, voix, vidéos, jeu
- Images : une par leçon, `assets/images/maths/cours-N.webp` (1024 × 640), générées sur Lovable sans aucun chiffre ni
  texte. Le champ `image` d'une leçon n'est écrit que si le fichier existe.
- Voix : `assets/voix/cours-N.mp3` (ElevenLabs), les nombres écrits en lettres dans le texte enregistré.
- Vidéo : bouton « Regarder la leçon en vidéo » (`lib/ecrans/video_lecon.dart`, animée en direct dans l'application) ;
  les MP4 à partager se fabriquent avec `python3 tool/videos/faire_videos.py --suivantes 20` (dans `videos/`, non versionné).
- Jeu 3D : « Les solides » (`jeux-src/jeux/solides.js`, relié à la leçon 132).
