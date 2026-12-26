"""Les phrases du code de la route encore à enregistrer : panneaux, questions, marques, conduite et leçons.
python3 tool/permis/voix.py : met à jour tool/voix/a-enregistrer.json (ce qui a déjà son enregistrement n'y est pas)."""
import json, re, subprocess
from pathlib import Path
R = Path(__file__).resolve().parents[2]
D = json.loads((R / 'assets/data/permis.json').read_text()); f = R / 'tool/voix/a-enregistrer.json'
v = json.loads(f.read_text())
def js(nom): return (R / f'jeux-src/jeux/{nom}.js').read_text()
def const(s, k): return re.search(rf"{k} = '([^']+)'", s)[1]
for p in D['panneaux']: v[f"panneau-{p['id']}"] = f"{p['nom']}. {p['sens']}"
for i, q in enumerate(D['questions'], 1): v[f'code-question-{i:02d}'] = q['q']; v[f'code-reponse-{i:02d}'] = q['explication']
for m in D['marques']: v[f"marque-{m['id']}"] = f"{m['nom']}. {m['signe']}"
s = js('conduite-riko'); v['conduite-fin'] = const(s, 'FINALE'); v['conduite-repart'] = const(s, 'REPART')
for l in re.findall(r"\{ id: '(\w+)', s: .*?avis: '([^']+)', bravo: '([^']+)', oups: '([^']+)'", s):
    for k, t in zip(('avis', 'bravo', 'oups'), l[1:]): v[f'conduite-{l[0]}-{k}'] = t
v['code-que-veut-dire'] = 'Que veut dire ce panneau ?'; v['code-cherche'] = const(js('panneaux-route'), 'CHERCHE')
for k in ('TROUVE', 'MODELE'): v[f'marques-{k.lower()}'] = const(js('marques-voitures'), k)
velo = subprocess.run(['node', '--input-type=module', '-e', "import(process.argv[1]).then((m) => console.log(JSON.stringify(m.PHRASES)))", str(R / 'jeux-src/jeux/permis-velo.js')], capture_output=True, text=True, check=True)
for k, t in json.loads(velo.stdout).items(): v[f'permis-velo-{k}'] = t
faits = json.loads((R / 'assets/voix/index.json').read_text())
v = {k: t for k, t in v.items() if faits.get(k) != t and not (R / f'assets/voix/{k}.mp3').exists()}
f.write_text(json.dumps(v, ensure_ascii=False, indent=1) + '\n')
from collections import Counter
print(len(v), 'phrases,', sum(map(len, v.values())), 'caractères', dict(Counter(k.split('-')[0] for k in v)))
