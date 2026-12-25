"""Met les vidéos « Mon devoir » de la version « videos-devoirs » dans les listes : python3 tool/riko/liste-devoirs.py [dossier du site]
→ assets/data/videos-devoirs.json (application) et, si le dossier est donné, src/data/mes-devoirs.json (site : leçon → début de l'empreinte)."""
import json
import re
import subprocess
import sys
from pathlib import Path

R = Path(__file__).resolve().parents[2]
D = 'repos/braindcode1/App-flutter-renardo/releases'
api = lambda c: json.loads(subprocess.run(['gh', 'api', c], capture_output=True, text=True, check=True).stdout)
v, page = {}, 1
version = api(f'{D}/tags/videos-devoirs')['id']
while lot := api(f'{D}/{version}/assets?per_page=100&page={page}'):
    for a in lot:
        if (m := re.fullmatch(r'mon-devoir-(\d+)\.mp4', a['name'])) and a['state'] == 'uploaded' and a['digest'].startswith('sha256:'):
            v[int(m[1])] = {'chemin': a['browser_download_url'], 'taille': a['size'], 'sha256': a['digest'][7:]}
    page += 1
v = dict(sorted(v.items()))
base = 'https://renardeau-aventure-apprend.lovable.app'
(R / 'assets/data/videos-devoirs.json').write_text(f'{{\n "site": "{base}",\n "videos": {{\n' + ',\n'.join(f'  "{k}": {json.dumps(x)}' for k, x in v.items()) + '\n }\n}\n')
if len(sys.argv) > 1:
    (Path(sys.argv[1]) / 'src/data/mes-devoirs.json').write_text(json.dumps({str(k): x['sha256'][:8] for k, x in v.items()}) + '\n')
print(len(v), 'vidéos,', round(sum(x['taille'] for x in v.values()) / 1e6), 'Mo')
