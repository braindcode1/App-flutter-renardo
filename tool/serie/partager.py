"""Une seule voix payée pour plusieurs épisodes : partage la récolte en un fichier par épisode (les répliques se suivent dans l'ordre des épisodes).
python3 tool/serie/partager.py <récolte.json> <dossier> m01e05 m01e06 m01e07"""
import json, os, sys
I = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(sys.argv[1])); V = json.load(open(I + '/voix.json')); eps = sys.argv[3:]; R = {e: [] for e in eps}
for m in D['media']:
    L = [[]]
    for i, w in enumerate(m['words']):
        if w['text'] == '[long' and m['words'][i + 1]['text'] == 'pause]': L.append([])
        L[-1].append(w)
    n = 0
    for e in eps:
        for nom, x in json.load(open(f'{I}/dialogues/{e}.json')).items():
            k = [v for v in x.values() if isinstance(v, str)] if isinstance(x, dict) else []
            if not k or V[nom][1] != m['voice']['voice_id']: continue
            w = [y for q in L[n:n + len(k)] for y in q]; n += len(k)
            if w[0]['text'] == '[long': w = w[2:]
            R[e].append({**m, 'words': w, 'prompt': '\n[long pause]\n'.join(k)})
    assert n == len(L), (m['voice'], n, len(L))
for e in eps: json.dump({'media': R[e]}, open(f'{sys.argv[2]}/{e}.json', 'w'), ensure_ascii=False); print(e, len(R[e]), 'voix')
