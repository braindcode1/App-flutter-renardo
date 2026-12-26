# Le film « La bibliothèque de Riko »

1. Le studio de la série : `python3 tool/serie/studio.py <site> <studio>` puis `. <studio>/env.sh`.
2. Les voix : `film-livres-1…8.mp3` et `lecteur-20.mp3` (tool/livres/voix) dans `$REPLIQUES/film/`, avec leur `mots.json`.
3. Les vrais écrans, filmés : `flutter test --no-pub tool/bibliotheque_captures_test.dart --dart-define=FILM=<écrans> --dart-define=LIVRES=<livres>`,
   puis dans `<écrans>` : `bravo.png` (capture « bravo ») et `pages/<livre>-<page>.webp` (pages sorties des `.livre`).
4. Riko : `node tool/serie/dessin.mjs tool/livres/film/riko.mjs riko.mp4`.
5. Le film : `node tool/livres/film/habiller.mjs <écrans> riko.mp4 play/bibliotheque/video-bibliotheque.mp4`.

Le rythme des plans se règle dans `plans.mjs`.
