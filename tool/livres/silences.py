"""Découpe un enregistrement de mots très courts, que la reconnaissance vocale entend mal : `python3 silences.py <lot> <mp3> [couper]`.

On garde la suite de silences qui est la plus longue et qui donne à chaque morceau une durée proche de celle de son texte."""
import json, re, subprocess, sys
from pathlib import Path

V = Path(__file__).parent / 'voix'


def attendu(t):
    m = [x for x in re.split(r'[,.…!?;:]+\s*', t) if x.strip()]
    return sum(.28 + .055 * len(x) for x in m) + .22 * (len(m) - 1)


def couper(n, f, ecrire):
    q = json.loads((V / 'lots.json').read_text())[n]
    e = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-38dB:d=0.1', '-f', 'null', '-'], capture_output=True, text=True).stderr
    h, m, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e).groups()
    d = int(h) * 3600 + int(m) * 60 + float(s)
    sil = [(float(a), float(b)) for a, b in zip(re.findall(r'silence_start: ([-\d.]+)', e), re.findall(r'silence_end: ([\d.]+)', e))]
    sil = [(0, 0)] * (not sil or sil[0][0] > .05) + sil + [(d, d)] * (not sil or sil[-1][1] < d - .05)
    ex = [attendu(t) for _, t in q]
    k = sum(sil[i + 1][0] - sil[i][1] for i in range(len(sil) - 1)) / sum(ex)
    INF = 1e9
    c = [[INF] * len(sil) for _ in range(len(q) + 1)]
    p = [[0] * len(sil) for _ in range(len(q) + 1)]
    c[0][0] = 0
    for i in range(1, len(q) + 1):
        for j in range(i, len(sil)):
            for g in range(max(i - 1, j - 14), j):
                if c[i - 1][g] < INF:
                    x = c[i - 1][g] + ((sil[j][0] - sil[g][1]) / ex[i - 1] - 1.1) ** 2 * 3 - 6 * min(sil[j][1] - sil[j][0], 1.1)
                    if x < c[i][j]:
                        c[i][j], p[i][j] = x, g
    j, b = len(sil) - 1, []
    for i in range(len(q), 0, -1):
        g = p[i][j]
        b.append((sil[g][1], sil[j][0], sil[j][1] - sil[j][0], [round(y - x, 2) for x, y in sil[g + 1:j]]))
        j = g
    b.reverse()
    for (nom, t), (x, y, s, dd), a in zip(q, b, ex):
        doute = '?' if s < max([.4, *dd]) or not .6 < (y - x) / a < 1.7 else ' '
        print(f'{doute} {nom:16} {x:7.2f} {y - x:5.2f}s attendu {a:4.2f} puis {s:.2f}  dedans {dd}  {t[:40]}')
        if ecrire:
            o = V / f'{nom}.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0, x - .06):.3f}', '-to', f'{min(d, y + .12):.3f}', '-i', f, '-af', 'loudnorm=I=-17:TP=-1.5,afade=t=in:d=0.02', '-ac', '1', '-ar', '44100', '-b:a', '64k', str(o)], check=True)


if __name__ == '__main__':
    couper(int(sys.argv[1]), sys.argv[2], len(sys.argv) > 3)
