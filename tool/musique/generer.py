"""Fabrique les sons des jeux et des cours de musique : notes d'instruments, karaoké, boucles et exemples.
python3 tool/musique/generer.py        (fluidsynth, fluid-soundfont-gm, ffmpeg et numpy)
Instruments : banque FluidR3 GM de Frank Wen (licence MIT, voir assets/musique/LICENCE-SONS.txt).
Airs : traditionnels ou du domaine public ; « La chanson de la forêt » est originale. Aucune voix.
"""
import json
import re
import struct
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

R = Path(__file__).resolve().parents[2] / 'assets/musique'
SF, HZ, TPQ = '/usr/share/sounds/sf2/FluidR3_GM.sf2', 44100, 480
SOL = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
BATTERIE = {'grosse-caisse': 36, 'caisse-claire': 38, 'charleston': 42, 'charleston-ouvert': 46, 'tom-grave': 45, 'tom-aigu': 50, 'cymbale': 49, 'baguettes': 37}


def h(n):
    m = re.fullmatch(r'([A-G])([#b]?)(\d)', n)
    return SOL[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)


def var(n):
    o = [n & 127]
    while n := n >> 7:
        o.append(n & 127 | 128)
    return bytes(reversed(o))


def rendre(notes, tempo, programmes, duree, gain=.6):
    """notes : (temps, durée, canal, hauteur, force) en temps de la mesure ; rend un tableau stéréo de `duree` secondes."""
    ev = [(0, 0, b'\xff\x51\x03' + int(6e7 / tempo).to_bytes(3, 'big'))]
    ev += [(0, 1, bytes([0xC0 | c, p])) for c, p in programmes.items()]
    for t, d, c, n, f in notes:
        ev += [(round(t * TPQ), 3, bytes([0x90 | c, n, f])), (round((t + d) * TPQ) - 2, 2, bytes([0x80 | c, n, 0]))]
    ev.sort(key=lambda e: e[:2])
    piste, avant = b'', 0
    for t, _, o in ev:
        piste += var(t - avant) + o
        avant = t
    piste += b'\x00\xff\x2f\x00'
    with tempfile.TemporaryDirectory() as d:
        Path(d, 'a.mid').write_bytes(b'MThd' + struct.pack('>IHHH', 6, 0, 1, TPQ) + b'MTrk' + struct.pack('>I', len(piste)) + piste)
        subprocess.run(['fluidsynth', '-niq', '-g', str(gain), '-r', str(HZ), '-T', 'raw', '-O', 's16', '-F', f'{d}/a.raw', SF, f'{d}/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        s = np.fromfile(f'{d}/a.raw', '<i2').reshape(-1, 2) / 32768
    n = round(duree * HZ)
    return np.pad(s, ((0, max(0, n - len(s))), (0, 0)))[:n]


def ecrire(nom, s, fondu=.08, crete=.8, debit='96k', mono=False):
    s = s * (crete / max(1e-6, np.abs(s).max()))
    if fondu:
        k = round(fondu * HZ)
        s[-k:] *= np.linspace(1, 0, k)[:, None]
    f = R / nom
    f.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(HZ), '-ac', '2', '-i', '-', *(['-ac', '1'] if mono else []), '-map_metadata', '-1', '-b:a', debit, str(f)], input=s.astype('<f4').tobytes(), check=True)


# --- notes des instruments à jouer -------------------------------------------------------------
GAMME = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
CHROMA = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
ACCORDS = {'do': 'C3 E3 G3 C4 E4', 'ré': 'D3 A3 D4 F#4', 'mi mineur': 'E2 B2 E3 G3 B3 E4', 'fa': 'F2 C3 F3 A3 C4 F4', 'sol': 'G2 B2 D3 G3 B3 G4', 'la mineur': 'A2 E3 A3 C4 E4'}
FR = dict(zip(GAMME, ['do', 're', 'mi', 'fa', 'sol', 'la', 'si']))


def nom_note(n):
    return FR[n[0]] + ('-diese' if '#' in n else '') + n[-1]


