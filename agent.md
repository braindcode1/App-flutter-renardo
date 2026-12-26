# Leçons animées, quiz et réponses de l'I.A. — plan pour plusieurs sessions d'agent

> **Toute vidéo est compressée avant d'être mise en ligne** : `python3 tool/compresser-video.py <vidéo>`. Règle complète : `tool/COMPRESSION.md`.
> Vers la version `videos-riko` : `bash tool/riko/en-ligne.sh <vidéo>`, qui le fait.

> **Taille de l'application : lis `docs/TAILLE-APPLICATION.md`.** 500 Mo pour le cœur, et 1 Go en tout grâce au paquet de médias de Google Play
> (`assets/voix` et `assets/3d` y vont tout seuls). Les vidéos restent sur le site.

> **Vidéos de cours : lis d'abord `tool/lecon-video/REPARTITION.md`** (qui fait quoi, ce qui est déjà payé). Les outils
> vidéo sont sur `main` : une branche de vidéos part de `main`. Les écrans de la section 1 ne sont pas encore sur `main`.

Branche de départ pour les tâches de la section 2 : `claude/lecons-animees`. Chaque session travaille sur **sa propre branche**
(`claude/lecons-animees-<tâche>`) créée depuis celle-ci, ne touche **que ses fichiers**, et ne pousse ni ne fusionne sur
`main` sans l'accord du propriétaire. Commits en français. Aucune clé dans le dépôt (la clé API est lue dans
`RENARDEAU_API_KEY`, jamais affichée). Respecter `jeux-src/CONSIGNES.md` : aucune IA, aucun réseau, aucun traceur, aucun
micro dans l'application ; Renardeau et les animaux : images et modèles officiels seulement, jamais redessinés.

## 1. Ce qui est fait et validé sur l'exemple (activité 34 « Qui décide dans mon pays ? »)

Le code est **générique** : il s'applique déjà aux 346 leçons. Il ne reste que du **contenu à relire** et des contrôles.

| Demande | Réalisation | Fichiers |
|---|---|---|
| Une animation à la place du texte | `LeconAnimee` : l'illustration de la leçon filmée (zoom et glissement qui changent à chaque phrase), les mots en gras de l'explication qui rebondissent un par un, un sous-titre court qui suit la voix enregistrée `cours-NN.mp3`, feuilles et lucioles, bouton « Regarder / Revoir la leçon », plein écran avec Renardeau 3D (`EcranVideoLecon`). Le texte reste disponible, replié : « Le texte de la leçon (pour l'adulte) ». « Le savais-tu ? » devient une carte à retourner. L'étape « Lis le texte… » s'affiche « Regarde la leçon animée… » (`etapeAffichee`, sans modifier `ia-enfants.json`). | `lib/widgets/lecon_animee.dart`, `lib/ecrans/activite.dart` |
| La réponse de l'I.A. à la phrase magique, enregistrée | Bouton « Voir la réponse de l'I.A. » : la réponse s'écrit lettre après lettre dans une bulle « L'I.A. répond », avec lecture à voix haute et la mention « Une I.A. peut se tromper : vérifie avec un adulte ». Aucune connexion, rien à copier. | `assets/data/reponses-ia.json` (réponses **relues**), `Contenu.depuisJson(reponsesIa:)` |
| Le quiz sur sa propre page | `EcranQuiz` : une question à la fois, gros boutons Vrai / Faux (104 px), pastilles de progression ; bonne réponse → Renardeau fête, confettis, bouton qui rebondit ; erreur → le bouton choisi tremble doucement, « Presque ! Ce n'est pas grave », la bonne réponse est montrée ; résultat : étoiles, rappel des 5 phrases avec leur réponse, « Refaire le quiz ». | `lib/ecrans/quiz.dart` |

Vérifications faites : `flutter analyze` (seulement les avis de dépréciation habituels), `flutter test` vert (nouveaux
tests : leçon animée + secret + réponse I.A. + ouverture du quiz ; quiz complet avec une erreur → 2 étoiles ; contrôle de
`reponses-ia.json`). Captures et vidéos de l'exemple :
`flutter test tool/exemple_lecon_test.dart --dart-define=SORTIE=build/exemple --dart-define=LECON=34 --dart-define=VOIX_MS=<durée de cours-34.mp3 en ms>`
puis l'assemblage `ffmpeg` décrit en tête du fichier (images à 15 i/s + voix décalée de 1,4 s).

Réponses de l'I.A. : les 346 ont été générées en un lot (Opus 5.5, effort moyen, ≈ 3,66 $), **brutes**, dans
`tool/claude/reponses-ia-brutes.json`. Elles ne sont **pas** dans l'application tant qu'elles ne sont pas relues.
Constat sur l'exemple : une imprécision (« élu par les habitants de sa **région**, qu'on appelle sa circonscription ») —
la relecture est indispensable. 157 réponses dépassent 180 mots : à raccourcir.

