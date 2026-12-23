#!/bin/sh
# Filme tous les jeux qui ne le sont pas encore, deux à la fois : sh tool/tuto-jeux/file.sh
cd "$(dirname "$0")/../.."
grep -o "^  Jeu(id: '[^']*'" lib/jeux/catalogue.dart | cut -d"'" -f2 | while read -r id; do
  [ -f "build/tuto-jeux/$id/film.json" ] || echo "$id"
done | nice -n 5 xargs -P "${PARALLELE:-2}" -I{} timeout 600 node tool/tuto-jeux/filmer.cjs {} 20
