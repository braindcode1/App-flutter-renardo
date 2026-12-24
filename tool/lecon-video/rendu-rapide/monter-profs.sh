#!/usr/bin/env bash
# monter-profs.sh <liste> : monte des leçons avec leur prof, à partir de tool/lecon-video/<num>/ (scénario et voix du dossier de travail).
# <liste> : « <num> <prof> » par ligne. Rien n'est mis en ligne. Relançable : une vidéo déjà faite n'est pas refaite.
# Avant : (cd jeux-src && npm ci && npx esbuild scene-lecon-hf.js --bundle --minify --format=iife --target=es2020 --outfile=/tmp/renardeau-lecon.js)
# Sortie : build/neuves/lecon-<num>-<prof>.mp4 et .jpg (12 images de contrôle).
set -uo pipefail
cd "$(dirname "$0")/../../.."; P=$PWD/build/projets; mkdir -p "$P" build/lecon-video build/neuves; export PROJET=$P
cp "${SCENE:-/tmp/renardeau-lecon.js}" build/lecon-video/renardeau-lecon.js
while read -r n prof; do
  [ -n "$prof" ] || continue; [ -s "build/neuves/lecon-$n-$prof.mp4" ] && continue
  rm -rf "${P:?}/$n" "build/lecon-video/$n"; mkdir -p "build/lecon-video/$n"
  [ -d "tool/lecon-video/$n/images" ] && cp -r "tool/lecon-video/$n/images" "build/lecon-video/$n/images"
  { node jeux-src/outils/lecon-video-preparer.mjs "$n" && SCHEMA=1 node tool/lecon-video/hf/generer.mjs "$n" "$P/$n"; } < /dev/null > "$P/$n.log" 2>&1 || { echo "leçon $n : préparation ratée"; continue; }
  if grep -q "absente\|introuvable" "$P/$n.log"; then echo "leçon $n : image ou mot manquant"; continue; fi
  sed -i 's/<title>Renardeau — /<title>/' "$P/$n/index.html"
  ffmpeg -nostdin -v error -y -i "build/lecon-video/$n/bande-son.wav" -c:a libopus -b:a 128k "$P/$n/assets/bande-son.opus"
  rm -rf "$P/$n/assets"/{3d,vendor,audio,fonts} "build/lecon-video/$n"
  bash tool/riko/rendre-neuve.sh "$n" "$prof" < /dev/null || echo "leçon $n : rendu raté"
  rm -rf "${P:?}/$n"
done < "$1"