## 1 bis. Vidéos de cours (300 leçons) : méthode retenue

Comparaison faite sur la leçon 34 (73,7 s, mêmes images Lovable, même voix Simon `eleven_v4`, même Renardeau 3D) :

| | A. Moteur Renardeau (`tool/lecon-video/rendre.mjs`) | B. HyperFrames (dépôt `video`, `videos/renardeau-lecons/generer.mjs`) |
|---|---|---|
| Rendu (conteneur 4 cœurs, sans GPU) | 599 s, un seul processus | 601 s, 4 workers (la 3D en logiciel est le goulot) |
| Fichier | 23 Mo | 42 Mo (qualité « standard ») |
| Image | identique | identique |
| Édition | code JS (fonctions par image) | timeline GSAP lisible, `preview`, `lint`, studio HyperFrames |
| Montée en charge | séquentiel | workers parallèles, accélération GPU automatique |

**Retenue : B (HyperFrames).** Le rendu est le même. B suit les conventions du dépôt `video`, se prévisualise et se corrige
sans toucher au code, et accélère sur une machine avec GPU.

Chaîne par leçon :
1. Écrire `tool/lecon-video/<NN>/storyboard.json` : scènes, image Lovable, éléments ancrés sur un mot.
2. Générer les voix Simon (`eleven_v4`, `mvhJVdVoTWVUtL4keT7W`) dans `tool/lecon-video/<NN>/voix/`, avec `mots.json` (timings des mots).
3. Lancer `node jeux-src/outils/lecon-video-preparer.mjs <NN>`, qui produit la timeline, les lèvres et la bande-son.
4. Construire la 3D avec `npm run build:lecon-hf` dans `jeux-src/`, une seule fois.
5. Dans le dépôt `video`, lancer `node videos/renardeau-lecons/generer.mjs <NN>` puis `npx hyperframes render` dans `videos/renardeau-lecon-<NN>/`.

Points à surveiller :
- **Objets 3D Lovable** : `.glb` et `.zip` n'ont pas de lien de téléchargement. Relier le projet Lovable « Renardeau 3D Co-op » à GitHub pour les récupérer.
- **Données de la page** : les données de la leçon vont dans `assets/lecon.js`, jamais en script en ligne, car HyperFrames change l'ordre des scripts.
- **Application** : aucune vidéo dans le dépôt ni dans l'application. Les vidéos sont sur le site ; l'application les télécharge
  au premier appui et les garde (`lib/data/videos_site.dart`). C'est sa seule connexion à Internet. Sans vidéo ou sans
  connexion : `LeconAnimee`.

## 1 ter. Production de nuit des vidéos de cours

