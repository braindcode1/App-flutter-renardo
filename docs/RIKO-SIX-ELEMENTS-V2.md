# Riko et les six éléments — améliorations de l’aventure

Branche de travail indépendante, à partir de `claude/renardeau-payant`. Ne pas fusionner dans `main` : l'application payante a son propre paquet Android. Aucun asset officiel, épisode, jeu de cartes ni fichier de sauvegarde existant n'est remplacé volontairement.

## Jouabilité et progression

- Les six pouvoirs se déverrouillent avec les cristaux existants et donnent accès à des épreuves dans les mondes complémentaires : pont de Terre dans le Feu, traversée d'Eau sur la Terre, vol d'Air sur l'Eau, lanternes de Feu dans l'Air, constellation d'Éther dans l'Amour, réunion de deux amis grâce à l'Amour dans l'Éther.
- Les cartes Élément, les familles réunies et les cartes magiques font monter l'affinité de 0 à 3. Elles renforcent les pouvoirs, sans être consommées ni fermer les cours. Les cartes de devoirs, crédits, familles Ultra et règles du duel restent dans leurs systèmes d'origine. Le menu « Mes cartes » expose les affinités et l'île peut afficher des vitrines de six éléments avec les illustrations officielles. Un cadeau de décor par élément est obtenable au rang 2, au plus une fois.
- 324 missions à objectif unique deviennent des mini-aventures à trois étapes au choix (enquête ou construction). Les 36 missions déjà multi-objectifs restent intactes, ainsi que les 360 histoires, épisodes et récompenses. Les erreurs sont expliquées sans pénalité.
- Dans l'espace Parents, le niveau scolaire CP–6e est réglable par profil. Les pierres et questions recommandées sont adaptées ; tous les cours restent accessibles. Les révisions arrivées à échéance sont servies en premier.
- Jouer à deux sur un appareil : 24 énigmes pour enfant et adulte, deux niveaux, rôles tournants, indices et badges locaux distincts des étoiles et cartes. Accessible depuis l'aventure, les jeux et la récréation. Pas de compte, micro, chat, réseau ou publicité ajoutés.
- Les découvertes et missions (360+) ne sont plus tronquées ; une réussite ne se perd pas lors d'un instantané de sauvegarde ancien. Les actions importantes et la mise en arrière-plan déclenchent une sauvegarde immédiate. Le Grand Monde peut reprendre le dernier point sûr sur une route après fermeture. Les scènes cachées ou suspendues cessent de dessiner.

## Suite proposée : modernisation 3D des mini-jeux

L'audit du moteur (`jeux-src/moteur.js`, `commun.js`, `animaux.js`) montre un socle Three.js réutilisable mais une direction artistique très uniforme. 127 jeux appellent `api.foret` ; le décor actuel combine sol uni et sapins géométriques. Les 315 modèles GLB existants (animaux, objets, salles, circuits et scènes d'aventure) permettent d'améliorer significativement le rendu sans redessiner les personnages.

### Pilotes à traiter dans une autre branche

| Jeu | Modification proposée | Contrôle d'acceptation |
| --- | --- | --- |
| `jeux-src/jeux/alerte-volcan.js` | Réutiliser le volcan et les rochers sculptés, lave animée, lumière chaude, brume et particules discrètes. | Même règles, objectif et réussite ; aucune consigne masquée. |
| `jeux-src/jeux/kart.js` | Modèles officiels des karts et décors de piste ; correction de la détection des arbres (actuellement `isGroup` alors que le moteur crée des Mesh), caméra amortie lors des virages. | Les obstacles restent lisibles ; pas de saut de caméra, course complète. |
| `jeux-src/jeux/voyage-planetes.js` | Planètes à textures et atmosphères légères, étoile instanciée, orbites pédagogiques (échelle schématique clairement indiquée). | Planètes identifiables, mêmes réponses attendues, pas de lourds effets. |

### Socle visuel facultatif, un jeu à la fois

1. Profils d'ambiance réutilisables : forêt, cuisine, laboratoire, histoire et espace. Regrouper couleur du ciel, lumière, sol et ombres de contact. Conserver le rendu actuel des jeux qui ne les utilisent pas.
2. Caméras responsives avec zones sûres pour le HUD portrait/paysage, transitions cinématiques courtes et désactivables. Pas de pression visuelle ni de flash rapide.
3. Charger les assets locaux uniquement, mettre en cache leurs modèles, réutiliser les géométries, instancier les décors répétitifs et arrêter les animations lointaines. Employer les matériaux standards des GLB uniquement lorsqu'ils apportent un bénéfice visuel. Pas de post-traitement lourd obligatoire.
4. Comparer les captures d'avant/après et les mesures de temps de frame, appels de dessin, mémoire et lancement. Tests portrait 412×870, paysage et navigation clavier/tactile. Tester sur au moins un Android modeste et un appareil récent, sans perdre les fonctions hors ligne.
5. Déployer progressivement après validation des trois pilotes. Aucun remplacement en masse des 196 mini-jeux ; respecter les identifiants, les images et les modèles officiels.
