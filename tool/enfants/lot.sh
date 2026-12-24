#!/usr/bin/env bash
# Monte tout un lot : bash tool/enfants/lot.sh 07 [combien en même temps, 3 par défaut] → tool/enfants/plans/*.mp4 + planches
set -uo pipefail; cd "$(dirname "$0")/../.."; mkdir -p tool/enfants/plans
ls tool/enfants/lots/$1/*.json | xargs -P "${2:-3}" -I{} bash -c 'i=$(basename {} .json); [ -s tool/enfants/plans/$i.mp4 ] || timeout 1500 node tool/enfants/monter.mjs {} tool/enfants/plans/$i.mp4 --planche < /dev/null || echo "::warning::$i à refaire"'
echo "$(ls tool/enfants/plans/*.mp4 | wc -l) vidéos"; [ "$(ls tool/enfants/lots/$1/*.json | wc -l)" = "$(ls tool/enfants/plans/*.mp4 | wc -l)" ]
