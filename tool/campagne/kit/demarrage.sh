#!/bin/bash
# demarrage.sh video.mp4 couverture.jpg sortie.mp4 : la couverture pendant 0,5 s au début (image de démarrage de TikTok, Reels et Shorts), sans recompresser la vidéo
set -e; t=$(mktemp -d); q() { ffprobe -v error -select_streams $1 -show_entries stream=$2 -of csv=p=0 "$V" | head -1 | tr -d ","; }; V=$1; P=$(q v pix_fmt); C=$(q a channels); X="-c:v libx264 -threads 2 -profile:v high -preset medium -tune animation -crf 23 -pix_fmt $P -c:a aac -ac $C -ar 44100 -b:a 80k -video_track_timescale 12288"
ffmpeg -nostdin -v error -y -loop 1 -framerate 24 -i "$2" -f lavfi -i anullsrc=r=44100:cl=$([ "$C" = 2 ] && echo stereo || echo mono) -t 0.5 $X "$t/a.mp4"
printf "file '%s'\nfile '%s'\n" "$t/a.mp4" "$(realpath "$1")" > $t/l; ffmpeg -nostdin -v error -y -f concat -safe 0 -i $t/l -c copy -movflags +faststart "$3.part.mp4"; mv "$3.part.mp4" "$3"; rm -r $t
