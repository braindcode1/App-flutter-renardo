"""Prépare le jeu des cartes pour le site : python3 tool/cartes-devoirs/site.py <dossier du site>
→ src/data/jeu-cartes.json, public/cartes-riko/devoirs/*.webp, public/cartes-riko/ultra/*.webp et les voix public/voix-riko/cartes-*.mp3"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

A, S = Path(__file__).resolve().parents[2], Path(sys.argv[1])
lire = lambda f: json.loads((A / f).read_text())
ia, cat, cartes, monde = lire('assets/data/ia-enfants.json'), lire('assets/data/cartes.json'), lire('assets/data/cartes-devoirs.json'), lire('assets/data/monde.json')
pays = {k: p['nom'] for k, p in monde.items()}
mondes = {m: e for e, l in re.findall(r"MondeElement\('(\w+)'.*?\[(.*?)\]", (A / 'lib/data/aventure.dart').read_text()) for m in re.findall(r"'([\w-]+)'", l)}
chap = {c['n']: c['matiere'] for c in ia['chapitres']}
eleves = [dict(id=i, nom=n, element=e) for i, n, e in re.findall(r"EleveUltra\('(\w+)', '(.+?)', ElementCarte\.(\w+)\)", (A / 'lib/data/familles.dart').read_text())]
lecons = {a['num']: a for a in ia['activites']}
elt = lambda n: mondes.get(chap[lecons[n]['chap']], 'terre')
voix, img = lire('assets/voix/index.json'), []


def image(src, dst, t, q=66):
    img.append((A / src, S / 'public/cartes-riko' / dst, t, q))


L = []
for c in cartes:
    n = c['num']
    L.append({k: v for k, v in dict(num=n, id=c['id'], type=c['type'], nom=c['nom'], latin=c.get('latin'), rayon=c['rayon'], savais=c['savais'], pays=pays[c['pays']], sert=c['sert'], saison=c.get('saison'), mange=c.get('mange'), donne=c.get('donne'), lien=c.get('lien'), energie=c.get('energie'), matiere=c.get('matiere'), pouvoir=c['pouvoir'], effet=c['effet'], element=elt(n), lecon=lecons[n]['titre']).items() if v})
    image(f"assets/cartes/devoirs/{c['id']}.webp", f"devoirs/{c['id']}.webp", 320)
par = {c['num']: c for c in cartes}
familles = []
for e in {x['element']: 0 for x in eleves}:
    for i, x in enumerate([x for x in eleves if x['element'] == e]):
        # la première leçon de l'élève dont la carte nature est une plante
        n = next(n for n in sorted(lecons) if elt(n) == e and n % 5 == i and par[n]['type'] in ('arbre', 'fleur') and n not in {f['num'] for f in familles})
        k, code = cat[str(n)], cat[str(n)].get('pays') or par[n]['pays']
        familles.append(dict(num=n, eleve=x['id'], nom=x['nom'], element=e, lecon=lecons[n]['titre'], animal=k['nom'], vege=k['vege']['nom'], nature=par[n]['nom'], pays=pays[code], code=code, devoir=par[n]['id']))
        image(f'assets/cartes/carte-{n}.webp', f'ultra/animal-{n}.webp', 240)
        image(f'assets/cartes/vege-{n}.webp', f'ultra/vege-{n}.webp', 240)
        image(f'assets/drapeaux/{code}.webp', f'ultra/pays-{code}.webp', 200)
        image(f"assets/cartes/ultra/eleve-{x['id']}.webp", f"ultra/eleve-{x['id']}.webp", 640, 74)
for e in ('terre', 'feu', 'eau', 'vent', 'air'):
    image(f'assets/cartes/ultra/element-{e}.webp', f'ultra/element-{e}.webp', 420, 72)
image('assets/cartes/ultra/dos-ultra.webp', 'ultra/dos-ultra.webp', 480, 74)


def convertir(x):
    s, d, t, q = x
    if not s.exists(): return str(s.name)
    if d.exists() and d.stat().st_mtime > s.stat().st_mtime: return None
    d.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['convert', s, '-resize', f'{t}x{t}>', '-quality', str(q), '-define', 'webp:method=5', d], check=True)


with ThreadPoolExecutor(3) as ex: print('manquent', [x for x in ex.map(convertir, img) if x])
(S / 'public/voix-riko').mkdir(exist_ok=True)
clips = {k: v for k, v in voix.items() if (A / f'assets/voix/{k}.mp3').exists() and k in {f'cartes-{x}' for x in 'bienvenue famille etoiles devoir evolution forces choisir elements avantage lien trois-points perfect ultra nature materiel voici-ultra reunie cri terre feu eau vent air effet-S effet-C effet-V effet-D effet-P effet-B'.split()}}
for k in clips: (S / f'public/voix-riko/{k}.mp3').write_bytes((A / f'assets/voix/{k}.mp3').read_bytes())
(S / 'src/data/jeu-cartes.json').write_text(json.dumps(dict(cartes=L, familles=familles, voix=clips), ensure_ascii=False, indent=1) + '\n')
print(len(L), len(familles), len(clips), [f"{f['nom']} {f['num']}" for f in familles])
