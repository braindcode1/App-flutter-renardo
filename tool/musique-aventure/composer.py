#!/usr/bin/env python3
"""Compose les musiques originales de l'aventure (notes écrites à la main ci-dessous, instruments calculés). Aucun échantillon,
aucune mélodie existante. Usage : python3 composer.py [nom…] → assets/musique/aventure/<nom>.ogg (boucles sans coupure)."""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt
SR = 32000
RNG = np.random.default_rng(7)
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, '..', '..', 'assets', 'musique', 'aventure')
NOTES = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)

def hz(n):
    """'a4' → 440 ; 'f#3', 'eb5' acceptés."""
    k = NOTES[n[0]] + n.count('#') - n[1:].count('b'); return 440 * 2 ** ((k + 12 * (int(n[-1]) + 1) - 69) / 12)

def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d) * np.minimum(1, (n - np.arange(n)) / (0.01 * SR))
def filtre(x, f, genre='low', o=2): return sosfilt(butter(o, f, genre, fs=SR, output='sos'), x)

def corde(f, d):  # corde pincée
    p = int(SR / f); n = int(SR * max(d * 1.6, 0.5)); x = np.zeros(n); x[:p] = filtre(RNG.uniform(-1, 1, p), min(5200, SR / 2.3)); a = np.zeros(p + 2); a[0] = 1; a[p] = -0.4985; a[p + 1] = -0.4965
    return lfilter([1], a, x) * env(n, 0.002, 0.8) * 1.5
def marimba(f, d):
    n = int(SR * 0.7); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.22) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / 0.05) + 0.1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / 0.02)) * np.minimum(1, t / 0.002)
def flute(f, d):
    n = int(SR * (d + 0.12)); t = np.arange(n) / SR; v = f * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.35)); ph = 2 * np.pi * np.cumsum(v) / SR
    s = np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.09 * np.sin(3 * ph) + 0.035 * filtre(RNG.normal(size=n), [f, min(f * 3, 12000)], 'band')
    return s * np.minimum(1, t / 0.05) * np.minimum(1, (n - np.arange(n)) / (0.11 * SR)) * 0.62
def cuivre(f, d):
    n = int(SR * (d + 0.1)); t = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0008 * k)) / k ** (1.1 + 0.9 * np.exp(-t / 0.06)) for k in range(1, 9))
    return s * np.minimum(1, t / 0.03) * np.minimum(1, (n - np.arange(n)) / (0.09 * SR)) * 0.42
def chaud(f, d):  # nappe de cordes
    n = int(SR * (d + 0.5)); t = np.arange(n) / SR; s = sum(((f * k * t + p) % 1) * 2 - 1 for k, p in ((1, 0), (1.004, .3), (0.996, .7)))
    return filtre(s, min(1500, f * 5)) * np.minimum(1, t / 0.28) * np.minimum(1, (n - np.arange(n)) / (0.45 * SR)) * 0.2
def basse(f, d):
    n = int(SR * (d + 0.05)); t = np.arange(n) / SR; return np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t))) * np.minimum(1, t / 0.006) * np.exp(-t / 0.6) * np.minimum(1, (n - np.arange(n)) / (0.03 * SR)) * 0.75
def lead(f, d):
    n = int(SR * (d + 0.06)); t = np.arange(n) / SR; v = f * (1 + 0.004 * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t / 0.2)); p = np.cumsum(v) / SR; s = np.where((p % 1) < 0.32, 1., -1.) + 0.6 * np.where(((p * 1.003) % 1) < 0.5, 1., -1.)
    return filtre(s, 3800) * np.minimum(1, t / 0.008) * np.exp(-t / 0.9) * np.minimum(1, (n - np.arange(n)) / (0.04 * SR)) * 0.3
def grosse(*_):
    t = np.arange(int(SR * .28)) / SR; return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t / .03)))) * np.exp(-t / .1) * 1.1
