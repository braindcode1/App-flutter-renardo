# bash web.sh s01e01 : version légère pour le site + affiche
S=/tmp/claude-0/s/578755691970/scratchpad; mkdir -p $S/serie/web
nice ffmpeg -v error -y -i $S/serie/complet-$1.mp4 -vf scale=720:-2 -c:v libx264 -preset medium -tune animation -crf 28 -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart $S/serie/web/serie-$1.tmp.mp4 && mv $S/serie/web/serie-$1.tmp.mp4 $S/serie/web/serie-$1.mp4
ffmpeg -v error -y -ss 41 -i $S/serie/complet-$1.mp4 -frames:v 1 -vf scale=540:-2 -q:v 4 $S/serie/web/serie-$1.jpg
