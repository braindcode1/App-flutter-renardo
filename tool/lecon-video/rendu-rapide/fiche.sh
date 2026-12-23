#!/bin/bash
# fiche.sh <leçon>… : num;durée_s;sha256_mp4;sha256_webp;LUFS;crête, une ligne par leçon
cd "$(dirname "$0")/../../../build/videos" || exit 1
for n in "$@"; do m=lecon-$n.mp4; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $m)
  r=$(ffmpeg -nostats -i $m -vn -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary:/,$p')
  echo "$n;$(printf %.0f $d);$(sha256sum < $m | cut -c1-64);$(sha256sum < lecon-$n.webp | cut -c1-64);$(echo "$r" | awk '/^ *I:/{print $2}');$(echo "$r" | awk '/^ *Peak:/{print $2}')"; done
