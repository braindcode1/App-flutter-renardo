# Mettre les nouvelles vidéos sur le site

`maj-videos.mjs` lit la liste de l'application (`assets/data/videos-cours.json` et `tutos-jeux.json`) et change le site
(`src/data/lecons.json` et les tutoriels de `src/data/jeux.json`).

Il ne change que les fiches dont l'adresse commence par
`https://github.com/braindcode1/App-flutter-renardo/releases/download/videos-riko/`.
Les autres gardent leur ancienne vidéo. On peut donc le lancer avec une liste incomplète, puis le relancer.

## Avant

1. La liste de l'application est à jour (`chemin`, `taille`, `sha256` de chaque nouvelle vidéo).
2. Le dossier du site est à jour : `git pull --ff-only`, car Lovable écrit aussi sur `main`.
3. `node` 22, `curl`, `ffmpeg` et `ffprobe` sont installés.

## Lancer

```sh
OUTILS=/tmp/claude-0/s/853853883817/scratchpad/site-outils
APP=<dossier de l'application>
SITE=/home/user/l-cole-de-riko

cp "$OUTILS/videos-riko.\$fichier.ts" "$SITE/src/routes/"          # une seule fois
sh "$OUTILS/adapter-tests.sh" "$SITE"                              # une seule fois
node "$OUTILS/maj-videos.mjs" --app "$APP" --site "$SITE" --essai  # montre, n'écrit rien
node "$OUTILS/maj-videos.mjs" --app "$APP" --site "$SITE"
cd "$SITE" && bun run build && bun run test
```

Le build refait `src/routeTree.gen.ts` tout seul : il faut l'enregistrer avec le reste.

Options : `--seulement 1,2,aigu-grave`, `--instant 4` (seconde de la vignette), `--sans-vignettes`, `--paralleles 3`,
`--adresses github` (adresse GitHub directe, sans page relais).

## Ce que fait le script

- Il télécharge chaque nouvelle vidéo et vérifie sa taille, son empreinte, son format et sa durée.
- Il tire une vignette 640 × 360 et la range dans `public/vignettes-riko/`.
- Si une vidéo pose problème, l'ancienne reste et une ligne « À voir » s'affiche.
- Code de fin : 0 = tout va bien, 1 = au moins une ligne « À voir », 2 = arrêt sans rien écrire.

Noms attendus : `lecon-<num>-<prof>.mp4` et `tuto-<id du jeu>-<prof>.mp4`.

## Pourquoi une page relais

GitHub envoie ces vidéos comme des fichiers à télécharger (`application/octet-stream`, `attachment`). Chrome les lit
quand même ; Safari et iPhone n'ont pas été essayés et risquent de les refuser. La page `/videos-riko/…` les renvoie en `video/mp4`,
avec l'avance et le recul. Elle n'accepte que les noms ci-dessus. Les vidéos passent alors par l'hébergement du site.

La politique de confidentialité doit dire que les vidéos de l'application viennent de GitHub.
