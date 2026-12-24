#!/usr/bin/env bash
# Monte tout un lot : bash tool/enfants/lot.sh 07 [combien en même temps, 3 par défaut] ; « 07-8 » = un essai de 8 vidéos seulement, « 07-com » ou « 07-devoir » = une seule série → tool/enfants/plans/*.mp4 + planches
set -uo pipefail; cd "$(dirname "$0")/../.."; mkdir -p tool/enfants/plans
L=${1%%-*}; N=50; F=; [ "$1" = "$L" ] || N=${1#*-}; case $N in com|devoir) F=$N; N=50;; esac; liste() { ls tool/enfants/lots/$L/$F*.json | awk -v n=$N '(NR-1)%int(50/n)==0 && ++k<=n'; }
liste | xargs -P "${2:-3}" -I{} bash -c 'i=$(basename {} .json); [ -s tool/enfants/plans/$i.mp4 ] || timeout 1500 node tool/enfants/monter.mjs {} tool/enfants/plans/$i.mp4 --planche < /dev/null || echo "::warning::$i à refaire"'
echo "$(ls tool/enfants/plans/*.mp4 | wc -l) vidéos"; [ "$(liste | wc -l)" = "$(ls tool/enfants/plans/*.mp4 | wc -l)" ]
