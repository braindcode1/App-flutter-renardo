#!/usr/bin/env python3
"""Écrit assets/data/videos-devoirs.json : les vidéos « Mon devoir » (un élève présente la leçon, le professeur l'aide),
rangées dans la version « videos-devoirs » de GitHub par .github/workflows/devoirs-en-ligne.yml.

  python3 tool/videos-devoirs.py     (demande gh ; taille et empreinte viennent de GitHub)
"""
import json, pathlib, re, subprocess
R = pathlib.Path(__file__).resolve().parents[1]
DEPOT = 'braindcode1/App-flutter-renardo'
gh = lambda chemin: json.loads(subprocess.check_output(['gh', 'api', chemin]))
version, page, v = gh(f'repos/{DEPOT}/releases/tags/videos-devoirs')['id'], 1, {}
while lot := gh(f'repos/{DEPOT}/releases/{version}/assets?per_page=100&page={page}'):
    for a in lot:
        if (m := re.fullmatch(r'mon-devoir-(\d+)\.mp4', a['name'])) and a['state'] == 'uploaded':
            v[int(m[1])] = {'chemin': f"/{DEPOT}/releases/download/videos-devoirs/{a['name']}", 'taille': a['size'], 'sha256': a['digest'].removeprefix('sha256:')}
    page += 1
lecons = {a['num'] for a in json.loads((R / 'assets/data/ia-enfants.json').read_text(encoding='utf-8'))['activites']}
assert set(v) <= lecons, set(v) - lecons
lignes = ',\n'.join(f'  "{n}": {json.dumps(v[n])}' for n in sorted(v))
(R / 'assets/data/videos-devoirs.json').write_text('{\n "site": "https://github.com",\n "videos": {\n' + lignes + '\n }\n}\n', encoding='utf-8')
print(len(v), 'vidéos, manquent de 1 à 500 :', [n for n in range(1, 501) if n not in v][:20])
