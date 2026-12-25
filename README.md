# Renardeau — l'IA des enfants (application Flutter)

L'école de Riko est une application Flutter pour les 6–11 ans, à utiliser avec un adulte. Le catalogue embarque actuellement **750 activités pédagogiques**, 27 matières actives du CP à la 6e, 196 mini-jeux dans le catalogue principal et 360 missions d'aventure. Les cartes, les devoirs, les personnages, les carnets imprimables, le jeu de création, la cantine FoodEatUp et la récréation complètent le parcours d'apprentissage.

La progression se calcule localement à partir des activités et des jeux réussis : l'école, les cartes et l'aventure utilisent les mêmes acquis. Les contenus diffusés en ligne évoluent indépendamment de la version de l'application.

## Principes
- **Aucune IA dans l'application**, aucun compte, aucune publicité, aucun traceur. Les étoiles et le surnom
  restent sur l'appareil (`shared_preferences`).
- **Pas de micro** : Renardeau parle avec ses enregistrements (`assets/voix/`, jamais la voix du téléphone), il n'écoute jamais. En anglais,
  l'enfant écoute les enregistrements `assets/voix/en-*.mp3` et répète s'il le veut : rien n'est enregistré.
- **Porte parentale** avant les liens extérieurs, les opérations de téléchargement/impression sensibles et les parties à deux téléphones. Le contrôle parental peut définir un code et une limite par enfant.
- **Réseau** : les jeux embarqués sont servis localement. Les vidéos et le catalogue d'histoires peuvent être reçus depuis le site dans la version Internet ; la récréation entre deux appareils utilise le réseau Wi-Fi local, sans compte ni messagerie libre.
- **Mascotte officielle uniquement** : images de `assets/renardeau/` et modèle 3D `assets/3d/renardeau.glb`
  (avec ses animations d'origine) repris du projet des Ateliers de Renardeau, jamais redessinés. Les objets
  3D de `assets/3d/objets/` viennent du même projet.
- **Laboratoire des savoirs** : un atelier par leçon (750, toutes matières et classes). Les 60 ateliers initiaux restent intacts ; 55 autres sont rédigés spécifiquement, 53 travaillent les paires linguistiques, 44 reconstituent les étapes d'un carnet et 538 manipulent des notions du texte officiel. Les compléments dérivent exclusivement du contenu embarqué, pas des réponses aux quiz ; ils ne sont pas tous relus individuellement. Les réussites restent locales, sans créditer les étoiles du quiz. Le catalogue est virtualisé, filtrable par matière, classe, recherche et geste. Régénérer avec `python3 tool/generer_ateliers.py` après mise à jour des leçons.
- **Mon atelier de jeux** (onglet Jeux) : l'enfant fabrique un petit jeu (vrai ou faux, quiz à 3 réponses, remettre
  dans l'ordre) pour un parent ou un copain, sur le même téléphone. Ses jeux restent sur l'appareil, ne donnent ni
  étoiles ni diplôme ; ils sont joués par le jeu 3D générique `jeux-src/jeux/atelier.js` (`lib/ecrans/atelier.dart`).
- **On apprend d'abord, on joue ensuite** : un jeu s'ouvre quand l'enfant a terminé assez d'activités
  (`lib/jeux/catalogue.dart`). Les étoiles des jeux ne comptent pas dans le diplôme.

## Où trouver quoi
| Dossier | Contenu |
| --- | --- |
| `lib/ecrans/` | accueil, activités, activité, salle de jeux, classes, parents, présentation et visite guidée des boutons |
| `lib/widgets/` | animations (`anim.dart`), voix, bouton écouter, Renardeau 3D, porte parentale |
| `lib/jeux/` | catalogue des jeux et petit serveur local (127.0.0.1) qui sert les jeux embarqués |
| `jeux-src/` | sources des jeux 3D (three.js) : `moteur.js`, un fichier par jeu dans `jeux/`, `CONSIGNES.md` ; `planches.js` : déroulé commun des jeux « une image, trois ou quatre planches » des nouvelles matières (comme `anglais.js`) |
| `assets/jeux/` | page et bundle des jeux, construits par `npm run build` dans `jeux-src/` |
| `lib/ecrans/ecole.dart` | « Mon école » : carte 3D des salles de classe (une par matière) et sa version 2D de repli |
| `jeux-src/scene-carte.js` | la carte 3D (décor dessiné en code : `carte-decor.js` ; modèles : `assets/3d/carte/`, générés par `outils/carte-3d.mjs`) |
| `captures/` | maquettes : captures des vrais écrans (`tool/captures_test.dart`) |
| `play/` | fiche Google Play : textes, icône, image de présentation, captures |
| `docs/PROMPT-MUSE.md` | première publication sur Google Play en pilotant le navigateur |

## Commandes
```bash
flutter pub get
flutter analyze --no-fatal-infos
flutter test
flutter test tool/captures_test.dart --update-goldens   # refaire les maquettes
sh tool/captures-store.sh  # refaire les 8 captures de la fiche Google Play (vrais écrans, 3D rendue dans Chromium)

cd jeux-src && npm ci
npm run build              # reconstruit assets/jeux/jeu.bundle.js
node tester.js <id>        # joue un jeu dans Chromium sans écran (captures-test/<id>.png)
node tester.js carte       # la carte « Mon école » (CARTE_VIDE=1 : sans aucun modèle, décor dessiné en code)
SCENARIO=scene-carte-cadrage.test.js node tester.js carte  # la classe présentée reste bien en vue
```

## Avec ou sans Internet
Le même code donne deux applications, qui s'installent côte à côte (`lib/app/version.dart`) :
```bash
flutter build apk --release --flavor internet    # vidéos de cours prises sur le site au premier appui, puis gardées
python3 tool/videos-hors-ligne.py                # vidéos → assets/videos-cours/ (hors de Git, empreintes vérifiées)
flutter build apk --release --flavor horsligne   # vidéos incluses, aucune connexion ; identifiant …renardeau.horsligne
```
La version sans Internet garde la permission Android INTERNET : les jeux 3D passent par un serveur interne au téléphone
(127.0.0.1), et Android l'exige même pour cela.

## Les voix
Une phrase sans enregistrement est écrite à l'écran, en silence, et n'a pas de bouton « écouter ».
`python3 tool/voix/generer_voix.py --simuler` compte ce qui manque et son coût ; `tool/voix/phrases.json` contient les
phrases fixes des écrans. Les phrases qui changent à chaque partie de jeu ne sont pas enregistrables : Renardeau dit
seulement si c'est réussi ou non (`Voix.reagir`).

## Le visage et les gestes de Renardeau
Le modèle officiel (`assets/3d/renardeau.glb`) a la bouche fermée et n'est jamais modifié. `jeux-src/bouche.js` pose
dessus une bouche mobile, réutilisable dans toute scène : `poserBouche(modele)` puis `animerBouche(regler)`.
```bash
python3 tool/bouche.py     # la pièce 3D et ses formes (bouche, langue, sourcils, paupières) → assets/3d/bouche.json
python3 tool/bouches.py    # les pistes labiales → assets/voix/bouches.json : à relancer après tout nouvel enregistrement
```
Les pistes suivent les mots : les formes de bouche viennent des règles de prononciation de
[TalkingHead](https://github.com/met4citizen/TalkingHead) (licence MIT, outil de fabrication seulement), calées sur
le son de chaque enregistrement. `Renardeau3D(suitVoix: true)` dit tout ce que la voix de l'application lit : il
présente ainsi chaque leçon, chaque leçon en vidéo et chaque jeu.
Pendant un enregistrement, les lèvres suivent sa piste ; le reste du temps, l'expression va avec l'animation (grand sourire pour un bravo, petit « o » quand il cherche).

`jeux-src/gestes.js` ajoute 33 gestes aux 15 animations d'origine : il lève les bras, applaudit, fait la grimace (deux
façons), présente un écran (à gauche, à droite, au-dessus), compte sur ses doigts, lève le pouce, rit, dort… Chacun est
décrit par la place des mains, de la tête et du corps dans le temps, avec son expression du visage, et calculé sur le
squelette du modèle à sa première utilisation. Pour en ajouter un : une entrée dans `GESTES`, son nom dans
`Animations3D` (un test vérifie que les deux listes sont égales), puis `npm run build`. Dans l'application :
`renard.jouer(Animations3D.applaudir)`, ou `montre: Animations3D.presenterAGauche` pour qu'il montre ce qu'il raconte.

## Mon école : ajouter une matière (ou des chapitres)
La carte est calculée à partir de `assets/data/ia-enfants.json`, rien n'est écrit en dur :
- chaque chapitre porte `"matiere": "<id>"` ; une matière décrite dans la section `matieres` (id, titre, couleur,
  clair, modele `salle-<id>`, pose 2D de Renardeau, `presentation` dite par Renardeau, `embleme` écrit sur la façade)
  devient une salle de classe dès qu'elle a au moins un chapitre, dans l'ordre de la section `matieres` ;
- `maths` et `geometrie` sont déjà prévues : il suffit de mettre `"matiere": "maths"` ou `"matiere": "geometrie"` sur
  les nouveaux chapitres ;
- un chapitre sans `matiere` (ou avec une matière inconnue) a sa propre salle générique `salle-libre`, à la couleur et
  au titre du chapitre (les chapitres d'une même matière inconnue la partagent) ;
- les résultats de chaque salle (leçons, étoiles, niveau, jeux ouverts via `activite` du catalogue, note sur 20
  calculée uniquement avec les étoiles des activités) sont dans `lib/data/ecole.dart` ;
- la présentation de chaque salle est un enregistrement `salle-<id>` de `assets/voix/`, mot pour mot sa `presentation`
  (un test le vérifie).
À la première ouverture, Renardeau présente son école ; le petit drapeau lance la visite, classe par classe.
La carte s'agrandit toute seule (trois salles par rangée, six en paysage, chemin en serpentin) et la vue d'ensemble
montre toujours toutes les classes ; elle s'approche quand Renardeau en présente une. Un modèle `salle-<id>.glb` absent est
remplacé par un bâtiment dessiné en code.

## Publication
1. `./tool/creer-cle.sh` : crée la clé d'envoi et pose les secrets GitHub (`ANDROID_KEYSTORE_BASE64`,
   `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `ANDROID_KEY_ALIAS`). La clé n'entre jamais dans le dépôt.
2. Sur `main`, la CI (`.github/workflows/build.yml`) publie `renardeau.apk` et `renardeau.aab` (avec Internet), `renardeau-sans-internet.apk` et les visuels
   dans la pré-version `app-latest`.
3. Première publication : `docs/PROMPT-MUSE.md`. Mises à jour : MCP ReleaseSync (aperçu, accord, envoi).

## À valider avant publication
- Accord de la propriétaire des Ateliers de Renardeau (et d'Emma) pour l'usage de la mascotte, du modèle 3D
  et des objets 3D dans cette application.
- La politique de confidentialité du site doit mentionner l'application.
- Le rendu 3D (WebView) et la voix doivent être essayés sur un vrai téléphone Android : ils ne peuvent pas
  l'être dans la CI.
