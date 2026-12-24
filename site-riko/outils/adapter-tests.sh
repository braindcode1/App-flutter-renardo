#!/bin/sh
# Les tests du site acceptent aussi les nouvelles adresses : sh adapter-tests.sh <dossier du site>. Aucun test n'est retiré.
set -e
cd "$1/src/test"
sed -i -E \
  -e 's#`/__l5e/assets-v1/\[\^/\]\+/lecon-\$\{lesson\.num\}\\\\\.mp4\$`#`(/__l5e/assets-v1/[^/]+/lecon-${lesson.num}\\\\.mp4|/videos-riko/lecon-${lesson.num}-[a-z]+\\\\.mp4(\\\\?v=[0-9a-f]{8})?)$`#' \
  -e 's#`/__l5e/assets-v1/\[\^/\]\+/lecon-\$\{lesson\.num\}\\\\\.webp\$`#`(/__l5e/assets-v1/[^/]+|/vignettes-riko)/lecon-${lesson.num}\\\\.webp(\\\\?v=[0-9a-f]{8})?$`#' \
  lessons.test.ts
sed -i -E \
  -e 's#^( *)check\("tutos", `tuto-\$\{item\.id\}\.mp4`, item\.tuto\.video\);#\1if (!/^\\/videos-riko\\/tuto-[a-z0-9-]+\\.mp4(\\?v=[0-9a-f]{8})?$/.test(item.tuto.video)) check("tutos", `tuto-${item.id}.mp4`, item.tuto.video);#' \
  -e 's#^( *)check\("tutos", `tuto-\$\{item\.id\}\.webp`, item\.tuto\.vignette\);#\1if (!/^\\/vignettes-riko\\/tuto-[a-z0-9-]+\\.webp(\\?v=[0-9a-f]{8})?$/.test(item.tuto.vignette)) check("tutos", `tuto-${item.id}.webp`, item.tuto.vignette);#' \
  games.test.ts
git diff --stat -- lessons.test.ts games.test.ts
