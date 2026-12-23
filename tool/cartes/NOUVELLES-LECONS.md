# Ajouter les cartes d'une nouvelle leçon

Chaque leçon a deux cartes, avec le même numéro : un animal et un Végéfruité. Elle peut aussi offrir un pays.
Quand une carte manque, l'application marche quand même : la leçon n'a simplement pas de carte.

## Les textes

1. `tool/cartes/cartes.txt`, une ligne : `num|animal|nom|pouvoir|effet|scène en anglais`
   - animal : un identifiant de la liste `A` de `cartes.py` (sinon, l'y ajouter : `id=Nom/description anglaise`). Jamais un renard.
   - nom : unique dans les deux collections. effet : S, C, V, D, R, B, P ou X (voir `effets` dans lib/data/cartes.dart).
   - scène : elle montre le sujet de la leçon. Pas de texte, pas de chiffre, pas d'humain ni de main, rien de dangereux
     (rails, route, feu, alcool), pas de drapeau.
2. `tool/cartes/vegefruites.txt`, une ligne : `num|espèce|nom|scène en anglais` (espèces : liste `V` de `cartes.py`).
   Le pouvoir est celui de l'animal ; s'il parle d'ailes, de bec ou de queue, en donner un autre dans `POUVOIRS`.
3. `tool/cartes/fiches.txt` : seulement pour un animal ou une espèce qui n'y est pas encore (5 informations vérifiées).
4. `tool/monde/lecons.txt` : `num|code du pays`. Une leçon, un pays ; un pays, une seule leçon. À choisir quand le lien est
   vrai et utile (leçon d'espagnol : Espagne, Mexique… ; histoire, géographie, musique, art, sciences : le pays du sujet).
   Les autres leçons en or continuent d'ouvrir un pays au choix, une fois sur deux.
5. `python3 tool/cartes/cartes.py donnees` écrit `assets/data/cartes.json` et refuse un oubli ou un nom en double.

## Les images

`python3 tool/cartes/cartes.py prompts 407 408 …` et `prompts-vege 407 408 …` donnent les textes pour Lovable (projet des
images). Un essai de quelques images d'abord, puis des planches de 25 (5 × 5, 640 px, JPEG 92). Ensuite :
`python3 tool/cartes/cartes.py decouper planche.jpg 407 408 …` (ou `decouper-vege`). Regarder chaque image.
Les images des pays existent déjà toutes : rien à créer pour le monde.

## Vérifier

`flutter test test/album_test.dart`
