#!/bin/sh
# Les vrais écrans de l'application, avec leur 3D, pour la fiche Google Play : sh tool/captures-store.sh [tel 10v 10h 11v 11h]
# La récré : élèves habillés (ELEVES=/tmp/e flutter test test/habiller_test.dart), puis dans jeux-src
# GLB=/tmp/e LARGEUR=1280 HAUTEUR=800 ECHELLE=2 node recre.test.cjs foot solo ; captures-test/recre-foot-solo-debut.png → build/store/recre-1280x800.png.
# ECRANS='08-accueil|13-recre' : seulement ces écrans.
# 1. l'exemple de progression et la liste des scènes utiles (tool/store_test.dart) ; 2. les scènes 3D dans Chromium ;
# 3. les écrans complets, dans build/store/brut/. Ensuite : node tool/fiche-store.cjs les habille dans play/.
set -e
cd "$(dirname "$0")/.."
export SCENARIO=captures-store.cjs NODE_PATH="${NODE_PATH:-/opt/node22/lib/node_modules}"
flutter test tool/store_test.dart --dart-define=ETAPE=donnees
for f in ${*:-tel 10v 10h 11v 11h}; do
  flutter test tool/store_test.dart --dart-define=FORMAT=$f --update-goldens --name "${ECRANS:-.}"
  [ -s "build/store/besoins-$f.txt" ] || continue
  (cd jeux-src && xargs -P "${PARALLELE:-1}" -L1 sh -c '
    case $0 in ecole) page=carte adr=;; lecon) page=scene adr="/?cadre=plein";; accueil|mouton) page=scene adr="/?cadre=boite";; circuit) page=circuit adr=;; aventure) page=aventure adr=/;; course) page=aventure adr=/; [ $1 -gt 600 ] && ECH=1;; recre) exit 0;; *) page=$0 adr=;; esac
    [ $0 = mouton ] && export PERSO=mouton
    CAPTURE=$0 LARGEUR=$1 HAUTEUR=$2 ECHELLE=${ECH:-$3} ADRESSE=$adr timeout 400 node tester.js $page 2>&1 | tail -1' < "../build/store/besoins-$f.txt")
  flutter test tool/store_test.dart --dart-define=FORMAT=$f --update-goldens --name "${ECRANS:-.}"
done
