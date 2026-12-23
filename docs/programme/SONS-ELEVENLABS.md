# Sons des jeux et des cours de musique

## Déjà fabriqués, sans crédits
`python3 tool/musique/generer.py` écrit tout dans `assets/musique/`, avec la liste dans `sons.json` :
notes à jouer (piano, guitare, flûte, xylophone, batterie), 24 instruments à reconnaître, 12 boucles du studio,
14 exemples pour les cours et 18 karaokés (avec et sans mélodie, syllabes minutées).
Une chanson de plus : l'ajouter à `ENFANTS`, puis `python3 tool/musique/generer.py karaoke <id>` (les autres sons ne sont pas refaits).
Airs relevés sur les partitions du domaine public de Wikipédia et de Wikisource (Weckerlin, 1870).

## Faits avec ElevenLabs le 23 décembre 2026
Une seule génération par son, sans achat de crédits. Volume aligné sur les autres musiques de l'application.

- `assets/musique/ambiances/` : trois musiques sans paroles, coupées sur un nombre entier de mesures pour tourner en boucle.
  `ambiance-musique.mp3` (96 à la noire, 60 s), `ambiance-scene.mp3` (112, 51,4 s), `ambiance-monde.mp3` (100, 57,6 s).
- `assets/musique/effets/` : chat, chien, vache, coq, cheval, abeille, pluie, vent, porte, sonnette, train, velo,
  applaudissements, faux-depart, compte-a-rebours (quatre coups, un toutes les 0,6 s, soit 100 à la noire).

Utilisés : tous les bruitages d'animaux et d'objets dans le memory des sons, le compte à rebours au départ du karaoké,
les applaudissements à la fin réussie des jeux de musique, `ambiance-scene` et `ambiance-monde` en fond de cinq jeux du programme.
- `assets/musique/histoires/` : 56 phrases dites par la voix de Renardeau pour les comptines et les histoires de « La fabrique
  à chansons » (textes dans `textes.json`). Les prénoms des cartes ne sont pas dits : ils sont écrits à l'écran.

Pas encore utilisés : `faux-depart` et `ambiance-musique` (non inclus dans l'application).

## Écarté : la voix guide des karaokés
Essai fait sur « Frère Jacques » : bonnes paroles et bon tempo, mais l'air chanté n'est pas celui de la chanson, et les
syllabes ne tombent pas au bon moment. L'essai avec notre mélodie en modèle a échoué chez ElevenLabs. Les autres chansons n'ont
pas été demandées. Les karaokés gardent leur mélodie jouée ; pour une voix guide, il faut un vrai enregistrement chanté.
