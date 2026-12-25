"""Fabrique les sons de la trompette de Monsieur Poulpe et le ventre qui gargouille (synthèse, aucun droit à demander).
python3 tool/serie/sons/trompette_s06.py   → pouet, question, triste, merci, air, ventre (.mp3) dans ce dossier"""
import numpy as np, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); F = 44100; H = lambda n: 440 * 2 ** ((n - 69) / 12)
def note(n, d, wa=0, glis=0, v=1, vib=1):
    t = np.arange(int(d * F)) / F; u = t / d; f = H(n) * 2 ** ((glis * u + np.where(t < .05, (t - .05) * 9, 0) + .16 * vib * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .18) * 4, 0, 1)) / 12); p = 2 * np.pi * np.cumsum(f) / F
    env = np.clip(t / .025, 0, 1) * np.clip((d - t) / .06, 0, 1) * (.82 + .18 * np.exp(-t * 9)); ou = (.5 - .5 * np.cos(2 * np.pi * np.clip(u * 1.1, 0, 1))) if wa else 1; y = 0
    for k in range(1, 15):
        fc = 700 + 1500 * ou if wa else 1500 + 900 * env; y = y + np.sin(k * p) * k ** -.55 / (1 + (k * f / fc) ** 3.2)
    return y * env * v
def suite(L, tempo=1, queue=.35):
    o = np.zeros(int((sum(x[1] for x in L) * tempo + queue) * F)); a = 0
    for n, d, *r in L:
        if n: y = note(n, d * tempo * .94, *r); o[a:a + len(y)] += y
        a += int(d * tempo * F)
    return o
def ecrit(nom, y):
    for r, g in ((.043, .22), (.071, .16), (.113, .1)): k = int(r * F); z = np.zeros_like(y); z[k:] = y[:-k]; y = y + z * g
    y = y / np.abs(y).max() * .85; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(F), '-ac', '1', '-i', '-', '-b:a', '128k', f'{D}/{nom}_s06.mp3'], input=(y * 32767).astype('<i2').tobytes(), check=True); print(nom, round(len(y) / F, 2))
ecrit('pouet', suite([(64, .16), (69, .5, 1)])); ecrit('question', suite([(64, .15), (0, .04), (67, .15), (0, .04), (69, .45, 0, 3)])); ecrit('triste', suite([(64, .42, 1), (63, .42, 1), (62, .42, 1), (60, 1.15, 1, -.6)]))
ecrit('merci', suite([(69, .16), (72, .16), (76, .5), (74, .16), (76, .6)]))
A = [(69, .5), (72, .25), (74, .25), (76, .75), (74, .25), (72, .5), (74, .5), (69, 1), (67, .5), (69, .25), (72, .25), (74, .75), (76, .25), (79, .5), (76, .5), (74, 1), (76, .5), (79, .25), (81, .25), (79, .75), (76, .25), (74, .5), (72, .5), (69, .75), (67, .25), (69, .5), (72, .5), (69, 1.6)]
ecrit('air', suite(A, .62, .6))
r = np.random.default_rng(6); t = np.arange(int(1.9 * F)) / F; y = np.zeros_like(t)
for a, f, d in [(.05, 95, .3), (.3, 120, .25), (.48, 80, .4), (.8, 140, .18), (.95, 105, .35), (1.25, 75, .5)]:
    q = t - a; e = np.where((q > 0) & (q < d), np.sin(np.pi * np.clip(q / d, 0, 1)) ** 1.5, 0); p = 2 * np.pi * np.cumsum(f * (1 + .5 * np.clip(q / d, 0, 1) + .25 * np.sin(2 * np.pi * 17 * t))) / F; y += e * (np.sin(p) + .6 * np.sin(2 * p) + .35 * np.sin(3 * p + 1)) * (.7 + .3 * np.sin(2 * np.pi * 23 * t))
ecrit('ventre', y)
