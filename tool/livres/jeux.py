"""Les pages de jeux et de coloriage, dessinées à partir de nos images. Chaque jeu est tiré au sort, puis vérifié."""
import colorsys, random
from PIL import Image
from donnees import *

FRUITS = 'pomme poire fraise citron orange banane cerise abricot kiwi raisin framboise figue pasteque avocat myrtille'.split()
LEGUMES = 'carotte tomate courgette brocoli radis poireau betterave epinard concombre aubergine navet artichaut asperge oignon champignon'.split()
OBJETS = 'cle livre horloge parapluie ampoule bougie lampe chapeau couronne boussole masque chaise verre tasse gateau prune'.split()
BETES = 'riko souris ours loup faon ecureuil castor herisson chat mouton raton marmotte tortue baleine elephant dromadaire vache pie grenouille rainette poisson cigogne'.split()
NOMS_IM = {'cle': 'la clé', 'epinard': "l'épinard", 'pasteque': 'la pastèque'}
VIVIER = [x for x in FRUITS + LEGUMES + OBJETS + BETES if x in DECOUPES or x in POSES]


def outils():
    import pages
    return pages


def im(i):
    return DECOUPES.get(i) or perso(i, '', 0)


def bal(i, st=''):
    return f'<img src="file://{im(i)}" style="{st}">'


def P(html, texte):
    return outils().P('', html, (), texte)


def tete(titre, cons):
    o = outils()
    return f'<div class="f"><h2>{o.e_(o.esp(titre))}</h2><p class="cons">{o.e_(o.esp(cons))}</p>'


def renverse(t):
    o = outils()
    return f'<p style="transform:rotate(180deg);font-size:19px;text-align:center;opacity:.75">{o.e_(o.esp(t))}</p>'


