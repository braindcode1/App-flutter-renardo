"""Fabrique toutes les pages sans les dessiner et cherche ce qui manque : images, voix, mots interdits, bulles vides."""
from concurrent.futures import ProcessPoolExecutor
from pages import *


def f(l):
    try:
        p = fabrique(l)
    except Exception as e:
        return l['id'], 0, [repr(e)[:160]]
    ab = [x for q in p for x in re.findall(r'src="file://([^"]+)"', q['html']) if not Path(x).exists()] + [str(v) for q in p for v in q['voix'] if not Path(v).exists()]
    ab += [m[0] for q in p for m in re.finditer(r'Renardeau|\bNone\b|undefined|</?\w+>|\[(?![A-Z]{2}\])\w+\]', q['texte'])]
    return l['id'], len(p), ab[:3] + ([] if 6 <= len(p) <= (34 if l['genre'] == 'tome' else 26) else ['nombre de pages']) + (['page sans texte'] if any(not q['texte'].strip() for q in p) else [])


if __name__ == '__main__':
    L = lire(ICI / 'livres.json')
    with ProcessPoolExecutor() as ex:
        R = list(ex.map(f, L, chunksize=20))
    b = [r for r in R if r[2]]
    print(len(L), 'livres,', sum(r[1] for r in R), 'pages,', len(b), 'à revoir')
    print(*b[:40], sep='\n')
    raise SystemExit(bool(b))
