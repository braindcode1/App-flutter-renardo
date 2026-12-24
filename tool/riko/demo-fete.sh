#!/usr/bin/env bash
# La démonstration de la fête (bronze, argent, or, puis le sans-faute avec le globe) : bash tool/riko/demo-fete.sh <sortie.mp4>
# Avant : flutter test --update-goldens tool/site_test.dart --name '^film (bronze|argent|or)$' (écrit build/site/fete-…/, 345 images).
set -euo pipefail
f=$1; S=$(cd "$(dirname "$0")/../.." && pwd)/build/site
ffmpeg -nostdin -v error -y -framerate 15 -i "$S/fete-bronze/%03d.png" -framerate 15 -i "$S/fete-argent/%03d.png" -framerate 15 -i "$S/fete-or/%03d.png" \
  -filter_complex "[0][1][2]concat=n=3,format=yuv420p" -c:v libx264 -profile:v high -preset slow -crf 20 -movflags +faststart "$f"
ffmpeg -nostdin -v error -y -ss 17.3 -i "$f" -frames:v 1 -c:v libwebp -quality 82 "${f%.mp4}.webp" # l'affiche
ffmpeg -nostdin -v error -y -i "$f" -vf "fps=24/23,scale=216:-2,tile=12x2" -frames:v 1 "${f%.mp4}.jpg" # la planche