# ---------- les jeux : chacun rend (page, solution) ----------
def labyrinthe(rnd, a, heros, mots, but):
    n = [5, 6, 8, 10, 12, 14, 16, 19][a]
    m = n + max(0, n // 8)
    murs = {(x, y): {'E', 'S'} for x in range(n) for y in range(m)}
    vus, pile, parent = {(0, 0)}, [(0, 0)], {}
    while pile:
        x, y = pile[-1]
        v = [(x + dx, y + dy, d) for dx, dy, d in ((1, 0, 'E'), (-1, 0, 'O'), (0, 1, 'S'), (0, -1, 'N')) if 0 <= x + dx < n and 0 <= y + dy < m and (x + dx, y + dy) not in vus]
        if not v:
            pile.pop()
            continue
        X, Y, d = rnd.choice(v)
        (murs[(x, y)] if d in 'ES' else murs[(X, Y)]).discard({'E': 'E', 'S': 'S', 'O': 'E', 'N': 'S'}[d])
        vus.add((X, Y))
        parent[(X, Y)] = (x, y)
        pile.append((X, Y))
    c = 100
    t = ''.join((f'M{(x + 1) * c} {y * c}v{c}' if 'E' in k else '') + (f'M{x * c} {(y + 1) * c}h{c}' if 'S' in k else '') for (x, y), k in murs.items())
    ch, q = [], (n - 1, m - 1)
    while q in parent:
        ch.append(q)
        q = parent[q]
    ch.append((0, 0))
    svg = lambda sol: f'<svg viewBox="-12 -12 {n * c + 24} {m * c + 24}" style="width:100%;height:100%"><rect width="{n * c}" height="{m * c}" fill="#fff"/><path d="{t}" stroke="#26223a" stroke-width="{c * .14}" stroke-linecap="round" fill="none"/><path d="M{c * .1} 0H{n * c}V{m * c - c}M0 {c}V{m * c}H{n * c - c * .1}" stroke="#26223a" stroke-width="{c * .16}" stroke-linecap="round" fill="none"/>' + (f'<polyline points="{" ".join(f"{x * c + 50},{y * c + 50}" for x, y in ch)}" stroke="#d7263d" stroke-width="26" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' if sol else '') + '</svg>'
    obj = rnd.choice(['cle', 'livre', 'couronne', 'gateau', 'chapeau', 'boussole'])
    h = tete('Le labyrinthe', but) + f'<div style="flex:1;min-height:0;display:flex;flex-direction:column"><div style="height:100px">{bal(heros, "height:100%")}</div><div style="flex:1;min-height:0">{svg(False)}</div><div style="height:100px;display:flex;justify-content:flex-end">{bal(obj, "height:100%")}</div></div></div>'
    return P(h, 'Le labyrinthe. ' + but), ('Le labyrinthe', svg(True))


def mots_meles(rnd, a, heros, mots, but):
    n = max(max(map(len, mots)), [5, 6, 7, 8, 9, 10, 11, 12][a])
    dirs = [(1, 0), (0, 1)] + ([(1, 1)] if a >= 4 else []) + ([(-1, 0), (1, -1)] if a >= 6 else [])
    while True:
        g, pos, ok = {}, set(), True
        for w in sorted(mots, key=len, reverse=True):
            for _ in range(300):
                dx, dy = rnd.choice(dirs)
                x, y = rnd.randrange(n), rnd.randrange(n)
                cs = [(x + dx * i, y + dy * i) for i in range(len(w))]
                if all(0 <= X < n and 0 <= Y < n and g.get((X, Y), L) == L for (X, Y), L in zip(cs, w)):
                    g.update(zip(cs, w))
                    pos |= set(cs)
                    break
            else:
                ok = False
        if ok:
            break
    for x in range(n):
        for y in range(n):
            g.setdefault((x, y), rnd.choice('AEIOULNRSTMPCD'))
    t = lambda sol, w: f'<table class="m" style="--w:{w}px;font-size:{w * .6}px">' + ''.join('<tr>' + ''.join(f'<td{" style=background:#ffd640" if sol and (x, y) in pos else ""}>{g[x, y]}</td>' for x in range(n)) + '</tr>' for y in range(n)) + '</table>'
    h = tete('Les mots cachés', f'{len(mots)} mots se cachent dans la grille. ' + but) + t(False, min(74, 760 // n)) + '<div class="mots">' + ''.join(f'<span>{w}</span>' for w in mots) + '</div></div>'
    return P(h, 'Les mots cachés. ' + ', '.join(mots)), ('Les mots cachés', t(True, 250 // n))


def tirage(rnd, k, pool=None):
    return rnd.sample(pool or VIVIER, k)


def intrus(rnd, a, heros, mots, but):
    c = [2, 3, 3, 3, 4, 4, 4, 5][a]
    n = c * c
    if a <= 2:
        x, y = tirage(rnd, 2)
        l = [x] * n
        k = rnd.randrange(n)
        l[k] = y
        cons = 'Un seul n’est pas pareil. Lequel ?'
        sol = f'c’est le numéro {k + 1}'
    else:
        A, B, q = rnd.choice([(FRUITS, LEGUMES, 'un légume du jardinier'), (LEGUMES[:9], FRUITS, 'un fruit'), (BETES, OBJETS, 'un objet'), (OBJETS, BETES, 'un animal')])
        A, B = [x for x in A if x in VIVIER], [x for x in B if x in VIVIER and x != 'tomate']
        A = [x for x in A if x not in ('tomate', 'avocat', 'champignon', 'concombre', 'courgette', 'aubergine')]
        B = [x for x in B if x not in ('avocat', 'champignon', 'concombre', 'courgette', 'aubergine')]
        l = [A[i % len(A)] for i in rnd.sample(range(max(n, len(A))), n)]
        k = rnd.randrange(n)
        l[k] = rnd.choice(B)
        cons = 'Toutes ces images vont ensemble, sauf une. Laquelle ?'
        sol = f'le numéro {k + 1}, c’est {q}'
    h = tete('L’intrus', cons) + f'<div class="grille" style="grid-template-columns:repeat({c},1fr);grid-template-rows:repeat({c},1fr)">' + ''.join(f'<div class="c">{bal(x, "height:86%")}<span style="position:absolute;left:10px;top:6px;font-size:22px;color:var(--c)">{i}</span></div>' for i, x in enumerate(l, 1)) + '</div></div>'
    return P(h, 'L’intrus. ' + cons), ('L’intrus', sol)


def ombres(rnd, a, heros, mots, but):
    k = [3, 3, 4, 5, 6, 6, 7, 7][a]
    l = tirage(rnd, k)
    m = l[:]
    while any(x == y for x, y in zip(l, m)):
        rnd.shuffle(m)
    h = tete('Les ombres', 'Relie chaque personnage à son ombre.') + f'<div class="grille" style="grid-template-columns:270px 1fr 270px;grid-template-rows:repeat({k},1fr)">' + ''.join(f'<div class="c" style="flex-direction:row;gap:20px"><b style="font-size:32px;color:var(--c)">{i}</b>{bal(x, "height:92%;max-width:180px")}</div><div></div><div class="c" style="flex-direction:row;gap:20px">{bal(y, "height:92%;max-width:180px;filter:brightness(0)")}<b style="font-size:32px;color:var(--c)">{"ABCDEFG"[i - 1]}</b></div>' for i, (x, y) in enumerate(zip(l, m), 1)) + '</div></div>'
    return P(h, 'Les ombres. Relie chaque personnage à son ombre.'), ('Les ombres', ', '.join(f'{i}-{"ABCDEFG"[m.index(x)]}' for i, x in enumerate(l, 1)))


def compter(rnd, a, heros, mots, but):
    k = [2, 3, 3, 4, 4, 5, 5, 6][a]
    maxi = [4, 5, 7, 8, 9, 10, 12, 13][a]
    l = tirage(rnd, k)
    nb = [rnd.randint(2, maxi) for _ in l]
    tout = [x for x, n in zip(l, nb) for _ in range(n)]
    c = 1
    while c * int(c * 1.05 + 1) < len(tout) * 1.15:
        c += 1
    lig = int(c * 1.05 + 1)
    cel = rnd.sample(range(c * lig), len(tout))
    t = 790 / c
    ht = (644 if k > 3 else 700) / lig
    aire = ''.join(bal(x, f'position:absolute;left:{(p % c) * t + rnd.uniform(0, .18) * t:.0f}px;top:{(p // c) * ht + rnd.uniform(0, .16) * ht:.0f}px;width:{t * .8:.0f}px;height:{ht * .82:.0f}px;object-fit:contain;transform:rotate({rnd.randint(-18, 18)}deg)') for x, p in zip(tout, cel))
    q = ''.join(f'<div class="c" style="flex-direction:row;gap:14px;height:110px">{bal(x, "height:88px;max-width:90px")}<span class="trou" style="width:76px;height:76px;border-radius:16px"></span></div>' for x in l)
    fin_, sol = '', ', '.join(map(str, nb))
    if a >= 4:
        fin_, sol = f'<p class="cons">Et combien y en a-t-il en tout ?</p>', sol + f' ; en tout {sum(nb)}'
    h = tete('On compte !', 'Combien y en a-t-il de chaque sorte ?') + f'<div class="carte" style="position:relative;height:{660 if k > 3 else 716}px;flex:none">{aire}</div><div class="grille" style="grid-template-columns:repeat({4 if k in (4, 7, 8) else min(k, 3)},1fr);flex:none">{q}</div>{fin_}</div>'
    return P(h, 'On compte ! Combien y en a-t-il de chaque sorte ?'), ('On compte', sol)


def sudoku(rnd, a, heros, mots, but):
    n, bh, bl = (4, 2, 2) if a <= 4 else (6, 2, 3)
    base = [[(bl * (r % bh) + r // bh + c) % n for c in range(n)] for r in range(n)]
    ch = rnd.sample(range(n), n)
    lg = [b * bh + r for b in rnd.sample(range(n // bh), n // bh) for r in rnd.sample(range(bh), bh)]
    cl = [b * bl + r for b in rnd.sample(range(n // bl), n // bl) for r in rnd.sample(range(bl), bl)]
    s = [[ch[base[r][c]] for c in cl] for r in lg]
    g = [r[:] for r in s]

    def nb(g, lim=2):
        for r in range(n):
            for c in range(n):
                if g[r][c] is None:
                    k = 0
                    for v in range(n):
                        if all(g[r][x] != v and g[x][c] != v for x in range(n)) and all(g[r // bh * bh + i][c // bl * bl + j] != v for i in range(bh) for j in range(bl)):
                            g[r][c] = v
                            k += nb(g, lim - k)
                            g[r][c] = None
                            if k >= lim:
                                break
                    return k
        return 1
    cible = [0, 0, 5, 7, 9, 16, 19, 22][a]
    for p in rnd.sample(range(n * n), n * n):
        if cible <= 0:
            break
        r, c = divmod(p, n)
        v, g[r][c] = g[r][c], None
        if nb(g) != 1:
            g[r][c] = v
        else:
            cible -= 1
    l = tirage(rnd, n)
    w = 720 // n
    tab = lambda g, w: f'<table class="m" style="--w:{w}px">' + ''.join('<tr>' + ''.join(f'<td style="{"border-right:7px solid var(--c);" if c % bl == bl - 1 and c < n - 1 else ""}{"border-bottom:7px solid var(--c);" if r % bh == bh - 1 and r < n - 1 else ""}">{bal(l[g[r][c]]) if g[r][c] is not None else ""}</td>' for c in range(n)) + '</tr>' for r in range(n)) + '</table>'
    h = tete('Le sudoku des amis', 'Chaque ami apparaît une seule fois par ligne, par colonne et par bloc. Dessine ceux qui manquent, ou écris leur première lettre.') + tab(g, w) + '<div class="mots">' + ''.join(f'<span style="padding:6px;border-radius:16px">{bal(x, "height:74px")}</span>' for x in l) + '</div></div>'
    return P(h, 'Le sudoku des amis.'), ('Le sudoku des amis', tab(s, 250 // n))


def suites(rnd, a, heros, mots, but):
    motifs = [['AB'], ['AB', 'AAB'], ['AAB', 'ABC'], ['ABC', 'ABB'], ['ABCB', 'AABC'], ['ABCB', 'AABB'], ['ABBC', 'ABCD'], ['ABCAD', 'AABBC']][a]
    lignes_, sol = '', []
    for k in range(4 if a < 3 else 5):
        m = rnd.choice(motifs)
        l = tirage(rnd, 4)
        s = (m * 9)[:7 if a < 4 else 8]
        lignes_ += '<div class="c" style="flex-direction:row;gap:12px;justify-content:space-between;padding:10px 20px">' + ''.join(f'<div style="flex:1;height:100%;min-width:0;display:grid;place-items:center">{bal(l["ABCD".index(x)], "max-height:110px")}</div>' for x in s[:-1]) + '<span class="trou" style="flex:none;width:96px;height:96px;border-radius:20px"></span></div>'
        sol.append('comme le ' + str(s.index(s[-1]) + 1) + ('er' if s.index(s[-1]) == 0 else 'e') + ' dessin')
    h = tete('La suite', 'Qui vient après ? Dessine-le dans la case vide.') + f'<div class="grille">{lignes_}</div></div>'
    return P(h, 'La suite. Qui vient après ?'), ('La suite', ' ; '.join(sol))


def code(rnd, a, heros, mots, but):
    w = max(mots, key=len) if a < 5 else ' '.join(rnd.sample(mots, 2))
    lets = sorted(set(w.replace(' ', '')) | set(rnd.sample('ABDEFGHIJKLMNOPRSTUV', 3)))
    l = dict(zip(lets, tirage(rnd, len(lets))))
    h = tete('Le message secret', 'Chaque image cache une lettre. ' + but) + '<div class="grille" style="grid-template-columns:repeat(6,1fr);flex:none">' + ''.join(f'<div class="c" style="height:140px">{bal(l[x], "height:84px")}<b style="font-size:32px;color:var(--c)">{x}</b></div>' for x in lets) + '</div>' + ''.join('<div style="display:flex;gap:12px;justify-content:center;margin-top:26px">' + ''.join(f'<div style="width:{min(104, 780 // len(m))}px"><div class="c" style="background:#fff;border-radius:18px;height:104px;display:grid;place-items:center">{bal(l[x], "max-height:84px;max-width:90%")}</div><div class="trou" style="height:96px;border-radius:18px;margin-top:10px"></div></div>' for x in m) + '</div>' for m in w.split()) + '</div>'
    return P(h, 'Le message secret.'), ('Le message secret', w)


def pyramide(rnd, a, heros, mots, but):
    n = 4 if a < 6 else 5
    b = [rnd.randint(1, [0, 0, 3, 5, 9, 15, 20, 25][a]) for _ in range(n)]
    et = [b]
    while len(et[-1]) > 1:
        et.append([x + y for x, y in zip(et[-1], et[-1][1:])])
    h = tete('La pyramide', 'Chaque brique est la somme des deux briques du dessous. Complète jusqu’en haut !') + '<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px">' + ''.join('<div style="display:flex;gap:12px;justify-content:center">' + ''.join(f'<div class="{"" if r is b else "trou"}" style="width:146px;height:116px;border-radius:18px;background:#fff;display:grid;place-items:center;font:800 52px Baloo;color:var(--c)">{x if r is b else ""}</div>' for x in r) + '</div>' for r in et[::-1]) + f'</div><div style="height:190px;display:flex;justify-content:center">{bal(heros, "height:100%")}</div></div>'
    return P(h, 'La pyramide. Chaque brique est la somme des deux briques du dessous.'), ('La pyramide', f'au sommet, {et[-1][0]}')


def memoire(rnd, a, heros, mots, but):
    k = [4, 4, 6, 6, 9, 9, 12, 12][a]
    c = 2 if k == 4 else 3
    l = tirage(rnd, k)
    ab = rnd.choice([x for x in VIVIER if x not in l])
    pr = rnd.sample(l, 2 if a < 4 else 3)
    q = pr + [ab]
    rnd.shuffle(q)
    h = tete('L’œil de lynx', 'Regarde bien pendant dix secondes. Puis cache le haut de la page avec ta main.') + f'<div class="grille" style="grid-template-columns:repeat({c},1fr);grid-template-rows:repeat({k // c},1fr)">' + ''.join(f'<div class="c">{bal(x, "height:90%")}</div>' for x in l) + f'</div><p class="cons">Lequel n’était pas là ?</p><div class="grille" style="grid-template-columns:repeat({len(q)},1fr);flex:none">' + ''.join(f'<div class="c" style="height:150px;flex-direction:row;gap:10px"><b style="color:var(--c);font-size:32px">{"ABCD"[i]}</b>{bal(x, "height:120px;max-width:70%")}</div>' for i, x in enumerate(q)) + '</div></div>'
    return P(h, 'L’œil de lynx. Regarde bien, puis cache le haut de la page.'), ('L’œil de lynx', 'ABCD'[q.index(ab)])


def devinettes(rnd, a, k):
    o = outils()
    l = rnd.sample(DEVINETTES, k)
    m = l[:]
    while m == l:
        rnd.shuffle(m)
    cs = ''.join(f'<div class="c" style="font:700 {25 if k > 3 else 28}px/1.25 Nunito;text-align:left;padding:14px 22px;display:block;align-content:center"><b style="color:var(--c)">{i}. </b>{o.e_(o.esp(x["histoire"]))}</div><div class="c">{o.img(vf(y["perso"]))}<b style="position:absolute;left:14px;top:8px;font-size:34px;color:var(--c)">{"ABCDE"[i - 1]}</b></div>' for i, (x, y) in enumerate(zip(l, m), 1))
    h = tete('Qui suis-je ?', 'Lis chaque devinette et trouve le bon personnage.') + f'<div class="grille" style="grid-template-columns:1fr 250px;grid-template-rows:repeat({k},1fr)">{cs}</div>' + renverse(' · '.join(f'{i} : {x["reponse"]} ({"ABCDE"[m.index(x)]})' for i, x in enumerate(l, 1))) + '</div>'
    return P(h, ' '.join(x['histoire'] for x in l))


def dessine(l, rnd, t):
    return P(tete('À toi de dessiner', t) + '<div class="carte" style="flex:1;border:6px dashed var(--c)"></div></div>', t)


def intrus_ingredients(r, rnd, a):
    import recettes as R
    o = outils()
    dans = [x for x in r['ing'] if R.image_ing(x) and 'goutte' not in str(R.image_ing(x))]
    dans = rnd.sample(dans, min(5, len(dans)))
    tous = {s for x in r['ing'] for s in x[3:] if s}
    mots_ = ' '.join(x[0].lower() for x in r['ing'])
    autres = [x for z in RECETTES.values() for x in z['ing'] if x[3:] and not tous & set(x[3:]) and R.image_ing(x) and R.court(x[0]).lower()[:5] not in mots_]
    dans.append(rnd.choice(autres))
    z = dans[-1]
    rnd.shuffle(dans)
    h = tete('L’ingrédient en trop', f'Un seul de ces ingrédients n’est pas dans la recette « {r["nom"]} ». Lequel ?') + '<div class="grille" style="grid-template-columns:1fr 1fr">' + ''.join(f'<div class="c" style="font-size:28px">{o.img(R.image_ing(x))}{o.e_(R.court(x[0]))}</div>' for x in dans) + '</div>' + renverse(f'Réponse : {R.court(z[0]).lower()}') + '</div>'
    return P(h, 'L’ingrédient en trop. ' + ', '.join(R.court(x[0]) for x in dans))


def solutions(sols):
    o = outils()
    gr = [s for s in sols if '<' in s[1]]
    tx = [s for s in sols if '<' not in s[1]]
    h = '<div class="f" style="gap:16px"><h2>Les solutions</h2><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:18px;justify-items:center">' + ''.join(f'<div style="text-align:center"><b style="font:700 24px Baloo;color:var(--c)">{a}</b><div style="width:300px;height:290px;display:grid;place-items:center">{b}</div></div>' for a, b in gr) + '</div>' + ''.join(f'<p style="font-size:26px;line-height:1.3"><b style="font-family:Baloo;color:var(--c)">{a}</b> : {o.e_(o.esp(b))}.</p>' for a, b in tx) + '</div>'
    return P(h, 'Les solutions. ' + ' '.join(f'{a} : {b}.' for a, b in tx))


PAR_AGE = [[labyrinthe, ombres, compter, intrus, suites, memoire, compter, labyrinthe], [labyrinthe, ombres, compter, intrus, suites, memoire, ombres, labyrinthe],
           [labyrinthe, mots_meles, compter, sudoku, suites, ombres, code, memoire], [labyrinthe, mots_meles, sudoku, code, intrus, suites, pyramide, compter]]
PAR_AGE += [[labyrinthe, mots_meles, sudoku, code, intrus, pyramide, suites, memoire, compter]] * 4


def livre_jeux(l):
    o = outils()
    t, deb, but, fi, heros, mots = lignes('jeux.txt')[l['src']]
    mots = mots.split()
    a, rnd = o.RANG[l['age']], random.Random(l['id'])
    dec = decor(o.DECORS[l['src'] * 5 % len(o.DECORS)])
    nom = next((x['nom'] for x in lire(SITE / 'src/data/equipe.json') if x['id'] == heros), None)
    l['persos'] = list(dict.fromkeys([nom or heros.replace('-', ' ').capitalize(), 'Riko']))
    r = [o.couverture(l, [perso(heros, '!', 0), perso('riko', '?')] if heros != 'riko' else [perso('riko', '!', 0)], dec, voix=[voix('atelier-copain') if False else voix('avatar-fille-a-toi')])]
    G = lambda tx, g, d=dec: o.P('grand', o.illustration(d, g) + f'<div class="txt ajuste">{"".join(f"<p>{o.e_(o.esp(x))}</p>" for x in tx)}</div>', (), ' '.join(tx))
    r.append(G([deb, but], [perso(heros, '?', 0), perso('riko', 'x') if heros != 'riko' else None]))
    ordre = PAR_AGE[a][:]
    rnd.shuffle(ordre)
    sols = []
    etapes = ['On commence !', 'Encore un indice !', 'Tu avances bien.', 'On est à la moitié !', 'Ne lâche rien.', 'Presque !', 'Plus que deux !', 'La dernière porte !', 'Et le bonus !']
    for k, f in enumerate(ordre):
        p, s = f(rnd, a, heros, mots, etapes[k])
        if any(x[0] == s[0] for x in sols):
            s = (s[0] + ' (bis)', s[1])
        r.append(p)
        sols.append(s)
    if a >= 3:
        r.append(devinettes(rnd, a, 3))
    r.append(G([fi], [perso(heros, '!', 1), perso('riko', '!', 0) if heros != 'riko' else None]))
    return r + [solutions(sols), o.fin(l, 'Tu as tout trouvé ? Fais jouer quelqu’un de ta famille !')]


# ---------- le coloriage ----------
def nom_couleur(c):
    r, g, b = [x / 255 for x in c]
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    h *= 360
    if v < .24:
        return 'noir'
    if s < .13:
        return 'blanc' if v > .86 else 'gris'
    if s < .42 and v > .8:
        return 'rose pâle' if h < 15 or h > 330 else 'crème' if h < 70 else 'vert clair' if h < 170 else 'bleu clair' if h < 260 else 'mauve'
    if h < 14 or h > 345:
        return 'rouge' if v > .55 else 'marron'
    if h < 42:
        return 'orange' if v > .78 and s > .5 else 'marron'
    if h < 68:
        return 'jaune' if v > .62 else 'kaki'
    if h < 165:
        return 'vert' if v > .5 else 'vert foncé'
    if h < 255:
        return 'bleu' if v > .45 else 'bleu foncé'
    return 'violet' if h < 300 else 'rose'


def mosaique(l, rnd, a, i):
    o = outils()
    if not im(i):
        return None
    src = Image.open(im(i)).convert('RGBA')
    src = src.crop(src.getbbox())
    n = [9, 10, 13, 15, 17, 19, 21, 23][a]
    m = max(6, min(int(n * 1.12), round(n * src.height / src.width)))
    if m == int(n * 1.12):
        n = max(6, min(n, round(m * src.width / src.height)))
    p = src.resize((n, m), Image.BOX)
    al = [[p.getpixel((x, y))[3] > 110 for x in range(n)] for y in range(m)]
    plein = Image.new('RGB', (n, m), 'white')
    pix = [p.getpixel((x, y))[:3] for y in range(m) for x in range(n) if al[y][x]]
    q = Image.new('RGB', (len(pix), 1))
    q.putdata(pix)
    k = [3, 4, 5, 5, 6, 6, 7, 7][a]
    q = q.quantize(k, method=Image.Quantize.MEDIANCUT, dither=0).convert('RGB')
    it = iter(q.get_flattened_data() if hasattr(q, 'get_flattened_data') else q.getdata())
    noms, gr = {}, {}
    for y in range(m):
        for x in range(n):
            if al[y][x]:
                c = nom_couleur(next(it))
                noms.setdefault(c, len(noms) + 1)
                gr[x, y] = c

    if len(noms) < 3:
        return None

    def calcul(v):
        if a <= 2:
            return str(v)
        if a == 3:
            z = rnd.randint(0, v)
            return f'{z}+{v - z}'
        if a <= 5:
            z = rnd.randint(2, 12)
            return f'{v + z}−{z}'
        z = rnd.randint(2, 9)
        return f'{v * z}÷{z}'
    w = min(780 // n, 770 // m)
    f = w * (.5 if a <= 2 else .34)
    t = f'<table class="m" style="--w:{w}px;font:700 {f:.0f}px Nunito">' + ''.join('<tr>' + ''.join(f'<td style="border:1.5px solid #aaa">{calcul(noms[gr[x, y]]) if (x, y) in gr else ""}</td>' for x in range(n)) + '</tr>' for y in range(m)) + '</table>'
    cons = 'Colorie chaque case avec la couleur de son numéro. Qui apparaît ?' if a <= 2 else 'Calcule, puis colorie avec la couleur du résultat. Qui apparaît ?'
    return P(tete('Le dessin mystère', cons) + t + '<div class="mots">' + ''.join(f'<span>{v} : {c}</span>' for c, v in noms.items()) + '</div></div>', 'Le dessin mystère. ' + cons)


def livre_coloriage(l):
    o = outils()
    t, deb, fi, slugs, mos = lignes('coloriages.txt')[l['src']]
    slugs = slugs.split()
    a, rnd = o.RANG[l['age']], random.Random(l['id'])
    f = [FICHES[s] for s in slugs]
    l['persos'] = [x['nom'] for x in f]
    trait = lambda s: VF / f'coloriages/{s}.webp'
    r = [o.couverture(l, image=vf(slugs[0]), contient=True, voix=[voix('avatar-fille-a-toi')])]
    r.append(o.P('grand', '<div class="ill" style="background:#fff;display:flex;padding:20px 10px 0">' + ''.join(f'<img src="file://{vf(s)}" style="flex:1;min-width:0;object-fit:contain">' for s in slugs[:3]) + f'</div><div class="txt ajuste"><p>{o.e_(o.esp(deb))}</p></div>', (), deb))
    for s, x in zip(slugs, f):
        rep = x.get('replique') or ''
        if not rep or re.search('expression|posture|tiges|texture|silhouette', rep):
            rep = rnd.choice(['Choisis tes couleurs : ici, personne ne dépasse !', 'Et si tu me donnais une couleur que je n’ai jamais portée ?', 'Commence par les yeux. Je te regarderai faire.', 'Une seule règle : amuse-toi !'])
        r.append(o.P('col', f'<div class="f" style="gap:14px"><h2>{o.e_(x["nom"])}</h2><p class="cons">« {o.e_(o.esp(rep))} »</p><div class="des"><img src="file://{trait(s)}"></div></div>', (), f'{x["nom"]}. {rep}'))
    for i in mos.split()[:2 if a > 3 else 1]:
        r.append(next(m for m in (mosaique(l, rnd, a, x) for x in [i] + rnd.sample(VIVIER, len(VIVIER))) if m))
    r.append(dessine(l, rnd, rnd.choice(['Invente un nouveau personnage. Donne-lui un nom, un chapeau et un secret.', 'Dessine la maison où vivent tous ces amis.', 'Dessine l’image de la fin, comme tu la vois, toi.', 'Dessine ton personnage préféré en train de rire.'])))
    r.append(o.P('grand', '<div class="ill" style="background:#fff;display:flex;padding:20px 10px 0">' + ''.join(f'<img src="file://{vf(s, "joy")}" style="flex:1;min-width:0;object-fit:contain">' for s in slugs[2:5]) + f'</div><div class="txt ajuste"><p>{o.e_(o.esp(fi))}</p></div>', (), fi))
    return r + [o.fin(l, 'Signe ta page préférée, comme les grands artistes.')]
