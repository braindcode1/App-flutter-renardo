"""Met à jour UNE saison sur le site, sans toucher au travail des autres saisons (plusieurs sessions livrent en même temps).
python3 tool/serie/site-saison.py <dossier rendu par assembler.py> <dossier du site> s06     puis voix-site.py"""
import json, re, sys
A, W, s = sys.argv[1:4]
if not re.fullmatch(r's\d\d', s): sys.exit('saison attendue : s06')
n = int(s[1:]); lis = lambda p: json.load(open(p, encoding='utf8')); D = f'{W}/src/data/serie'
neuf = lis(f'{A}/{s}.json')
with open(f'{D}/{s}.json', 'w', encoding='utf8') as f: f.write('[\n' + ',\n'.join(json.dumps(e, ensure_ascii=False, separators=(',', ':')) for e in neuf) + '\n]\n')
a, b = lis(f'{W}/src/data/serie.json'), lis(f'{A}/index.json'); E = [e for k in range(1, 13) for e in lis(f'{D}/s{k:02d}.json')]
a['saisons'] = [next(y for y in b['saisons'] if y['n'] == n) if x['n'] == n else x for x in a['saisons']]
a['episodes'] = [next(y for y in b['episodes'] if y['id'] == x['id']) if x['id'].startswith(s) else x for x in a['episodes']]
la = {v['personnage'] for v in a['voix']}; a['voix'] += [v for v in b['voix'] if v['personnage'] not in la]
noms = {d['nom'] for d in a['decors']}; a['decors'] += [d for d in b['decors'] if d['nom'] not in noms]
for d in a['decors']: d['episodes'] = sum(e['decor']['nom'].replace("'", '’') == d['nom'].replace("'", '’') for e in E)
a['aEnregistrer'] = sum(e['aEnregistrer'] for e in E)
json.dump(a, open(f'{W}/src/data/serie.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