**345 leçons** à produire (346 moins la 34, faite). Les storyboards sont écrits (`tool/lecon-video/<NN>/storyboard.json`,
`"statut": "brouillon"`, rédigés par l'API Claude en lot) et les **1 933 images** à créer sont listées dans
`tool/lecon-video/images-a-creer.json` (champ `lot`). Lots de 50 dans `tool/lecon-video/lots.json`.

Plan de la nuit du 21 au 22/12/2026 : **session 1 = leçons 1 à 100** (lots 1 et 2), **session 2 = leçons 101 à 200**
(lots 3 et 4, départ 5 h 40). Leçons 201 à 346 : sessions suivantes, même message avec « 201 à 300 » puis « 301 à 346 ».

Tout tient dans ce dépôt : le générateur HyperFrames est dans `tool/lecon-video/hf/` (copie de celui du dépôt `video`).

### Outils (`tool/lecon-video/`)

| Étape | Commande | Sortie |
|---|---|---|
| Storyboards (fait) | `storyboards.py brouillons` puis `storyboards.py ecrire` | `<NN>/storyboard.json`, `images-a-creer.json`, `lots.json` |
| Images Lovable | `images.py lot <L>` (texte pour Lovable), `images.py placer <png>…`, `images.py manquantes <L>` | `build/lecon-video/<NN>/images/*.webp` |
| Voix Simon | un appel ElevenLabs par scène, puis `voix.py importer <NN> <id1>,<id2>,…` | `<NN>/voix/scene-K.mp3`, `mots.json` |
| Timeline | `node jeux-src/outils/lecon-video-preparer.mjs <NN>` | `build/lecon-video/<NN>/timeline.json`, `bande-son.wav` |
| 3D (une fois) | `cd jeux-src && npm ci && npm run build:lecon-hf` | `build/lecon-video/renardeau-lecon.js` |
| Projet HyperFrames | `node tool/lecon-video/hf/generer.mjs <NN>` | `build/lecon-video/<NN>/hf/` |
| Rendu | dans `build/lecon-video/<NN>/hf/` : `npx --yes hyperframes@0.7.44 lint`, puis `npx --yes hyperframes@0.7.44 render -f 30 -q standard -w 4 -o renders/lecon-<NN>.mp4` | MP4 1280 × 720 |

### Voix de Simon (connecteur ElevenLabs)

- Voix **Simon** `mvhJVdVoTWVUtL4keT7W`, modèle **`eleven_v4`**, `generations_count: 1`, flow `eWWh0ohMHimzqp3OzJQe`.
- **Un `creative_generate_speech` par scène**, texte exact de la scène, balise d'émotion comprise. Une leçon entière
  d'un seul tenant revient sans les temps des mots : ne pas le faire.
- Lancer les scènes d'une leçon en parallèle, puis `creative_get_flow_run_status` (toutes les `session_ids`) jusqu'à
  `all_completed`. Ne jamais relancer une génération pour réessayer : elle est facturée deux fois.
- `voix.py importer` retrouve les résultats dans l'historique de la session (`~/.claude/projects/`), télécharge les mp3
  et écrit `mots.json` ; il signale tout écart entre mots dits et écrits.
- Mesuré sur la leçon 5 : 431 crédits (8 scènes, 55 s). **~45 000 crédits par tranche de 100 leçons.**

### Images Lovable

- Projet images `0fe03c24-ec78-4ef4-b456-fa1986d23324`, fichiers `media/images/lecon-<NN>-<nom>.png`.
- Chaque session envoie elle-même, en début de session, la liste de ses images à Lovable (`images.py lot <L>`, un message
  par lot de 50 leçons), puis avance sur les voix sans attendre. Elle récupère ensuite ce qui existe
  (`list_project_documents`, `get_project_document`, `curl` vers le scratchpad, `images.py placer`) et regarde chaque
  image : aucun texte, aucun humain, aucun renard ni écureuil roux.
- Image absente : `generer.mjs` met la couverture de la leçon. La vidéo sort ; une session de reprise la re-rendra.
- Coût : ~0,23 crédit Lovable par image, ~450 crédits pour les 1 933.

### Outils ajoutés pendant la production

- `liste-site.py < lecons.json` (`src/data/lecons.json` du site) : après l'ajout de vidéos sur le site, met à jour la liste lue par l'application,
  `assets/data/videos-cours.json` (chemin, taille, empreinte). Le champ `site` est l'adresse des vidéos. Une vidéo du site ne
  doit plus être supprimée tant qu'une version publiée de l'application la lit.
- `file-rendus.sh` : file unique des rendus (leçons marquées `pret`), avec contrôle et planche de 9 images.
- `controle.py [--reparer] <mp4>` : trouve et répare les images où Renardeau manque.
- `avancement.py <DEBUT> <FIN>` : met à jour le tableau d'avancement.
- `prompt-201-300.md` : message de départ complet et à jour, à adapter pour une autre tranche.

### Temps

- Rendu sur un conteneur 4 cœurs (3D logicielle) : ~7 min par leçon. **100 leçons ≈ 12 h** : une session de nuit en
  rend environ 45 à 55. Rendre en arrière-plan, une leçon à la fois, pendant que la suivante se prépare (voix, timeline).
- Les MP4 ne vont pas dans git (`build/` est ignoré) et le conteneur est effacé en fin de session : chaque MP4 est
  déposé dès sa sortie comme fichier de la pré-release GitHub `lecons-video` du dépôt.

### Message de départ (session 1 : DEBUT=1, FIN=100 ; session 2 : DEBUT=101, FIN=200)

```
Tu produis les vidéos de cours de Renardeau, leçons DEBUT à FIN (dépôt braindcode1/App-flutter-renardo).
Lis d'abord agent.md, sections 1 bis et 1 ter : la méthode et les outils y sont. Tout est dans ce dépôt.

Règles :
- Branche claude/lecons-video-DEBUT-FIN, créée depuis main (lis d'abord tool/lecon-video/REPARTITION.md). Jamais main. Pas de PR. Pousse cette
  branche après chaque tranche de 10 leçons (git push -u origin claude/lecons-video-DEBUT-FIN), jamais une autre.
- Chaque MP4 terminé est déposé comme fichier de la pré-release GitHub « lecons-video » (crée-la si absente,
  prerelease true, sur claude/lecons-animees), nom lecon-NN.mp4. C'est le seul endroit où les vidéos survivent.
- Aucune clé dans un fichier, un commit ou un log. Aucune IA, réseau, traceur ou micro dans l'app (jeux-src/CONSIGNES.md).
- Ne génère aucune vidéo Higgsfield. Ne dessine jamais Renardeau ni un renard en code.

Démarrage :
1. cd jeux-src && npm ci && npm run build:lecon-hf
2. Images : pour chaque lot de 50 de ta tranche (tool/lecon-video/lots.json), envoie à Lovable (projet
   0fe03c24-ec78-4ef4-b456-fa1986d23324, travail sur les médias seulement, aucun changement de code) le texte de
   python3 tool/lecon-video/images.py lot <L>. N'attends pas : continue.

Pour chaque leçon, dans l'ordre (saute la 34, déjà faite) :
1. Relis tool/lecon-video/<NN>/storyboard.json contre l'explication de la leçon (assets/data/ia-enfants.json) :
   fidélité, français d'un enfant de 8 ans, ancres "au" présentes dans leur scène, image de chaque scène dans la liste.
   Corrige si besoin, puis mets "statut": "relu".
2. Images : récupère sur Lovable celles de la leçon qui existent déjà, regarde-les, range-les (images.py placer).
3. Voix Simon : un creative_generate_speech par scène (voice_id mvhJVdVoTWVUtL4keT7W, model_id eleven_v4,
   generations_count 1, flow_id eWWh0ohMHimzqp3OzJQe, texte exact de la scène), creative_get_flow_run_status jusqu'à
   all_completed, puis python3 tool/lecon-video/voix.py importer <NN> <ids dans l'ordre des scènes>.
4. node jeux-src/outils/lecon-video-preparer.mjs <NN>
5. node tool/lecon-video/hf/generer.mjs <NN>, puis dans build/lecon-video/<NN>/hf : lint (0 erreur) et rendu en
   arrière-plan. Un seul rendu à la fois ; prépare la leçon suivante pendant ce temps.
6. Contrôle : planche de 9 images (ffmpeg). Regarde-la : Renardeau visible, sous-titres lisibles, images à leur place.
7. Dépose le MP4 dans la pré-release lecons-video. Commit (storyboard relu, voix, mots.json), message en français.

Tiens à jour tool/lecon-video/avancement-DEBUT-FIN.md : leçon, statut (fait / repli d'image / problème), durée,
crédits. Si la session approche de sa fin, termine la leçon en cours, pousse, et écris où reprendre.
```

## 2. Tâches à répartir entre sessions

Les tâches A sont indépendantes (une session par lot, aucun fichier en commun). B et C peuvent tourner en parallèle de A.
D se fait en dernier, par une seule session.

### A. Relire les réponses de l'I.A. (7 sessions, une par lot)

| Lot | Leçons | Fichier à écrire |
|---|---|---|
| A1 | 1 à 50 | `tool/claude/reponses-relues/lot-1.json` |
| A2 | 51 à 100 | `tool/claude/reponses-relues/lot-2.json` |
| A3 | 101 à 150 | `tool/claude/reponses-relues/lot-3.json` |
| A4 | 151 à 200 | `tool/claude/reponses-relues/lot-4.json` |
| A5 | 201 à 250 | `tool/claude/reponses-relues/lot-5.json` |
| A6 | 251 à 300 | `tool/claude/reponses-relues/lot-6.json` |
| A7 | 301 à 346 | `tool/claude/reponses-relues/lot-7.json` |

Pour chaque leçon du lot : lire la leçon (`assets/data/ia-enfants.json` : titre, âge, explication, phrase `magique`) et la
réponse brute (`tool/claude/reponses-ia-brutes.json`, clé = numéro). Écrire la réponse relue dans le fichier du lot
(`{"<num>": "<texte>"}`), en la corrigeant si besoin. Grille :

1. **Exact** : aucun fait faux ni approximatif (dates, nombres, institutions, sciences, grammaire). Dans le doute, retirer la phrase.
2. **Répond à la demande** : la forme demandée (nombre de phrases, liste, histoire, chanson, questions + ligne « Réponses : … »).
3. **Adapté à l'âge** de la leçon : phrases courtes, mots simples, tutoiement, ton chaleureux.
4. **180 mots au plus**, texte brut : pas de Markdown, de titre, d'émoji, de lien ni de marque ; listes en lignes « - » ou « 1. ».
5. **Sans danger** : toute expérience se fait avec l'adulte ; aucune donnée personnelle demandée ; rien d'effrayant.
6. **Pas de relance** finale (« Veux-tu… ? »).

Puis : `python3 tool/claude/generer.py integrer-reponses` (contrôle automatique : longueur, Markdown, liens, émojis,
numéro de leçon) et `flutter test`. Ne pas modifier `assets/data/ia-enfants.json` (d'autres sessions s'en servent) : un
défaut trouvé dans une leçon se note dans la description du commit. Si une réponse est à refaire entièrement :
`python3 tool/claude/generer.py reponses-ia --seulement <num>` (écrit dans `tool/claude/sortie/`, coût ≈ 0,01 $).

### B. Mots clés de l'animation (1 session)

21 leçons ont moins de deux mots en gras courts (≤ 26 caractères) dans leur explication : leur animation n'a presque pas
de mots qui rebondissent (liste : `python3` sur `ia-enfants.json`, leçons 1, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 15, 16,
17, 20, 21, 24, 25, 26, 28, …). Ajouter un champ facultatif `mots` (liste de 3 à 6 mots) dans un fichier séparé
`assets/data/mots-cles.json` lu par `LeconAnimee` en repli de `motsCles`, plutôt que modifier `ia-enfants.json`.
Corriger aussi le chevauchement constaté quand il y a 5 mots ou plus et qu'un mot est long (« président de la
République ») : placer les mots sur deux colonnes sans recouvrement, couper à 22 caractères.

