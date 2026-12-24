#!/usr/bin/env bash
# Pose dans tool/lecon-video/<num>/voix les voix des leçons 201 à 400 : elles sont restées dans les branches de leurs lots.
set -euo pipefail
cd "$(dirname "$0")/../.."
for b in claude/lecons-video-201-300 claude/lecons-video-301-400; do
  git fetch -q --depth 1 origin "$b"
  tmp=$(mktemp -d)
  git archive FETCH_HEAD tool/lecon-video | tar -x -C "$tmp" --wildcards 'tool/lecon-video/*/voix/*'
  for d in "$tmp"/tool/lecon-video/*/; do
    n=$(basename "$d")
    [ -d "tool/lecon-video/$n" ] && [ ! -f "tool/lecon-video/$n/voix/mots.json" ] && cp -r "$d/voix" "tool/lecon-video/$n/"
  done
  rm -rf "$tmp"
done
echo "voix : $(ls tool/lecon-video/*/voix/mots.json | wc -l) leçons"
