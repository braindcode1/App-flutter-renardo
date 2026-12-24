#!/usr/bin/env bash
# Prépare une leçon écrite mais pas encore montée : bash tool/riko/projet-lecon.sh <num> <dossier des projets> [branche]
# Le scénario, les dessins et la voix viennent de git (branche ou FETCH_HEAD). Sortie : <dossier>/<num>, prête pour PROJET=… rendre-neuve.sh
set -euo pipefail
cd "$(dirname "$0")/../.."; n=$1; P=$(mkdir -p "$2" && cd "$2" && pwd); ref=${3:-FETCH_HEAD}
rm -rf "tool/lecon-video/$n" "build/lecon-video/$n" "${P:?}/$n"
git archive "$ref" "tool/lecon-video/$n" | tar -x
mkdir -p "build/lecon-video/$n"
node jeux-src/outils/lecon-video-preparer.mjs "$n"
cp -r "tool/lecon-video/$n/images" "build/lecon-video/$n/images"
cp "${SCENE:-/tmp/renardeau-lecon.js}" build/lecon-video/renardeau-lecon.js
SCHEMA=1 node tool/lecon-video/hf/generer.mjs "$n" "$P/$n" 2>&1 | tee "/tmp/projet-$n.log"
if grep -q "absente\|introuvable" "/tmp/projet-$n.log"; then echo "::warning::leçon $n : image ou mot manquant"; exit 1; fi
sed -i 's/<title>Renardeau — /<title>/' "$P/$n/index.html"
ffmpeg -nostdin -v error -y -i "build/lecon-video/$n/bande-son.wav" -c:a libopus -b:a 128k "$P/$n/assets/bande-son.opus"
rm -rf "$P/$n/assets"/{3d,vendor,audio,fonts} "build/lecon-video/$n"
git checkout -q -- "tool/lecon-video/$n" 2>/dev/null || rm -rf "tool/lecon-video/$n"