def instruments():
    j = []
    for n in [f'{c}4' for c in CHROMA] + ['C5']:
        j.append((f'instruments/piano-{nom_note(n)}', [(0, 2, 0, h(n), 100)], 0, 1.8))
    for n in [f'{c}5' for c in GAMME] + ['C6', 'D6']:
        j.append((f'instruments/flute-{nom_note(n)}', [(0, 1.2, 0, h(n), 95)], 74, 1.0))
    for n in [f'{c}5' for c in GAMME] + ['C6']:
        j.append((f'instruments/xylophone-{nom_note(n)}', [(0, 1, 0, h(n), 110)], 13, .8))
    for i, n in enumerate(['E2', 'A2', 'D3', 'G3', 'B3', 'E4']):
        j.append((f'instruments/guitare-corde-{6 - i}', [(0, 3, 0, h(n), 105)], 24, 2.2))
    for a, ns in ACCORDS.items():
        j.append((f"instruments/guitare-accord-{a.replace(' ', '-').replace('é', 'e')}", [(i * .03, 3, 0, h(n), 95) for i, n in enumerate(ns.split())], 24, 2.4))
    for b, n in BATTERIE.items():
        j.append((f'instruments/batterie-{b}', [(0, 1, 9, n, 110)], None, 1.8 if b in ('cymbale', 'charleston-ouvert') else .6))
    return j


# --- instruments à reconnaître : la même courte phrase pour tous ------------------------------------
QUI = {'piano': (0, 4), 'violon': (40, 5), 'violoncelle': (42, 3), 'harpe': (46, 4), 'guitare': (24, 4), 'trompette': (56, 4), 'trombone': (57, 3), 'tuba': (58, 2), 'flute-traversiere': (73, 5), 'clarinette': (71, 4),
       'hautbois': (68, 5), 'saxophone': (65, 4), 'accordeon': (21, 4), 'orgue': (19, 4), 'xylophone': (13, 5), 'timbales': (47, 2),
       'sitar': (104, 4), 'banjo': (105, 4), 'koto': (107, 4), 'kalimba': (108, 5), 'cornemuse': (109, 4), 'steel-drum': (114, 4), 'shamisen': (106, 4), 'flute-de-pan': (75, 5)}


def reconnaitre():
    air = [('C', 0, .75), ('E', 1, .75), ('G', 2, .75), ('E', 3, .5), ('C', 3.5, 1.6)]
    return [(f'qui-joue/{k}', [(t, d, 0, h(f'{n}{o}'), 100) for n, t, d in air], p, 3.4) for k, (p, o) in QUI.items()]


