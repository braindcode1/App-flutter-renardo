#!/bin/bash
# File unique des rendus vidéo : une leçon marquée « pret » à la fois, dans l'ordre des numéros.
#   bash tool/lecon-video/file-rendus.sh      (depuis la racine du dépôt, en arrière-plan)
# Une leçon est prise quand build/lecon-video/<NN>/pret existe. Sortie : rendu-ok (ou rendu-echec), planche.png (9 images),
# hf/renders/lecon-<NN>.mp4. Pour refaire un rendu : supprimer rendu-ok. S'arrête après 100 minutes, ou après 20 minutes
# sans leçon prête : relancer ensuite.
racine=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p "$racine/build/lecon-video"; cd "$racine/build/lecon-video" || exit 1
exec 9>rendu.lock; flock -n 9 || { echo "file déjà en marche"; exit 1; }
fin=$((SECONDS+6000)); vide=0
while [ $SECONDS -lt $fin ]; do
  n=$(ls -d */pret 2>/dev/null | cut -d/ -f1 | sort -n | while read x; do [ -f $x/rendu-ok ] || [ -f $x/rendu-echec ] || { echo $x; break; }; done)
  if [ -z "$n" ]; then vide=$((vide+1)); [ $vide -gt 60 ] && break; sleep 20; continue; fi
  vide=0; d=$SECONDS; mp4=$n/hf/renders/lecon-$n.mp4
  if (cd "$racine" && node tool/lecon-video/hf/generer.mjs $n) > $n/generer.log 2>&1 && (cd $n/hf && npx --yes hyperframes@0.7.44 render -f 30 -q standard -w 4 -o renders/lecon-$n.mp4 > ../rendu.log 2>&1 9>&-) && [ -s $mp4 ]; then
    (cd "$racine" && python3 tool/lecon-video/controle.py --reparer build/lecon-video/$mp4) || { touch $n/rendu-echec; echo "lecon $n : Renardeau absent, à revoir"; continue; }
    ffmpeg -v error -y -i $mp4 -vf "fps=9/$(ffprobe -v error -show_entries format=duration -of csv=p=0 $mp4),scale=560:-1,tile=3x3" -frames:v 1 $n/planche.png
    touch $n/rendu-ok; echo "lecon $n ok $((SECONDS-d)) s"
  else touch $n/rendu-echec; echo "lecon $n ECHEC : voir build/lecon-video/$n/rendu.log"; fi
done
