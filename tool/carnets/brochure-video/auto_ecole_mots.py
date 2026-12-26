"""Le début de chaque mot des phrases de auto_ecole.py, d'après la forme du son : python3 auto_ecole_mots.py <dossier>  -> <dossier>/mots-voix.json
Les mots se répartissent entre deux silences selon leur longueur dite ; assez juste pour allumer un sous-titre."""
import json, os, re, subprocess, sys
import numpy as np
D = os.path.abspath(sys.argv[1]) + '/'; R = os.path.abspath(os.path.dirname(__file__) + '/../../..') + '/'
noms = re.findall(r"\('([a-z-]+)', [\d.]+\)", open(os.path.dirname(os.path.abspath(__file__)) + '/auto_ecole.py').read().split('CHANSON')[0]); I = json.load(open(R + 'assets/voix/index.json')); S = {}
dit = lambda m: max(1, len(re.findall('[aeiouyàâéèêëîïôöùûü]+', m.lower().rstrip('?!.,:').removesuffix('es').removesuffix('e')))) + .15 * len(m)
for f in noms:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{R}assets/voix/{f}.mp3', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    v = np.sqrt((x[:len(x) // 160 * 160].reshape(-1, 160) ** 2).mean(1)) > .006; n = np.flatnonzero(v); a, b = n[0], n[-1]
    trous = []; i = a
    while i < b:                                                    # les vrais silences, pas l'attaque d'une consonne
        j = i
        while j < b and not v[j]: j += 1
        if j - i >= 14: trous.append((i, j))
        i = max(j, i + 1)
    texte = re.sub(r'\s+([!?:])', '\u00a0\\1', I[f]); mots = texte.split(' '); coupes = [k for k, m in enumerate(mots[:-1]) if m[-1] in '.,!?:']
    # autant de phrases que de silences : les plus longs silences tombent sur la ponctuation
    trous = sorted(sorted(trous, key=lambda t: t[0] - t[1])[:len(coupes)]); total = sum(map(dit, mots)); part = np.cumsum([dit(m) for m in mots]) / total; L = [(a, 0)]
    for t in trous:
        k = min(coupes, key=lambda k: abs(part[k] - (t[0] - a) / (b - a)))
        if k + 1 > L[-1][1]: L.append((t[1], k + 1)); L[-2] = (*L[-2][:2], t[0])
    L[-1] = (*L[-1][:2], b); r = []
    for q, (de, k, au) in enumerate(L):
        g = mots[k:L[q + 1][1] if q + 1 < len(L) else None]; p = [dit(m) for m in g]; c = 0
        for m, w in zip(g, p): r.append((m, round((de + (au - de) * c / sum(p)) / 100, 3))); c += w
    S[f] = r; print(f, r)
json.dump(S, open(D + 'mots-voix.json', 'w'), ensure_ascii=False)
