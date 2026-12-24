#!/usr/bin/env bash
# Le seul chemin vers la version « videos-riko » : compresse (tool/COMPRESSION.md), refuse une vidéo trop lourde, puis la met en ligne.
# bash tool/riko/en-ligne.sh <lecon-….mp4 | tuto-….mp4>
set -euo pipefail
f=$1; python3 "$(dirname "$0")/../compresser-video.py" "$f" < /dev/null || true # « impossible de l'alléger » : seul le poids compte
max=5000000; [[ $(basename "$f") == tuto-* ]] && max=2000000
[ "$(stat -c %s "$f")" -le $max ] || { echo "::warning::$(basename "$f") : trop lourde, pas mise en ligne"; exit 1; }
gh release upload videos-riko "$f" --clobber -R "$GITHUB_REPOSITORY" < /dev/null
