"""Les illustrations et les instants de chaque scène, pris dans les vidéos de leçons déjà faites.

  python3 tool/livres/extraire.py <videos> <voix> <sortie> [k/n]

<videos> : NN.mp4 ; <voix> : dossiers de rechange NN/voix (leçons 201 à 399, branches claude/lecons-video-201-300 et 301-400).
Chaque voix scene-K.mp3 est retrouvée dans la bande-son (corrélation), puis l'image est prise avant la première étiquette."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).parents[1] / 'lecon-video'
F = 4000


def son(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-vn', '-ac', '1', '-ar', str(F), '-f', 's16le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768


def ou(grand, G, n, petit, apres):
    c = np.fft.irfft(G * np.conj(np.fft.rfft(petit, n)), n)[:max(1, len(grand) - len(petit) // 2)]
    a = int(apres * F)
    i = a + int(np.argmax(c[a:])) if a < len(c) else len(c) - 1
    return i / F


def dossier(n, voix):
    for d in (ICI / str(n), Path(voix) / str(n)):
        f = d / 'storyboard.json'
        if f.exists() and all((d / 'voix' / f"{s['clip']}.mp3").exists() for s in json.loads(f.read_text())['scenes']):
            return d


def lecon(n, videos, voix, sortie):
    d, v, o = dossier(n, voix), Path(videos) / f'{n}.mp4', Path(sortie) / str(n)
    if d is None or not v.exists() or (o / 'scenes.json').exists():
        return
    o.mkdir(parents=True, exist_ok=True)
    sb, g = json.loads((d / 'storyboard.json').read_text()), son(v)
    k = 1 << (len(g) * 2 - 1).bit_length()
    G, t, out = np.fft.rfft(g, k), 0.0, []
    for s in sb['scenes']:
        x = son(d / 'voix' / f"{s['clip']}.mp3")
        t0 = ou(g, G, k, x, max(0, t - .3))
        out.append([round(t0, 2), round(len(x) / F, 2)])
        t = t0 + len(x) / F
    (o / 'scenes.json').write_text(json.dumps({'dossier': str(d), 'temps': out, 'total': round(len(g) / F, 2)}))
    for i, (a, l) in enumerate(out):
        q = a + l - .1 if i == len(out) - 1 else a + .05  # la dernière scène est un récapitulatif : on la prend remplie
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{q:.2f}', '-i', str(v), '-frames:v', '1', '-vf', 'crop=500:340:54:91', '-q:v', '2', str(o / f'{i + 1}.jpg')], check=True)


if __name__ == '__main__':
    videos, voix, sortie, part = sys.argv[1:4] + [sys.argv[4] if len(sys.argv) > 4 else '0/1']
    k, n = map(int, part.split('/'))
    for v in sorted(Path(videos).glob('*.mp4'), key=lambda p: int(p.stem))[k::n]:
        lecon(int(v.stem), videos, voix, sortie)
