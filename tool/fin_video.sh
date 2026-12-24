#!/usr/bin/env bash
# La vidéo de fin du jeu : bash tool/fin_video.sh <9x16|16x9> <sortie.mp4>
# L'animation de l'application (lib/widgets/fin_du_jeu.dart), filmée puis compressée (tool/COMPRESSION.md), avec ses voix, ses sons et la musique.
set -e
cd "$(dirname "$0")/.."; F=$1; S=$2; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
[ "$F" = 16x9 ] && D=1920x1080 || D=1080x1920
mkfifo "$T/f.rgba"
V=assets/voix; N=assets/sons; E=(); G=""; n=1
while read -r f a v; do E+=(-i "$f"); m=$(python3 -c "print(int($a*1000))"); G+="[$n:a]adelay=$m:all=1,volume=$v[a$n];"; n=$((n+1)); done <<L
$V/fin-reunies.mp3 0.3 1
$V/fin-supreme.mp3 6.5 1
$V/fin-merci.mp3 12.1 1
$V/fin-college.mp3 18.7 1
$V/fin-debloque.mp3 24.9 1
$N/son-rideau.mp3 0.1 .35
$N/son-etoile-1.mp3 1 .3
$N/son-etoile-2.mp3 2 .3
$N/son-etoile-3.mp3 3 .3
$N/son-monde.mp3 4.2 .35
$N/son-or.mp3 6.1 .35
$N/son-carte.mp3 7.2 .3
$N/son-or.mp3 24.6 .3
L
E+=(-stream_loop -1 -i "${MUSIQUE:-assets/musique/aventure.mp3}"); G+="[$n:a]volume=.13,atrim=0:31,afade=t=out:st=28.5:d=2.5[a$n];"
M=""; for i in $(seq 1 $n); do M+="[a$i]"; done
ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s $D -r 24 -i "$T/f.rgba" "${E[@]}" -filter_complex "$G${M}amix=inputs=$n:normalize=0,alimiter=limit=.9[a]" -map 0:v -map '[a]' -t 31 -c:v libx264 -preset slow -tune animation -crf 27 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$S" &
FORMAT=$F SORTIE="$T/f.rgba" flutter test --no-pub tool/fin_video_test.dart
wait
