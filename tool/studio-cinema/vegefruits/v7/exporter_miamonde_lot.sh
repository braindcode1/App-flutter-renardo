#!/usr/bin/env bash
# Un processus Blender neuf par personnage, reprise avec fichier atomique.
set -u
here="$(cd "$(dirname "$0")" && pwd)"
out="${1:?dossier de sortie}"; shift
mkdir -p "$out"
if [ "$#" -eq 0 ]; then
  ids=(tomatina carotin citronella fraisie pommeline pisette broco poirella champi orangine aubergina chef-potiron myrtillou bananette concombrine cornelio betteravine epinardo kevin-kiwi zara aguacata leontine chicho petit-grain violette poireau cacahuete cacao menta carotine)
else ids=("$@"); fi
# Le Python embarqué Blender peut avoir ses dépendances dans un dossier explicite.
paths="${MIAMONDE_PYTHONPATH:-}"
fail=()
flags=(); [ "${MIAMONDE_V6:-0}" != 1 ] || flags+=(--v6); [ "${MIAMONDE_V7:-0}" != 1 ] || flags+=(--v7); [ "${MIAMONDE_PREVIEW:-0}" != 1 ] || flags+=(--preview)
for id in "${ids[@]}"; do
  [ ! -s "$out/$id.glb" ] || continue
  echo "BEGIN $id $(date -Iseconds)"
  OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONPATH="$here${paths:+:$paths}" blender -b -t 1 --python-use-system-env --python "$here/miamonde_hd.py" -- "$out" "$id" "${flags[@]}"
  rc=$?
  if [ "$rc" -ne 0 ] || [ ! -s "$out/$id.glb" ]; then echo "ERROR $id exit=$rc"; fail+=("$id"); else echo "OK $id"; fi
  sleep 1
done
if [ "${#fail[@]}" -gt 0 ]; then echo "FAILED: ${fail[*]}"; exit 1;fi
