# Écrire les leçons du plan, à plusieurs sessions

## Partage : une matière appartient à une seule session
| Part | Matières et leçons | Total |
|---|---|---|
| Musique (session déjà lancée) | musique 592 à 629 | 38 |
| A : langues, arts et méthode | francais 407 à 439, anglais 477 à 482, espagnol 483 à 492, art 570 à 577, apprendre 588 à 591 | 61 |
| B : maths et sciences | maths 440 à 476, chimie 511 à 523, techno 543 à 552 | 60 |
| C : vivant, monde et société | biologie 493 à 510, geographie 524 à 539, terre 540 à 542, emc 553 à 563, sport 578 à 587, evar 564 à 569 | 64 |

N'écris jamais une leçon d'une autre part, même si elle manque.

**Déjà écrites, à ne pas refaire** : français 430 à 439, dans `tool/programme/lecons/francais.json` de cette branche. La part A garde ce fichier et y ajoute 407 à 429.

**Longueur des voix** : `bulle` et `voix` ensemble, vise moins de 185 caractères. Les crédits ElevenLabs sont comptés.

## Où écrire
Un fichier par matière : `tool/programme/lecons/<matiere>.json`, avec trois clés :
- `chapitres` : les chapitres du plan (champ `chapitre` de `docs/programme/plan.json`), champs n, titre, couleur, clair, pose, accroche, contenu (titres exacts des leçons, dans l'ordre), classe, matiere. Reprends un couple de couleurs déjà utilisé par la matière.
- `lecons` : les leçons, avec exactement les champs et l'ordre des leçons 177 à 406 de `assets/data/ia-enfants.json`.
- `reponses` : pour chaque numéro, la réponse que l'I.A. donnerait à la « phrase magique » (500 à 1 100 caractères).

Ne modifie AUCUN autre fichier : ni `ia-enfants.json`, ni `reponses-ia.json`, ni `lib/`, ni `pubspec.yaml`, ni les tests. La session d'origine réunit tout. C'est ce qui évite les conflits.

## Une leçon
- `num`, `titre`, `chap` et classe : ceux du plan, sans changement. `objectif` dit ce que la leçon doit apprendre ; `image` décrit l'illustration déjà prévue.
- `age` : CP « dès 6 ans », CE1 7, CE2 8, CM1 9, CM2 10, 6e 11. `image` : `assets/images/<matiere>/cours-<num>.webp`.
- `type` « vraifaux » : 5 phrases courtes et sans piège, avec du vrai et du faux. 3 étapes à faire avec un adulte.
- `explication` : 550 à 800 caractères, seule balise permise `<b>`. `voix` : 70 à 190 caractères, à dire à voix haute, sans abréviation ni symbole.
- Des mots de l'âge de l'enfant, des exemples concrets, des phrases courtes.

## Exactitude et doublons
- Avant d'écrire une leçon, lis les leçons existantes de la même matière. La nouvelle doit apprendre autre chose.
- Suis le Bulletin officiel cité dans `plan.json` (`matieres.<matiere>.source`). education.gouv.fr et eduscol refusent la lecture automatique : n'insiste pas, cherche une autre source fiable, et liste ce qui reste à vérifier dans la description de la PR.
- Rien d'inventé : ni chiffre, ni date, ni citation. En cas de doute, écris la leçon sans ce détail.
- Refais chaque calcul et chaque réponse du quiz avant de valider.

## Règles de l'application
- Elle s'adresse à des enfants : contenu rassurant, aucune marque, aucun lien, aucune donnée personnelle demandée, aucune expérience dangereuse. Feu, électricité du secteur, produits ménagers : jamais.
- Aucun micro. Un jeu ne remplace jamais une leçon.
- Renardeau peut parler dans `bulle`. Ne le dessine pas, ne génère aucune image.
- Dépôt public : aucune clé, aucune donnée personnelle, aucun nom de modèle.

## Contrôle
`python3 tool/programme/verifier.py <matiere>` doit afficher 0 erreur avant chaque envoi. Il ne juge pas l'exactitude : relis aussi chaque leçon.
