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

## Les six éléments : quatre phrases à enregistrer

Voix de Simon, une seule génération par phrase. En attendant, l'application les écrit à l'écran, sans voix.

| Fichier dans `assets/voix/` | Phrase |
| --- | --- |
| `cartes-ether.mp3` (et `index.json`) | Son élément est l'Éther. Il est fort contre la terre. |
| `contes/air-ether.mp3` | Autrefois, les savants appelaient « éther » ce qui remplit le ciel, tout là-haut. Aujourd'hui, on dit : l'espace. |
| `contes/harmonie-amour.mp3` | Terre, Feu, Eau, Air, Éther. Il manquait le sixième élément. Il ne bat personne, il réunit : c'est l'Amour. |
| `contes/harmonie-connaissance.mp3` | Et l'arbre qui les relie tous, c'est l'esprit : tout ce que tu sais, et tout ce que tu comprends. La connaissance. |

Raccourcies par montage, sans nouvelle génération (l'air et le vent étaient confondus) : `cartes-air`, `cartes-elements`,
`contes/vent-8` (le monde de l'Air) et `contes/air-9` (le monde de l'Éther).

## La route (auto-école) : enregistrée le 26 décembre 2026

312 phrases de Simon (`mvhJVdVoTWVUtL4keT7W`, `eleven_v4`, une seule prise) : panneaux (`panneau-…`), questions et réponses du code (`code-…`),
conduite (`conduite-…`) et marques (`marque-…`). Et 22 phrases du jeu « Le permis vélo » (`permis-velo-…`), qui était muet. Elles sont dans `assets/voix`, avec leur ligne dans `index.json` ; `a-enregistrer.json` est vide.

## « Le monde et nous » et « Les langues du monde »

Deux listes, écrites par `node jeux-src/phrases.mjs` puis `python3 tool/voix/a_enregistrer.py` :

| Liste | Voix | Contenu |
|---|---|---|
| `tool/voix/a-enregistrer.json` | Simon | 72 leçons (`cours-…`), présentations (`presente-…`, `salle-…`), règles (`jeu-…`) et phrases (`dit-…`) des quatre jeux, `cartes-ether`, `cartes-supreme-26` |
| `tool/voix/mots-a-enregistrer.json` | une voix de chaque langue (`langue`) | les mots des leçons de langue ; `texte` est ce que la voix doit lire, dans l'écriture d'origine |

Pour chaque son : `assets/voix/<nom>.mp3`, une ligne dans `assets/voix/index.json` (pour un mot étranger : la valeur `affiche`), et la bouche
dans `bouches.json` pour la voix de Simon. Ensuite relancer `a_enregistrer.py`. Les boutons pour écouter apparaissent tout seuls dans les leçons ;
dans « Le tour des bonjours », quand les dix bonjours sont là. Faire relire les mots par une personne qui parle la langue.

## Les questions des quiz et des jeux (27 décembre 2026)

2 733 voix de Simon (une seule prise) : toutes les phrases « vrai ou faux » (`quiz-<leçon>-<rang>`), les questions des jeux (`dit-q-…`) et les dialogues
45 à 49 du Grand Monde. `test/voix_test.dart` vérifie que chaque phrase de quiz a sa voix, avec son texte exact.
