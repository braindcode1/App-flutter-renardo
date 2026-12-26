"""Les briques des cahiers : blocs d'exercices, calculs vérifiés et jeux fabriqués avec leur solution."""
import random
from fractions import Fraction

LETTRES = 'abcdefghijklmnopqrstuvwxyz'


def n(x):
    """Un nombre écrit à la française : 12 500 ; 3,5."""
    if isinstance(x, Fraction):
        x = int(x) if x.denominator == 1 else float(x)
    if isinstance(x, float):
        s = f'{x:.3f}'.rstrip('0').rstrip('.')
        a, _, b = s.partition('.')
        return n(int(a)) + (',' + b if b else '')
    return f'{x:,}'.replace(',', '\u202f') if abs(x) >= 1000 else str(x)


def calcul(expr):
    """« 7 × 8 » → [« 7 × 8 = », « 56 »]."""
    v = eval(expr.replace('×', '*').replace('÷', '/').replace(',', '.').replace('\u202f', '').replace('−', '-'))
    v = round(v, 6)
    return [f'{expr} =', n(int(v)) if float(v).is_integer() else n(float(v))]


def ex(titre, consigne, items, cols=2, trait=1, s=None):
    return {'s': s, 'k': 'ex', 't': titre, 'c': consigne, 'i': [list(map(str, x)) for x in items], 'n': cols, 'l': trait}


def calculs(titre, consigne, *exprs, cols=3):
    return ex(titre, consigne, [calcul(e) for e in exprs], cols)


def regle(titre, *lignes, e=None, s=None):
    """Un mini-cours ; e : l'exemple, s : le schéma dessiné dessous."""
    return {'k': 'regle', 't': titre, 'l': list(lignes), 'e': e, 's': s}


def libre(titre, consigne, lignes=4):
    return {'k': 'libre', 't': titre, 'c': consigne, 'l': lignes}


def page(titre, matiere, *blocs):
    return {'t': titre, 'm': matiere, 'b': list(blocs)}


def quiz(titre, *q):
    """[question, choix séparés par « / », bonne réponse]."""
    for a, c, r in q:
        assert r in [x.strip() for x in c.split('/')], (a, r)
    return ex(titre, 'Entoure la bonne réponse.', [[f'{a}\n{c.replace("/", "  ·  ")}', r] for a, c, r in q], 1, 0)


VILAINS = 'CON CUL PUTE SEXE MERD SALOP BITE COUIL PIPI CACA NAZI SS PD MORT TUE NUL VIOL SEIN NUE TETON ANUS'.split()


def grille(mots, l=11):
    """Une grille de mots cachés, toujours la même pour les mêmes mots ; mots à plat ou debout."""
    r = random.Random(''.join(mots))
    while True:
        g, places = [[''] * l for _ in range(l)], []
        for m in sorted(mots, key=len, reverse=True):
            libres = []
            for d in ((0, 1), (1, 0)):
                for y in range(l - d[0] * (len(m) - 1)):
                    for x in range(l - d[1] * (len(m) - 1)):
                        if all(g[y + d[0] * k][x + d[1] * k] in ('', c) for k, c in enumerate(m)):
                            libres.append((y, x, d))
            if not libres:
                break
            y, x, d = r.choice(libres)
            for k, c in enumerate(m):
                g[y + d[0] * k][x + d[1] * k] = c
            places.append((m, y, x, d))
        else:
            for y in range(l):
                for x in range(l):
                    g[y][x] = g[y][x] or r.choice('AEIOULNRSTMPCD')
            lignes = [''.join(x) for x in g] + [''.join(x) for x in zip(*g)]
            if any(v in x or v in x[::-1] for x in lignes for v in VILAINS if not any(v in m or v in m[::-1] for m in mots)):
                continue
            for m, y, x, d in places:
                assert ''.join(g[y + d[0] * k][x + d[1] * k] for k in range(len(m))) == m
            return {'k': 'grille', 't': 'Les mots cachés de l\'été', 'c': 'Trouve les mots, à plat ou debout, et colorie-les.', 'g': [''.join(x) for x in g], 'mots': mots}


def labyrinthe(graine, l, h):
    """Des murs à droite (1) et en bas (2) de chaque case, et le seul chemin du coin en haut à gauche au coin en bas à droite."""
    r = random.Random(graine)
    murs, vus, pile = [[3] * l for _ in range(h)], {(0, 0)}, [(0, 0)]
    venu = {}
    while pile:
        y, x = pile[-1]
        v = [(a, b) for a, b in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)) if 0 <= a < h and 0 <= b < l and (a, b) not in vus]
        if not v:
            pile.pop()
            continue
        a, b = r.choice(v)
        murs[min(y, a)][min(x, b)] &= ~(1 if a == y else 2)
        vus.add((a, b))
        venu[(a, b)] = (y, x)
        pile.append((a, b))
    c = [(h - 1, l - 1)]
    while c[-1] != (0, 0):
        c.append(venu[c[-1]])
    return {'l': l, 'h': h, 'm': murs, 'c': c[::-1]}


def sudoku(graine, n, bl, bh, vides):
    """Une grille n × n (blocs de bl sur bh) à solution unique."""
    r = random.Random(graine)

    def possibles(g, y, x):
        pris = set(g[y]) | {g[k][x] for k in range(n)} | {g[a][b] for a in range(y // bh * bh, y // bh * bh + bh) for b in range(x // bl * bl, x // bl * bl + bl)}
        return [v for v in range(1, n + 1) if v not in pris]

    def solutions(g, max_):
        case = min(((len(possibles(g, y, x)), y, x) for y in range(n) for x in range(n) if not g[y][x]), default=None)
        if case is None:
            return [[l[:] for l in g]]
        out, (_, y, x) = [], case
        p = possibles(g, y, x)
        r.shuffle(p)
        for v in p:
            g[y][x] = v
            out += solutions(g, max_ - len(out))
            g[y][x] = 0
            if len(out) >= max_:
                break
        return out
    plein = solutions([[0] * n for _ in range(n)], 1)[0]
    g, cases = [l[:] for l in plein], [(y, x) for y in range(n) for x in range(n)]
    r.shuffle(cases)
    for y, x in cases:
        if sum(l.count(0) for l in g) >= vides:
            break
        v, g[y][x] = g[y][x], 0
        if len(solutions(g, 2)) > 1:
            g[y][x] = v
    assert solutions(g, 2) == [plein]
    return {'n': n, 'bl': bl, 'bh': bh, 'g': g, 's': plein}
