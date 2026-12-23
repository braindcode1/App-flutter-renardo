# Sons des jeux et des cours de musique

## Déjà fabriqués, sans crédits
`python3 tool/musique/generer.py` écrit tout dans `assets/musique/`, avec la liste dans `sons.json` :
notes à jouer (piano, guitare, flûte, xylophone, batterie), 24 instruments à reconnaître, 12 boucles du studio,
14 exemples pour les cours et 7 karaokés (avec et sans mélodie, syllabes minutées).
Ces dossiers ne sont pas encore déclarés dans `pubspec.yaml` : ils n'entrent dans l'application qu'avec leurs jeux.

## Faits avec ElevenLabs le 23 décembre 2026
Une seule génération par son, sans achat de crédits. Volume aligné sur les autres musiques de l'application.

- `assets/musique/ambiances/` : trois musiques sans paroles, coupées sur un nombre entier de mesures pour tourner en boucle.
  `ambiance-musique.mp3` (96 à la noire, 60 s), `ambiance-scene.mp3` (112, 51,4 s), `ambiance-monde.mp3` (100, 57,6 s).
- `assets/musique/effets/` : chat, chien, vache, coq, cheval, abeille, pluie, vent, porte, sonnette, train, velo,
  applaudissements, faux-depart, compte-a-rebours (quatre coups, un toutes les 0,6 s, soit 100 à la noire).

Utilisés : tous les bruitages d'animaux et d'objets dans le memory des sons, le compte à rebours au départ du karaoké,
les applaudissements à la fin réussie des jeux de musique, `ambiance-scene` et `ambiance-monde` en fond de cinq jeux du programme.
Pas encore utilisés : `faux-depart` et `ambiance-musique` (non inclus dans l'application).

## Écarté : la voix guide des karaokés
Essai fait sur « Frère Jacques » : bonnes paroles et bon tempo, mais l'air chanté n'est pas celui de la chanson, et les
syllabes ne tombent pas au bon moment. L'essai avec notre mélodie en modèle a échoué chez ElevenLabs. Les six autres chansons n'ont
pas été demandées. Les karaokés gardent leur mélodie jouée ; pour une voix guide, il faut un vrai enregistrement chanté.
