#!/usr/bin/env bash
# Récupère les scènes 3D déjà calculées (fichiers « scenes-* » du calcul « Scènes des enfants ») dans tool/enfants/sort. On peut le relancer : il complète.
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p sort build; R=repos/braindcode1/App-flutter-renardo; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
for w in $(gh api "$R/actions/workflows/enfants-scenes.yml/runs?per_page=10" -q '.workflow_runs[].id'); do
  gh api "$R/actions/runs/$w/artifacts?per_page=100" -q '.artifacts[]|select(.expired|not)|[.id,.name]|@tsv' | while read -r id nom; do
    [ -f "build/pris-$id" ] && continue
    gh api "$R/actions/artifacts/$id/zip" > "$T/a.zip" && python3 -c "
import zipfile,sys,os
for i in zipfile.ZipFile('$T/a.zip').infolist():
    n=os.path.basename(i.filename)
    if n.endswith('.mp4') and not os.path.exists('sort/'+n): open('sort/'+n,'wb').write(zipfile.ZipFile('$T/a.zip').read(i))" && touch "build/pris-$id"
  done
done
python3 - <<'P'
import json,os
E=json.load(open('eleves.json')); M=json.load(open('matieres.json')); L=['classe']+[f"{g}_{e['id']}" for e in E for g in('salut','presente')]+sorted({f"bravo_{e}_{m['prof']}" for m in M.values() for e in m['eleves']}|{'prof_'+m['prof'] for m in M.values()})
m=[x for x in L if not os.path.exists(f'sort/{x}.mp4')]; print(f'{len(L)-len(m)} scènes sur {len(L)}'); print('manquent :',' '.join(m)) if m else print('tout est là')
P