# --- karaoké : syllabe/note/durée ; « - » relie les syllabes d'un mot, « = » garde le trait d'union ------------------------------
AIRS = {
    'frere-jacques': ('Frère Jacques', 100, 4, 'traditionnel', 'CP', ['Frè-/C4/1 re/D4/1 Jac-/E4/1 ques,/C4/1'] * 2 + ['Dor-/E4/1 mez=/F4/1 vous ?/G4/2'] * 2 + ['Son-/G4/.5 nez/A4/.5 les/G4/.5 ma-/F4/.5 ti-/E4/1 nes !/C4/1'] * 2 + ['Ding,/C4/1 daing,/G3/1 dong !/C4/2'] * 2, ['C'] * 8),
    'au-clair-de-la-lune': ('Au clair de la lune', 104, 4, 'traditionnel', 'CP', [
        'Au/C4/1 clair/C4/1 de/C4/1 la/D4/1 lu-/E4/2 ne,/D4/2', 'Mon/C4/1 a-/E4/1 mi/D4/1 Pier-/D4/1 rot,/C4/4', 'Prê-/C4/1 te=/C4/1 moi/C4/1 ta/D4/1 plu-/E4/2 me,/D4/2', 'Pour/C4/1 é-/E4/1 crire/D4/1 un/D4/1 mot./C4/4',
        'Ma/D4/1 chan-/D4/1 delle/D4/1 est/D4/1 mor-/A3/2 te,/A3/2', "Je/D4/1 n'ai/C4/1 plus/B3/1 de/A3/1 feu./G3/4", 'Ou-/C4/1 vre=/C4/1 moi/C4/1 ta/D4/1 por-/E4/2 te,/D4/2', "Pour/C4/1 l'a-/E4/1 mour/D4/1 de/D4/1 Dieu./C4/4"], 'C G C C C G C C G D G G C G C C'.split()),
    'ah-vous-dirai-je-maman': ('Ah ! vous dirai-je, maman', 104, 4, 'traditionnel', 'CP', [
        'Ah !/C4/1 vous/C4/1 di-/G4/1 rai=/G4/1 je,/A4/1 ma-/A4/1 man,/G4/2', 'Ce/F4/1 qui/F4/1 cau-/E4/1 se/E4/1 mon/D4/1 tour-/D4/1 ment ?/C4/2', 'Pa-/G4/1 pa/G4/1 veut/F4/1 que/F4/1 je/E4/1 rai-/E4/1 sonne/D4/2', 'Comme/G4/1 u-/G4/1 ne/F4/1 gran-/F4/1 de/E4/1 per-/E4/1 sonne./D4/2',
        'Moi,/C4/1 je/C4/1 dis/G4/1 que/G4/1 les/A4/1 bon-/A4/1 bons/G4/2', 'Va-/F4/1 lent/F4/1 mieux/E4/1 que/E4/1 la/D4/1 rai-/D4/1 son./C4/2'], 'C/F,C F/C,G/C C/F,C/G C/F,C/G C/F,C F/C,G/C'),
    'sur-le-pont-d-avignon': ("Sur le pont d'Avignon", 112, 4, 'traditionnel', 'CE1', [
        "Sur/C4/1 le/C4/1 pont/C4/2", "d'A-/D4/1 vi-/D4/1 gnon,/D4/2", "L'on/E4/1 y/F4/1 dan-/G4/1 se,/C4/1", "l'on/B3/1 y/C4/1 dan-/D4/1 se,/G3/1", 'Sur/C4/1 le/C4/1 pont/C4/2', "d'A-/D4/1 vi-/D4/1 gnon,/D4/2", "L'on/E4/1 y/F4/1 dan-/G4/1 se/C4/1", 'tous/D4/1 en/B3/1 rond./C4/2'], 'C G C G C G C G/C'),
    'alouette': ('Alouette', 104, 4, 'traditionnel', 'CE1', [
        'A-/F4/1.5 lou-/G4/.5 et-/A4/1 te,/A4/1', 'gen-/G4/.5 tille/F4/.5 a-/G4/.5 lou-/A4/.5 et-/F4/1 te,/C4/1', 'A-/F4/1.5 lou-/G4/.5 et-/A4/1 te,/A4/1', 'je/G4/.5 te/F4/.5 plu-/G4/.5 me-/A4/.5 rai !/F4/2'], ['F', 'C/F', 'F', 'C/F']),
    'ode-a-la-joie': ("L'Ode à la joie (à jouer ou à fredonner)", 108, 4, 'Ludwig van Beethoven, domaine public', 'CM1', [
        'la/E4/1 la/E4/1 la/F4/1 la/G4/1', 'la/G4/1 la/F4/1 la/E4/1 la/D4/1', 'la/C4/1 la/C4/1 la/D4/1 la/E4/1', 'la/E4/1.5 la/D4/.5 la/D4/2', 'la/E4/1 la/E4/1 la/F4/1 la/G4/1', 'la/G4/1 la/F4/1 la/E4/1 la/D4/1', 'la/C4/1 la/C4/1 la/D4/1 la/E4/1', 'la/D4/1.5 la/C4/.5 la/C4/2'], 'C G C G C G C G/C'),
    'la-chanson-de-la-foret': ('La chanson de la forêt', 108, 4, 'air et paroles originaux des Ateliers de Renardeau', 'CP', [
        'Dans/G4/1 la/E4/1 fo-/G4/1 rêt,/C5/1', "j'en-/A4/1 tends/G4/1 le/F4/1 vent,/E4/1", 'Il/D4/1 chan-/E4/1 te/F4/1 dou-/G4/1 ce-/A4/1 ment,/G4/3', 'Et/G4/1 les/E4/1 oi-/G4/1 seaux,/C5/1', 'en/A4/1 vol-/G4/1 ti-/F4/1 geant,/E4/1', 'Chan-/D4/1 tent/E4/1 le/F4/1 prin-/D4/1 temps !/C4/4'], 'C F G F/C C F G C'),
}
TRIADES = {'C': 'C3 E3 G3', 'F': 'F3 A3 C4', 'G': 'G3 B3 D4', 'D': 'D3 F#3 A3', 'Am': 'A3 C4 E4', 'E': 'E3 G#3 B3', 'Dm': 'D3 F3 A3'}


