# Audit individuel des jeux du store

196 jeux visibles dans `lib/jeux/catalogue.dart` ; 197 modules enregistrés
(`atelier` n'est pas dans le store). Chaque ligne indique le module, le test,
l'affiche, le défaut propre à chaque jeu, la modification et la preuve de
validation. Ne jamais comptabiliser un jeu comme terminé uniquement parce
qu'un moteur partagé a été modifié.

Les cinq premiers jeux disposent de changements propres et d'un test
déterministe sans GPU : `node jeux-src/decor-studio.test.mjs`.
Les captures et scénarios Playwright sont séparés ; la simulation de test
`PAS_TEST=1` réduit la fréquence des dessins en rendu logiciel, sans changer la
boucle d'animation de production. Les échecs de capture sur un hôte saturé
doivent être rapportés séparément des assertions métier et ne constituent
pas un succès complet de test visuel.

```sh
cd jeux-src
CHROMIUM_PATH=/path/to/chromium PAS_TEST=1 LARGEUR=360 HAUTEUR=640 node tester.js course
```
`CAPTURE_INIT=0 CAPTURE_FIN=0` : scenario sans captures ;
`SMOKE_ONLY=1` : démarrage et capture, sans scénario de fin.
