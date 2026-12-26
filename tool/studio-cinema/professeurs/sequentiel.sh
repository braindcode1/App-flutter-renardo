#!/usr/bin/env bash
# Atelier cinéma reproductible. $ROOT doit contenir profs/glb/...; aucune modification de l'application mobile.
set -euo pipefail
S=$(cd "$(dirname "$0")" && pwd)
: "${ATELIER:?répertoire de destination absolu requis}"
: "${MODELES:?répertoire des vrais GLB à rendre requis}"
: "${SCENES:=$ATELIER/blend}"
: "${RENDUS:=$ATELIER/rendus/final}"
: "${TAILLE:=420}" "${SAMPLES:=24}" "${VUES:=3q}" "${POSE:=neutre}"
mkdir -p "$SCENES" "$RENDUS" "$ATELIER/validation"
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MALLOC_ARENA_MAX=2 RIKO_RENDER_THREADS=1
for id in "$@"; do
 if [ ! -s "$SCENES/$id.blend" ]; then
  flock "${VERROU_BLENDER:-$ATELIER/validation/.blender-lock}" nice -n 10 blender -b -t 1 --python-exit-code 20 -P "$S/studio.py" -- "$MODELES/$id.glb" "$RENDUS" --native --save --blenddir "$SCENES" --views none > "$ATELIER/validation/$id-native-build.log" 2>&1
 fi
 if [ ! -s "$ATELIER/validation/native-$id.json" ]; then
  flock "${VERROU_BLENDER:-$ATELIER/validation/.blender-lock}" nice -n 10 blender -b "$SCENES/$id.blend" -t 1 --python-exit-code 21 -P "$S/verifier_blend.py" -- "$ATELIER/validation/native-$id.json" > "$ATELIER/validation/$id-native-check.log" 2>&1
 fi
 if [ "$VUES" != 'none' ]; then
  for v in ${VUES//,/ }; do
   if [ ! -s "$RENDUS/$id-$POSE-$v.png" ]; then
    flock "${VERROU_BLENDER:-$ATELIER/validation/.blender-lock}" nice -n 10 blender -b "$SCENES/$id.blend" -t 1 --python-exit-code 22 -P "$S/rendre_blend.py" -- "$RENDUS" "$v" "$TAILLE" "$SAMPLES" "$POSE" > "$ATELIER/validation/$id-$POSE-$v-render.log" 2>&1
   fi
  done
 fi
 echo "STUDIO_TERMINE $id" >&2
done
