#!/usr/bin/env python3
"""Le code de la route : panneaux, marques et questions de l'examen.
  python3 tool/permis/creer.py donnees                      -> assets/data/permis.json (lu par l'application et par les jeux)
  python3 tool/permis/creer.py images <signs.generated.js> <dossier des logos>   -> assets/jeux/images/{panneau,marque}-*.webp
Sources, téléchargées avec `npm pack` et jamais exécutées : @road-signs/fr (dist/esm/signs.generated.js, dessins de Wikimedia Commons)
et car-brand-logos. Les panneaux ne sont jamais redessinés. Images : node et Playwright (tool/permis/rendre.cjs)."""
import json, re, subprocess, sys
from pathlib import Path
ICI = Path(__file__).resolve().parent; R = ICI.parents[1]; IMG = R / 'assets/jeux/images'
FAMILLES = {  # id: (titre, forme, à retenir, couleur)
    'danger': ('Attention, danger', 'Le triangle au bord rouge', 'Il prévient : un danger arrive. On ralentit.', '#C0392B'),
    'priorite': ('Qui passe en premier ?', 'Des formes à part', 'On les reconnaît même couverts de neige.', '#B7791F'),
    'interdiction': ('C’est interdit', 'Le rond rouge', 'Il interdit. Ce qui est dessiné, on ne le fait pas.', '#A61E1E'),
    'obligation': ('C’est obligatoire', 'Le rond bleu', 'Il oblige. On fait ce qui est dessiné.', '#1F4FA3'),
    'indication': ('Bon à savoir', 'Le carré ou le rectangle', 'Il donne un renseignement utile.', '#2864B7'),
    'service': ('En chemin', 'Le carré blanc au bord bleu', 'Il montre un endroit utile : manger, dormir, se soigner.', '#0E7490'),
    'fin': ('C’est fini', 'Une barre en travers', 'La règle d’avant s’arrête ici.', '#4A5568'),
    'plaque': ('Les petites plaques', 'Sous un panneau', 'Elles précisent le panneau du dessus.', '#5B4B8A'),
}
PAYS = {'fr': 'France', 'ro': 'Roumanie', 'de': 'Allemagne', 'gb': 'Royaume-Uni', 'it': 'Italie', 'es': 'Espagne', 'cz': 'Tchéquie', 'se': 'Suède', 'jp': 'Japon', 'kr': 'Corée du Sud', 'us': 'États-Unis', 'cn': 'Chine'}
def lignes(f): return [l for l in (ICI / f).read_text(encoding='utf-8').splitlines() if l.strip() and l[0] != '#']

def lire():
    P, fam = [], None
    for l in lignes('panneaux.txt'):
        if l.startswith('= '): fam = l[2:].strip(); assert fam in FAMILLES, fam; continue
        code, fichier, nom, sens, *m = l.split('|'); assert len(nom) <= 44 and len(sens) <= 125, (code, len(nom), len(sens))
        P.append(dict(id=code.lower(), famille=fam, nom=nom, sens=sens, route=bool(m and m[0] == 'm'), _f=fichier))
    M = []
    for l in lignes('marques.txt'):
        i, logo, nom, pays, an, modeles, signe, savais, ecrit = l.split('|')
        M.append(dict(id=i, nom=nom, pays=pays, terre=PAYS[pays], an=int(an), modeles=modeles.split(';'), signe=signe, savais=savais, ecrit=ecrit == '1', _f=logo))
    Q = []
    for l in lignes('questions.txt'):
        th, img, q, bon, f1, f2, ex = l.split('|'); d = dict(theme=th, q=q, choix=[bon, f1, f2], explication=ex)
        if img.startswith('image:'): d['image'] = 'code-' + img[6:]
        elif img.startswith('feu-'): d['feu'] = img[4:]
        else: d['panneau'] = img.lower(); assert any(p['id'] == img.lower() for p in P), img
        Q.append(d)
    for L in (P, M): assert len({x['id'] for x in L}) == len(L) and len({x['nom'] for x in L}) == len(L), sorted(x['nom'] for x in L if sum(y['nom'] == x['nom'] for y in L) > 1)
    return P, M, Q

def donnees():
    P, M, Q = lire(); nu = lambda L: [{k: v for k, v in x.items() if k[0] != '_'} for x in L]
    d = dict(familles=[dict(id=k, titre=a.replace('’', "'"), forme=b, regle=c, couleur=e) for k, (a, b, c, e) in FAMILLES.items()], panneaux=nu(P), marques=nu(M), questions=Q)
    (R / 'assets/data/permis.json').write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8'); print(len(P), 'panneaux,', len(M), 'marques,', len(Q), 'questions')
    for n in [f'panneau-{p["id"]}' for p in P] + [f'marque-{m["id"]}' for m in M] + [q['image'] for q in Q if 'image' in q]:
        if not (IMG / f'{n}.webp').exists(): print('image à faire :', n)

def images(signes, logos):
    P, M, _ = lire(); S = {}
    for x in re.split(r'\n    \{\n', Path(signes).read_text(encoding='utf-8'))[1:]:
        m = re.search(r'assets/\w+/[^/]+/(?:France_road_sign_)?([^"/]+?)_\d+x\d+\.(?:png|jpg)', x); v = re.search(r'\n        svg: ("(?:[^"\\]|\\.)*")', x)
        if m and v: S[m[1]] = json.loads(v[1])
    T = [dict(nom=f'panneau-{p["id"]}', svg=S[p['_f']]) for p in P] + [dict(nom=f'marque-{m["id"]}', fichier=str(Path(logos).resolve() / m['_f'])) for m in M]
    subprocess.run(['node', str(ICI / 'rendre.cjs'), str(IMG)], input=json.dumps(T), text=True, check=True)

if __name__ == '__main__': donnees() if sys.argv[1] == 'donnees' else images(*sys.argv[2:4])