def claire(*_):
    n = int(SR * .2); t = np.arange(n) / SR; return (filtre(RNG.normal(size=n), [900, 7500], 'band') * np.exp(-t / .055) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / .05)) * 0.6
def maraca(*_):
    n = int(SR * .07); t = np.arange(n) / SR; return filtre(RNG.normal(size=n), 6500, 'high') * np.exp(-t / .018) * np.minimum(1, t / .004) * 0.4
def bois(*_):
    t = np.arange(int(SR * .1)) / SR; return np.sin(2 * np.pi * 920 * t) * np.exp(-t / .02) * 0.5
def triangle(*_):
    t = np.arange(int(SR * .9)) / SR; return (np.sin(2 * np.pi * 4100 * t) + .5 * np.sin(2 * np.pi * 6370 * t)) * np.exp(-t / .3) * 0.12

class Morceau:
    def __init__(s, bpm, mesures, temps=4): s.b = 60 / bpm; s.n = int(SR * s.b * temps * mesures); s.temps = temps; s.g = np.zeros((s.n + SR * 4, 2)); s.e = np.zeros_like(s.g)
    def note(s, son, f, quand, duree, vol=0.5, pan=0.0, echo=0.25):
        x = son(f, duree * s.b) * vol; i = int(SR * quand * s.b) + int(RNG.uniform(0, 0.004) * SR); st = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1); s.g[i:i + len(x)] += st[:len(s.g) - i]; s.e[i:i + len(x)] += st[:len(s.g) - i] * echo
    def ligne(s, son, texte, debut=0, vol=0.5, pan=0.0, echo=0.25, legato=0.94):
        """'d5:1 e5:.5 -:2' : note:durée en temps ; '-' silence."""
        t = debut
        for m in texte.replace('|', ' ').split():
            n, d = m.split(':'); d = float(d)
            if n != '-': s.note(son, hz(n), t, d * legato, vol * RNG.uniform(.93, 1.05), pan, echo)
            t += d
        return t
    def rythme(s, son, motif, mesures, vol=0.5, pan=0.0, echo=0.08):
        """Un caractère par double croche : x fort, o doux, . rien."""
        for m in mesures:
            for i, c in enumerate(motif):
                if c in 'xo': s.note(son, 0, m * s.temps + i / 4, .25, vol * (1 if c == 'x' else .5), pan, echo)
    def finir(s, nom, boucle=True, niveau=0.13):
        t = np.arange(int(SR * 1.7)) / SR; rev = np.stack([filtre(RNG.normal(size=len(t)), [250, 6000], 'band') * np.exp(-t / .42) for _ in range(2)], 1); rev /= np.sqrt((rev ** 2).sum(0))
        x = s.g + np.stack([fftconvolve(s.e[:, k], rev[:, k])[:len(s.g)] for k in range(2)], 1) * 1.1
        if boucle: q = x[s.n:]; x = x[:s.n].copy(); x[:len(q)] += q[:len(x)]  # la fin résonne sur le début : aucune coupure
        x = np.stack([filtre(x[:, k], 35, 'high') for k in range(2)], 1); x *= niveau / np.sqrt((x ** 2).mean()); x = np.tanh(x * 1.15) / 1.15
        os.makedirs(SORTIE, exist_ok=True); p = os.path.join(SORTIE, nom + '.ogg')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libvorbis', '-q:a', '2.5', '-map_metadata', '-1', '-fflags', '+bitexact', p], input=(np.clip(x, -1, 1) * 32767).astype('<i2').tobytes(), check=True)
        print(nom, round(len(x) / SR, 1), 's', os.path.getsize(p) // 1000, 'ko', 'crête', round(float(np.abs(x).max()), 2))

ACC = {'G': 'g3 b3 d4', 'Em': 'e3 g3 b3', 'C': 'c3 e3 g3', 'D': 'd3 f#3 a3', 'Bm': 'b2 d3 f#3', 'Am': 'a2 c3 e3', 'A': 'a2 c#3 e3', 'F': 'f3 a3 c4', 'Bb': 'bb2 d3 f3', 'Gm': 'g2 bb2 d3', 'Cm': 'c3 eb3 g3', 'Ab': 'ab2 c3 eb3', 'Fm': 'f2 ab2 c3', 'G7': 'g2 b2 f3', 'E': 'e3 g#3 b3', 'B': 'b2 d#3 f#3'}
def haut(n, k=1): return n[:-1] + str(int(n[-1]) + k)

def foret():
    m = Morceau(94, 16); g = 'G Em C D G Bm C D Em C G D Em C D G'.split()
    for i, a in enumerate(g):
        n = ACC[a].split(); t = i * 4
        for x in n: m.note(chaud, hz(x), t, 4, .34, 0, .3)
        for j, k in enumerate([0, 1, 2, 1, 0, 2, 1, 2]): m.note(corde, hz(haut(n[k])), t + j / 2, .5, .3, .35 if j % 2 else -.35, .3)
        m.note(basse, hz(haut(n[0], -1)), t, 2, .42); m.note(basse, hz(haut(n[2], -1) if a != 'G' else 'd2'), t + 2, 1.6, .3)
    m.ligne(flute, 'b4:1.5 d5:.5 g5:1 f#5:1 | e5:2 g5:1 e5:1 | d5:1 e5:.5 d5:.5 c5:1 b4:1 | a4:3 -:1 | b4:1.5 d5:.5 g5:1 a5:1 | b5:1.5 a5:.5 f#5:1 d5:1 | e5:1 g5:.5 e5:.5 d5:1 c5:1 | d5:3 -:1', 0, .5, .1, .45)
    m.ligne(marimba, 'g5:.5 e5:.5 b4:1 e5:.5 g5:.5 b5:1 | a5:.5 g5:.5 e5:1 c5:.5 e5:.5 g5:1 | b5:1 g5:.5 d5:.5 b4:1 d5:1 | a5:.5 f#5:.5 d5:1 a4:2', 32, .42, -.2, .4)
    m.ligne(flute, 'e5:1 g5:1 b5:1.5 a5:.5 | g5:1 e5:1 c5:1 e5:1 | d5:1 f#5:1 a5:1 c6:1 | b5:2 g5:1 -:1', 48, .5, .1, .45)
    m.rythme(maraca, '..o...o...o...o.', range(4, 16), .4, .4); m.rythme(bois, 'o.......o..o....', range(8, 16), .3, -.4, .3); m.rythme(triangle, 'x...............', range(0, 16, 4), .5, .5, .5); m.finir('foret')

def monde():
    m = Morceau(118, 16); g = 'D A Bm G D A G A Bm G D A G Em A D'.split()
    for i, a in enumerate(g):
        n = ACC[a].split(); t = i * 4
        for x in n: m.note(chaud, hz(haut(x)), t, 4, .26, 0, .3)
        for j in range(8):
            for x in n: m.note(corde, hz(haut(x)), t + j / 2 + (.02 if j % 2 else 0), .3, .17 if j % 2 else .24, .3, .2)
        r = haut(n[0], -1)
        for q, d in ((0, 1), (1.5, .5), (2, 1), (3, .5), (3.5, .5)): m.note(basse, hz(r if q != 3 else haut(n[2], -1)), t + q, d, .46)
    m.ligne(cuivre, 'd5:1 f#5:.5 a5:1.5 f#5:.5 e5:.5 | e5:1 c#5:.5 e5:.5 a5:2 | b5:1 a5:.5 f#5:.5 d5:1 f#5:1 | g5:1.5 f#5:.5 e5:2 | d5:1 f#5:.5 a5:1.5 b5:.5 a5:.5 | a5:1 g5:.5 e5:.5 c#5:2 | b4:.5 d5:.5 g5:1 b5:1 a5:.5 g5:.5 | a5:3 -:1', 0, .36, 0, .4)
    m.ligne(flute, 'f#5:1 d5:.5 f#5:.5 b5:2 | b5:.5 a5:.5 g5:1 d5:2 | a5:1 f#5:.5 d5:.5 a5:1 d6:1 | c#6:1.5 b5:.5 a5:2 | b5:1 g5:.5 d5:.5 g5:1 b5:1 | g5:1 e5:.5 b4:.5 e5:1 g5:1 | a5:.5 b5:.5 c#6:1 e6:1 c#6:1 | d6:2 a5:1 -:1', 32, .5, .15, .4)
    m.ligne(marimba, ' '.join('d6:.5 a5:.5 f#5:.5 a5:.5 -:2 |' for _ in range(2)) + ' -:8 ' + ' '.join('b5:.5 f#5:.5 d5:.5 f#5:.5 -:2 |' for _ in range(2)), 32, .2, -.5, .4)
    m.rythme(grosse, 'x.....x.x.......', range(16), .5); m.rythme(claire, '....x.......x..o', range(16), .3, .1); m.rythme(maraca, 'x.o.x.o.x.o.x.oo', range(16), .4, .4); m.finir('monde')

def course():
    m = Morceau(156, 24); g = 'Em C G D Em C D D Em C G D Am C D D G D Em C G D C D'.split()
    for i, a in enumerate(g):
        n = ACC[a].split(); t = i * 4; r = haut(n[0], -1)
        for q in range(8): m.note(basse, hz(r if q % 4 != 3 else haut(r)), t + q / 2, .42, .5)
        for q in (0, .75, 1.5, 2.5, 3.25):
            for x in n: m.note(corde, hz(haut(x)), t + q, .3, .22, .4, .15)
        for x in n: m.note(chaud, hz(haut(x)), t, 4, .2, -.3, .25)
    A = 'e5:.5 g5:.5 b5:1 a5:.5 g5:.5 e5:1 | g5:.5 e5:.5 c5:1 e5:.5 g5:.5 a5:1 | b5:1 d6:.5 b5:.5 g5:1 d5:1 | a5:1.5 f#5:.5 d5:1 f#5:1 '
    m.ligne(lead, A + '| e5:.5 g5:.5 b5:1 a5:.5 g5:.5 e5:1 | c5:.5 e5:.5 g5:1 a5:1 g5:.5 a5:.5 | b5:.5 a5:.5 f#5:.5 a5:.5 d6:1 a5:1 | f#5:.5 a5:.5 d6:.5 e6:.5 f#6:1 -:1', 0, .42, .05, .22)
    m.ligne(cuivre, A + '| c5:1 e5:.5 a5:1 g5:.5 e5:1 | e5:1 g5:.5 c6:1 b5:.5 g5:1 | a5:.5 a5:.5 f#5:.5 d5:.5 a5:1 b5:1 | d6:1.5 c6:.5 b5:1 a5:1', 32, .36, -.05, .3)
    m.ligne(lead, 'g5:1 b5:.5 d6:1.5 b5:1 | a5:1 f#5:.5 a5:1.5 d5:1 | g5:1 b5:.5 e6:1.5 b5:1 | c6:1 b5:.5 a5:1.5 g5:1 | d6:.5 b5:.5 g5:.5 b5:.5 d6:1 g6:1 | f#6:1 d6:.5 a5:.5 f#5:1 a5:1 | g5:.5 a5:.5 c6:1 e6:1 d6:.5 c6:.5 | d6:2 a5:.5 b5:.5 d6:1', 64, .42, .05, .25)
    m.rythme(grosse, 'x...x...x...x.x.', range(24), .55); m.rythme(claire, '....x.......x...', range(24), .42, .05); m.rythme(claire, '........x.x.xxxx', (7, 15, 23), .28, .05); m.rythme(maraca, 'o.x.o.x.o.x.o.x.', range(24), .5, .4); m.rythme(bois, '..x..x....x..x..', range(16, 24), .25, -.5, .2); m.finir('course', niveau=.14)

def roi():
    m = Morceau(124, 16); g = 'Cm Cm Ab G7 Cm Fm G7 Cm Fm Cm Ab G7 Cm Ab G7 Cm'.split()
    for i, a in enumerate(g):
        n = ACC[a].split(); t = i * 4; r = haut(n[0], -1) if int(n[0][-1]) > 2 else n[0]
        for q, x in ((0, r), (1, haut(n[2], 0)), (2, r), (3, haut(n[1], 0))): m.note(corde, hz(x), t + q, .4, .75, -.2, .3); m.note(basse, hz(r), t + q, .3, .25)
        for x in n: m.note(chaud, hz(x), t, 4, .24, .2, .35)
    m.ligne(corde, 'c5:.5 -:.5 eb5:.5 -:.5 g5:.5 eb5:.5 c5:1 | b4:.5 -:.5 d5:.5 -:.5 g4:1 -:1 | c5:.5 eb5:.5 ab5:1 g5:.5 eb5:.5 c5:1 | d5:.5 f5:.5 b4:1 g4:1 -:1 | g5:.5 -:.5 eb5:.5 -:.5 c5:.5 eb5:.5 g5:1 | ab5:.5 f5:.5 c5:1 ab4:1 c5:1 | b4:.5 d5:.5 f5:1 ab5:.5 f5:.5 d5:1 | c5:1 g4:1 c4:1 -:1', 0, .8, .2, .4)
    m.ligne(cuivre, 'c4:1.5 eb4:.5 f4:2 | eb4:1.5 d4:.5 c4:2 | ab4:1 g4:1 eb4:1 c4:1 | d4:3 -:1 | c4:1.5 eb4:.5 g4:2 | ab4:1.5 g4:.5 eb4:2 | d4:1 f4:1 b4:1 d5:1 | c5:2 -:2', 32, .5, 0, .4)
    m.rythme(bois, 'x...o...x...o.o.', range(16), .5, .3, .3); m.rythme(grosse, 'x.......x.......', range(16), .6); m.rythme(claire, '............o.oo', range(1, 16, 2), .3); m.finir('roi')

def invincible():
    m = Morceau(172, 8); g = 'C F G C F G E Am'.split()
    for i, a in enumerate(g):
        n = ACC[a].split(); t = i * 4
        for q in range(8): m.note(basse, hz(haut(n[0], -1) if q % 2 == 0 else n[0]), t + q / 2, .4, .45)
        for q in range(16): m.note(marimba, hz(haut(n[[0, 1, 2, 1][q % 4]], 2 if q % 8 > 3 else 1)), t + q / 4, .2, .26, .6 * (-1) ** q, .3)
    m.ligne(lead, 'g5:.5 c6:.5 e6:1 d6:.5 c6:.5 g5:1 | a5:.5 c6:.5 f6:1 e6:.5 c6:.5 a5:1 | b5:.5 d6:.5 g6:1 f6:.5 d6:.5 b5:1 | c6:.5 e6:.5 g6:1 e6:1 c6:1 | a5:.5 c6:.5 f6:1 c6:1 a5:1 | b5:.5 d6:.5 g6:1 d6:1 b5:1 | e6:.5 d6:.5 b5:.5 g#5:.5 b5:1 e6:1 | a5:1 c6:1 e6:.5 d6:.5 b5:1', 0, .42, 0, .25)
    m.rythme(grosse, 'x...x...x...x...', range(8), .5); m.rythme(claire, '....x.......x.x.', range(8), .35); m.rythme(maraca, 'xoxoxoxoxoxoxoxo', range(8), .4, .4); m.finir('invincible')

def conte():
    # une valse lente, un peu nostalgique : accordéon, piano jouet et contrebasse
    m = Morceau(138, 32, 3); g = 'Am Am E E Am Am Dm Dm G G C C F F E E Am Am E E F F C C Dm Am E Am Dm E Am Am'.split(); A = dict(ACC, Dm='d3 f3 a3')
    def accordeon(f, d):
        n = int(SR * (d + .06)); t = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f * r * k * t) / k ** 1.05 for r in (1, 1.006, .995) for k in (1, 2, 3, 4, 5, 6)); return s * np.minimum(1, t / .05) * np.minimum(1, (n - np.arange(n)) / (.06 * SR)) * (1 + .05 * np.sin(2 * np.pi * 5 * t)) * .1
    def jouet(f, d):
        n = int(SR * .9); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .12) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .04)) * np.exp(-t / .28) * np.minimum(1, t / .002) * .6
    for i, a in enumerate(g):
        n = A[a].split(); t = i * 3; m.note(basse, hz(haut(n[0], -1) if int(n[0][-1]) > 2 else n[0]), t, 1.2, .4)
        for q in (1, 2):
            for x in n: m.note(accordeon, hz(haut(x)), t + q, .55, .26, -.25, .2)
    m.ligne(jouet, 'e5:1 a5:1 c6:1 | b5:1.5 a5:.5 e5:1 | g#5:1 b5:1 e6:1 | d6:1.5 c6:.5 b5:1 | c6:1 a5:1 e5:1 | f5:.5 e5:.5 c5:2 | d5:1 f5:1 a5:1 | c6:1.5 b5:.5 a5:1 | b5:1 g5:1 d5:1 | f5:.5 e5:.5 d5:2 | e5:1 g5:1 c6:1 | e6:3 | f6:1 e6:.5 d6:.5 c6:1 | a5:2 c6:1 | b5:1 g#5:1 e5:1 | e5:2 -:1', 0, .5, .25, .45)
    m.ligne(accordeon, 'a4:2 c5:1 | e5:3 | d5:1 c5:1 b4:1 | g#4:2 b4:1 | c5:2 f5:1 | a5:2 g5:1 | g5:1 e5:1 c5:1 | e5:3 | f5:1.5 e5:.5 d5:1 | c5:2 e5:1 | d5:1 b4:1 g#4:1 | a4:2 e5:1 | f5:1 a5:1 d6:1 | b5:1 g#5:1 e5:1 | a5:3 | -:3', 48, .85, .05, .45)
    m.ligne(jouet, 'a5:.5 e5:.5 c5:.5 e5:.5 a5:1 | -:3 | b5:.5 g#5:.5 e5:.5 g#5:.5 b5:1 | -:3 | c6:.5 a5:.5 f5:.5 a5:.5 c6:1 | -:3 | c6:.5 g5:.5 e5:.5 g5:.5 c6:1 | -:3', 48, .28, .5, .5); m.finir('conte', niveau=.11)

