"""Découpe les voix ElevenLabs d'un épisode : un enregistrement par personnage, les répliques séparées par « [long pause] ».
python3 decouper.py s01e01 <dossier de sortie> <réponses de creative_get_flow_run_status en .json>…
→ <dossier>/<id>.mp3 pour chaque réplique, et mots.json : { id : { par, texte, mots : [[mot, début, fin]] } }"""
import json, os, re, subprocess, sys
I = os.path.dirname(os.path.abspath(__file__)); _ep, so, *rs = sys.argv[1:]
ep = next(f[:-5] for f in os.listdir(I + '/dialogues') if f == _ep + '.json'); so = os.path.abspath(so)   # seulement un épisode qui existe ; un chemin entier ne peut pas passer pour une option de ffmpeg
D = json.load(open(f'{I}/dialogues/{ep}.json')); V = json.load(open(f'{I}/voix.json'))
os.makedirs(so, exist_ok=True); R = {}; net = lambda s: re.sub(r'[^\w]', '', s).lower(); faits = {}
for r in rs:
    for m in json.load(open(r))['media']: faits[m['voice']['voice_id']] = m; faits[m['voice']['voice_id'], net(re.sub(r'\[[^\]]*\]', '', m.get('prompt', '')))] = faits[m.get('nom') or m['voice']['voice_id']] = m   # deux personnages peuvent avoir la même voix : le texte les départage
