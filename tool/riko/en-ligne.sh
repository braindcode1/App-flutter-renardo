#!/usr/bin/env bash
# Le seul chemin vers la version « videos-riko » : compresse (tool/COMPRESSION.md), refuse une vidéo trop lourde, puis la met en ligne.
# bash tool/riko/en-ligne.sh <lecon-….mp4 | tuto-….mp4>
set -euo pipefail
f=$1; max=5000000; [[ $(basename "$f") == tuto-* ]] && max=2000000
o=$(mktemp --suffix=.mp4); trap 'rm -f "$o"' EXIT; cp "$f" "$o"
python3 "$(dirname "$0")/../compresser-video.py" "$f" < /dev/null || true # « impossible de l'alléger » : seul le poids compte
# une leçon longue peut rester au-dessus de la limite : un cran de plus, toujours depuis l'original
for q in 29 31; do
  [ "$(stat -c %s "$f")" -le $max ] && break
  ffmpeg -nostdin -v error -y -i "$o" -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -tune animation -crf $q -c:a copy -movflags +faststart "$f"
done
[ "$(stat -c %s "$f")" -le $max ] || { echo "::warning::$(basename "$f") : trop lourde, pas mise en ligne"; exit 1; }
gh release upload videos-riko "$f" --clobber -R "$GITHUB_REPOSITORY" < /dev/null