def victoire():
    m = Morceau(132, 3); m.ligne(cuivre, 'd5:.33 d5:.33 d5:.34 g5:1 d5:.5 g5:.5 b5:1 a5:.5 b5:.5 d6:3', 0, .5, -.1, .4); m.ligne(cuivre, 'b4:.33 b4:.33 b4:.34 d5:1 b4:.5 d5:.5 g5:1 f#5:.5 g5:.5 b5:3', 0, .36, .2, .4)
    for q, a in ((0, 'G'), (1, 'G'), (3, 'C'), (4, 'D'), (5, 'G')):
        for x in ACC[a].split(): m.note(chaud, hz(haut(x)), q, 1 if q < 5 else 3, .3, 0, .3)
        m.note(basse, hz(haut(ACC[a].split()[0], -1)), q, 1, .5); m.note(grosse, 0, q, 1, .5)
    m.ligne(marimba, 'g5:.25 b5:.25 d6:.25 g6:.25 b5:.25 d6:.25 g6:.25 b6:.25', 5, .3, .3, .5); m.finir('victoire', boucle=False)

TOUS = dict(foret=foret, monde=monde, course=course, roi=roi, invincible=invincible, victoire=victoire, conte=conte)
if __name__ == '__main__':
    for n in sys.argv[1:] or TOUS: RNG = np.random.default_rng(7); TOUS[n]()
