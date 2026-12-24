# La campagne « Les livres et les cartes »

100 jours (1er janvier au 10 avril 2027) : une vidéo, un post, une story, une couverture et une miniature par jour.
Tout part de `fiches.py` ; rien n'est publié par ces outils. `S` est un dossier de travail, hors de Git.

| Étape | Commande |
| --- | --- |
| Fiches, décors, pages | `fiches.py`, `themes.py`, `pages.py` |
| Personnages détourés | `node poses.cjs $S` |
| Vidéos (relançable, 3 à la fois) | `node filmer.cjs $S 0/3` |
| Posts et stories | `node visuels.cjs $S` |
| Couvertures, bulles, bannières | `node feed.cjs $S [filtre]` |
| Couverture en tête de vidéo | `./demarrage.sh video.mp4 couverture.jpg sortie.mp4` |
| Documents pour Figma | `figma-page.cjs`, `feed-figma.cjs`, `modeles.cjs` |
| Fichiers du site et du connecteur | `atelier.py $S prepare`, puis `atelier.py $S paquets`, puis `site.py $S` |

`atelier.json` (site) doit toujours changer en même temps que les paquets envoyés.
`kit/` est la boîte à outils vidéo servie par le site (`public/kit-video/`) : la modifier ici, puis la recopier.
Les vidéos, les paquets et les cartes ne vont jamais dans Git.
