# La file de tournage :  . <studio>/env.sh ; nohup bash tool/serie/tourne.sh > $STUDIO/file/sortie.txt 2>&1 &
# Un épisode est prêt ?  touch $STUDIO/file/s03e01.pret  → filmé, puis monté dès que l'épisode suivant est filmé (son annonce est à la fin) : $STUDIO/film/web/serie-*.mp4 et teaser-*.mp4
# Journal : $STUDIO/file/journal.txt. Arrêter après l'épisode en cours : touch $STUDIO/file/stop
cd "$(dirname "$0")/../.."; X=tool/serie/episodes; Q=$STUDIO/file; W=$STUDIO/film/web; mkdir -p $W; export PRESET=veryfast CRF=17
dit() { echo "$(date -u +%T) $*" >> $Q/journal.txt; }
filme() { local t=${2%.mp4}.tmp.mp4; [ -s $2 ] || { nice -n 5 env "${@:3}" node tool/serie/dessin.mjs $1 $t > $Q/$(basename $2 .mp4).log 2>&1 && mv $t $2; } || { dit "RATE $(basename $2)"; return 1; }; }
leger() { nice ffmpeg -v error -y -i $1 -vf scale=720:-2 -c:v libx264 -preset medium -tune animation -crf 27 -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart $2.tmp.mp4 && mv $2.tmp.mp4 $2; }
while [ ! -e $Q/stop ]; do
  e=$(ls $Q/*.pret 2>/dev/null | head -1)
  if [ -n "$e" ]; then ep=$(basename $e .pret); n=$((10#${ep: -2})); D=$STUDIO/film/${ep:0:3}; mkdir -p $D; ln -sfn $REPLIQUES $D/voix; mv $e $Q/$ep.pris; dit "$ep commence"
    filme $X/$ep.mjs $D/ep$n.mp4 A=1 && filme $X/generique.mjs $D/ouv-$ep.mp4 REPRISE=$CHANSON/ouverture-commune.mp4@27.75 PART=ouverture EP=$ep && filme $X/generique.mjs $D/fin-$ep.mp4 PART=fin EP=$ep && dit "$ep filme"; fi
  for f in $STUDIO/film/s??/fin-s??e??.mp4; do [ -s "$f" ] || continue; D=$(dirname $f); ep=$(basename $f .mp4); ep=${ep#fin-}; n=$((10#${ep: -2})); s=$(printf %se%02d ${ep:0:3} $((n+1)))
    [ -s $W/serie-$ep.mp4 ] || [ -e $Q/$ep.montagerate ] && continue; [ $n = 30 ] && s= ; [ -z "$s" ] || [ -s $D/ep$((n+1)).mp4 ] || continue
    python3 tool/serie/monter.py $D $ep $s > $Q/m-$ep.log 2>&1 && leger $D/complet-$ep.mp4 $W/serie-$ep.mp4 && { [ -z "$s" ] || { python3 tool/serie/monter.py $D teaser $s >> $Q/m-$ep.log 2>&1 && leger $D/teaser-$s.mp4 $W/teaser-$s.mp4; }; } && dit "$ep MONTE" || { touch $Q/$ep.montagerate; dit "RATE montage $ep"; }; done
  ls $Q/*.pret >/dev/null 2>&1 || sleep 10
done
