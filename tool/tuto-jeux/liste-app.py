"""Met à jour assets/data/tutos-jeux.json, la liste des tutoriels que l'application va chercher sur le site.
python3 tool/tuto-jeux/liste-app.py < jeux.json   (src/data/jeux.json du site)
Chaque vidéo est téléchargée pour relever sa taille et son empreinte.
"""
import hashlib
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from monter import R

SITE = 'https://renardeau-aventure-apprend.lovable.app'


def releve(j):
    # le site refuse le nom de programme par défaut de Python
    with urllib.request.urlopen(urllib.request.Request(SITE + j['tuto']['video'], headers={'User-Agent': 'Renardeau'}), timeout=60) as r:
        o = r.read()
    if o[4:8] != b'ftyp':
        raise SystemExit(f"{j['id']} : ce n'est pas une vidéo")
    return j['id'], {'chemin': j['tuto']['video'], 'taille': len(o), 'sha256': hashlib.sha256(o).hexdigest(), 'duree': j['tuto']['duree']}


with ThreadPoolExecutor(8) as p:
    videos = sorted(p.map(releve, [j for j in json.load(sys.stdin) if 'tuto' in j]))
lignes = ',\n'.join(f'  {json.dumps(i)}: {json.dumps(v)}' for i, v in videos)
(R / 'assets/data/tutos-jeux.json').write_text(f'{{\n "site": "{SITE}",\n "videos": {{\n{lignes}\n }}\n}}\n')
print(len(videos), 'tutoriels,', round(sum(v['taille'] for _, v in videos) / 1e6, 1), 'Mo')
