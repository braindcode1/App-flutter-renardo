"""Prépare un lot pour le Store du site : python3 tool/tuto-jeux/lot-site.py <numéro du lot> --relus id,id…
Écrans (3 par jeu), tutoriels relus avec leur vignette, étapes « Comment jouer » et empreintes, sans ce que contiennent les lots d'avant.
→ build/tuto-jeux/lots/<numéro>/
"""
import argparse
import hashlib
import json
import re
import subprocess
import zipfile

from monter import R, jeux

p = argparse.ArgumentParser()
p.add_argument('lot', type=int, choices=range(1, 100), metavar='numéro')
p.add_argument('--relus', default='', help='tutoriels regardés, les seuls envoyés : un montage en cours est un fichier incomplet')
o = p.parse_args()
LOTS = R / 'build/tuto-jeux/lots'
dossier = LOTS / str(o.lot)
dossier.mkdir(parents=True, exist_ok=True)
relus = set(o.relus.split(','))
deja = [e for n in range(1, o.lot) for e in json.loads((LOTS / str(n) / 'donnees-jeux.json').read_text())]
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
    if i in relus and v.exists() and i not in vus['tuto']:
        im = dossier / f'tuto-{i}.webp'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', '1.6', '-i', v, '-frames:v', '1', '-vf', 'scale=640:360', '-quality', '82', im], check=True)
        d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True, check=True).stdout)
        e['tuto'] = {'video': v.name, 'vignette': im.name, 'duree': round(d), 'sha256_video': sha(v), 'sha256_vignette': sha(im)}
        ft += [v, im]
    if o.lot == 1 or len(e) > 2:
        lot.append(e)
for nom, fs in (('ecrans', fe), ('tutos', ft)):
    with zipfile.ZipFile(dossier / f'{nom}.zip', 'w', zipfile.ZIP_STORED) as z:
        for f in fs:
            z.write(f, f.name)
(dossier / 'donnees-jeux.json').write_text(json.dumps(lot, ensure_ascii=False, indent=1))
print(len(lot), 'jeux,', len(fe), 'écrans,', len(ft) // 2, 'tutoriels')
