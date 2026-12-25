"""Fabrique la page « Miamonde, saison 1 » : python3 tool/miamonde/page.py <dossier> (les images f1.jpg… et chansons à côté)."""
import json, sys, html
B = 'assets/data/'; S = json.load(open('tool/miamonde/s01.json')); R = {x['id']: x for x in json.load(open(B + 'recettes.json'))}; A = {x['id']: x for x in json.load(open(B + 'aliments.json'))['aliments']}
T = {}
def fouille(x):
    if isinstance(x, dict):
        n, t = next((x[k] for k in ('num', 'numero', 'n') if isinstance(x.get(k), int)), None), x.get('titre')
        if n and isinstance(t, str): T.setdefault(n, t)
        for v in x.values(): fouille(v)
    elif isinstance(x, list): [fouille(v) for v in x]
fouille(json.load(open(B + 'ia-enfants.json')))
import re; J = dict(re.findall(r"Jeu\(id: '([a-z0-9-]+)', titre: (?:\"([^\"]+)\"|'(?:[^']+)')", open('lib/jeux/catalogue.dart').read()))
M = 'janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc.'.split()
def nb(x): return f'{x:g}'.replace('.', ',')
E = []
for e in S['episodes']:
    r, a = R[e['recette']], A[e['aliment']]; v = a['v']
    E.append(dict(n=e['n'], t=e['titre'], h=e['hote'], p=e['probleme'], d=e['decouverte'], f=e['fin'], r=e['plat'], m=r['prep'] + r['cuit'], q=r['pour'], al=r['allergenes'],
        l=[' '.join(x for x in (re.sub(r' \(.*?\)', '', i[0]), '·', nb(i[1]) if i[1] else '', i[2] or '') if x).rstrip(' ·') for i in r['ing']], a=a['nom'], mo='toute l\'année' if len(a['mois']) in (0, 12) else ', '.join(M[k - 1] for k in a['mois']),
        k=[nb(v[0]), nb(v[1]), nb(v[3]), nb(v[5])], ri=(a['riche'] + a['source'])[:3], c=f"{T.get(e['cours'], 'Leçon')} (n° {e['cours']})", j=J.get(e['jeu']) or e['jeu']))
SA = [dict(n=s['n'], t=s['titre'], s=s['sujet']) for s in S['saisons']]
P = open('tool/miamonde/page.html').read().replace('/*EPISODES*/[]', json.dumps(E, ensure_ascii=False)).replace('/*SAISONS*/[]', json.dumps(SA, ensure_ascii=False)); open(sys.argv[1] + '/index.html', 'w').write(P)
print(len(E), [e['j'] for e in E if '-' in e['j']], [e['c'] for e in E if e['c'].startswith('Leçon (')], len(P)); print(json.dumps(E[0], ensure_ascii=False))
