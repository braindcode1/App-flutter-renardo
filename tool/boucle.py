"""Fait d'un morceau une boucle sans raccord : python3 tool/boucle.py entree.mp3 assets/musique/sortie.mp3

Cherche deux instants éloignés où la musique est la même (spectre des 2 s qui entourent chaque instant), coupe entre
les deux et raccorde en fondu de 60 ms. Volume égalisé à -18 LUFS. Demande numpy et ffmpeg.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

SR, PAS = 44100, 441


def lire(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], input=Path(p).read_bytes(), capture_output=True, check=True).stdout
    return np.frombuffer(b, '<f4').reshape(-1, 2).copy()


def empreintes(x, n=2048):
    m = x.mean(1)
    t = np.arange(0, len(m) - n, PAS)
    s = np.abs(np.fft.rfft(np.stack([m[i:i + n] for i in t]) * np.hanning(n)))
    bords = np.unique(np.geomspace(3, s.shape[1] - 1, 60).astype(int))
    b = np.log1p(np.stack([s[:, a:z].sum(1) for a, z in zip(bords, bords[1:])], 1))
    return b - b.mean(0)


def boucle(x):
    e, v = empreintes(x), 100  # une empreinte toutes les 10 ms ; 1 s de chaque côté
    fort = np.sqrt((x ** 2).mean(1))
    fort = np.array([fort[i * PAS:i * PAS + PAS * 50].mean() for i in range(len(e))])
    utile = np.flatnonzero(fort > .35 * np.median(fort))
    deb, fin = max(v, utile[0] + v), min(len(e) - v, utile[-1] - v)
    e = e.astype('f4')
    def cumul(m):
        return np.concatenate([[0], np.cumsum(m, dtype='f8')])
    carre = cumul((e ** 2).sum(1))
    mieux = (-2, 0, 0)
    # pour chaque écart, le produit des deux passages se calcule d'un coup par somme glissante
    for ecart in range(2800, fin - deb):
        n = len(e) - ecart
        p = cumul(np.einsum('ij,ij->i', e[:n], e[ecart:]))
        s = np.arange(deb, fin - ecart)
        if not len(s):
            break
        c = (p[s + v] - p[s - v]) / np.sqrt((carre[s + v] - carre[s - v]) * (carre[s + ecart + v] - carre[s + ecart - v]))
        k = int(c.argmax())
        if c[k] > mieux[0]:
            mieux = (float(c[k]), int(s[k]), int(s[k]) + ecart)
    c, s, z = mieux
    # au plus près : l'échantillon où les deux ondes s'alignent
    m, l = x.mean(1), SR // 4
    s, z = s * PAS, z * PAS
    ref = m[s:s + l]
    d = max(range(-600, 601, 2), key=lambda k: ref @ m[z + k:z + k + l] / (np.linalg.norm(m[z + k:z + k + l]) + 1e-9))
    z += d
    f = int(.06 * SR)
    r = np.linspace(0, 1, f)[:, None]
    y = x[s:z].copy()
    y[-f:] = y[-f:] * np.sqrt(1 - r) + x[s - f:s] * np.sqrt(r)
    return y, c, s / SR, z / SR


def main(entree, sortie):
    y, c, s, z = boucle(lire(entree))
    brut = ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-']
    m = subprocess.run(['ffmpeg', '-hide_banner', *brut, '-af', 'ebur128', '-f', 'null', '-'], input=y.astype('<f4').tobytes(), capture_output=True).stderr.decode()
    lufs = float(m.rsplit('I:', 1)[1].split('LUFS')[0])
    mp3 = subprocess.run(['ffmpeg', '-v', 'error', *brut, '-af', f'volume={-18 - lufs:.2f}dB,alimiter=limit=0.9:level=false', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '112k', '-f', 'mp3', '-'], input=y.astype('<f4').tobytes(), capture_output=True, check=True).stdout
    Path(sortie).write_bytes(mp3)
    print(f'{sortie} : {len(y) / SR:.1f} s (de {s:.2f} à {z:.2f}), ressemblance {c:.2f}, {lufs:.1f} LUFS à l\'origine')


if __name__ == '__main__':
    main(*sys.argv[1:3])
