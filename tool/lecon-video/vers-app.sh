#!/bin/bash
# Compresse les vidéos de cours finies pour l'application (environ 3 Mo chacune) :
#   bash tool/lecon-video/vers-app.sh <dossier build/lecon-video> [<NN>…]
# Entrée : <dossier>/<NN>/hf/renders/lecon-<NN>.mp4, seulement si <NN>/rendu-ok existe.
# Sortie : android/videos_cours/…/assets/videos/lecon-<NN>.mp4 (H.265, 960 × 540, 24 i/s) et assets/data/videos-cours.json,
# la liste que lit l'application. Une vidéo déjà à jour n'est pas refaite.
racine=$(cd "$(dirname "$0")/../.." && pwd); src=$(cd "$1" && pwd) || exit 1; shift
sortie=$racine/android/videos_cours/src/main/assets/flutter_assets/assets/videos; mkdir -p "$sortie"
[ $# -gt 0 ] || set -- $(cd "$src" && ls -d */rendu-ok 2>/dev/null | cut -d/ -f1 | sort -n)
for n; do
  de=$src/$n/hf/renders/lecon-$n.mp4; vers=$sortie/lecon-$n.mp4
  [ -f "$src/$n/rendu-ok" ] && [ -s "$de" ] || { echo "lecon $n : pas prête"; continue; }
  [ "$vers" -nt "$de" ] && continue
  nice ffmpeg -v error -y -i "$de" -vf fps=24,scale=960:540:flags=lanczos -pix_fmt yuv420p -c:v libx265 -preset fast -crf 30 \
    -x265-params log-level=error -tag:v hvc1 -c:a aac -b:a 56k -ac 1 -movflags +faststart "$sortie/.$n-$$.mp4" </dev/null \
    && mv "$sortie/.$n-$$.mp4" "$vers" && echo "lecon $n : $(du -k "$vers" | cut -f1) Ko" || { rm -f "$sortie/.$n-$$.mp4"; echo "lecon $n ECHEC"; }
done
python3 - "$sortie" "$racine/assets/data/videos-cours.json" <<'P'
import json, pathlib, sys
n = sorted(int(f.stem.split("-")[1]) for f in pathlib.Path(sys.argv[1]).glob("lecon-*.mp4"))
open(sys.argv[2], "w").write(json.dumps(n) + "\n")
print(len(n), "vidéos dans l'application")
P
