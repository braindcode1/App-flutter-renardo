"""La chanson du passage de classe : python3 tool/chanson/bouche.py <chanson.mp3> <mots.json> <lignes.json>
→ assets/musique/un-pas-de-plus.json { tempo, phase, fin, lignes: [[seconde, qui, texte]…], bouche }

mots.json : [[mot, début, fin]…] (transcription calée au mot) ; lignes.json : [[seconde, qui, paroles]…].
qui : r Riko, c les copains, p les profs (un par phrase), t tout le monde.
bouche : 20 signes par seconde, comme tool/bouches.py ; chaque syllabe s'ouvre selon le son de sa voyelle et le volume."""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np

SIGNES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
# les groupes de lettres d'une voyelle : ouverture, et forme (0 ronde, 1 étirée)
VOYELLES = [('oi', 1, .4), ('ou', .4, 0), ('eau', .65, .1), ('au', .65, .1), ('an', .8, .35), ('en', .8, .35), ('on', .6, .1), ('ai', .7, .7), ('in', .7, .7), ('un', .6, .5), ('eu', .5, .2), ('a', 1, .5), ('e', .55, .4), ('i', .42, .95), ('o', .68, .12), ('u', .4, 0), ('y', .42, .95)]


def sans_accent(s):
    return unicodedata.normalize('NFD', s.lower().replace('œ', 'eu').replace('é', 'ai').replace('è', 'ai').replace('ê', 'ai')).encode('ascii', 'ignore').decode()


def syllabes(mot):
    m, out = re.sub('[^a-z]', '', sans_accent(mot)), []
    if len(m) > 3:
        m = re.sub('es?$', '', m)
    while m:
        for v, o, f in VOYELLES:
            if m.startswith(v):
                out.append((o, f))
                m = m[len(v):]
                break
        else:
            m = m[1:]
    return out or [(.3, .5)]


def main(mp3, mots, lignes):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', mp3, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout, np.float32)
    n = len(a) // 800
    volume = np.sqrt((a[:n * 800].reshape(-1, 800) ** 2).mean(1))
    volume = np.clip(volume / np.percentile(volume, 90), 0, 1)
    ouvre, forme = np.zeros(n), np.full(n, .5)
    for mot, d, f in json.load(open(mots)):
        s = syllabes(mot)
        f = max(f, d + .12 * len(s))
        pas = (f - d) / len(s)
        for i, (o, g) in enumerate(s):
            for k in range(int((d + i * pas) * 20), min(n, int(np.ceil((d + (i + 1) * pas) * 20)))):
                u = ((k + .5) / 20 - d - i * pas) / pas
                ouvre[k] = max(ouvre[k], o * np.clip(np.sin(np.pi * np.clip(u, 0, 1)) * 1.5, 0, 1) * (.6 + .4 * volume[k]))
                forme[k] = g
    bouche = ''.join(SIGNES[int(round(o * 7)) * 8 + int(round(g * 7))] for o, g in zip(ouvre, forme))
    sortie = Path(__file__).resolve().parents[2] / 'assets/musique/un-pas-de-plus.json'
    sortie.write_text(json.dumps({'tempo': 120, 'phase': .18, 'fin': round(len(a) / 16000, 2), 'lignes': json.load(open(lignes)), 'bouche': bouche}, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(len(bouche) / 20, 's', sortie.stat().st_size, 'octets')


if __name__ == '__main__':
    main(*sys.argv[1:4])
