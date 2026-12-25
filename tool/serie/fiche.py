"""Range la fiche d'un épisode dans realises.json et extraits.json (plusieurs auteurs en même temps : un verrou).  python3 fiche.py s01e04 fiche.json"""
import fcntl, json, os, sys
I = os.path.dirname(os.path.abspath(__file__)); ep, f = sys.argv[1:3]; x = json.load(open(f)); e = x.pop('extraits')
assert [round(b, 1) for _, b in e] == [2.3, 2.2, 5.5] and all(x.get(k) for k in ('titre', 'decor', 'resume', 'fin', 'scenes')), 'fiche incomplète'
with open(I + '/.verrou', 'w') as v:
    fcntl.flock(v, fcntl.LOCK_EX)
    for nom, val in (('realises.json', x), ('extraits.json', e)):
        d = json.load(open(f'{I}/{nom}')); d[ep] = val; t = json.dumps(dict(sorted(d.items())), ensure_ascii=False, indent=1); open(f'{I}/{nom}.tmp', 'w').write(t); os.replace(f'{I}/{nom}.tmp', f'{I}/{nom}')
print(ep, 'rangé')
