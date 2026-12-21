# Leçons animées, quiz et réponses de l'I.A. — plan pour plusieurs sessions d'agent

Branche de départ : `claude/lecons-animees`. Chaque session travaille sur **sa propre branche**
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
- **Application** : ne pas embarquer 300 MP4 dans l'APK (environ 7 Go). Diffuser en ligne, ou garder `LeconAnimee` hors ligne.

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
