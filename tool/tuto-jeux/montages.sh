#!/bin/sh
# Monte les tutoriels au fur et à mesure du tournage, un à la fois. S'arrête quand tous les jeux sont montés.
cd "$(dirname "$0")/../.." || exit 1
total=$(grep -c "^  Jeu(id:" lib/jeux/catalogue.dart)
vide=0
while [ "$(find build/tuto-jeux -maxdepth 1 -name 'tuto-*.mp4' | wc -l)" -lt "$total" ] && [ $vide -lt 40 ]; do
  fait=0
  for f in build/tuto-jeux/*/film.json; do
    d=$(dirname "$f"); i=$(basename "$d")
    [ -f "build/tuto-jeux/tuto-$i.mp4" ] || [ -f "$d/montage-echec" ] && continue
    nice -n 5 python3 tool/tuto-jeux/monter.py "$i" || { rm -f "build/tuto-jeux/tuto-$i.mp4"; touch "$d/montage-echec"; echo "$i ECHEC"; }
    [ -f "build/tuto-jeux/tuto-$i.mp4" ] && python3 tool/tuto-jeux/niveau.py "$i"
    fait=1
  done
  if [ $fait = 1 ]; then vide=0; else vide=$((vide + 1)); sleep 60; fi
done
echo "montés : $(find build/tuto-jeux -maxdepth 1 -name 'tuto-*.mp4' | wc -l) / $total"