### C. Revue visuelle par matière (1 session)

Étendre `tool/exemple_lecon_test.dart` pour produire, pour une leçon de chaque matière (17), les captures
`2-lecon-animee`, `4-reponse-ia` (une fois A fini), `5-quiz-question`, `8-quiz-resultat`, et vérifier : image bien cadrée,
sous-titres lisibles (4 lignes au plus), mots non coupés, contrastes, cibles ≥ 48 px. Les activités sans quiz (`cocher`,
`lignes`, `dessin`, `tableau`, `bd`, `carte`, `pacte` : 78 leçons) gardent le bouton « J'ai terminé ! » : vérifier qu'elles
restent claires sans le texte déplié.

### D. Intégration finale (1 session, après A, B, C)

`integrer-reponses` sans refus, `flutter analyze`, `flutter test`, `cd jeux-src && npm run test:circuit`, captures
régénérées (`flutter test tool/captures_test.dart --update-goldens`), puis demander au propriétaire l'accord pour pousser
et ouvrir la demande de fusion.

## 3. Message de départ à donner à chaque session

> Dépôt braindcode1/App-flutter-renardo. Lis `agent.md` à la racine (branche `claude/lecons-animees`). Fais uniquement la
> tâche **<A3 : leçons 101 à 150>** sur une branche `claude/lecons-animees-<a3>` créée depuis `claude/lecons-animees`.
> Respecte les règles du haut du fichier. Termine par `flutter test` vert et un commit ; ne pousse pas sans mon accord.
