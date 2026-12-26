# Professeurs de L'école de Riko : pack mobile mutualisé

Les `*.bin` du dossier d'auteur `assets/3d/profs` restent utilisables au format
historique par les vidéos et les outils. Flutter embarque uniquement
`gestes.bin` et le nouveau `assets/3d/profs-mobile/` : les données identiques
entre les 26 GLB (géométrie, matrices, certaines textures) sont stockées une fois.
Le serveur local les recompose sans perte en mémoire ; aucune connexion
Internet ni changement de format pour le visualiseur Three.js.

Pour régénérer la version studio avec les atlas propres à chaque professeur :

```sh
python tool/glb/textures_profs.py assets/3d/profs /tmp/profs-atlas --preview
python tool/riko/partager_profs.py assets/3d/profs assets/3d/profs-mobile --textures /tmp/profs-atlas
flutter test test/profs_mobile_test.dart test/finition_profs_test.dart
```

Le pack reconstruit **exactement** le GLB individuel choisi, avec la banque
d'animation commune inchangée. Le fichier manifeste contient les SHA-256
des sources et des modèles reconstruits ; ne pas modifier un `*.bin` source
sans régénérer le pack. Le test vérifie les 26 fichiers et chaque vue binaire
non texturée. Les atlas de 25 professeurs ont été améliorés (Riko possède
son propre pipeline) et testés au format glTF strict.

Mesure du lot : 58 651 488 octets bruts d'origine, 61 781 948 octets après
nouveaux atlas, 19 460 965 octets comprimés pour le pack mobile. Une compression
zlib niveau 9 des sources brutes individuelles représente 34 129 628 octets.
Gain estimé **14,7 Mo compressés** malgré les atlas améliorés. À confirmer dans
l'AAB signé de la CI ; ce chiffre n'est pas une mesure d'un nouveau bundle.
