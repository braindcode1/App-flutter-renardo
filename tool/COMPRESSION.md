# Vidéos : toujours les compresser

**Règle pour toutes les sessions.** Aucune vidéo n'est mise en ligne (site, version `videos-riko`, ou ailleurs) sans être passée par cet outil :

```
python3 tool/compresser-video.py ma-video.mp4 [autre.mp4 …]
```

Il remplace le fichier par une copie plus légère : même taille d'image, même durée, même son. Une vidéo déjà légère n'est pas touchée, donc
on peut le relancer sans risque. Il faut `ffmpeg`.

1. **Avant** la mise en ligne, jamais après : l'application vérifie la taille et l'empreinte SHA-256 de chaque vidéo. Si une vidéo déjà en
   ligne est remplacée, sa ligne dans `assets/data/videos-cours.json` ou `tutos-jeux.json` doit être mise à jour en même temps.
2. Dans un script de rendu, on peut viser juste tout de suite : H.264, `-crf 27 -preset slow -tune animation`, son AAC mono 64 à 80 kbit/s,
   `-movflags +faststart`. Pas de `-crf 23` : la vidéo pèse une fois et demie plus lourd, sans différence visible.
3. Repères : une leçon d'une minute fait 3 à 4 Mo, un tutoriel de 26 secondes environ 1 Mo. Au-delà de **5 Mo pour une leçon ou de 2 Mo pour
   un tutoriel**, `test/videos_site_test.dart` refuse la liste.
4. Regarder la vidéo après compression : visages, textes, dégradés du ciel.

## La version sans Internet

Elle contient toutes les vidéos, en HEVC (environ 40 % plus léger que H.264, lu par Android depuis la version 5). **Il n'y a rien à faire à la main** :
`tool/videos-hors-ligne.py`, lancé par la construction de `main`, compresse les vidéos nouvelles ou remplacées et range les copies dans la version
GitHub `videos-legeres`. Ne rien y ajouter ni y effacer. Le HEVC ne va jamais sur le site : certains navigateurs ne le lisent pas.

Une leçon d'une minute y pèse environ 2,1 Mo. Si l'ensemble devient trop lourd pour un seul APK (GitHub refuse plus de 2 Gio), la construction
s'arrête et le dit : il faudra alors couper la version sans Internet en deux, avec l'accord du propriétaire.

## Bundle Android payant : compression ZIP sans perte

Au-delà de 495 Mo après signature, `tool/alleger-aab.sh` optimise les entrées Deflate existantes avec `libdeflate` (niveau 12), conserve leur méthode de compression, leurs métadonnées et le `BundleConfig.pb`, puis vérifie les SHA-256 de chaque entrée avant remplacement. Aucun média n'est réencodé ni supprimé. La signature JAR est appliquée avant optimisation (jarsigner recomprime), puis vérifiée avant le remplacement et sur le résultat final, puis `tool/taille-aab.py` contrôle la limite de Google : 500 Mo téléchargés par un téléphone (contenu commun et code d'un seul type de processeur), et non la taille du fichier. `python3 tool/test_recompresser_aab.py` vérifie le processus sur des archives de test, dont une réellement signée avec une clé temporaire. Un APK de test déjà fabriqué reste récupérable sur une PR si le bundle signé est bloqué.
