"""Retrouve dans le journal de la session les réponses d'ElevenLabs (creative_get_flow_run_status) et en fait les fichiers pour decouper.py.
python3 recolter.py journal.jsonl <dossier> s01e02 s01e03   → <dossier>/<épisode>.json"""
import json, os, re, sys
I = os.path.dirname(os.path.abspath(__file__)); V = json.load(open(I + '/voix.json')); net = lambda s: re.sub(r'\[[^\]]*\]|[^\w]', '', s).lower(); vus = {}
def lire(x):
    if isinstance(x, dict):
        for v in x.values(): lire(v)
    elif isinstance(x, list):
        for v in x: lire(v)
    elif isinstance(x, str) and '"media"' in x and '"voice_id"' in x:
        try: d = json.loads(x)
        except ValueError: return
        for m in d.get('media', []): vus[m['voice']['voice_id'], net(m['prompt'])] = m
for l in (l for f in sys.argv[1].split(',') for l in open(f)): 
    if 'master_url' in l: lire(json.loads(l))
for ep in sys.argv[3:]:
    D = json.load(open(f'{I}/dialogues/{ep}.json')); r = []
    for nom, L in D.items():
        T = [x for x in L.values() if isinstance(x, str)] if isinstance(L, dict) else []   # les voix déjà payées ({ voix } ou { de }) ne passent pas par ElevenLabs
        if T: m = vus.get((V[nom][1], net(''.join(T)))); r += [m] if m else print('MANQUE', ep, nom) or []
    os.makedirs(sys.argv[2], exist_ok=True); json.dump({'media': r}, open(f'{sys.argv[2]}/{ep}.json', 'w')); print(ep, len(r))
