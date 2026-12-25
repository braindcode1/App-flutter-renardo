#!/usr/bin/env python3
"""Vidéos des leçons 727 à 750 : voix coupées, temps des mots et scénarios.
  python3 videos.py <dossier> [N…]   (dossier : lot1..4.mp3, une prise ElevenLabs par lot de 6 leçons ; brut1..4.json, mots datés par Whisper ;
  lot5 et brut5 : la seconde prise du texte des leçons 745 et 746, où « loupe » et « n'échange » étaient mal dits ; lot6 et brut6 : les trois phrases de la leçon 726, brut726 : son cours, déjà dans assets/voix)
Lit videos.txt et tool/programme/lecons/cuisine.json ; écrit assets/voix/cours-N.mp3 (+ index.json) et tool/lecon-video/N/.
Les phrases qui reviennent (« Bonjour ! », « Vrai ou faux ? »…) sont reprises de la leçon 702. Demande numpy, Pillow et ffmpeg."""
import difflib, json, re, subprocess, sys, unicodedata
from pathlib import Path
import numpy as np
from PIL import Image

ICI = Path(__file__).resolve().parent; R = ICI.parents[2]; D = Path(sys.argv[1]); V = R / 'tool/lecon-video'; SR = 44100
COULEUR = {726: '#E8731A'}
# image de la scène 2 : un objet ou une carte, recadré (part du haut laissée de côté)
IMAGE2 = {727: ('carte', .15), 728: ('carte', .02), 729: ('carte', .3), 730: ('carte', .2), 731: ('carte', 0), 732: ('carte', .1), 733: ('objet', .3),
          734: ('carte', .3), 735: ('objet', .1), 736: ('objet', .5), 737: ('carte', .3), 738: ('carte', .3), 739: ('carte', .1), 740: ('carte', .02), 741: ('carte', .5),
          742: ('carte', .05), 743: ('objet', .5), 744: ('carte', .3), 745: ('carte', .2), 746: ('carte', .3), 747: ('carte', .15), 748: ('objet', .6), 749: ('carte', .6), 750: ('carte', .5)}

