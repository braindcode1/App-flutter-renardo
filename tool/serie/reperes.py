"""Quand une longue voix revient sans l'heure des mots : on la réécoute (ecoute.json = [[mot, début, fin], …]) et on retrouve l'heure de chaque réplique.
python3 tool/serie/reperes.py <récolte.json> <voice_id> <ecoute.json>"""
import difflib, json, re, sys, unicodedata
N = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
f, v, e = sys.argv[1:]; D = json.load(open(f)); m = next(m for m in D['media'] if m['voice']['voice_id'] == v); L = [re.sub(r'^\[.*?\] ?', '', x) for x in m['prompt'].split('\n[long pause]\n')]; E = json.load(open(e))
a = [(c, i, k) for i, t in enumerate(L) for k, w in enumerate(t.split(' ')) for c in N(w)]; b = [(c, i) for i, w in enumerate(E) for c in N(w[0])]
P = {}
for x in difflib.SequenceMatcher(None, ''.join(c[0] for c in a), ''.join(c[0] for c in b), False).get_matching_blocks():
    for j in range(x.size): P.setdefault(a[x.a + j][1:], []).append(E[b[x.b + j][1]])
W = []; t = 0
for i, r in enumerate(L):
    if i: W += [dict(text='[long', type='word', start=t, end=t), dict(text='pause]', type='word', start=t, end=t)]
    w = re.sub(r' ([?!:;])', '\u00a0\\1', r).split(' '); q = r.split(' '); manque = [k for k in range(len(q)) if N(q[k]) and (i, k) not in P]
    assert (i, 0) in P and len(manque) <= max(1, len(q) // 5), (r, [q[k] for k in manque])
    n = 0; T = []
    for k in range(len(q)):
        if (i, k) in P: T.append((min(z[1] for z in P[i, k]), max(z[2] for z in P[i, k])))
        else: T.append((T[-1][1], T[-1][1]))
        W.append(dict(text=q[k], type='word', start=T[-1][0], end=T[-1][1]))
    t = T[-1][1]
m['words'] = W; json.dump(D, open(f, 'w'), ensure_ascii=False); print(len(L), 'répliques retrouvées')
