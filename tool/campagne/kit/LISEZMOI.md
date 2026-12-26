# Fabriquer une vidéo de L'école de Riko

Il faut Node, `ffmpeg`, et Playwright : `npm i playwright && npx playwright install chromium`.
Téléchargez dans un même dossier tous les fichiers de `/kit-video/` : fabriquer.cjs, visuel.js, visuel.css, couverture.js, animations.js, personnage.cjs, personnage.js, demarrage.sh, Baloo2-800.ttf, Nunito-700.ttf.

## Les étapes
1. **L'idée** : une seule idée par vidéo, 15 à 35 secondes. Respectez le thème du jour : lundi astuce, mardi cours, mercredi fait main, jeudi conseil, vendredi quiz, samedi jeu, dimanche parents.
2. **Les voix** : cherchez des phrases déjà enregistrées (`voix_chercher`). Recopiez leur texte exact dans `texte` : ce sont les sous-titres. N'inventez jamais une phrase que la voix ne dit pas. Un plan sans voix a une `duree` en secondes.
3. **Les images** : cherchez-les dans l'atelier (`medias_chercher`) et mettez seulement leur nom : `perso-riko-salut.webp`, `lecon-131.webp`, `fond-famille.jpg`. Pour un fichier protégé (carte, 3D), mettez l'adresse complète donnée par le connecteur.
4. **La couverture** : `node fabriquer.cjs couverture.json` (voir `exemple-couverture.json`). C'est l'image de démarrage de TikTok, Reels et Shorts. Le titre et le personnage restent au centre, dans la zone que la grille montre.
5. **Le montage** : écrivez `montage.json` (voir `exemple.json`), puis `node fabriquer.cjs montage.json --apercu`. **Regardez chaque image** : rien ne déborde, rien ne cache un visage, pas d'erreur dans la leçon.
6. **La vidéo** : `node fabriquer.cjs montage.json`. Elle est déjà compressée. Écoutez-la et regardez-la en entier.
7. **La miniature YouTube** : le même fichier que la couverture, avec `"format": "miniature"`. YouTube ne s'en sert que pour une vidéo horizontale : une vidéo verticale de moins de 3 minutes devient un Short.

## Les plans (`modele`)
`accroche` (un personnage), `image`, `carte`, `cartes` (1 à 5), `etape` (avec `numero`), `quiz` (`question`, `reponse` true ou false), `ecran` (un écran de l'application), `duo` (2 personnages), `fin` (jusqu'à 4 personnages, `phrase`).
Pour tous : `titre`, `images`, `voix`, `texte`, `duree`, `fond`.

## Les animations (`modele` aussi)
`compteur` (`nombre`, `phrase`), `autour` (un écran, puis 6 images), `etiquettes` (un écran, `mots`), `mosaique` (6 images, `"debout": true` pour des livres), `eventail` (2 à 6 livres ou cartes), `livre` (la couverture, puis les pages), `feu` (`phrase`), `decompte` (`de`, `phrase`), `tampon` (une image large, `tampon`), `magique` (une carte, ou recto et verso), `artifice` (un personnage), `defile` (des personnages, `mots` = leurs prénoms), `escalier` (`mots`, un personnage).
Un exemple prêt à copier pour chacune est dans `animations.json`, son aperçu animé est sur `/agenda/animations`.
Pour changer de plan autrement, ajoutez `"passage"` : `glisse`, `monte`, `zoom`, `page` ou `rond`.

## Un personnage qui bouge
`node personnage.cjs glb-prof-riko.glb Wave_One_Hand riko 24` fabrique une suite d'images. Dans le plan : `"images": [{"suite": "riko", "ips": 24}]`. Sans nom de geste, la commande donne la liste des 18 gestes.

## Un post ou une story
`{"format": "post", "theme": "astuce", "titre": "…", "points": ["…", "…"], "visuel": {"genre": "libre", "imgs": ["perso-riko-salut.webp"], "sous": "…"}, "sortie": "post.jpg"}` ; `"format": "story"` pour une story.

## Les règles
- Une vidéo dure ce que dure la voix : on ne coupe jamais une phrase.
- Ne changez pas la voix ni l'apparence des personnages. N'en inventez pas.
- Toute vidéo est compressée avant d'être mise en ligne.
- Vérifiez chaque fait. Ne promettez rien que l'application ne fait pas.
- Ne donnez pas en public les cartes ni les modèles 3D : ils font partie de l'application.
