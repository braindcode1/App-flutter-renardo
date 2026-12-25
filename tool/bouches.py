"""Pistes labiales de Renardeau : python3 tool/bouches.py [--neuves]  → assets/voix/bouches.json
--neuves : seulement les voix sans piste (le modèle s'apprend sur elles et sur une voix sur huit), en moins d'une minute.

Pour chaque enregistrement ElevenLabs (assets/voix/*.mp3), la bouche à lui donner 20 fois par seconde :
  1. le texte de la phrase donne la suite des formes de bouche (jeux-src/outils/visemes.mjs, règles de TalkingHead) ;
  2. l'enregistrement dit quand chacune tombe : on aligne la suite sur le son, avec un modèle sonore par forme, appris
     sur nos propres enregistrements (alignement de Viterbi, quelques passes) ; une lettre muette peut être sautée ;
  3. on écrit un caractère base64 par image = ouverture (0 à 7) × 8 + forme (0 ronde « ou » … 7 étirée « i »).
La scène (jeux-src/bouche.js) relit la piste au rythme de la voix. À relancer après tout nouvel enregistrement.
Demande numpy, ffmpeg et node (`npm ci` dans jeux-src).
"""
import json
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

RACINE = Path(__file__).resolve().parent.parent
VOIX = RACINE / 'assets/voix'
SR, PAS = 16000, 320                     # analyse toutes les 20 ms
SIGNES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
SILENCE = 'sil'
# forme de bouche : ouverture et forme (0 ronde, 1 étirée)
BOUCHES = {
    'aa': (1, .5), 'E': (.72, .68), 'I': (.42, .95), 'O': (.68, .12), 'U': (.4, 0),
    'PP': (0, .45), 'FF': (.12, .55), 'TH': (.3, .55), 'DD': (.32, .6), 'kk': (.38, .5), 'SS': (.2, .7), 'CH': (.28, .15),
    'nn': (.32, .55), 'RR': (.4, .45), SILENCE: (0, .45),
}
VOYELLES = {'aa', 'E', 'I', 'O', 'U'}
NOMS = list(BOUCHES)


def ecouter(clip):
    """Cepstre (13 valeurs et leurs pentes) et volume, une ligne toutes les 20 ms."""
    brut = subprocess.run(['ffmpeg', '-v', 'error', '-i', VOIX / f'{clip}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(brut, '<f4')
    n = max(4, len(x) // PAS)
    x = np.pad(x, (96, 512 + PAS))
    s = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, 512)[::PAS][:n] * np.hanning(512), axis=1)) ** 2
    mel = np.linspace(0, 2595 * np.log10(1 + 7600 / 700), 28)
    coins = (700 * (10 ** (mel / 2595) - 1)) / (SR / 512)
    k = np.arange(257)
    filtres = np.stack([np.clip(np.minimum((k - a) / (b - a), (c - k) / (c - b)), 0, None) for a, b, c in zip(coins, coins[1:], coins[2:])])
    e = np.log(s @ filtres.T + 1e-6)
    e = np.maximum(e, e.max() - 14)      # le souffle numérique ne compte pas
    base = np.cos(np.pi / 26 * np.outer(np.arange(13), np.arange(26) + .5))
    c = e @ base.T / 26
    c[:, 0] -= np.percentile(c[:, 0], 95)
    c[:, 1:] -= c[:, 1:].mean(0)
    pente = np.gradient(c, axis=0)
    db = 10 * np.log10(s[:, 3:250].sum(1) + 1e-7)
    volume = np.clip((db - np.percentile(db, 92) + 28) / 24, 0, 1)
    return np.concatenate([c, pente], 1), volume


def etats(mots):
    """La suite des formes, et celles qu'on peut sauter : les silences entre les mots et les consonnes muettes."""
    suite, saut = [NOMS.index(SILENCE)], [0.]
    for mot in mots:
        for i, v in enumerate(mot):
            suite.append(NOMS.index(v) if v in BOUCHES else NOMS.index('DD'))
            fin = i >= len(mot) - 2
            saut.append(-60. if v in VOYELLES else -9. if fin else -25.)
        suite.append(NOMS.index(SILENCE))
        saut.append(0.)
    return np.array(suite), np.array(saut)


