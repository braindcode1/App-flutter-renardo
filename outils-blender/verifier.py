"""Compare les GLB avant/après en lisant leur JSON : animations, pistes, valeurs des clés, pose de repos,
nœuds de maillage, triangles, taille. Usage : python verifier.py <dossier_avant> <dossier_apres> [fichiers relatifs...]"""
import os, sys, json, bisect
from glb_json import resume, lire
from anim_json import pistes

DOSSIERS = ['circuit', 'objets', 'objets-anim', 'animaux']
PROTEGES = {'Siege'}


def interp(t, v, x, quat):
    i = bisect.bisect_left(t, x)
    if i <= 0:
        return v[0]
    if i >= len(t):
        return v[-1]
    a = (x - t[i - 1]) / (t[i] - t[i - 1]) if t[i] > t[i - 1] else 0
    p, q = v[i - 1], v[i]
    if quat and sum(pp * qq for pp, qq in zip(p, q)) < 0:
        q = [-c for c in q]
    r = [pp + (qq - pp) * a for pp, qq in zip(p, q)]
    if quat:
        n = sum(c * c for c in r) ** 0.5 or 1
        r = [c / n for c in r]
    return r


def ecart(a, b, quat):
    d = max(abs(x - y) for x, y in zip(a, b))
    if quat:
        d = min(d, max(abs(x + y) for x, y in zip(a, b)))
    return d


def repos(f):
    j, _ = lire(f)
    return {n.get('name'): (n.get('translation', [0, 0, 0]), n.get('rotation', [0, 0, 0, 1]), n.get('scale', [1, 1, 1])) for n in j['nodes']}


def comparer(fa, fb):
    a, b = resume(fa), resume(fb)
    pb_ = []
    if set(a['anims']) - set(b['anims']):
        pb_.append('animations perdues %s' % sorted(set(a['anims']) - set(b['anims'])))
    for n, x in a['anims'].items():
        y = b['anims'].get(n)
        if y and y['pistes'] < x['pistes']:
            pb_.append('%s : %d pistes < %d' % (n, y['pistes'], x['pistes']))
        if y and abs(y['duree'] - x['duree']) > 0.02:
            pb_.append('%s : durée %.3f ≠ %.3f' % (n, y['duree'], x['duree']))
    if set(a['cibles']) - set(b['cibles']):
        pb_.append('nœuds animés perdus %s' % sorted(set(a['cibles']) - set(b['cibles'])))
    if 'Accent' in a['materiaux'] and 'Accent' not in b['materiaux']:
        pb_.append('matériau Accent perdu')
    for n in PROTEGES:
        if n in a['noms_noeuds'] and n not in b['noms_noeuds']:
            pb_.append('nœud %s perdu' % n)
    # valeurs des animations d'origine
    err_anim = 0.0
    if a['anims']:
        pa, pb2 = pistes(fa), pistes(fb)
        for k, (t, v, _) in pa.items():
            if k not in pb2:
                pb_.append('piste perdue %s' % (k,))
                continue
            t2, v2, _ = pb2[k]
            q = k[2] == 'rotation'
            for x, val in zip(t, v):
                err_anim = max(err_anim, ecart(val, interp(t2, v2, x, q), q))
        if err_anim > 2e-3:
            pb_.append('animation modifiée (écart max %.4f)' % err_anim)
    # pose de repos des nœuds conservés (sauf maillages fusionnés : leur repère change)
    ra, rb = repos(fa), repos(fb)
    err_repos = 0.0
    garder = set(a['cibles']) | PROTEGES
    for n in garder:
        if n in ra and n in rb:
            for i, q in ((0, False), (1, True), (2, False)):
                err_repos = max(err_repos, ecart(ra[n][i], rb[n][i], q))
    if err_repos > 2e-3:
        pb_.append('pose de repos modifiée (écart max %.4f)' % err_repos)
    if b['tris'] > a['tris']:
        pb_.append('triangles en hausse')
    if b['noeuds_mesh'] > a['noeuds_mesh']:
        pb_.append('plus de nœuds de maillage')
    if b['octets'] > 2 * a['octets']:
        pb_.append('fichier ×%.1f' % (b['octets'] / a['octets']))
    return {
        'mesh': [a['noeuds_mesh'], b['noeuds_mesh']], 'tris': [a['tris'], b['tris']], 'ko': [a['octets'] // 1024, b['octets'] // 1024],
        'pistes': [sum(x['pistes'] for x in a['anims'].values()), sum(x['pistes'] for x in b['anims'].values())],
        'couleur': b['couleur'], 'err_anim': round(err_anim, 5), 'err_repos': round(err_repos, 5), 'problemes': pb_,
    }


if __name__ == '__main__':
    av, ap = sys.argv[1], sys.argv[2]
    liste = sys.argv[3:]
    if not liste:
        liste = [f'{d}/{f}' for d in DOSSIERS for f in sorted(os.listdir(os.path.join(ap, d))) if f.endswith('.glb')]
    res = {}
    for r in liste:
        try:
            res[r] = comparer(os.path.join(av, r), os.path.join(ap, r))
        except Exception as e:
            res[r] = {'problemes': ['lecture impossible %r' % e]}
        print(r, json.dumps(res[r], ensure_ascii=False))
    json.dump(res, open(os.path.join(ap, '_verification.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
