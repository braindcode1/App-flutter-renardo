#!/usr/bin/env bash
# Rend une leçon neuve avec son prof : bash tool/riko/rendre-neuve.sh <num> <prof>
# Projet : git (FETCH_HEAD, ou PROJET=<dossier>) projets-riko/<num>. Sortie : build/neuves/lecon-<num>-<prof>.mp4 et .jpg (planche).
set -euo pipefail
cd "$(dirname "$0")/../.."; R=$PWD; n=$1; prof=$2; O=$R/build/neuves; h=$O/$n; rm -rf "$h"; mkdir -p "$h"
if [ -n "${PROJET:-}" ]; then cp -r "$PROJET/$n/." "$h/"; else git archive FETCH_HEAD "projets-riko/$n" | tar -x --strip-components=2 -C "$h"; fi
mkdir -p "$h"/assets/{3d,fonts,vendor,audio,objets} "$h/renders"
cat "assets/3d/profs/$prof.bin" assets/3d/profs/gestes.bin > "$h/assets/3d/renardeau.glb"
cp assets/3d/bouche.json "$h/assets/3d/"; cp assets/fonts/{Baloo2-700,Baloo2-800,Nunito-600}.ttf "$h/assets/fonts/"
cp tool/lecon-video/hf/gsap.min.js "$h/assets/vendor/"; cp "${SCENE:-/tmp/renardeau-lecon.js}" "$h/assets/vendor/renardeau-lecon.js"
ffmpeg -nostdin -v error -y -i "$h/assets/bande-son.opus" -c:a pcm_s16le -ar 48000 "$h/assets/audio/bande-son.wav"
(cd "$h" && timeout 5400 npx --yes hyperframes@0.7.44 render -f 24 -q standard -w 4 -o "renders/l.mp4" < /dev/null > "$O/$n.log" 2>&1) || { tail -c 1500 "$O/$n.log"; exit 1; }
# CONTROLE=1 : répare les images où le prof manque, avant de compresser (il faut numpy)
[ -z "${CONTROLE:-}" ] || python3 tool/lecon-video/controle.py --prof --reparer "$h/renders/l.mp4"
f=$O/lecon-$n-$prof
ffmpeg -nostdin -v error -y -i "$h/renders/l.mp4" -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -tune animation -crf 27 -g 48 -c:a aac -ac 1 -b:a 80k -movflags +faststart "$f.mp4"
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f.mp4")
ffmpeg -nostdin -v error -y -i "$f.mp4" -vf "fps=12/$d,scale=426:-1,tile=4x3" -frames:v 1 "$f.jpg"
rm -rf "$h"; echo "leçon $n ($prof) : ${d%.*} s, $(stat -c %s "$f.mp4") octets"
