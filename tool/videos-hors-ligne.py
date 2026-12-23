"""Vidéos de la version sans Internet : python3 tool/videos-hors-ligne.py  → assets/videos-cours/lecon-<n>.mp4 et tuto-<jeu>.mp4

Télécharge depuis le site celles de assets/data/videos-cours.json et tutos-jeux.json, et vérifie leur empreinte. Une vidéo déjà là et
intacte n'est pas reprise. À lancer avant `flutter build … --flavor horsligne`. S'arrête en erreur s'il en manque une.
"""
import hashlib
import json
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / 'assets/videos-cours'


def prendre(site, nom, v):
    f = SORTIE / f'{nom}.mp4'
    if f.exists() and hashlib.sha256(f.read_bytes()).hexdigest() == v['sha256']:
        return None
    for essai in range(3):
        try:
            # le site refuse le nom de programme par défaut de Python
            demande = urllib.request.Request(urllib.parse.urljoin(site, v['chemin']), headers={'User-Agent': 'Renardeau'})
            with urllib.request.urlopen(demande, timeout=60) as r:
                octets = r.read()
            if hashlib.sha256(octets).hexdigest() != v['sha256']:
                raise ValueError('empreinte différente')
            f.write_bytes(octets)
            return None
        except (OSError, ValueError) as e:
            erreur = f'{nom} : {e}'
            time.sleep(2 * (essai + 1))
    return erreur


listes = {genre: json.loads((RACINE / 'assets/data' / f).read_text()) for genre, f in (('lecon', 'videos-cours.json'), ('tuto', 'tutos-jeux.json'))}
videos = [(j['site'], f'{genre}-{cle}', v) for genre, j in listes.items() for cle, v in j['videos'].items()]
with ThreadPoolExecutor(6) as p:
    erreurs = [e for e in p.map(lambda x: prendre(*x), videos) if e]
attendues = {f'{nom}.mp4' for _, nom, _ in videos}
for f in SORTIE.glob('*.mp4'):
    if f.name not in attendues:
        erreurs.append(f'{f.name} : dans aucune des deux listes, à retirer')
print(f"{len(attendues)} vidéos, {sum(f.stat().st_size for f in SORTIE.glob('*.mp4')) / 1e6:.0f} Mo")
sys.exit('\n'.join(erreurs) or None)
