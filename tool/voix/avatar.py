"""Les voix de l'avatar : python3 tool/voix/avatar.py <dossier> [-v]  → assets/voix/avatar-<voix>-<mot>.mp3 et index.json
Le dossier contient des <voix>-<n>.mp3 (ElevenLabs, eleven_v4 : fille Philippine, douce Lucie, garcon Leon, homme Julien) et, à côté, un .txt :
les phrases dites, une par ligne, dans l'ordre (textes de avatar.json). Sans crédit : « rigolote » est tirée de la fille, « robot » du garçon et
« géant » de l'homme. Les premiers mots de la fille viennent d'enregistrements plus anciens, gardés tels quels. Relancer ensuite tool/bouches.py."""
import json
import math
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

R = Path(__file__).resolve().parents[2]
V = R / 'assets/voix'
NORME = 'loudnorm=I=-18:TP=-1.5:LRA=7,aresample=44100'
# Leon est un grand garçon : un peu plus haut, il a l'âge de la classe
BASE = {'garcon': 'asetrate=44100*1.1,aresample=44100,atempo=0.95'}
EFFETS = {'rigolote': ('fille', 'asetrate=44100*1.32,aresample=44100,atempo=0.86'),
          'geant': ('homme', 'asetrate=44100*0.76,aresample=44100,atempo=1.16,bass=g=3:f=140'),
          'robot': ('garcon', "asetrate=44100*0.9,aresample=44100,atempo=1.08,afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75,treble=g=4:f=3500")}


def ff(*a):
    return subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'info', *a], capture_output=True, text=True, check=True).stderr


def silences(f, d):
    s = ff('-i', str(f), '-af', f'silencedetect=noise=-36dB:d={d}', '-f', 'null', '-')
    h, m, x = re.search(r'Duration: (\d+):(\d+):([\d.]+)', s).groups()
    fin = int(h) * 3600 + int(m) * 60 + float(x)
    b, e = ([float(v) for v in re.findall(rf'silence_{q}: ([\d.-]+)', s)] for q in ('start', 'end'))
    sil = list(zip(b, e + [fin] * (len(b) - len(e))))
    debut, der = max([y for x, y in sil if x < .05] or [0]), min([x for x, y in sil if y > fin - .05] or [fin])
    return debut, [p for p in sil if p[0] > debut and p[1] < der], der


def morceaux(f, n):
    """Coupe aux n-1 plus longs silences : quand toutes les pauses sont franches."""
    debut, sil, der = silences(f, .12)
    sil.sort(key=lambda p: p[0] - p[1])
    print(f.name, 'plus petite coupe', round(min(y - x for x, y in sil[:n - 1]), 2), '· plus long silence gardé', round(max([y - x for x, y in sil[n - 1:]] or [0]), 2))
    c = sorted(sil[:n - 1])
    return list(zip([debut] + [y for _, y in c], [x for x, _ in c] + [der]))


def phrases(f, textes):
    """Coupe au mieux quand des pauses sont courtes : de longs silences, et des morceaux qui durent ce que leur texte demande."""
    debut, sil, der = silences(f, .1)
    n = len(textes)
    lettres = [len(re.sub(r'[^\w]', '', t)) + 3 for t in textes]
    vitesse = (der - debut - sum(sorted(y - x for x, y in sil)[-(n - 1):])) / sum(lettres)
    pts = [(None, debut)] + sil + [(der, None)]
    N = len(pts)
    cout, avant = [[math.inf] * N for _ in range(n + 1)], [[0] * N for _ in range(n + 1)]
    cout[0][0] = 0
    for k in range(1, n + 1):
        for j in range(k, N):
            if (k == n) != (j == N - 1): continue
            pause = 0 if j == N - 1 else 7 * max(0, .75 - (pts[j][1] - pts[j][0]))
            for i in range(k - 1, j):
                d = pts[j][0] - pts[i][1]
                if cout[k - 1][i] == math.inf or d <= .1: continue
                c = cout[k - 1][i] + pause + 1.2 * math.log(d / (vitesse * lettres[k - 1])) ** 2
                if c < cout[k][j]: cout[k][j], avant[k][j] = c, i
    j, r = N - 1, []
    for k in range(n, 0, -1):
        i = avant[k][j]
        r.append((pts[i][1], pts[j][0]))
        j = i
    return r[::-1]


def ecrire(nom, src, a, d, effet, fondu=.02):
    ff('-ss', f'{a:.3f}', '-t', f'{d:.3f}', '-i', str(src), '-af', (effet + ',' if effet else '') + f'afade=t=in:d={fondu},{NORME},apad=pad_dur=0.05', '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', str(V / f'{nom}.mp3'))


if __name__ == '__main__':
    net = lambda t: t.replace('’', "'")
    ids = {net(t): i for i, t in json.loads((R / 'tool/voix/avatar.json').read_text()).items()}
    index = json.loads((V / 'index.json').read_text())
    travaux = []
    for f in sorted(Path(sys.argv[1]).glob('*-*.mp3')):
        voix, textes = f.stem.split('-')[0], f.with_suffix('.txt').read_text().split('\n')
        for t, (a, b) in zip(textes, phrases(f, textes), strict=True):
            m, a, b = ids[net(t)], max(0, a - .05), b + .07
            if '-v' in sys.argv: print(f.stem, m, round(b - a, 2), t)
            for nom, effet in [(voix, BASE.get(voix))] + [(n, e) for n, (s, e) in EFFETS.items() if s == voix]:
                travaux.append((f'avatar-{nom}-{m}', f, a, b - a, effet))
                index[f'avatar-{nom}-{m}'] = t
    with ThreadPoolExecutor(4) as p:
        list(p.map(lambda t: ecrire(*t), travaux))
    (V / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=1))
    print(len(travaux), 'clips')
