"""Installe le studio de la série sur une machine neuve : personnages 3D, animaux, décors, musiques et voix.
python3 tool/serie/studio.py <dépôt du site cloné> <dossier du studio> [id de carte…]
Les fichiers viennent de la bibliothèque du site (src/data/atelier.json donne leur place dans les paquets). Relancer ne reprend que ce qui manque.
Les personnages 3D sont protégés : ne jamais les mettre dans un dépôt public.  Ensuite : . <studio>/env.sh"""
import gzip, json, os, re, subprocess, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); W, S = (os.path.abspath(x) for x in sys.argv[1:3]); SITE = 'https://renardeau-aventure-apprend.lovable.app'
lis = lambda n: json.load(open(f'{W}/src/data/{n}.json')); P = lis('atelier-paquets'); place = {}
for p in lis('atelier'):
    d = 0
    for nom, t, *r in p['e']: place[nom] = (p['f'], d, t, bool(r)); d += t
def prends(x):
    nom, dest = x
    if os.path.exists(dest): return
    f, d, t, gz = place[nom]; os.makedirs(os.path.dirname(dest), exist_ok=True)
    for essai in range(4):
        try:
            q = urllib.request.Request(P[f] if P[f].startswith('http') else SITE + P[f], headers={'Range': f'bytes={d}-{d + t - 1}', 'User-Agent': 'studio-riko'})
            with urllib.request.urlopen(q, timeout=120) as r: b = r.read(); b = b if r.status == 206 else b[d:d + t]
            assert len(b) == t; open(dest + '.tmp', 'wb').write(gzip.decompress(b) if gz else b); return os.replace(dest + '.tmp', dest)
        except Exception as e:
            if essai == 3: print('RATÉ', nom, repr(e)[:120])
            time.sleep(2 * essai + 1)
cartes = set(sys.argv[3:]) | {'hulotte'}   # hulotte prête ses gestes aux petits animaux
for d, _, F in os.walk(ICI):
    for f in F:
        if f.endswith('.mjs'): cartes |= set(re.findall(r"carte\('([a-z0-9-]+)'", open(f'{d}/{f}').read()))
L = [(n, f'{S}/profs/{n}') for n in place if n.startswith('glb-prof-')] + [(n, f'{S}/decors/{n}') for n in place if re.match(r'(decor|pano)-.*jpg', n)]
L += [(n, f'{S}/glb/esp/a-{n[11:]}') for n in place if n.startswith('glb-espece-')] + [(n, f'{S}/generique/{n[6:]}') for n in place if n.startswith('serie-')]
for c in sorted(cartes):
    if f'glb-{c}.glb' in place: L.append((f'glb-{c}.glb', f'{S}/glb/{"perso" if c == "hulotte" else "tout"}/{c}.glb'))
    else: print('carte absente de la bibliothèque :', c)
with ThreadPoolExecutor(8) as X: list(X.map(prends, L))
for d in ('file', 'film', 'planches', 'recolte'): os.makedirs(f'{S}/{d}', exist_ok=True)
if not os.path.exists(S + '/eleves/lina.glb'): subprocess.run([sys.executable, ICI + '/eleves.py', S + '/eleves'], check=True)
open(S + '/env.sh', 'w').write(f'''export STUDIO={S} SITE={W} ATELIER={S}/profs DECORS={S}/decors PERSOS={S}/glb/perso ELEVES={S}/eleves CHANSON={S}/generique
export VOIX={W}/public/voix-riko/bibliotheque REPLIQUES={W}/public/voix-riko/serie E=.6667 Q=.6667
''')
print(sum(os.path.exists(d) for _, d in L), 'fichiers sur', len(L), '· studio prêt : .', S + '/env.sh')
