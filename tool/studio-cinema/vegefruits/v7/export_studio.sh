#!/usr/bin/env bash
# Reproduction strictement studio, la sortie ne touche jamais les assets mobiles.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
export RIKO_REPO_ROOT=$(realpath "${1:?Usage: export_studio.sh DEPOT SORTIE [ids...]}" )
out=$(realpath -m "${2:?Dossier sortie studio requis}");shift 2
python3 "$here/repo_config.py"
PYTHONPATH="$here" python3 -c 'from repo_config import studio_output;import sys;studio_output(sys.argv[1])' "$out"
export MIAMONDE_V7=1
if [ "$#" -eq 0 ]; then
  if [[ ${MIAMONDE_PREVIEW:-0} == 1 ]]; then echo "Le mode preview exige un ou plusieurs identifiants." >&2; exit 2; fi
  bash "$here/exporter_miamonde_lot.sh" "$out"
  bash "$here/exporter_miamonde_lot.sh" "$out" ananasia nuagine
  if [[ ! -s "$out/fadasse-static.glb" || ! -s "$out/fadasse-studio.glb" ]]; then blender -b -t 1 --python "$here/fadasse_hd.py" -- "$out" --v5; fi
  python3 "$here/miamonde_compat.py" "$out"
  python3 "$here/verifier_miamonde_hd.py" "$out" --extras ananasia nuagine
else
  bash "$here/exporter_miamonde_lot.sh" "$out" "$@"
  if [[ ${MIAMONDE_PREVIEW:-0} != 1 ]]; then
    python3 "$here/miamonde_compat.py" "$out"
    python3 "$here/verifier_miamonde_hd.py" "$out" --allow-partial --extras ananasia nuagine
  fi
fi
