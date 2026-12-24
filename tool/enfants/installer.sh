#!/usr/bin/env bash
# Prépare la machine : fabrique les 25 élèves (≈ 4 min), copie les professeurs, assemble le code 3D. Idempotent.
set -euo pipefail; cd "$(dirname "$0")"; R=$(cd ../..; pwd); mkdir -p modeles/leger modeles/profs
python3 -c "import numpy,PIL,scipy,skimage,fast_simplification" 2>/dev/null || pip install -q numpy pillow scipy scikit-image fast_simplification 2>/dev/null || pip install -q --break-system-packages numpy pillow scipy scikit-image fast_simplification
[ -x outils/node_modules/.bin/gltf-transform ] || npm i --silent --no-audit --no-fund --prefix outils @gltf-transform/cli gsap
export G="$PWD/outils/node_modules/.bin/gltf-transform"
un() { [ -f "modeles/leger/$1.glb" ] && return; python3 enfants.py "$1" >/dev/null; t=$(mktemp -d); $G simplify modeles/$1.glb $t/a.glb --ratio 0.22 --error 0.004 >/dev/null; $G resize $t/a.glb $t/b.glb --width 512 --height 512 >/dev/null; $G webp $t/b.glb modeles/leger/$1.glb >/dev/null; rm -rf $t; }; export -f un
python3 -c "import json;[print(e['id']) for e in json.load(open('eleves.json'))]" | xargs -P4 -I{} bash -c 'un {}'
for f in $R/assets/3d/profs/*.bin; do n=$(basename $f .bin); [ $n = gestes ] || cat $f $R/assets/3d/profs/gestes.bin > modeles/profs/$n.glb; done # les gestes communs sont rangés à part (tool/riko/ranger.py)
[ -d $R/jeux-src/node_modules ] || (cd $R/jeux-src; npm ci --silent)
cp classe.js $R/jeux-src/_classe.js; (cd $R/jeux-src; npx esbuild _classe.js --bundle --minify --format=iife --outfile=$R/tool/enfants/classe.out.js --log-level=error); rm $R/jeux-src/_classe.js
[ "$(ls modeles/leger | wc -l)" = 25 ] && echo "prêt : 25 élèves"
