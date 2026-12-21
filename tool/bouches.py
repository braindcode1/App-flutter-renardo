"""Pistes labiales de Renardeau : python3 tool/bouches.py  → assets/voix/bouches.json

Écoute une fois chaque enregistrement ElevenLabs (assets/voix/*.mp3) et note la bouche à lui donner, 20 fois par
seconde : un caractère base64 par image = ouverture (0 à 7) × 8 + forme (0 ronde « ou » … 7 étirée « i »). La scène
(jeux-src/bouche.js) relit la piste au rythme de la voix. À relancer après tout nouvel enregistrement. Demande numpy
et ffmpeg.
"""
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

VOIX = Path(__file__).resolve().parent.parent / 'assets/voix'
SR, PAS = 16000, 800                     # 20 images par seconde
SIGNES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'


def bandes(clip):
    """Volume (dB) et énergie par bande de chaque image."""
    brut = subprocess.run(['ffmpeg', '-v', 'error', '-i', VOIX / f'{clip}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(brut, '<f4')
    n = int(np.ceil(len(x) / PAS))
    x = np.pad(x, (112, 1024 + PAS))
    trames = np.lib.stride_tricks.sliding_window_view(x, 1024)[::PAS][:n] * np.hanning(1024)
    s = np.abs(np.fft.rfft(trames, axis=1)) ** 2
    f = np.fft.rfftfreq(1024, 1 / SR)
    e = lambda a, b: s[:, (f >= a) & (f < b)].sum(1) + 1e-7
    return np.stack([10 * np.log10(e(100, 7900)), e(200, 480), e(480, 1000), e(1000, 1700), e(1700, 3300), e(4200, 7900)], 1)


def piste(b, bas, haut):
    db, f1bas, f1haut, _, aigu, siffle = b.T
    fort = np.percentile(db, 92)
    volume = np.clip((db - fort + 26) / 24, 0, 1)
    ouverte = 10 * np.log10(f1haut / f1bas)            # « a » : premier formant haut ; « i », « ou » : bas
    ouverture = volume * np.interp(ouverte, [-12, 6], [.4, 1.05])
    forme = np.interp(10 * np.log10(aigu / (f1bas + f1haut)), [bas, haut], [0, 1])
    s = siffle > 1.2 * (f1bas + f1haut)                # s, ch, f : presque fermée, étirée
    ouverture = np.where(s, np.minimum(ouverture, .2), ouverture)
    forme = np.where(s, .75, forme)
    forme = np.where(volume < .1, .5, forme)
    forme = np.convolve(np.pad(forme, 1, mode='edge'), [.25, .5, .25], 'valid')
    o = np.clip(np.round(ouverture * 7), 0, 7).astype(int)
    k = np.clip(np.round(forme * 7), 0, 7).astype(int)
    return ''.join(SIGNES[v] for v in o * 8 + k)


def main():
    clips = sorted(json.loads((VOIX / 'index.json').read_text()))
    with ThreadPoolExecutor() as p:
        tout = dict(zip(clips, p.map(bandes, clips)))
    # les repères rond / étiré viennent de la voix elle-même, sur tous les enregistrements
    x = np.concatenate(list(tout.values()))
    x = x[x[:, 0] > np.percentile(x[:, 0], 40)]
    bas, haut = np.percentile(10 * np.log10(x[:, 4] / (x[:, 1] + x[:, 2])), [18, 86])
    pistes = {c: piste(b, bas, haut) for c, b in tout.items()}
    f = VOIX / 'bouches.json'
    f.write_text(json.dumps(pistes, separators=(',', ':')) + '\n')
    n = np.array([SIGNES.index(c) for p in pistes.values() for c in p])
    print(f'{len(pistes)} pistes, {len(n) / 20 / 60:.0f} min, {f.stat().st_size // 1024} Ko')
    print('ouvertures', np.bincount(n // 8, minlength=8).tolist(), 'formes', np.bincount(n % 8, minlength=8).tolist())


if __name__ == '__main__':
    main()