def mesures(a):
    if isinstance(a, list):
        return a
    return a.replace(',', ' ').split()


def accompagner(chords, debut, fin_guitare=1):
    o, temps = [], 4
    for i, m in enumerate(chords):
        t0, parts = debut + 4 * i, m.split('/')
        for k in range(temps):
            c = parts[k * len(parts) // temps]
            tri = [h(n) for n in TRIADES[c].split()]
            if k % 2 == 0:
                o.append((t0 + k, 1.8, 2, (tri[0] - 12 if k == 0 or len(parts) > 1 else tri[2] - 24), 80))
            else:
                o += [(t0 + k + j * .02, .8, 1, n, 62) for j, n in enumerate(tri)]
            o += [(t0 + k, .4, 9, 42, 45)] + ([(t0 + k, .5, 9, 36, 70)] if k % 2 == 0 else [(t0 + k, .5, 9, 37, 60)])
    return o


def karaoke(cle):
    titre, tempo, temps, origine, classe, lignes, acc = AIRS[cle]
    t, intro, syl, notes = 4, 4, [], [(k, .3, 9, 37, 90) for k in range(4)]
    for i, l in enumerate(lignes):
        for s in re.findall(r'([^/]+)/([A-G]#?\d)/([\d.]+)(?: |$)', l):
            d = float(s[2])
            mot = s[0]
            syl.append({'debut': round(t * 60 / tempo, 3), 'duree': round(d * 60 / tempo, 3), 'texte': mot.rstrip('-').replace('=', '-'), 'lie': mot.endswith(('-', '=')), 'note': nom_note(s[1]), 'ligne': i})
            notes.append((t, d * .95, 0, h(s[1]) + 12, 78))
            t += d
    ch = mesures(acc)
    assert (t - intro) == 4 * len(ch), (cle, t - intro, 4 * len(ch))
    duree = (t + 2) * 60 / tempo
    base = accompagner(ch, intro) + [(t, 2, 1, h(n), 60) for n in TRIADES[ch[-1].split('/')[-1]].split()]
    pr = {0: 74, 1: 24, 2: 32}
    ecrire(f'karaoke/{cle}.mp3', rendre(notes + base, tempo, pr, duree), .6)
    ecrire(f'karaoke/{cle}-sans-melodie.mp3', rendre([n for n in notes if n[2] != 0] + base, tempo, pr, duree), .6)
    return {'id': cle, 'titre': titre, 'origine': origine, 'classe': classe, 'tempo': tempo, 'duree': round(duree, 3), 'fichier': f'karaoke/{cle}.mp3', 'sans_melodie': f'karaoke/{cle}-sans-melodie.mp3', 'syllabes': syl}


# --- boucles du studio : 4 mesures à 100, toutes sur do, la mineur, fa, sol : elles se superposent ------
SUITE = ['C', 'Am', 'F', 'G']


def boucles():
    B = {}
    g = lambda *l: [(4 * m + t, .4, 9, n, f) for m in range(4) for t, n, f in l]
    B['batterie-1'] = ({}, g(*[(t, 36, 105) for t in (0, 2)], *[(t, 38, 95) for t in (1, 3)], *[(t / 2, 42, 60) for t in range(8)]))
    B['batterie-2'] = ({}, g(*[(t, 36, 110) for t in range(4)], *[(t + .5, 46, 60) for t in range(4)], (1, 39, 90), (3, 39, 90)))
    B['batterie-3'] = ({}, g((0, 36, 105), (1.5, 36, 95), (3, 38, 95), (1, 38, 95), *[(t / 2, 70, 55) for t in range(8)], (2.5, 63, 80), (3.5, 63, 80)))
    f = [h(n) - 12 for n in ('C3', 'A2', 'F2', 'G2')]
    f = [x if x >= 28 else x + 12 for x in f]
    B['basse-1'] = ({0: 33}, [(4 * m + t, .9, 0, f[m], 95) for m in range(4) for t in range(4)])
    B['basse-2'] = ({0: 33}, [(4 * m + t, d, 0, f[m] + p, 95) for m in range(4) for t, d, p in ((0, 1.4, 0), (1.5, .4, 0), (2, .9, 7), (3, .9, 12))])
    B['basse-3'] = ({0: 32}, [(4 * m + t, 1.8, 0, f[m] + p, 95) for m in range(4) for t, p in ((0, 0), (2, 7))])
    tr = [[h(n) for n in TRIADES[c].split()] for c in SUITE]
    B['accords-piano'] = ({0: 0}, [(4 * m + t, 1.8, 0, n, 72) for m in range(4) for t in (0, 2) for n in tr[m]])
    B['accords-guitare'] = ({0: 24}, [(4 * m + t + j * .02, .45, 0, n, 78) for m in range(4) for t in (0, 1, 1.5, 2.5, 3) for j, n in enumerate(tr[m])])
    B['accords-harpe'] = ({0: 46}, [(4 * m + k / 2, 1, 0, (tr[m] + [tr[m][0] + 12])[(0, 1, 2, 3, 2, 1, 2, 3)[k]], 82) for m in range(4) for k in range(8)])
    mel = lambda p, s: ({0: p}, [(t, d * .95, 0, h(n), 88) for n, t, d in s])
    B['melodie-flute'] = mel(73, [('E5', 0, 1), ('G5', 1, 1), ('C6', 2, 2), ('A5', 4, 1), ('G5', 5, 1), ('E5', 6, 2), ('F5', 8, 1), ('A5', 9, 1), ('C6', 10, 2), ('B5', 12, 1), ('A5', 13, 1), ('G5', 14, 2)])
    B['melodie-xylophone'] = mel(13, [(n, 4 * m + t, .5) for m, a in enumerate((('C5', 'E5', 'G5', 'E5'), ('C5', 'E5', 'A5', 'E5'), ('C5', 'F5', 'A5', 'F5'), ('D5', 'G5', 'B5', 'G5'))) for t, n in zip((0, .5, 1.5, 2.5), a)])
    B['melodie-accordeon'] = mel(21, [('G4', 0, 1.5), ('E4', 1.5, .5), ('C5', 2, 2), ('A4', 4, 1.5), ('C5', 5.5, .5), ('E5', 6, 2), ('C5', 8, 1.5), ('A4', 9.5, .5), ('F4', 10, 2), ('G4', 12, 1), ('B4', 13, 1), ('D5', 14, 2)])
    return B


def boucle(x):
    nom, (pr, n) = x
    L = 16 * 60 / 100
    s = rendre(n + [(t + 16, *r) for t, *r in n], 100, pr, 2 * L)
    # la seconde fois contient déjà la résonance de la première : pas de trou ; en ogg, car le mp3 ajoute un silence
    s = s[round(L * HZ):]
    s = (s * .7 / np.abs(s).max() * 32767).astype('<i2')
    f = R / f'boucles/{nom}.ogg'
    f.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(HZ), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-c:a', 'libvorbis', '-q:a', '3', str(f)], input=s.tobytes(), check=True)


# --- exemples pour les cours ----------------------------------------------------------------------
def cours():
    fj = [('C', 0, 1), ('D', 1, 1), ('E', 2, 1), ('C', 3, 1), ('C', 4, 1), ('D', 5, 1), ('E', 6, 1), ('C', 7, 1), ('E', 8, 1), ('F', 9, 1), ('G', 10, 2), ('E', 12, 1), ('F', 13, 1), ('G', 14, 2)]
    a = lambda o=4, v=95, c=0, d0=0: [(t + d0, d * .95, c, h(f'{n}{o}'), v) for n, t, d in fj]
    piano, gam = {0: 0}, ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']
    tierce = lambda p: [(t, 1.9, 0, h(n) + (p if n[0] == 'E' else 0), 90) for t, n in ((0, 'C4'), (0, 'E4'), (0, 'G4'), (2, 'C4'), (3, 'E4'), (4, 'G4'), (5, 'E4'), (6, 'C4'))]
    A = [('C4', 0), ('E4', 1), ('G4', 2), ('E4', 3), ('D4', 4), ('F4', 5), ('D4', 6), ('C4', 7)]
    Bb = [('A4', 0), ('A4', 1), ('F4', 2), ('A4', 3), ('G4', 4), ('F4', 5), ('E4', 6), ('D4', 7)]
    aba = [(t + 8 * k, .95, 0 if k != 1 else 1, h(n), 95) for k, s in enumerate((A, Bb, A)) for n, t in s]
    return [('cours/tempo-lent', a(), 60, piano, 16.6), ('cours/tempo-rapide', a(), 160, piano, 6.6),
            ('cours/sons-doux', a(v=35), 110, piano, 9.3), ('cours/sons-forts', a(v=120), 110, piano, 9.3),
            ('cours/son-aigu', [(0, 2, 0, h('C7'), 100)], 60, {0: 73}, 2.4), ('cours/son-grave', [(0, 2, 0, h('C2'), 110)], 60, {0: 58}, 2.4),
            ('cours/son-long', [(0, 4, 0, h('G4'), 95)], 60, {0: 40}, 4.4), ('cours/son-court', [(0, .2, 0, h('G4'), 95)], 60, {0: 40}, .8),
            ('cours/accord-majeur', tierce(0), 100, piano, 5.5), ('cours/accord-mineur', tierce(-1), 100, piano, 5.5),
            ('cours/gamme-de-do', [(i, .95, 0, h(n), 95) for i, n in enumerate(gam)], 100, piano, 5.8), ('cours/pulsation', [(i, .3, 9, 37, 100) for i in range(16)], 90, {}, 11),
            ('cours/forme-aba', aba, 120, {0: 0, 1: 73}, 13), ('cours/canon', a(5, c=0) + a(4, c=1, d0=8) + a(3, c=2, d0=16), 110, {0: 73, 1: 71, 2: 42}, 18)]


if __name__ == '__main__':
    def court(x):
        nom, notes, p, d = x
        ecrire(f'{nom}.mp3', rendre(notes, 100 if nom.startswith('qui') else 60, {} if p is None else {0: p}, d), .12, mono=True, debit='64k')

    def exemple(x):
        nom, notes, tempo, pr, d = x
        # doux et fort gardent leur vrai écart de volume
        ecrire(f'{nom}.mp3', rendre(notes, tempo, pr, d), .3, crete=.12 if nom.endswith('doux') else .8, mono=True, debit='64k')

    I, Q, B, X = instruments(), reconnaitre(), boucles(), cours()
    with ThreadPoolExecutor(4) as p:
        list(p.map(court, I + Q))
        list(p.map(boucle, B.items()))
        list(p.map(exemple, X))
        K = list(p.map(karaoke, AIRS))
    (R / 'sons.json').write_text(json.dumps({'instruments': [i[0] + '.mp3' for i in I], 'qui_joue': [q[0] + '.mp3' for q in Q], 'boucles': {'tempo': 100, 'mesures': 4, 'fichiers': [f'boucles/{b}.ogg' for b in B]}, 'cours': [x[0] + '.mp3' for x in X], 'karaoke': K}, ensure_ascii=False, indent=1) + '\n')
    print(len(I), 'notes,', len(Q), 'instruments à reconnaître,', len(B), 'boucles,', len(X), 'exemples de cours,', len(K), 'karaokés')
