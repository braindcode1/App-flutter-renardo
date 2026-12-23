#!/usr/bin/env python3
"""L'album ultime : les 195 pays (pays.txt).
  python3 tool/monde/monde.py donnees : build/monde/{countries,wikidata,countries-50m}.json  -> assets/data/monde.json et contours.json
      (npm : world-countries, world-atlas ; Wikidata pour la population et le point culminant)
  python3 tool/monde/monde.py prompts                -> JSON {pays-xx | capitale-xx: prompt} pour Lovable (sans texte ni drapeau)
  python3 tool/monde/monde.py decouper <planche> nom1 nom2 …  -> assets/monde/<nom>.webp (planche 5 colonnes)
Les drapeaux (assets/drapeaux/) viennent de flag-icons, jamais d'une image générée."""
import json, os, statistics, sys
ici = os.path.dirname(os.path.abspath(__file__)); racine = os.path.join(ici, '..', '..')
P = {}
for l in open(os.path.join(ici, 'pays.txt'), encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    c = l.rstrip('\n').split('|'); assert len(c) == 10 and c[0] not in P, l
    P[c[0]] = c[1:]
assert len(P) == 195
STYLE = ("Square illustration for a children's collectible card about the world. Adorable, richly detailed miniature 3D diorama on a small round floating island of earth, seen slightly from above, soft 3D animated-film style, "
         "golden adventurous light, vivid colors, soft clouds and a blurred bright blue sky around. The diorama shows {quoi}: {s}. Accurate and respectful architecture and nature. "
         "Large, centered, margins kept free of important details. Strictly no text, no letters, no digits, no logo, no flag, no card frame, no border. No human, no human face, no fox.")
def prompts():
    d = {}
    for k, c in P.items():
        en = NOMS[k]
        d[f'pays-{k}'] = STYLE.format(quoi=f'the most famous landscape of {en[0]}', s=c[7])
        d[f'capitale-{k}'] = STYLE.format(quoi=f'the city of {en[1]}, capital of {en[0]}', s=c[8])
    return d
NOMS = json.load(open(os.path.join(ici, 'noms-en.json'))) if os.path.exists(os.path.join(ici, 'noms-en.json')) else {}
CONT = {'Africa': 'Afrique', 'Europe': 'Europe', 'Asia': 'Asie', 'Oceania': 'Océanie', 'Americas': 'Amérique', 'Antarctic': ''}
# manquants dans Wikidata
SOMMETS = {'ar': ('Aconcagua', 6961), 'gm': ('Red Rock', 53), 'sn': ('Crête de Baunez', 648)}
def milliers(n): return f'{n:,}'.replace(',', '\u202f')
def rond(n):
    """Une population facile à lire : « 68,6 millions », « 550 000 »."""
    if n >= 1e9: return f'{n / 1e9:.2f} milliard'.replace('.', ',')
    if n >= 1e6:
        x = round(n / 1e6, 1) if n < 1e7 else round(n / 1e6)
        return f'{x:g} million'.replace('.', ',') + ('s' if x >= 2 else '')
    return milliers(int(round(n, -3) if n >= 1e4 else round(n, -2)))
def donnees():
    fc, fw, ft = (os.path.join(racine, 'build/monde', n) for n in ('countries.json', 'wikidata.json', 'countries-50m.json'))
    pays = {c['cca2'].lower(): c for c in json.load(open(fc))}
    wd = json.load(open(fw)); iso = {c['cca3']: k for k, c in pays.items()}
    json.dump({k: [pays[k]['name']['common'], (pays[k]['capital'] or [''])[0]] for k in P}, open(os.path.join(ici, 'noms-en.json'), 'w'), ensure_ascii=False)
    d = {}
    for k, c in P.items():
        p, w = pays[k], wd.get(k, {})
        aire = .44 if k == 'va' else (2.02 if k == 'mc' else p['area'])
        pop = max(float(x) for x in w['pop'])
        s = {}
        for x in w.get('sommet', []):
            n, _, h = x.rpartition(' ')
            try: s.setdefault(n, []).append(float(h))
            except ValueError: pass
        s = [(n, round(statistics.median(h))) for n, h in s.items()]
        som = SOMMETS.get(k) or (max(s, key=lambda x: x[1]) if s else None)
        cont = {'North America': 'Amérique du Nord', 'Central America': 'Amérique centrale', 'Caribbean': 'Caraïbes', 'South America': 'Amérique du Sud'}.get(p['subregion'], CONT[p['region']])
        x = aire / 551695
        fois = f'{x:.1f} fois la France'.replace('.', ',').replace(',0 ', ' ') if x >= 1.05 else ('la France !' if k == 'fr' else ('presque comme la France' if x > .95 else f'{1 / x:.1f} fois plus petit que la France'.replace('.', ',').replace(',0 ', ' ') if x > .1 else f'{milliers(round(1 / x))} fois plus petit que la France'))
        v = [P[iso[b]][0] for b in p['borders'] if iso.get(b) in P]
        d[k] = dict(nom=c[0], capitale=c[1], langues=c[2], monnaie=c[3], histoire=c[4], culture=c[5], plat=c[6], continent=cont, aire=aire, population=rond(pop), densite=round(pop / aire) if pop / aire >= 1 else 1,
                    fois=fois, voisins=v, mer=not p['landlocked'], sommet=f'{som[0][0].upper() + som[0][1:]}, {milliers(som[1])} m' if som else '', lat=p['latlng'][0], lng=p['latlng'][1])
    json.dump(d, open(os.path.join(racine, 'assets/data/monde.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    contours(ft, pays)
    return d
def contours(ft, pays):
    """Les côtes et frontières de Natural Earth (domaine public), en dixièmes de degré, simplifiées."""
    t = json.load(open(ft)); sx, sy = t['transform']['scale']; tx, ty = t['transform']['translate']
    arcs = []
    for a in t['arcs']:
        x = y = 0; pts = []
        for dx, dy in a: x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
        arcs.append(simplifier(pts, .12))
    num = {c['ccn3']: k for k, c in pays.items()}
    out = {}
    for g in t['objects']['countries']['geometries']:
        k = num.get(str(g.get('id', '')).zfill(3)) if g.get('id') else None
        polys = g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']] if g['type'] == 'Polygon' else []
        for poly in polys:
            r = []
            for i in poly[0]:
                a = arcs[i] if i >= 0 else arcs[~i][::-1]
                r += a if not r else a[1:]
            q = []
            for x, y in r:
                q += [round(x * 10), round(y * 10)]
            # la Crimée : Ukraine, comme pour l'ONU et la France
            z = 'ua' if k == 'ru' and all(320 <= x <= 370 for x in q[::2]) and all(440 <= y <= 465 for y in q[1::2]) else k
            if len(q) >= 6: out.setdefault(z if z in P else '', []).append(q)
    json.dump(out, open(os.path.join(racine, 'assets/data/contours.json'), 'w'), separators=(',', ':'))
    print(sum(len(q) // 2 for v in out.values() for q in v), 'points ; sans contour :', [k for k in P if k not in out])
def simplifier(p, e):
    if len(p) < 3: return p
    (x1, y1), (x2, y2) = p[0], p[-1]; dx, dy = x2 - x1, y2 - y1; n = (dx * dx + dy * dy) ** .5
    m, j = 0, 0
    for i in range(1, len(p) - 1):
        x, y = p[i]; h = abs(dy * (x - x1) - dx * (y - y1)) / n if n else ((x - x1) ** 2 + (y - y1) ** 2) ** .5
        if h > m: m, j = h, i
    return simplifier(p[:j + 1], e)[:-1] + simplifier(p[j:], e) if m > e else [p[0], p[-1]]
if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'donnees': print(len(donnees()), 'pays')
    elif cmd == 'prompts': print(json.dumps(prompts(), ensure_ascii=False, indent=1))
    elif cmd == 'decouper':
        from PIL import Image
        im = Image.open(sys.argv[2]).convert('RGB'); c = im.width // 5
        os.makedirs(os.path.join(racine, 'assets/monde'), exist_ok=True)
        for i, n in enumerate(sys.argv[3:]):
            assert n.split('-')[1] in P, n
            x, y = i % 5 * c, i // 5 * c
            im.crop((x, y, x + c, y + c)).resize((320, 320), Image.LANCZOS).save(os.path.join(racine, f'assets/monde/{n}.webp'), quality=60, method=6)