def son(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').copy()
def ecrire(x, f, debit='64k'):
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', debit, '-map_metadata', '-1', str(f)], input=x.astype('<f4').tobytes(), check=True)
def niveau(x):
    p = subprocess.run(['ffmpeg', '-nostdin', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=x.astype('<f4').tobytes(), capture_output=True)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', p.stderr.decode())[-1])
def regler(x, but=-19.0):
    x = x * 10 ** ((but - niveau(x)) / 20); haut = np.abs(x).max()
    return x if haut < .9 else np.tanh(x / .9) * .9
def fondu(x, n=900):
    x = x.copy(); n = min(n, len(x) // 4); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
lettres = lambda s: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode())
def mots_de(t):
    l = []
    for m in t.split():
        if l and not re.search(r'\w', m): l[-1] += ' ' + m
        else: l.append(m)
    return l
def dater(mots, brut):
    """Le début et la fin de chaque mot écrit, d'après les mots entendus (lettre à lettre)."""
    a = ''.join(map(lettres, mots)); b, tb = '', []
    for m, d, f in brut:
        m = lettres(m)
        for i in range(len(m)): tb.append((d + (f - d) * i / len(m), d + (f - d) * (i + 1) / len(m)))
        b += m
    td, tf = [None] * len(a), [None] * len(a)
    for i, j, n in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        if n >= 2 or n and len(a) < 8:
            for k in range(n): td[i + k], tf[i + k] = tb[j + k]
    ok = [i for i in range(len(a)) if td[i] is not None]
    x = np.arange(len(a)); td = np.interp(x, ok, [td[i] for i in ok]); tf = np.interp(x, ok, [tf[i] for i in ok])
    r, i = [], 0
    for m in mots:
        n = max(1, len(lettres(m))); r.append([m, float(td[i]), float(max(tf[i + n - 1], td[i] + .06))]); i += n
    for p, q in zip(r, r[1:]): p[2] = min(p[2], max(q[1], p[1] + .04))
    return r
def silences(x):
    e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::441]; calme = e < .004
    l, d = [], None
    for i, c in enumerate(list(calme) + [False]):
        if c and d is None: d = i
        if not c and d is not None: l.append((d / 100, i / 100)); d = None
    return l

lecons = {l['num']: l for l in json.loads((R / 'tool/programme/lecons/cuisine.json').read_text())['lecons']}
lecons[726] = next(a for a in json.loads((R / 'assets/data/ia-enfants.json').read_text())['activites'] if a['num'] == 726)
fiches = [l.split('|') for l in (ICI / 'videos.txt').read_text().splitlines() if l and l[0] != '#']
modele = {k: son(V / f'702/voix/scene-{k}.mp3') for k in (1, 6, 7, 8, 9)}
m702 = json.loads((V / '702/voix/mots.json').read_text())
sb702 = {s['clip']: s for s in json.loads((V / '702/storyboard.json').read_text())['scenes']}
s = lambda t: int(t * SR)
BONJOUR, PARTI, RECAP = fondu(modele[1][:s(.78)]), fondu(modele[1][s(4.88):]), fondu(modele[8][:s(1.0)])
blanc = lambda t: np.zeros(s(t), 'f4')
SEULES = set(map(int, sys.argv[2:])); REPRISES = [745, 746]
index = json.loads((R / 'assets/voix/index.json').read_text())

prises = {}
for lot in range(6):
    if not (D / f'lot{lot + 1}.mp3').exists(): continue
    x = son(D / f'lot{lot + 1}.mp3'); brut = json.loads((D / f'brut{lot + 1}.json').read_text()); calmes = silences(x)
    groupe = fiches[lot * 6:lot * 6 + 6] if lot < 4 else [f for f in fiches if int(f[0]) in (REPRISES if lot == 4 else [726])]; phrases = []
    for f in groupe:
        l = lecons[int(f[0])]; phrases += ([f"{l['bulle']} {l['voix']}"] if lot < 5 else []) + (['Le savais-tu ? ' + f[5], f[8], f[11]] if lot != 4 else [])
    par = [mots_de(p) for p in phrases]; dates = dater([m for p in par for m in p], brut)
    coupes, i = [0.], 0; listes = []
    for p in par: listes.append(dates[i:i + len(p)]); i += len(p)
    for a, b in zip(listes, listes[1:]):
        t0, t1 = a[-1][1], b[0][2]
        d, f = max(((max(d, t0 - .2), min(f, t1 + .5)) for d, f in calmes if f > t0 - .2 and d < t1 + .5), key=lambda c: c[1] - c[0])
        assert f - d > .2, (a[-1], b[0], d, f)
        coupes += [d, f]
    coupes.append(len(x) / SR)
    morceaux = []
    for k, l in enumerate(listes):
        a, b = max(0, coupes[2 * k] - .06), coupes[2 * k + 1] + .1
        if k == 0: a = max(0, next((f for d, f in calmes if d < .05), 0) - .06)
        if k == len(listes) - 1: b = min(b, next((d for d, f in calmes if d > l[-1][1]), b) + .1)
        y = regler(fondu(x[s(a):s(b)])); morceaux.append((y, [[m, max(0, d - a), min(len(y) / SR, f - a)] for m, d, f in l]))
    if lot == 5:
        l = lecons[726]; y = son(R / 'assets/voix/cours-726.mp3')
        prises[726] = [(y, dater(mots_de(f"{l['bulle']} {l['voix']}".replace('I.A.', 'IA')), json.loads((D / 'brut726.json').read_text())))] + morceaux
    elif lot < 4: prises.update({int(f[0]): morceaux[4 * j:4 * j + 4] for j, f in enumerate(groupe)})
    else:
        for f, m in zip(groupe, morceaux): prises[int(f[0])][0] = m
for f in fiches:
    n = int(f[0]); l = lecons[n]; (cours, mc), savais, idee1, idee2 = prises[n]
    if SEULES and n not in SEULES or n not in prises: continue
    if n != 726: ecrire(cours, R / f'assets/voix/cours-{n}.mp3', '48k'); index[f'cours-{n}'] = f"{l['bulle']} {l['voix']}"
    # la voix se coupe en deux, à la fin de phrase (sinon aux deux-points) la plus proche du milieu
    nb = len(mots_de(l['bulle'])); suite = mc[nb:]
    fins = [k + 1 for k, m in enumerate(suite[:-1]) if re.search(r'[.!?]$', m[0])] or [k + 1 for k, m in enumerate(suite[:-1]) if m[0].endswith(':')]
    long = lambda q: sum(len(m[0]) + 1 for m in q); k = min(fins, key=lambda k: abs(long(suite[:k]) - long(suite[k:])))
    def creux(g, d):  # le milieu du silence entre deux mots
        a, b = max(0, g[1] + .5 * (g[2] - g[1])), d[1] + .1; z = [(min(q, b) - max(p, a), (max(p, a) + min(q, b)) / 2) for p, q in silences(cours) if q > a and p < b]
        return max(z)[1] if z else (g[2] + d[1]) / 2
    c1, c2 = creux(mc[nb - 1], mc[nb]), creux(suite[k - 1], suite[k])
    def bout(a, b, l, avant=.0):
        y = fondu(cours[s(a):s(b)], 400); return y, [[m, max(0, d - a) + avant, min(b, g) - a + avant] for m, d, g in l]
    dur = len(cours) / SR; clips, mots = {}, {}
    y, q = bout(0, c1, mc[:nb], len(BONJOUR) / SR + .15); clips[1] = np.concatenate([BONJOUR, blanc(.15), y, blanc(.15), PARTI]); fin = len(BONJOUR) / SR + .3 + len(y) / SR
    mots[1] = [['Bonjour !', .05, .53]] + q + [["C'est", fin + .095, fin + .255], ['parti !', fin + .375, fin + .575]]
    clips[2], mots[2] = bout(c1, c2, suite[:k]); clips[3], mots[3] = bout(c2, dur, suite[k:]); mots[3][0][0] = mots[3][0][0][0].upper() + mots[3][0][0][1:]
    clips[4], mots[4] = savais
    clips[5] = np.concatenate([idee1[0], blanc(.45), idee2[0]]); t5 = len(idee1[0]) / SR + .45; mots[5] = idee1[1] + [[m, a + t5, b + t5] for m, a, b in idee2[1]]
    clips[6], mots[6], clips[7], mots[7], clips[9], mots[9] = modele[6], m702['6'], modele[7], m702['7'], modele[9], m702['9']
    y, q = bout(c1, dur, suite, 1.25); clips[8] = np.concatenate([RECAP, blanc(.25), y]); mots[8] = [['On', .03, .11], ['récapitule !', .19, .83]] + q
    dos = V / str(n); (dos / 'voix').mkdir(parents=True, exist_ok=True); (dos / 'images').mkdir(exist_ok=True)
    for c in range(1, 10): ecrire(clips[c], dos / f'voix/scene-{c}.mp3')
    (dos / 'voix/mots.json').write_text(json.dumps({str(c): [[m, round(a, 3), round(max(b, a + .05), 3)] for m, a, b in mots[c]] for c in range(1, 10)}, ensure_ascii=False, separators=(',', ':')))
    # l'image de la scène 2, tirée des planches (512 px) quand elles sont là
    genre, haut = IMAGE2.get(n, ('', 0)); nom = f'cuisine-{n}-2'
    if n == 726: Image.open(R / 'assets/cartes/devoirs/objet-pantin-articule.webp').convert('RGB').crop((0, 30, 416, 320)).resize((860, 600), Image.LANCZOS).save(dos / f'images/{nom}.webp', quality=80, method=6)
    elif (D / 'pl/objets.png').exists():
        p = Image.open(D / f"pl/{'objets' if genre == 'objet' else 'animaux'}.png").convert('RGB'); r = n - 727; hh = 357; y0 = r // 6 * 512 + int((512 - hh) * haut)
        p.crop((r % 6 * 512, y0, r % 6 * 512 + 512, y0 + hh)).resize((860, 600), Image.LANCZOS).save(dos / f'images/{nom}.webp', quality=78, method=6)
    couleur = COULEUR.get(n, '#B91C1C'); im = l['image']; milieu = lambda q: round(q[len(q) // 2][1], 2)
    puces = [x.split('=') for x in f[4].split(';')]; texte = lambda c: ' '.join(m[0] for m in mots[c]); faux, vrai = l['items'][int(f[14]) - 1], l['items'][int(f[15]) - 1]
    def quand(mot, q):
        t = [a for m, a, _ in q if lettres(mot) in lettres(m)]; assert t, (n, mot, q); return round(t[-1], 3)
    P = lambda c, chapitre, image, gestes, elements, **k: {'clip': f'scene-{c}', 'chapitre': chapitre, 'texte': texte(c), 'image': image, 'presenter': 'PresenterADroite', 'gestes': [{'au': a, 'geste': g} for a, g in gestes], 'elements': elements, **k}
    badge = lambda au, t, c=couleur: {'type': 'badge', 'au': au, 'texte': t, 'x': round(max(.03, .5 - len(t) * 27 * .25 / 686 - .03), 3), 'y': .872, 'couleur': c}
    t1 = mots[1][1][1]; tq = milieu(mots[1][1:-2])
    scenes = [
        P(1, f'Leçon {n}', im, [], [{'type': 'titre', 'au': -.6, 'fin': tq - .3, 'texte': l['titre']}, badge(tq, f[1])], entree='coucou'),
        P(2, f[2], nom, [(.6, 'Idee')], []),
        P(3, f[3], im, [(.6, 'MontrerEnHaut')], [{'type': 'puces', 'y': .8, 'liste': [[t, quand(m, mots[3])] for t, m in puces], 'au': 0.3}]),
        P(4, 'Le savais-tu ?', None, [(.3, 'Idee')], [{'type': 'fait', 'au': .1, 'emoji': f[6], 'texte': f[7]}]),
        P(5, 'À retenir aussi', None, [(.5, 'PresenterEcran'), (round(t5 + .7, 2), 'Compter')], [{'type': 'fait', 'au': .05, 'emoji': f[9], 'texte': f[10], 'fin': round(t5 - .3, 2)}, {'type': 'fait', 'au': round(t5 - .1, 2), 'emoji': f[12], 'texte': f[13]}])]
    for c, phrase, v in ((6, faux, False), (7, vrai, True)):
        q = json.loads(json.dumps(sb702[f'scene-{c}'])); q['elements'][0].update(texte=phrase, vrai=v); scenes.append(q)
    d8 = len(clips[8]) / SR; pas = (d8 - 2.2) / 4
    scenes += [
        P(8, 'On récapitule', None, [(.5, 'PresenterEcran'), (round(d8 / 2, 2), 'Compter')], [{'type': 'fait', 'au': .05, 'fin': 1.1, 'emoji': '📝', 'texte': 'On récapitule !'}, {'type': 'recap', 'cartes': [
            {'image': nom, 'texte': f[2], 'detail': f[1], 'au': 1.3}, {'image': im, 'texte': f[3], 'detail': ', '.join(t for t, _ in puces), 'au': round(1.3 + pas, 2)},
            {'emoji': f[6], 'texte': 'Le savais-tu ?', 'detail': f[7], 'au': round(1.3 + 2 * pas, 2)}, {'emoji': f[9], 'texte': 'Et aussi', 'detail': f[10], 'au': round(1.3 + 3 * pas, 2)}]}]),
        {**sb702['scene-9'], 'image': im}]
    (dos / 'storyboard.json').write_text(json.dumps({'num': n, 'titre': l['titre'], 'matiere': "L'I.A." if n == 726 else 'Cuisine', 'couleur': couleur, 'musique': 'assets/musique/atelier.mp3', 'voix': 'Simon (ElevenLabs, eleven_v4)', 'statut': 'écrit', 'deja_dit': f'assets/voix/cours-{n}.mp3', 'scenes': scenes}, ensure_ascii=False, indent=1) + '\n')
    print(n, l['titre'], '|', [round(len(clips[c]) / SR, 1) for c in clips], 'total', round(sum(len(q) for q in clips.values()) / SR + .9 + 8 * .75 + 2.4, 1), '|', texte(2), '||', texte(3))
(R / 'assets/voix/index.json').write_text(json.dumps(index, ensure_ascii=False, indent=1) + ('\n' if (R / 'assets/voix/index.json').read_text().endswith('\n') else ''))