# Écho a la voix de Noé, passée dans le filtre du robot de l'avatar (tool/voix/avatar.py) : aucun crédit de plus
FILTRES = {'Écho': "asetrate=44100*0.99,aresample=44100,atempo=1.026,afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75,treble=g=4:f=3500,"}
def silences(f, L):
    """Sans l'heure des mots : les plus longs silences séparent les répliques, les mots se partagent le reste."""
    e = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-38dB:d=0.5', '-f', 'null', '-'], capture_output=True, text=True).stderr
    fin = m['duration_secs']; g = sorted(((float(b), float(a)) for a, b in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', e) if .3 < float(a) < fin - .2), reverse=True)[:len(L) - 1]; g.sort(key=lambda x: x[1])
    assert len(g) == len(L) - 1, 'pas assez de silences'; print('  silences', [x[0] for x in g]); de = [0] + [b for _, b in g]; a_ = [b - d for d, b in g] + [fin]; w = []
    for i, texte in enumerate(L.values()):
        if i: w += [dict(text='[long', type='word', start=0, end=0), dict(text='pause]', type='word', start=0, end=0)]
        q = texte.replace(' ?', '\u00a0?').replace(' !', '\u00a0!').replace(' :', '\u00a0:').split(' '); n = sum(len(x) + 2 + 4 * (x[-1] in '.!?…:') for x in q); c = 0
        for x in q: u = c / n; c += len(x) + 2 + 4 * (x[-1] in '.!?…:'); l = a_[i] - de[i]; w.append(dict(text=x, type='word', start=de[i] + l * u, end=de[i] + l * c / n))
    return w
def ensemble(P, g, d, n, k):
    """Toutes les coupures d'un coup, dans l'ordre : la somme des écarts la plus petite, en préférant les longs silences."""
    M = {0: (0, [0])}
    for i in range(1, len(P)):
        t = d * len(''.join(P[:i])) / n; N = {}
        for b, l in g:
            m = b - l / 2; q = [(v + abs(m - t) / d - l * .35, c + [m]) for a, (v, c) in M.items() if m > a + .3]
            if q and abs(m - t) < max(1.2, d * .16): N[m] = min(q)
        assert N, (k, 'phrase introuvable', i); M = N
    return min(M.values())[1]
def ancienne(nom, k, x):
    """Une voix déjà payée : { "texte", "voix": "quiz-201-1" } (assets/voix), { "texte", "voix": "cours-201", "phrases": [2, 3] } (des phrases de l'enregistrement)
    ou { "texte", "de": "s01e02/l6" } (une réplique d'un autre épisode, dossier voisin)."""
    if 'de' in x:
        e, i = x['de'].split('/'); o = f'{os.path.dirname(os.path.abspath(so))}/{e}'; r = json.load(open(o + '/mots.json'))[i]; assert net(r['texte']) == net(x['texte']), (k, r['texte'])
        subprocess.run(['cp', f'{o}/{i}.mp3', f'{so}/{k}.mp3'], check=True); R[k] = {**r, 'par': nom}; return
    A = I + '/../../assets/voix/'; f = A + x['voix'] + '.mp3'; tout = re.sub(r'I\.A\.', 'IA', re.sub(r'I\.A\.\.?(?=\s+[A-ZÀÉÊ])', 'IA.', json.load(open(A + 'index.json'))[x['voix']])); P = re.findall(r'[^.!?…]+[.!?…]+', tout); n = x.get('phrases') or list(range(1, len(P) + 1)); assert net(''.join(P[i - 1] for i in n)) == net(x['texte']), (k, P)
    e = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-35dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr; d = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
    g = [(float(b), float(l)) for b, l in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', e) if .15 < float(b) - float(l) and float(b) < d - .1]; c = [0]
    G = sorted(g, key=lambda x: -x[1]); N = len(P) - 1   # des silences nettement plus longs que les autres, autant que de coupures : pas de doute
    if 'coupe' in x: c = [0] * len(P)   # réglé à la main
    elif len(g) == N or (len(g) > N and G[N - 1][1] > 1.15 * G[N][1]): 
        z = [0] + sorted(b - l / 2 for b, l in G[:N]) + [d]   # sauf si une phrase devient trop rapide ou trop lente : c'était un silence au milieu d'une phrase
        if all(len(p) < 12 or .045 < (y - x_) / len(p) < .12 for p, x_, y in zip(P, z, z[1:])): c = z[:-1]
    for i in range(len(c), len(P)):   # la coupure entre deux phrases : le long silence le plus proche de l'endroit attendu
        t = d * len(''.join(P[:i])) / len(tout); q = [(abs(b - l / 2 - t) / d - l * .35, b - l / 2) for b, l in g if b - l / 2 > c[-1] + .4 and abs(b - l / 2 - t) < max(1.2, d * .16)]; 
        if not q: c = ensemble(P, g, d, len(tout), k); break   # une coupure a pris la place d'une autre : on les cherche toutes ensemble
        c.append(min(q)[1])
    c.append(d); B = []   # des phrases qui ne se suivent pas : plusieurs morceaux mis bout à bout
    for i in n: (B.append([c[i - 1], c[i]]) if not B or B[-1][1] != c[i - 1] else B[-1].__setitem__(1, c[i]))
    if 'coupe' in x: B = [list(x['coupe'])]   # « coupe » : [début, fin] en secondes, réglé à la main quand la recherche se trompe
    a, b = 0, sum(y - z for z, y in B)
    v = (b - a) / max(1, len(x['texte'])); assert len(n) == len(P) or .035 < v < .13, (k, 'durée étrange', round(b - a, 2))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', "aselect='" + '+'.join(f'between(t,{z},{y})' for z, y in B) + "',asetpts=N/SR/TB," + 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,afade=t=in:d=0.06,areverse,loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-b:a', '128k', f'{so}/{k}.mp3'], check=True)
    s_ = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{so}/{k}.mp3'])); w = re.sub(r' ([?!:;»…])', '\u00a0\\1', x['texte']).split(' '); q = [len(y) + 2 + 4 * (y[-1] in '.!?…:') for y in w]; t = 0; r = []
    for y, z in zip(w, q): u = t / sum(q) * s_; t += z; r.append([y, round(u, 2), round(t / sum(q) * s_, 2)])
    R[k] = dict(par=nom, texte=x['texte'], mots=r, s=round(s_, 2))
for nom, L in D.items():
    if not isinstance(L, dict): continue
    for k, x in L.items():
        if isinstance(x, dict): ancienne(nom, k, x)
    L = {k: x for k, x in L.items() if isinstance(x, str)}
    if not L: continue
    m = faits.get(nom) or faits.get((V[nom][1], net(''.join(L.values())))) or faits.get(V[nom][1])
    if not m: print('MANQUE', nom); continue
    assert m['master_url'].startswith('https://'), 'adresse étrange'
    f = f'{so}/_{nom}.mp3'; subprocess.run(['curl', '-sfo', f, '--', m['master_url']], check=True); morceaux = [[]]; tag = False; w = m.get('words') or silences(f, L)
    for i, x in enumerate(w):
        t = x['text']
        if t == '[long' and w[i + 1]['text'] == 'pause]': morceaux.append([]); tag = True; continue
        if t.startswith('['): tag = True
        if tag and ']' in t and not t.endswith(']'): tag = False; t = t.split(']', 1)[1]   # « [ton]Bonjour » : l'indication est collée au premier mot
        if not tag or x['type'] != 'word': 
            if x['type'] == 'word': morceaux[-1].append([t, x['start'], x['end']])
        elif t.endswith(']'):
            tag = False
            if morceaux[-1]: morceaux[-1].append(['', x['start'], x['end']])   # un rire, un soupir après la phrase : on le garde
    assert len(morceaux) == len(L), (nom, len(morceaux), len(L))
    for (k, texte), M in zip(L.items(), morceaux):
        assert net(''.join(a for a, _, _ in M)) == net(texte), (k, texte, M)
        a, b = max(0, M[0][1] - .05), M[-1][2] + .16
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a}', '-to', f'{b}', '-i', f, '-af', f'aresample=44100,{FILTRES.get(nom, "")}afade=t=in:d=0.03,areverse,afade=t=in:d=0.08,areverse,loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-b:a', '128k', f'{so}/{k}.mp3'], check=True)
        mots = []
        for t, u, v in M:
            if not t: continue
            if re.fullmatch(r'[?!:;»…,.]+', t) and mots: mots[-1][0] += '\u00a0' + t; mots[-1][2] = round(v - a, 2)
            else: mots.append([t, round(u - a, 2), round(v - a, 2)])
        R[k] = dict(par=nom, texte=texte, mots=mots, s=round(b - a, 2))
json.dump(R, open(so + '/mots.json', 'w'), ensure_ascii=False); print(len(R), 'répliques', round(sum(x['s'] for x in R.values()), 1), 's')
