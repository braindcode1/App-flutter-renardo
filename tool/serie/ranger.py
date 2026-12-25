"""python3 ranger.py <sortie d'assembler.py> <dossier du site> s01 s02 : range sur le site SEULEMENT ces saisons ; celles des autres sessions ne bougent pas."""
import json, shutil, sys
A, W, *L = sys.argv[1:]; I = W + '/src/data/serie.json'; a, b = json.load(open(A + '/index.json')), json.load(open(I))
for s in L: shutil.copy(f'{A}/{s}.json', f'{W}/src/data/serie/{s}.json')
N = {int(s[1:]) for s in L}; se = {x['n']: x for x in a['saisons']}; ep = {x['id']: x for x in a['episodes']}
b['saisons'] = [se[x['n']] if x['n'] in N else x for x in b['saisons']]
b['episodes'] = [ep[x['id']] if x['id'][:3] in L else x for x in b['episodes']]
P = {x['personnage'] for x in b['voix']}; b['voix'] += [x for x in a['voix'] if x['personnage'] not in P]
b['aEnregistrer'] = sum(x['aEnregistrer'] for x in b['saisons']); json.dump(b, open(I, 'w'), ensure_ascii=False, indent=0); print('rangé', *L)
