# Écrire un jeu 3D pour l'application Renardeau

Application pour enfants de 6 à 10 ans (« L'IA pour les enfants »), utilisée avec un adulte. Les jeux sont des
scènes three.js embarquées dans l'application Flutter (WebView, aucun accès à Internet).

## Ce que tu écris
- `jeux/<id>.js` : `export default { id: '<id>', async creer(api) { …; return (dt) => { … }; } }`.
  `creer` prépare la scène ; la fonction renvoyée est appelée à chaque image (`dt` en secondes de jeu).
- `jeux/<id>.test.js` : `module.exports = async (page) => { … }` — les gestes Playwright d'une partie complète
  (le jeu tourne en accéléré ×4 pendant le test). Le test attend ensuite le message « fin ».
- Rien d'autre : ne modifie ni `moteur.js`, ni `commun.js`, ni `scene-renardeau.js` (la scène plein écran de Renardeau,
  pilotée par l'application), ni `scene-carte.js` / `carte-decor.js` (la carte « Mon école »), ni `jeux/index.js`, ni `index.html`, ni les autres jeux, ni le code Flutter.
  Ne lance ni `npm run build`, ni `flutter`, ni `git`.

## Le moteur (`moteur.js`, à lire en entier : tout est commenté dans l'objet `api`)
Exemples à lire : `jeux/course.js` (course à 3 couloirs), `jeux/tri.js` (boutons, objets qui volent), `jeux/portes.js`.
- Décor : `api.foret(true|false)`, caméra `api.cadrer({ debout: [[pos],[cible]], couche: [[pos],[cible]] })`.
  Le téléphone est tenu DEBOUT (412 × 870) : à 10,5 m de distance, on voit environ 3 m de chaque côté du centre.
  Le haut de l'écran (150 px) est pris par le score et la consigne, le bas (130 px) par les gros boutons.
- Renardeau : `api.renard.groupe` (1,7 m de haut, regarde vers +z), `api.jouer('<animation>')`. Animations d'origine :
  Running, Walking, Agree_Gesture, Clapping_Run, Confused_Scratch, Hop_with_Arms_Raised, Idle_11, Talk_with_Hands_Open,
  Talk_with_Left_Hand_Raised, Talk_with_Right_Hand_Open, Wave_One_Hand, Bubble_Dance, Listening_Gesture,
  Motivational_Cheer, Victory_Cheer.
- Objets officiels (`api.chargerObjets([...], taille)` puis `api.copie(nom)`) : bille, bocal-ferme, bocal-ouvert,
  boite-fermee, boite-ouverte, bonbon, champignon, coccinelle, crayon, crepe, domino, etoile, gobelet, lampion, luciole,
  papillon, poisson, pomme, sachet-ferme, sachet-ouvert, voiture. Ils sont posés sur y = 0 et centrés.
- Animaux officiels (les 18 animaux 3D du propriétaire, `assets/3d/animaux/`, produits par `outils/animaux-3d.mjs` et
  `outils/animaux-3d-v3.mjs`) : souris, poule, poussin, mouton, cochon, canard, tortue, loup, lion, vache, et les animaux
  de la forêt herisson, ecureuil (gris), chouette, lapin, castor, blaireau, ours, faon.
  `const ami = await api.animal('vache', { taille: 0.9, position: [x, 0, z], tourne: 0, toucher: false })` : posé sur
  y = 0, regarde vers +z, joue `Repos` en boucle. `ami?.reagir(juste)` joue `Bravo` (réussite) ou `Oups` (encourager
  à réessayer) une seule fois, puis revient à `Repos` en fondu. `ami?.jouer(nom)` : Coucou, Saut, Danse, Bravo, Oups,
  Roulade, Gigote, ClinOeil, FouRire (une fois chacune). `toucher: true` : l'enfant le touche pour revoir Coucou, Danse,
  ClinOeil ou FouRire. Renvoie `null` si le modèle ne charge pas : écris toujours `ami?.` (le jeu continue sans lui).
  Ce sont des compagnons : Renardeau reste le personnage principal. Jamais de récompense qui tourne en boucle.
- Objets animés officiels (les 36 objets 3D du propriétaire, `assets/3d/objets-anim/`, produits par
  `outils/objets-3d.mjs`) : pain, banane, orange, citron, fraise, melon, chocolat, lit, tasse, table, cle, sac-a-dos,
  cartable, ciseaux, lampe, regle, coffre, nuage, fleur, arbre, feuille, plume, nid, train, avion, fusee, robot, poupee,
  tambour, panier, parapluie, montre, chapeau, chaussure, pantalon, bonnet.
  `const ami = await api.objet('fraise', { taille: 0.7, position: [x, 0, z], tourne: 0, toucher: false })` : même API
  et même comportement que `api.animal` (Repos en boucle, `ami?.reagir(juste)`, `ami?.jouer(nom)` avec les mêmes 10
  animations, `toucher`, `null` si le modèle ne charge pas). Ce sont des compagnons ou des éléments de décor animés :
  ils ne bloquent jamais le jeu et ne comptent jamais comme réponse (pour les objets à trier, toucher, ramasser,
  utilise les objets officiels `api.chargerObjets`).
- Interface : `api.hud.score/vies/temps/consigne/question/jauge/bandeau`, `api.boutons([...])`,
  `api.touchable(objet, fn)` (toucher un objet 3D), `api.glisser(fn)`.
- Animation : `api.tween(cible, vers, durée, ease)` (eases : lineaire, sortie, entreeSortie, rebond, elastique),
  `api.apres(s, fn)`, `await api.attendre(s)`, `api.etinceler(position, couleur)`.
- Voix : `api.dire('phrase')` (Renardeau lit) ; `api.ecouter('en-cat', 'cat')` fait entendre un enregistrement
  en anglais (`assets/voix/en-*.mp3`, voix anglaise du téléphone en secours). Les jeux d'anglais partagent
  `anglais.js` (panneaux, images `en-*`, déroulé des manches) : ne recopie pas ce code dans un jeu. Fin : `api.terminer(étoiles 1..3, 'phrase courte')`, une seule fois.

## Règles (non négociables)
- Modèles 3D : UNIQUEMENT Renardeau, les objets officiels, les 18 animaux et les objets animés officiels ci-dessus (fichiers du projet ;
  ne jamais générer, redessiner ni modifier Renardeau). Tout le reste (sol, paniers, cases, portes,
  socles) est dessiné en code avec des formes simples three.js. Ne dessine jamais un personnage ou un animal en code,
  ne télécharge rien, aucune requête réseau, aucune image externe.
- Pas de micro, pas de saisie de texte, pas de données personnelles. Aucune IA dans le jeu.
- Enfants : gros boutons (au plus 4, sinon 6 en mode serré), phrases courtes en français, tutoiement, jamais de
  moquerie. Une erreur est toujours expliquée (« C'était un animal »). Pas de pression : pas de chrono stressant
  pour les jeux de réflexion.
- Couleurs de la charte : orange #E8731A, vert #2E8B57, bleu #2864B7, violet #7754BC, rouge #C0392B, or #F2B33D,
  sapin #1F5B45, encre #23324A, crème #FFF8EC.
- Une partie dure 1 à 2 minutes et se termine TOUJOURS par `api.terminer(...)` (1 étoile au minimum, 3 pour un
  très bon résultat). `api.hud.score(n)` doit refléter le résultat. Renardeau réagit (bravo, hésitation).
- Le jeu illustre une idée sur l'IA, dite en une phrase simple et vraie au début (`api.dire`) et rappelée dans la
  phrase de fin. N'affirme rien de faux ou d'exagéré sur l'IA.
- Rien ne doit dépasser de l'écran tenu debout ; rien d'important sous les boutons ni sous la consigne.

## Vérifier (obligatoire avant de répondre)
`cd /home/user/app-flutter-renardo/jeux-src && node tester.js <id>` → doit afficher `"pret": true`, un objet `fin`,
`"erreurs": []`. Regarde ensuite les captures `captures-test/<id>.png` et `captures-test/<id>-partie.png` avec l'outil
de lecture d'image et corrige le cadrage (objets coupés, cachés par Renardeau ou par l'interface).

## Ta réponse finale (rien d'autre, pas de fichier de plus)
Un bloc JSON : `{ "id", "titre" (≤ 30 caractères), "accroche" (≤ 28 caractères), "regle" (1 ou 2 phrases lues à
l'enfant avant la partie), "idee" (l'idée sur l'IA, une phrase), "pose" (image 2D de la carte du jeu, parmi :
applaudit, cartable, dictee, eleve-livre, eleve-marche, eleve-tablette, eleve-trophee, famille, lecture, reflechit,
tableau), "test" (sortie de tester.js), "limites" (ce qui n'a pas pu être vérifié) }`.

## La carte « Mon école » (pour qui ajoute des leçons, des chapitres ou une matière)
La carte (`scene-carte.js`) n'est pas un jeu : elle montre une salle de classe par matière, calculée à partir de
`assets/data/ia-enfants.json`. Pour qu'un nouveau chapitre aille dans la bonne salle, mets-lui `"matiere": "<id>"`
(`ia`, `citoyennete`, `monde`, `temps`, `histoire`, `anglais`, `francais`, et déjà prévues : `maths`, `geometrie`).
Une matière nouvelle s'ajoute dans la section `matieres` du JSON (id, titre, couleur, clair, modele `salle-<id>`,
pose, presentation, embleme). Un chapitre sans matière connue a sa propre salle générique (`salle-libre`, couleur et
titre du chapitre). Une matière sans chapitre n'apparaît pas. Ne touche pas aux numéros des activités.
Modèles attendus dans `assets/3d/carte/` : salles `salle-<id>.glb` (matériau « Accent », animations Repos, Ouverture,
Fete, Verrou), décors (tuiles, arbres, bancs…) et élèves `eleve-1` à `eleve-6` ; un modèle absent est dessiné en code
(décor et bâtiments seulement) ou remplacé par un animal ou objet animé officiel (élèves).
