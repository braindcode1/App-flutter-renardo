#!/bin/bash
# monter.sh <début> <fin> : monte les leçons (voix et images déjà là) directement en 960x540, 24 images/s.
# Un rendu à la fois ; la préparation et la finition se font pendant le rendu suivant. Relançable : reprend où il s'est arrêté.
# Résultats dans build/videos : lecon-N.mp4, lecon-N.webp (vignette), planche-N.jpg (contrôle), N.log, N.echec si raté.
cd "$(dirname "$0")/../../.." || exit 1
R=$PWD; O=$R/tool/lecon-video/rendu-rapide; V=$R/build/videos; mkdir -p $V; a=$(($1)); b=$(($2))
exec 9>$V/monter.lock; flock -n 9 || { echo "déjà en marche"; exit 1; }
rm -rf $V/prises; mkdir -p $V/prises; fin=$((SECONDS+6300))
une() { n=$1; d=$SECONDS; h=$R/build/lecon-video/$n/hf; mp4=$h/renders/lecon-$n.mp4; log=$V/$n.log
  if ! flock $V/prep.lock bash -c "node jeux-src/outils/lecon-video-preparer.mjs $n && node tool/lecon-video/hf/generer.mjs $n && python3 -I $O/alleger.py $n" > $log 2>&1 || grep -qiE "introuvable|absente" $log; then
    touch $V/$n.echec; echo "leçon $n : préparation à corriger"; return; fi
  (cd $h && flock $V/rendu.lock timeout 2400 npx --yes hyperframes@0.7.44 render -f 24 -q standard -w 4 -o renders/lecon-$n.mp4) >> $log 2>&1
  [[ -s $mp4 ]] && python3 $R/tool/lecon-video/controle.py --reparer $mp4 >> $log 2>&1 || { touch $V/$n.echec; echo "leçon $n : rendu à revoir"; return; }
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $mp4)
  ffmpeg -v error -y -i $mp4 -vf "fps=12/$dur,scale=426:-1,tile=3x4" -frames:v 1 $V/planche-$n.jpg
  ffmpeg -v error -y -i $mp4 -c:v libx264 -profile:v high -pix_fmt yuv420p -preset veryfast -crf 28 -g 48 -c:a aac -ac 1 -b:a 64k -movflags +faststart $V/tmp-$n.mp4
  ffmpeg -v error -y -ss 3 -i $V/tmp-$n.mp4 -frames:v 1 -vf scale=640:-1 -c:v libwebp -quality 78 $V/lecon-$n.webp && mv $V/tmp-$n.mp4 $V/lecon-$n.mp4
  rm -rf $h; echo "leçon $n montée : ${dur%.*} s de vidéo, $((SECONDS-d)) s, $(date -u +%T)"; }
file() { for x in $(seq $a $b); do [[ $SECONDS -lt $fin ]] || break
  [[ ! -f $V/lecon-$x.mp4 && ! -f $V/$x.echec ]] && mkdir $V/prises/$x 2>/dev/null && une $x; done; }
file 9>&- & sleep 5; file 9>&- & wait; echo arrêt
