# La taille de l'application : la règle pour tous les agents

Règle demandée par le propriétaire le 26 décembre 2026. Elle remplace « l'application ne doit pas dépasser 500 Mo ».

## Ce que Google Play autorise
Chiffres de la [page officielle de Google](https://support.google.com/googleplay/android-developer/answer/9859372), lue le 26 décembre 2026.
Ils portent sur ce que **télécharge un téléphone**, pas sur le poids du fichier `.aab`.

| Partie | Limite de Google | Notre règle |
|---|---|---|
| Le cœur (code, écrans, images, données) | 500 Mo | 500 Mo |
| Un paquet de médias (« asset pack ») | 1,5 Go | 1,5 Go |
| Le cœur et les paquets installés avec lui | 4 Go | **1 Go** ; au-delà, demander au propriétaire |

Pourquoi 1 Go et pas 4 : au-dessus de 200 Mo, Google prévient les parents qui sont en 4G ou en 5G, et une application lourde est
moins installée, et plus souvent retirée quand le téléphone est plein.

## Comment l'application est rangée
- **Cœur** : tout, sauf les deux dossiers ci-dessous.
- **Paquet `medias`** : `assets/voix` et `assets/3d`. Google Play l'installe **en même temps** que l'application : il marche sans Internet, dès
  la première ouverture, sans écran d'attente et sans code en plus.
- **Site** : toutes les vidéos, et les grandes images des livres (`tool/paquets.py`). Rien ne change.

On ajoute un média comme avant, dans `assets/` et `pubspec.yaml`. Le déplacement se fait tout seul pendant `flutter build appbundle`
(`android/app/build.gradle.kts`, liste `dossiersEnPaquet`). Le code le lit toujours par `rootBundle` ou `AssetSource`, avec le même chemin.
L'APK de test n'a pas de paquet : il garde tout.

## Avant d'ajouter
1. Une vidéo va sur le site, compressée (`tool/COMPRESSION.md`), jamais dans l'application.
2. Une voix ou un objet 3D va dans `assets/voix` ou `assets/3d` : il ne prend pas de place dans le cœur.
3. Le cœur approche de 500 Mo ? Ajouter un autre dossier à `dossiersEnPaquet`, pas supprimer du contenu.
4. On compresse toujours : une petite application est plus vite installée.

## Les contrôles
- `python3 tool/taille-aab.py <bundle.aab>` : le poids du cœur, du paquet et du tout. « Build Android » s'arrête si une limite est dépassée.
- « Essai du paquet de médias » (`essai-paquet.yml`) : installe l'application sur un téléphone virtuel et lit **tous** les fichiers, un par un.
  Il part quand le dossier `android/` change. Il doit être vert avant une fusion.
