"""Rend quelques livres et les assemble en planche-contact : python3 essai.py id1 id2 …"""
import sys, subprocess
from pages import *
S = TRAVAIL / 'essai'
S.mkdir(exist_ok=True)
L = {l['id']: l for l in lire(ICI / 'livres.json')}
L['saga-12'] = dict(id='saga-12', cat='saga', age='7', genre='saga', src=0, titre='Le trône de cailloux', resume='', persos=[], lecons=[50, 46, 47, 53, 49])
t = []
for i in sys.argv[1:]:
    pg = fabrique(L[i])
    (S / f'{i}.html').write_text(document(L[i], pg))
    subprocess.run(f'rm -rf {S}/{i}', shell=True)
    t.append({'html': str(S / f'{i}.html'), 'dossier': str(S / i)})
    print(i, L[i]['titre'], len(pg), 'pages, voix', [len(p['voix']) for p in pg])
(S / 'l.json').write_text(json.dumps(t))
print(subprocess.run(['node', str(ICI / 'rendre.cjs'), str(S / 'l.json')], capture_output=True, text=True))
print((S / 'l.json.soucis.json').read_text()[:3000])
for x in t:
    subprocess.run(f'montage {x["dossier"]}/*.jpg -tile 5x -geometry 380x507+6+6 {x["dossier"]}.jpg', shell=True)