def aligner(son, mots, modele):
    """La forme de chaque image : le meilleur chemin dans la suite (rester, avancer, ou sauter une forme)."""
    suite, saut = etats(mots)
    n, m = len(son), len(suite)
    if modele is None:                    # première passe : réparti au prorata, silences aux deux bouts
        return suite[np.minimum((np.arange(n) * m) // n, m - 1)]
    moy, var, cte = modele
    note = (cte - .5 * (((son[:, None] - moy) ** 2) / var).sum(2))[:, suite]
    score = np.full(m, -1e18)
    score[0], retour = note[0, 0], np.zeros((n, m), 'i1')
    if m > 1:
        score[1] = note[0, 1]
    for t in range(1, n):
        un = np.concatenate([[-1e18], score[:-1]]) - 1.
        deux = np.concatenate([[-1e18] * 2, score[:-2] + saut[1:-1]]) - 1. if m > 2 else np.full(m, -1e18)
        choix = np.stack([score, un, deux])
        retour[t] = choix.argmax(0)
        score = choix.max(0) + note[t]
    k = m - 1 if m < 2 or score[-1] >= score[-2] else m - 2
    chemin = np.empty(n, int)
    for t in range(n - 1, -1, -1):
        chemin[t] = k
        k -= int(retour[t, k])
    return suite[chemin]


def apprendre(sons, chemins):
    x, y = np.concatenate(sons), np.concatenate(chemins)
    fond = x.var(0) * .05 + 1e-4
    moy, var = np.tile(x.mean(0), (len(NOMS), 1)), np.tile(x.var(0), (len(NOMS), 1))
    for i in range(len(NOMS)):
        if (y == i).sum() > 40:
            moy[i], var[i] = x[y == i].mean(0), x[y == i].var(0) + fond
    return moy, var, -.5 * np.log(2 * np.pi * var).sum(1)


def piste(chemin, volume):
    """20 images par seconde ; une bouche fermée (p, b, m) se voit toujours, même très courte."""
    o, f = np.array([BOUCHES[NOMS[i]] for i in chemin]).T
    voyelle = np.isin(chemin, [NOMS.index(v) for v in VOYELLES])
    o = o * np.where(voyelle, .55 + .45 * volume, 1) * (volume > .04)
    ferme = chemin == NOMS.index('PP')
    signes = []
    for i in range(int(np.ceil(len(o) / 2.5))):
        z = slice(int(i * 2.5), max(int(i * 2.5) + 1, int(np.ceil(i * 2.5 + 2.5))))
        a = min(o[z].mean(), .12) if ferme[z].any() else o[z].mean()
        signes.append(SIGNES[int(round(a * 7)) * 8 + int(round(f[z].mean() * 7))])
    return ''.join(signes)


def main():
    mots = json.loads(subprocess.run(['node', RACINE / 'jeux-src/outils/visemes.mjs'], capture_output=True, check=True).stdout)
    f = VOIX / 'bouches.json'
    neuves = '--neuves' in sys.argv
    pistes = {c: x for c, x in json.loads(f.read_text()).items() if c in mots} if neuves else {}
    deja = set(pistes)
    with ProcessPoolExecutor() as p:
        # une voix par langue : chacune son modèle sonore
        for anglais in (False, True):
            clips = sorted(c for c in mots if c.startswith('en-') == anglais)
            if neuves:
                clips = [c for i, c in enumerate(clips) if i % 8 == 0 or c not in deja] if any(c not in deja for c in clips) else []
            if not clips:
                continue
            sons, volumes = zip(*p.map(ecouter, clips, chunksize=8))
            suites, modele = [mots[c] for c in clips], None
            for _ in range(7):
                chemins = list(p.map(aligner, sons, suites, [modele] * len(clips), chunksize=8))
                modele = apprendre(sons, chemins)
            y, v = np.concatenate(chemins), np.concatenate(volumes)
            print('en' if anglais else 'fr', len(clips), 'clips ; part du temps et volume moyen :', {n: (round(float((y == i).mean()), 3), round(float(v[y == i].mean()), 2)) for i, n in enumerate(NOMS) if (y == i).any()})
            pistes |= {c: piste(k, w) for c, k, w in zip(clips, chemins, volumes) if c not in deja}
    f.write_text(json.dumps(dict(sorted(pistes.items())), separators=(',', ':')) + '\n')
    n = np.array([SIGNES.index(c) for p in pistes.values() for c in p])
    print(f'{len(pistes)} pistes, {len(n) / 20 / 60:.0f} min, {f.stat().st_size // 1024} Ko')
    print('ouvertures', np.bincount(n // 8, minlength=8).tolist(), 'formes', np.bincount(n % 8, minlength=8).tolist())


if __name__ == '__main__':
    main()
