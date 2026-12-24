#!/usr/bin/env bash
# Colle les parts d'une vidéo de cartes et leur son : bash tool/riko/cartes-video/monter.sh <son> <sortie.mp4> <part1.mp4> [part2.mp4 …]
# Fait aussi l'affiche (.webp, à la seconde AFFICHE, 4 par défaut) et la planche de relecture (.jpg).
# Un son .mp4 est copié tel quel ; un .wav (son coupé) est remis en AAC.
set -euo pipefail
son=$1; f=$2; shift 2; l=$(mktemp); for p in "$@"; do echo "file '$(realpath "$p")'"; done > "$l"
c="-c:a copy"; [[ $son == *.wav ]] && c="-c:a aac -b:a 72k -ac 1"
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$l" -i "$son" -map 0:v -map 1:a $c -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -crf "${CRF:-26}" -g 48 -movflags +faststart "$f"; rm "$l"
ffmpeg -nostdin -v error -y -ss "${AFFICHE:-4}" -i "$f" -frames:v 1 -c:v libwebp -quality 82 "${f%.mp4}.webp"
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
ffmpeg -nostdin -v error -y -i "$f" -vf "fps=32/$d,scale=480:-2,tile=4x8" -frames:v 1 "${f%.mp4}.jpg"
