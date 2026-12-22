#!/usr/bin/env python3
"""Met à jour la liste des vidéos que l'application lit sur le site : assets/data/videos-cours.json.

  python3 tool/lecon-video/liste-site.py <lecons.json du site> [adresse du site]

<lecons.json> est le fichier src/data/lecons.json du site (champs num et video). Chaque vidéo est téléchargée une fois
pour relever sa taille et son empreinte SHA-256 : l'application refuse un fichier différent.
"""
import concurrent.futures as cf, hashlib, json, pathlib, sys, urllib.request

CIBLE = pathlib.Path(__file__).resolve().parents[2] / 'assets/data/videos-cours.json'
ancien = json.loads(CIBLE.read_text()) if CIBLE.exists() else {}
ancien = ancien if isinstance(ancien, dict) else {}
site = (sys.argv[2] if len(sys.argv) > 2 else ancien.get('site', '')).rstrip('/')
if not site.startswith('https://'):
    sys.exit('Donner l\'adresse du site en https://')


def lire(l):
    with urllib.request.urlopen(urllib.request.Request(site + l['video'], headers={'User-Agent': 'Renardeau-outils/1.0'}), timeout=60) as r:
        if r.headers.get_content_type() != 'video/mp4':
            sys.exit(f"leçon {l['num']} : ce n'est pas une vidéo MP4")
        d = r.read()
    return l['num'], {'chemin': l['video'], 'taille': len(d), 'sha256': hashlib.sha256(d).hexdigest()}


lecons = [l for l in json.loads(pathlib.Path(sys.argv[1]).read_text()) if l.get('video')]
with cf.ThreadPoolExecutor(6) as ex:
    v = dict(ex.map(lire, lecons))
lignes = ',\n'.join(f'  "{n}": {json.dumps(v[n])}' for n in sorted(v))
CIBLE.write_text(f'{{\n "site": {json.dumps(site)},\n "videos": {{\n{lignes}\n }}\n}}\n')
print(len(v), 'vidéos,', round(sum(x['taille'] for x in v.values()) / 1e6, 1), 'Mo sur le site')
