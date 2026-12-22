#!/bin/sh
# Refait les 8 captures de la fiche Google Play (play/captures/) avec les vrais écrans de l'application :
#   sh tool/captures-store.sh
# 1. l'exemple de progression (tool/store_test.dart) ; 2. les scènes 3D dans Chromium ; 3. les écrans complets.
set -e
cd "$(dirname "$0")/.."
flutter test tool/store_test.dart --dart-define=ETAPE=donnees
export ECHELLE=2.625 SCENARIO=captures-store.cjs NODE_PATH="${NODE_PATH:-/opt/node22/lib/node_modules}"
cd jeux-src
scene() { CAPTURE=$1 LARGEUR=$3 HAUTEUR=$4 ADRESSE=$5 node tester.js "$2"; }
scene ecole carte 411 743 & p1=$!
scene visite carte 411 743 & p2=$!
scene circuit circuit 411 743 & p3=$!
wait $p1; wait $p2; wait $p3
scene accueil scene 223 250 '/?cadre=boite' & p1=$!
scene lecon scene 411 823 '/?cadre=plein' & p2=$!
wait $p1; wait $p2
pids=
for jeu in pizzeria-fractions voyage-planetes alerte-volcan; do scene $jeu $jeu 411 823 & pids="$pids $!"; done
for p in $pids; do wait "$p"; done
cd ..
rm -f play/captures/*.png
flutter test tool/store_test.dart --update-goldens
