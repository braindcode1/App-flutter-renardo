"""Un seul enregistrement par personnage pour PLUSIEURS épisodes (moins de demandes, même prix) : les répliques de tous les épisodes à la suite, séparées par « [long pause] ».
python3 separer.py <réponses.json> <dossier de sortie> s01e21 s01e22 s01e23   → <dossier>/s01e21.json… à donner ensuite à decouper.py
L'ordre des répliques est celui des dialogues, épisode après épisode, sans les voix déjà payées."""
import itertools, json, os, re, subprocess, sys, tempfile
I = os.path.dirname(os.path.abspath(__file__)); rep, so, *eps = sys.argv[1:]; V = json.load(open(f'{I}/voix.json')); os.makedirs(so, exist_ok=True)
D = {e: [(V[q][1], q, x) for q, L in json.load(open(f'{I}/dialogues/{e}.json')).items() if isinstance(L, dict) for x in L.values() if isinstance(x, str)] for e in eps}; R = {e: [] for e in eps}
mot = lambda t, a, b: dict(text=t, type='word', start=a, end=b)
def coupes(m, L):
    """Pas d'heure pour les mots : on cherche les pauses, chacune près de l'endroit attendu."""
    f = tempfile.mktemp('.mp3'); subprocess.run(['curl', '-sfo', f, m['master_url']], check=True); e = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-38dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True).stderr
    fin = m['duration_secs']; g = [(float(b) - float(d), float(b)) for b, d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', e) if .3 < float(b) < fin - .2]; os.remove(f)
    p = [len(x) + 6 * len(re.findall(r'[.!?…:]', x)) for x in L]; best = {0: (0, [])}   # un chemin : le poids des répliques contre la durée parlée
    parle = fin - sum(b - a for a, b in g if b - a > .6); vit = parle / sum(p)
    for i in range(len(L) - 1):
        n = {}
        for j, (a, b) in enumerate(g):
            for k, (c, ch) in best.items():
                de = g[ch[-1]][1] if ch else 0
                if (not ch or j > ch[-1]) and a > de + .4:
                    v = c + ((a - de) / (p[i] * vit) - 1) ** 2 * 3 - min(b - a, 1.6) * .6
                    if j + 1 not in n or v < n[j + 1][0]: n[j + 1] = (v, ch + [j])
        best = n
    ch = min(((c + ((fin - g[q[-1]][1]) / (p[-1] * vit) - 1) ** 2 * 3, q) for c, q in best.values()))[1]; bords = [0] + [g[j][1] for j in ch], [g[j][0] for j in ch] + [fin]; w = []
    print('  coupes', [(round(b - a, 1), t[:28]) for a, b, t in zip(*bords, L)])
    for i, (a, b, t) in enumerate(zip(*bords, L)):
        if i: w += [mot('[long', a, a), mot('pause]', a, a)]
        q = re.sub(r' ([?!:;»])', '\u00a0\\1', t).split(' '); n = sum(len(x) + 2 + 4 * (x[-1] in '.!?…:') for x in q); c = 0
        for x in q: u = c / n; c += len(x) + 2 + 4 * (x[-1] in '.!?…:'); w.append(mot(x, a + (b - a) * u, a + (b - a) * c / n))
    return w
for m in json.load(open(rep))['media']:
    v = m['voice']['voice_id']; L = [((e, q), x) for e in eps for z, q, x in D[e] if z == v]; w = m.get('words') or coupes(m, [x for _, x in L]); M = [[]]; i = 0
    while i < len(w):
        if w[i]['text'] == '[long' and w[i + 1]['text'] == 'pause]': M.append([]); i += 2; continue
        M[-1].append(w[i]); i += 1
    assert len(M) == len(L), (v, len(M), len(L))
    for e, nom in dict.fromkeys(z for z, _ in L):   # deux personnages peuvent partager une voix
        q = [x for (z, _), x in zip(L, M) if z == (e, nom)]
        R[e].append({**m, 'nom': nom, 'words': [y for i, x in enumerate(q) for y in ([mot('[long', 0, 0), mot('pause]', 0, 0)] if i else []) + x]})
for e in eps: json.dump({'media': R[e]}, open(f'{so}/{e}.json', 'w'), ensure_ascii=False); print(e, len(R[e]), 'personnages')
