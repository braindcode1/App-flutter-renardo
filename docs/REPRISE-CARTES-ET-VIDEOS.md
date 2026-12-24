# Reprendre : jeu des cartes et vidéos des enfants

Branche `claude/videos-riko-300`, à fusionner dans `claude/renardeau-payant` (l'application « L'école de Riko », `com.braindcode.renardeau.payant`).
**Jamais dans `main`** : c'est l'autre application, avec un autre nom de paquet.

## Fini
- 623 cartes devoir (une par devoir : 198 arbres, 226 fleurs, 199 objets), recto et verso : `assets/data/cartes-devoirs.json`, `lib/widgets/carte_devoir.dart`.
- Même cadre pour toutes les cartes : `CadreCarte` dans `lib/widgets/carte_collection.dart`.
- Cartes Ultra (un élève transformé), 24 cartes magiques, carte suprême de Riko : `lib/widgets/carte_ultra.dart`, règles et gains dans `lib/data/familles.dart`.
- Duel, règles parlées, fête Perfect (`lib/widgets/perfect.dart`), fin du jeu (`lib/widgets/fin_du_jeu.dart`).
- La fin du jeu offre les karts, artefacts et chaussures de l'aventure : `offrirTout` dans `jeux-src/scene-aventure.js` (puis `npm run build` dans `jeux-src`).
- Écrans : `CAPTURES=dossier flutter test tool/cartes_captures_test.dart --update-goldens`. Vidéo de fin : `bash tool/fin_video.sh 9x16 sortie.mp4` (ou `16x9`).

## Mettre l'application à jour
1. Fusionner la PR dans `claude/renardeau-payant`.
2. Monter `version:` dans `pubspec.yaml` : cette branche ne l'a pas changée (1.9.0+11).
3. Le calcul « Build Android » construit l'APK et le bundle. Rien n'a été envoyé sur Google Play.

## Vidéos des enfants (1 000)
1. Les scènes 3D sont calculées par « Scènes des enfants ». Une machine en échec : relancer seulement les parts ratées.
2. `tool/enfants/a-monter.txt` lance « Vidéos des enfants » (il attend la fin des scènes). `01-8` = essai de 8 vidéos.
3. **Regarder** les fichiers `planches-lot-01-8` et `videos-lot-01-8` : visages, mains, bouton « Demander de l'aide », voix.
4. Si c'est bon, écrire `01` à `20`, un par ligne, et pousser **sans** `[skip ci]`. Regarder ensuite les planches des 20 lots.
5. Les vidéos ne vont jamais dans Git ; elles sont gardées 90 jours dans les fichiers du calcul.

## À relire par une personne
- Les textes des 623 cartes sont écrits de mémoire : pays, saisons, animaux et fruits sont à relire.
- « Ultra Instinct » est un nom de Dragon Ball. Avant une mise en vente, un nom à nous est plus sûr : constante `nomUltra`, et les voix `cartes-cri`, `cartes-ultra`, `cartes-voici-ultra`, `cartes-supreme`, `fin-supreme`.
- Les voix n'ont été contrôlées que par transcription, pas à l'oreille.

## Livres à imprimer (24 décembre 2026)
- Dans l'application : « Mon livre des cartes » (il se colorie avec les cartes gagnées) et « Mes livres à imprimer » (carnet de l'élève, carnet du parent avec les réponses et les vrais diplômes, cartes à découper, jeux, diplômes). Écrans : `lib/ecrans/{livre_cartes,carnets,fabrication}.dart`, PDF : `lib/app/carnets_pdf.dart`, images : `assets/carnets/`.
- Pages dessinées dans Figma, puis exportées ; les six éléments et les 26 matières y sont.
- Fabrication des grands PDF : `tool/carnets/` (cartes_test, diplomes_test, jeux_test, puis `livre.py`, `carnets.py`, `jeux.py`). Les PDF ne vont jamais dans Git.
- Le numéro de version n'a pas été changé (1.14.0+16) : à monter avant la mise en production.
- À contrôler sur un vrai téléphone et une vraie imprimante : rien n'a été essayé autrement que dans les tests.
- Vidéos des enfants : les 500 « com » sont montées (calcul 51612328273), les 500 « devoir » sont en cours (calcul 51630777419).
