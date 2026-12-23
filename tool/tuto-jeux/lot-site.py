"""Prépare un lot pour le Store du site : python3 tool/tuto-jeux/lot-site.py <dossier> [--sauf id,id] [--deja fichier.json]
Écrans (3 par jeu), tutoriels montés avec leur vignette, étapes « Comment jouer » et empreintes. --deja : jeux déjà envoyés, à ne pas renvoyer.
"""
import argparse
import hashlib
import json
import re
import subprocess
import zipfile
from pathlib import Path

from monter import R, jeux

p = argparse.ArgumentParser()
p.add_argument('dossier', type=Path)
p.add_argument('--sauf', default='')
p.add_argument('--deja', type=Path)
o = p.parse_args()
o.dossier.mkdir(parents=True, exist_ok=True)
sauf = set(o.sauf.split(','))
deja = json.loads(o.deja.read_text()) if o.deja else []
vus = {k: {e['id'] for e in deja if k in e} for k in ('ecrans', 'tuto')}
sha = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()


def etapes(regle):
    ph = re.split(r'(?<=[.!?])\s+(?=[A-ZÀÉÊÎ«0-9])', regle)
    if len(ph) == 1 and ' : ' in ph[0]:
        g, d = ph[0].split(' : ', 1)
        ph = [g + '.', d[0].upper() + d[1:]]
    return ph


lot, fe, ft = [], [], []
for i, j in jeux():
    e = {'id': i, 'etapes': etapes(j['regle'])}
    ec = [R / f'assets/jeux/ecrans/ecran-{i}-{k}.webp' for k in (1, 2, 3)]
    if all(f.exists() for f in ec) and i not in vus['ecrans']:
        e['ecrans'] = [{'fichier': f.name, 'sha256': sha(f)} for f in ec]
        fe += ec
    v = R / f'build/tuto-jeux/tuto-{i}.mp4'
    if v.exists() and i not in sauf and i not in vus['tuto']:
        im = o.dossier / f'tuto-{i}.webp'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', '1.6', '-i', v, '-frames:v', '1', '-vf', 'scale=640:360', '-quality', '82', im], check=True)
        d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True, check=True).stdout)
        e['tuto'] = {'video': v.name, 'vignette': im.name, 'duree': round(d), 'sha256_video': sha(v), 'sha256_vignette': sha(im)}
        ft += [v, im]
    lot.append(e)
for nom, fs in (('ecrans', fe), ('tutos', ft)):
    with zipfile.ZipFile(o.dossier / f'{nom}.zip', 'w', zipfile.ZIP_STORED) as z:
        for f in fs:
            z.write(f, f.name)
(o.dossier / 'donnees-jeux.json').write_text(json.dumps(lot, ensure_ascii=False, indent=1))
print(len(lot), 'jeux,', len(fe), 'écrans,', len(ft) // 2, 'tutoriels')
