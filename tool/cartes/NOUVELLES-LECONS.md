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

## Les images : les créer

1. Écrire tous les prompts dans un seul fichier JSON {nom: prompt} :
   `python3 tool/cartes/cartes.py prompts 407 408 …` (animaux) et `prompts-vege 407 408 …` (Végéfruités).
2. Projet Lovable des images : `0fe03c24-ec78-4ef4-b456-fa1986d23324`. Envoyer le fichier : `get_file_upload_url`, PUT, puis
   `send_message` avec `wait=false`. Demander une génération par image, 1024 × 1024, 4 à la fois, sans remplacer un fichier.
3. Un essai de 25 images d'abord, avec les scènes difficiles. Le regarder. Ensuite seulement, demander le reste.
4. Coût constaté : 445 images pour moins de 15 crédits (environ 0,03 crédit par image). Annoncer le coût et avoir l'accord de l'utilisateur avant.
5. Les noms sur Lovable : `media/images/carte-<n>.png` et `media/images/vege-<n>.png`. Une image refaite prend un nouveau
   nom (`carte-<n>-b.png`) : l'ancienne n'est jamais remplacée.

## Les images : les récupérer et les ajouter

1. Demander des planches de 25 images : 5 × 5, 640 px par image, sans marge, JPEG 92, dans l'ordre exact du fichier JSON.
   Elles sont dans `media/images/planche-….jpg`. Une planche évite 25 téléchargements.
2. `get_project_document` (projet des images, chemin de la planche) donne un lien de téléchargement qui dure peu de temps :
   télécharger tout de suite avec `curl`, dans un dossier temporaire. Ne jamais mettre les planches ni les liens dans Git.
3. Découper, avec les numéros dans l'ordre de la planche :
   `python3 tool/cartes/cartes.py decouper planche.jpg 407 408 …` (animaux) ou `decouper-vege planche.jpg 407 408 …`.
   Une planche qui mélange les deux : `decouper-noms planche.jpg carte-408 vege-412 …`.
   Le résultat est `assets/cartes/carte-<n>.webp` et `vege-<n>.webp`, 416 px, environ 20 à 30 Ko.
4. Regarder chaque image : le bon animal ou le bon fruit, la bonne scène, aucun texte, aucun chiffre, aucun humain ni main,
   aucun renard, rien de dangereux. Refaire seulement les images fausses, avec un prompt corrigé dans `cartes.txt` ou
   `vegefruites.txt`, puis découper à nouveau.
5. Relancer `python3 tool/cartes/cartes.py donnees`, puis `flutter test test/album_test.dart`.
6. Les images des 195 pays existent déjà toutes : pour un pays, il suffit d'une ligne dans `tool/monde/lecons.txt`.

## Vérifier

`flutter test test/album_test.dart`
