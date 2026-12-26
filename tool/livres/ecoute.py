"""Découpe un enregistrement mot à mot : `python3 ecoute.py <lot> <enregistrement.mp3> <mots.json> [couper]`.

mots.json : [[mot, début, fin]…], d'une reconnaissance vocale faite sur l'ordinateur (faster-whisper, modèle « small »).
Chaque morceau commence et finit dans le silence qui touche ses mots ; un morceau mal reconnu est signalé."""
import json, re, subprocess, sys, unicodedata
from difflib import SequenceMatcher
from pathlib import Path

V = Path(__file__).parent / 'voix'


def lettres(t):
    t = unicodedata.normalize('NFD', t.lower().replace('œ', 'oe').replace('æ', 'ae'))
    return ''.join(c for c in t if c.isascii() and c.isalnum())


def couper(n, f, mots, ecrire):
    q = json.loads((V / 'lots.json').read_text())[n]
    e = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    h, m, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e).groups()
    d = int(h) * 3600 + int(m) * 60 + float(s)
    sil = list(zip(map(float, re.findall(r'silence_start: ([\d.]+)', e)), map(float, re.findall(r'silence_end: ([\d.]+)', e))))
    # les lettres entendues, chacune avec son instant
    oui, quand = '', []
    for w, a, b in json.loads(Path(mots).read_text()):
        l = lettres(w)
        oui += l
        quand += [a + (b - a) * (i + .5) / len(l) for i in range(len(l))]
    dit, bornes = '', []
    for _, t in q:
        a = len(dit)
        dit += lettres(t)
        bornes.append((a, len(dit)))
    au = {}
    for a, b, k in SequenceMatcher(None, dit, oui, autojunk=False).get_matching_blocks():
        au.update({a + i: b + i for i in range(k)})
    points = [0.0]
    for (a, m), (_, z) in zip(bornes, bornes[1:]):
        g = max((au[i] for i in range(max(a, m - 25), m) if i in au), default=None)
        r = min((au[i] for i in range(m, min(z, m + 25)) if i in au), default=None)
        tg = quand[g] if g is not None else points[-1]
        tr = quand[r] if r is not None else tg + 3
        v = [(y - x, x, y) for x, y in sil if y > tg - .25 and x < tr + .25] or [(0, (tg + tr) / 2, (tg + tr) / 2)]
        _, x, y = max(v)
        points += [x, y]
    points.append(d)
    soucis = 0
    for k, (nom, t) in enumerate(q):
        a, b = points[2 * k], points[2 * k + 1]
        l = lettres(t)
        vu = sum(i in au for i in range(*bornes[k])) / len(l)
        ent = lettres(''.join(w for w, x, y in json.loads(Path(mots).read_text()) if a <= (x + y) / 2 <= b))
        r = SequenceMatcher(None, l, ent, autojunk=False).ratio()
        if r < .8:
            soucis += 1
            print(f'  ? {nom:26} {r:.2f} {b - a:4.1f}s  {l[:45]} / {ent[:60]}')
        if ecrire:
            o = V / f'{nom}.mp3'
            o.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0, a - .06):.3f}', '-to', f'{min(d, b + .16):.3f}', '-i', f, '-af', 'loudnorm=I=-17:TP=-1.5,afade=t=in:d=0.02', '-ac', '1', '-ar', '44100', '-b:a', '64k', str(o)], check=True)
    print(f'lot {n} : {len(q)} morceaux, {soucis} à vérifier')


if __name__ == '__main__':
    couper(int(sys.argv[1]), sys.argv[2], sys.argv[3], len(sys.argv) > 4)
