"""Les 27 maisons des matières, vues du dehors : une forme par matière, reconnaissable de loin ; 7 m de haut environ, porte vers +Z.
  python decors_b.py <sortie> [nom…]"""
from atelier import *

ROSE, BLEU, JAUNE, ROUGE, VIOLET, TURQ, ORANGE = '#ff8fb0', '#5aa9e6', '#ffc53d', '#ef5b4c', '#8f7bea', '#3cb8b2', '#ff9a4a'

def pied(d, r=3.6, c='#d8cdbd', pas=True, fleurs=(ROSE, JAUNE, '#ffffff'), rx=None):  # le socle, le chemin, les massifs
    d.tour([ton(c, -.12), c], 0, 0, 0, [(r, 0), (r, .16), (r * .97, .24)], 20, k=((rx or r) / r, 1))
    if pas: [d.bloc(ton(c, .1 * (i % 2)), (-1) ** i * .12, 0, r + .32 + i * .55, 1.25 - i * .1, .1, .46, .04) for i in range(2)]
    for a in (-1, 1):
        x, z = a * (rx or r) * .78, r * .72; d.buisson(x, z, .42); [d.fleur(x + a * q, z + e, h, c) for q, e, h, c in ((-.75, .3, .5, fleurs[0]), (-.45, .62, .42, fleurs[1]), (.25, .55, .5, fleurs[2]))]
def cheminee(d, x, y, z, h=1.2, c='#c9785a'): d.bloc(c, x, y, z, .55, h, .55, .05); d.bloc(ton(c, -.25), x, y + h, z, .7, .16, .7, .04); d.nuage(x + .15, y + h + .55, z, .26, '#ffffff', 6)

def dos(d, z, x=1.2, y=1.3, c=BOISF, l=.75, h=1, rond=0, bac=None): [d.fenetre((sin(pi + a * x) * rond if rond else a * x), y, (cos(pi + a * x) * rond if rond else -z), l, h, c, 180 + (math.degrees(a * x) if rond else 0), bac=bac) for a in (-1, 1)]  # deux fenêtres à l'arrière

def biologie(d):  # la serre ronde pleine de plantes
    pied(d, 3.7, '#cfd8c4'); C, G = '#4f9a6e', '#c9f2ea'
    d.tour([C, '#e7f3df', C], 0, .2, 0, [(3.05, 0), (3.05, .75), (3.12, .8), (3.12, .95)], 20); P = [(3 * cos(t), 1.1 + 4 * sin(t)) for t in (pi / 2 * i / 6 for i in range(7))]; d.tour([G, ton(G, .3)], 0, 0, 0, [(3, 1.1)] + P[1:-1] + [(.35, 5.1)], 20, g=.05)
    for i in range(10): a = tau * i / 10 + pi / 10; d.cable(C, [(sin(a) * r * 1.01, h, cos(a) * r * 1.01) for r, h in P[:-1]] + [(sin(a) * .3, 5.1, cos(a) * .3)], .065, 4)
    for k in (2, 4): d.anneau(C, 0, P[k][1], 0, P[k][0] * 1.01, .055, 20, 4, (90, 0, 0))
    d.tour([C, ton(C, .15), JAUNE], 0, 5.05, 0, [(.5, 0), (.5, .3), (.62, .32), (.05, .8)], 10); [d.cable('#4f9a3f', [(0, 5.8, 0), (a * .15, 6.2, 0), (a * .5, 6.55, 0)], .07, 5) for a in (-1, 1)]; [d.boule('#6cc65a', a * .75, 6.7, 0, .42, (1, .35, .6), 8, rot=(0, 0, a * 25)) for a in (-1, 1)]
    for i, (a, y, r, c) in enumerate(((.55, 1.9, .75, '#5fae4a'), (-.6, 2.1, .85, '#79c257'), (1.5, 2.2, .9, '#4f9a5a'), (-1.6, 1.9, .8, '#5fae4a'), (2.6, 2.2, .9, '#79c257'), (-2.6, 2, .8, '#4f9a5a'))): d.caillou(c, sin(a) * 2.62, y, cos(a) * 2.62, r, (1, 1, 1), .2); d.boule((ROSE, JAUNE, ORANGE)[i % 3], sin(a) * 3.3, y + .25, cos(a) * 3.3, .2, 1, 6); d.boule((JAUNE, '#ffffff', ROSE)[i % 3], sin(a + .17) * 3.22, y - .3, cos(a + .17) * 3.22, .16, 1, 6)
    d.bloc(C, 0, .2, 2.95, 1.9, 2.6, .7, .1); d.porte(0, .24, 3.3, 1.15, 2.1, '#fff6e0', ton(C, -.3)); d.nappe(ton(C, .2), lambda u, v: (-1.15 + 2.3 * u, 2.75 + .45 * sin(pi * u), 2.5 + 1.1 * v), 6, 1, .12)

def geographie(d):  # la maison-montagne et sa rose des vents
    pied(d, 3.8); d.tour(['#8f7f6e', '#a08d78', '#b19c84', '#f4f7ff', '#ffffff'], 0, .2, -.3, [(3.4, 0), (3, 1.5), (2.1, 3.3), (1.35, 4.7), (.75, 5.8), (.06, 6.9)], 9, d=.2); d.tour(['#a08d78', '#f4f7ff'], -2, .2, -.4, [(1.6, 0), (.75, 2.7), (.05, 4.1)], 7); d.tour(['#8f7f6e', '#f4f7ff'], 2.15, .2, -.2, [(1.5, 0), (.7, 2.2), (.05, 3.4)], 7, d=.5)
    [d.sapin(x, z, h, '#4f9a5a') for x, z, h in ((-3, .8, 1.9), (3.1, .9, 1.6), (-2.4, 1.6, 1.3))]; d.bloc('#f3e2bd', 0, .2, 1.7, 2.7, 2.7, 1.9, .1); d.toit(ORANGE, 0, 2.85, 1.7, 3.7, 2.4, 1.4, 3, pignon=('#f3e2bd', 2.7, 1.9)); d.porte(0, .24, 2.68, 1.15, 2, TURQ)
    d.tour([OR, '#fff6e0'], 0, 4.05, 2.92, [(.85, -.08), (.85, .08), (.72, .1)], 16, (90, 0, 0)); d.plaque(ROUGE, etoile(.66, .28, 4), .14, 0, 4.05, 3.02); d.plaque(BLEU, [(a * cos(pi / 4) - b * sin(pi / 4), a * sin(pi / 4) + b * cos(pi / 4)) for a, b in etoile(.42, .3, 4)], .1, 0, 4.05, 3.02); d.boule(OR, 0, 4.05, 3.1, .1, n=6)
    d.nappe('#7cc9ee', lambda u, v: (1.35 + u * .9 + (v - .5) * .5, 2.6 - 2.3 * u, 1.05 + u * 1.6), 5, 1, .1); d.tube(BOISF, (-2.1, .2, 2.4), (-2.1, 2.5, 2.4), .09, n=7); [d.plaque(c, [(0, -.16), (.8, -.16), (1.02, 0), (.8, .16), (0, .16)] if a > 0 else [(0, -.16), (0, .16), (-.8, .16), (-1.02, 0), (-.8, -.16)], .1, -2.1 - a * .15, y, 2.5) for a, y, c in ((1, 2.2, JAUNE), (-1, 1.8, '#7cc65a'))]; d.drapeau(0, 6.85, -.3, 1, .8, ROUGE)
    [d.sapin(x, z, h, '#4f9a5a') for x, z, h in ((-1.2, -3.1, 1.7), (.4, -3.3, 1.3), (1.6, -2.9, 1.8))]

def histoire(d):  # le petit château fort
    P = '#d3c4ab'; pied(d, 3.8, '#c9bda9'); d.bloc(P, 0, .2, -.2, 4.8, 3.6, 4, .1)
    def creneaux(x, y, z, l, n, prof=False): [d.bloc(ton(P, .15), x + (0 if prof else (i - (n - 1) / 2) * l / n), y, z + ((i - (n - 1) / 2) * l / n if prof else 0), .5, .5, .5, .04) for i in range(n)]
    creneaux(0, 3.8, 1.7, 4.6, 5); creneaux(0, 3.8, -2.1, 4.6, 5); creneaux(-2.2, 3.8, -.2, 3.6, 4, True); creneaux(2.2, 3.8, -.2, 3.6, 4, True)
    for a in (-1, 1): d.tour([ton(P, -.12), P, P, ton(P, .12), ton(P, .12)], a * 2.5, .2, 1.6, [(1.02, 0), (.9, .5), (.86, 4), (1.08, 4.3), (1.08, 4.75), (.9, 4.75)], 12); d.cone('#c9503e' if a < 0 else '#3f7fb0', a * 2.5, 4.9, 1.6, 1.2, 1.7, 3, 12); d.fenetre(a * 2.5, 2.7, 2.46, .42, .85, BOISF); d.drapeau(a * 2.5, 6.5, 1.6, .75, .7, JAUNE)
    d.bloc(ton(P, .06), 0, 3.6, -.7, 2.4, 2.2, 2.2, .08); d.toit('#c9503e', 0, 5.7, -.7, 3.1, 2.7, 1.3, 3, pignon=(ton(P, .06), 2.4, 2.2)); d.fenetre(0, 4.4, .42, .7, .95, BOISF); d.porte(0, .24, 1.8, 1.5, 2.4, BOIS, ton(P, -.35), hublot=False); [d.bloc('#5d5866', 0, .7 + i * .75, 2, 1.42, .1, .06, 0) for i in range(2)]
    for a in (-1, 1): d.nappe('#c9503e' if a < 0 else '#3f7fb0', lambda u, v: (a * 1.35 + (u - .5) * .55, 3.45 - v * 1.5 - .22 * abs(u - .5) * -2 * (v > .9), 1.86 + .05 * sin(v * 4)), 2, 4, .05); d.plaque(OR, etoile(.17), .06, a * 1.35, 2.9, 1.95)
    dos(d, 2.2, 1.2, 1.6, h=1.1)

def cuisine(d):  # la maison-marmite
    pied(d, 3.8); C = '#e2574c'; d.tour([ton(C, -.25), C, ton(C, .05), C, '#fff1dc', '#fff1dc'], 0, .2, 0, [(2.2, 0), (2.9, .45), (3.1, 1.7), (3, 3.3), (3.15, 3.4), (3.15, 3.72), (2.9, 3.75)], 22); [d.boule('#5d5866', sin(a) * 2.5, .18, cos(a) * 2.5, .35, n=7) for a in (.8, 2.3, -.8, -2.3)]
    d.tour(['#fff1dc', '#ffd9a0', '#fff1dc', '#ffd9a0'], 0, 3.7, 0, [(2.95, 0), (2.7, .6), (1.9, 1.15), (.9, 1.45), (.4, 1.5)], 22); d.tour([BOIS, BOISF], 0, 5.15, 0, [(.28, 0), (.22, .25), (.5, .5), (.48, .75), (.1, .9)], 10)
    for a in (-1, 1): d.cable('#5d5866', [(a * 2.95, 2.4, .5), (a * 3.75, 2.6, .5), (a * 3.75, 2.6, -.5), (a * 2.95, 2.4, -.5)], .17, 7); d.fenetre(sin(a * .62) * 3.02, 1.5, cos(a * .62) * 3.02, .85, 1, '#fff1dc', a * 35.5, bac=JAUNE)
    d.cable(BOIS, [(1.35, 4.3, -.8), (2.1, 5.6, -1.1), (2.75, 6.7, -1.3)], .13, 7); d.boule(BOIS, 2.95, 7.05, -1.35, .5, (.8, 1, .4), 9, rot=(0, 0, -28)); d.nuage(-1.2, 6.1, 0, .4); d.nuage(-.7, 6.9, .1, .28)
    d.porte(0, .24, 3.02, 1.25, 2.1, '#7ab86a', '#fff1dc'); d.nappe(lambda i, j: C if i % 2 else '#fff6e6', lambda u, v: (-1.15 + 2.3 * u, 2.95 - .35 * v, 2.95 + .95 * v), 7, 1, .1); [d.boule(c, x, .5, 3.35, r, n=8) for x, r, c in ((1.25, .3, ORANGE), (1.7, .22, '#d6453c'))]; d.boule('#8f5fb0', -1.35, .52, 3.4, .28, (1, 1.3, 1), 8)
    dos(d, 0, .5, 1.5, '#fff1dc', rond=3.02)

def techno(d):  # l'atelier aux engrenages
    pied(d, 3.8, '#c5ccd6'); B = '#5f7f9f'; d.bloc('#e9eef3', 0, .2, 0, 5.4, 3.3, 4.2, .15); d.bloc(B, 0, .2, 0, 5.55, .6, 4.35, .08); d.bloc(ORANGE, 0, 3.4, 0, 5.75, .3, 4.55, .08)
    def roue(x, y, z, r, n, c, ry=0): d.plaque(c, [(sin(tau * (i + o) / n) * r * k, cos(tau * (i + o) / n) * r * k) for i in range(n) for o, k in ((-.25, .8), (-.17, 1), (.17, 1), (.25, .8))], .36, x, y, z); d.tour([ton(c, .3), '#e9eef3'], x, y, z, [(r * .52, -.24), (r * .52, .24), (r * .25, .26)], 14, (90, 0, 0)); d.tour(B, x, y, z, [(r * .16, -.32), (r * .16, .32)], 8, (90, 0, 0))
    roue(-.9, 5.15, .5, 1.55, 12, ORANGE); roue(1.5, 4.7, .35, 1.05, 9, TURQ); roue(1.05, 6.35, .35, .72, 8, JAUNE)
    d.cable(B, [(-2.1, 3.6, -1.2), (-2.1, 5.7, -1.2), (-1.6, 6.3, -1.2), (.4, 6.5, -1.2)], .16, 7); d.tube('#e9eef3', (.4, 6.5, -1.2), (.4, 5.6, -1.2), .05, n=5); d.anneau(ROUGE, .4, 5.4, -1.2, .22, .07, 10, 5)
    d.porte(0, .24, 2.12, 1.3, 2.2, TURQ, B); [d.fenetre(a * 1.85, 1.2, 2.12, 1.1, 1.3, B, arc=False, c='#a9f0f0') for a in (-1, 1)]; [d.bloc(c, a * 1.85 + x, 1.35, 2.26, .2, h, .06, 0) for a in (-1, 1) for x, h, c in ((-.33, .4, ORANGE), (0, .75, JAUNE), (.33, .55, ROSE))]
    d.cable('#8d9bb0', [(2.75, .9, 1), (3.1, 1, 1), (3.1, 2.6, 1), (2.75, 2.7, 1)], .13, 7); d.cable('#8d9bb0', [(2.75, .9, -.6), (3.1, 1, -.6), (3.1, 2.1, -.6), (2.75, 2.2, -.6)], .13, 7); [d.boule(ROUGE, 3.1, y, z, .2, n=7) for y, z in ((1.9, 1), (1.5, -.6))]; d.tube('#8d9bb0', (2.2, 3.7, -1.4), (2.2, 5.4, -1.4), .06, n=5); d.boule(ROUGE, 2.2, 5.5, -1.4, .15, n=7)
    dos(d, 2.1, 1.3, 1.2, '#5f7f9f', 1, 1.2)

def ia(d):  # le gentil robot
    pied(d, 3.6, '#cfd6e6'); C = '#7fa8f0'; d.bloc('#eef3fb', 0, .2, 0, 4.6, 2.3, 3.8, .35); d.bloc(C, 0, .2, 0, 4.75, .45, 3.95, .1); d.tour('#8d9bb0', 0, 2.4, 0, [(1.2, 0), (1, .2), (1.2, .4)], 14); d.bloc(C, 0, 2.75, 0, 4.5, 2.9, 3.5, .55)
    d.bloc('#2f3a5c', 0, 3.2, 1.62, 3.6, 1.95, .34, .14); [d.boule('#7ff2ff', a * .85, 4.35, 1.8, .38, (1, 1.15, .3), 12, g=.05) for a in (-1, 1)]; [d.boule('#ffffff', a * .85 + .12, 4.5, 1.92, .1, n=6) for a in (-1, 1)]; d.cable('#7ff2ff', [(sin(t) * .62, 3.85 - cos(t) * .32, 1.84) for t in (-1.2, -.7, -.25, .25, .7, 1.2)], .07, 6); [d.boule(ROSE, a * 1.45, 3.75, 1.78, .19, (1, .7, .3), 8) for a in (-1, 1)]
    for a in (-1, 1): d.tour([JAUNE, ton(JAUNE, .3)], a * 2.2, 4.15, 0, [(.62, 0), (.62, .22), (.4, .42)], 14, (0, 0, -a * 90)); d.cable('#8d9bb0', [(a * 2.25, 1.9, .5), (a * 2.9, 1.7, .8), (a * 2.95, 1.1, 1.3)], .17, 7); d.boule(JAUNE, a * 2.95, .95, 1.4, .3, n=8); d.fenetre(a * 1.5, .95, 1.92, .7, .9, C, c='#ffe39a')
    d.tube('#8d9bb0', (0, 5.6, 0), (0, 6.5, 0), .08, n=6); d.boule(ROSE, 0, 6.7, 0, .32, n=10); [d.anneau(JAUNE, 0, 6.7, 0, r, .05, 14, 4, (90, 0, 0)) for r in (.55,)]; d.porte(0, .24, 1.95, 1.2, 1.95, JAUNE, '#2f3a5c'); [d.boule(c, x, 2.4, 1.92, .1, n=6) for x, c in ((-.9, ROSE), (.9, '#7cdc8a'))]
    dos(d, 1.9, 1.1, .95, '#7fa8f0', .7, .9); d.bloc('#5f86d0', 0, 3.4, -1.72, 2.2, 1.4, .16, .06); [d.bloc('#2f3a5c', 0, 3.65 + i * .3, -1.8, 1.6, .1, .08, 0) for i in range(4)]

def art(d):  # le pot de peinture, la palette et les pinceaux
    pied(d, 3.8); d.tour(['#e6e0ee', '#f7f3fb', '#cfc6dc', '#f7f3fb', '#cfc6dc', '#e6e0ee'], 0, .2, 0, [(2.85, 0), (2.85, .3), (2.75, .35), (2.75, 3.6), (2.9, 3.65), (2.9, 3.95), (2.6, 3.95)], 22); d.tour(ROSE, 0, 3.8, 0, [(2.62, 0), (2.5, .25)], 20)
    for a, l, w in ((-2.2, 1.5, .4), (-1.55, .9, .3), (1.4, 1.2, .36), (1.95, 2, .42), (2.9, 1.3, .4), (-2.9, .9, .34)): d.nappe(ROSE, lambda u, v: (sin(a + (u - .5) * w * (1 - .1 * v)) * (2.9 + .06 * sin(pi * u)), 4.05 - v * l, cos(a + (u - .5) * w * (1 - .1 * v)) * (2.9 + .06 * sin(pi * u))), 3, 1, .14); d.boule(ROSE, sin(a) * 2.88, 4.05 - l, cos(a) * 2.88, w * 1.35, (1, 1, .5), 8, rot=(0, math.degrees(a), 0))
    d.nappe(lambda i, j: ['#ffd24a', '#7cc65a', '#5aa9e6', '#8f7bea'][j], lambda u, v: (sin(u * 1.1 - .55) * 2.85 + 0, 3.55 - v * .85, cos(u * 1.1 - .55) * 2.85 + .03), 8, 4, .1, .04)
    for x, z, rz, c, h in ((-1, -.5, 14, BLEU, 2.7), (.2, -.9, -3, JAUNE, 3), (1.25, -.4, -17, '#7cc65a', 2.5)):
        with d.en(x, 3.7, z, 0, 0, rz): d.tour([BOIS, BOISC, '#b8bfcc', '#b8bfcc', c, ton(c, .2)], 0, 0, 0, [(.13, 0), (.2, h * .55), (.16, h * .62), (.24, h * .64), (.24, h * .78), (.32, h * .9), (.02, h * 1.2)], 9)
    d.porte(0, .24, 2.68, 1.25, 2.05, VIOLET, JAUNE); [d.fenetre(sin(a * .72) * 2.72, 1.1, cos(a * .72) * 2.72, .8, .95, VIOLET, a * 41) for a in (-1, 1)]
    with d.en(2.75, .2, 2.35, -25, -14): d.plaque('#e9c08a', [(sin(t) * (1 + .1 * cos(3 * t)), 1.05 + cos(t) * .85) for t in (tau * i / 16 for i in range(16))], .14, b=.04); [d.boule(c, x, y, .1, .15, (1, 1, .5), 7) for x, y, c in ((-.5, 1.4, ROUGE), (0, 1.62, JAUNE), (.5, 1.4, BLEU), (.62, .95, '#7cc65a'))]; d.boule('#8a5a35', -.45, .8, .06, .16, (1, 1, .2), 8)
    dos(d, 0, .35, .75, VIOLET, .7, .85, 2.76)

def sport(d):  # le ballon géant et la coupe
    pied(d, 3.9, '#d9a98a'); d.tour(['#e4775a', '#fff6e6', '#e4775a'], 0, .2, 0, [(3.3, 0), (3.3, .35), (3.1, .4), (3.1, .55)], 24); R = 2.95
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1); v, f, c = [], [], []
    def piece(pts, col):  # une pièce de cuir : un centre, deux anneaux
        q = [p.lerp(e, k) for p, e in zip(pts, pts[1:] + pts[:1]) for k in (0, .5)]; m = sum(q, V()) / len(q); n = len(q); o = len(v); v.extend(tuple(p.normalized() * R) for p in [m] + [m.lerp(p, .55) for p in q] + q); T = [(o, o + 1 + i, o + 1 + (i + 1) % n) for i in range(n)] + [(o + 1 + i, o + 1 + n + i, o + 1 + n + (i + 1) % n, o + 1 + (i + 1) % n) for i in range(n)]; f.extend(T); c.extend([col] * len(T))
    for p in bm.verts:
        e = [k.other_vert(p).co for k in p.link_edges]; z = p.co; u = z.orthogonal().normalized(); w = z.cross(u); piece([z.lerp(k, 1 / 3) for k in sorted(e, key=lambda k: math.atan2(k.dot(w), k.dot(u)))], '#38446b')
    for q in bm.faces: a = [p.co for p in q.verts]; piece([x for i in range(3) for x in (a[i].lerp(a[(i + 1) % 3], 1 / 3), a[i].lerp(a[(i + 1) % 3], 2 / 3))], '#fffaf0')
    bm.free()
    with d.en(0, 3.35, -.1, 0, 0, 0): d.mets(v, f, c, .2)
    d.bloc(ROUGE, 0, .3, 2.5, 2.3, 2.75, 1.5, .12); d.nappe(lambda i, j: '#fff6e6' if i % 2 else ROUGE, lambda u, v: (-1.35 + 2.7 * u, 3 + .5 * sin(pi * u), 1.6 + 1.9 * v), 7, 1, .14); d.porte(0, .3, 3.24, 1.2, 2.05, BLEU, '#fff6e6')
    with d.en(0, 6.1, -.1): d.tour([OR, OR, ton(OR, .2), OR, ton(OR, .25)], 0, 0, 0, [(.4, 0), (.4, .14), (.12, .22), (.12, .42), (.42, .6), (.55, 1.15), (.45, 1.15)], 12); [d.anneau(OR, a * .55, .85, 0, .22, .05, 8, 5) for a in (-1, 1)]
    for a in (-1, 1): d.tube('#fff6e6', (a * 3.1, .2, 1.6), (a * 3.1, 2.7, 1.6), .06, n=6); d.nappe((BLEU, JAUNE)[a > 0], lambda u, v: (a * 3.1 + a * u * .85, 2.65 - v * .55 * (1 - u * .8) - .27 * u, 1.6 + .08 * sin(u * 5)), 4, 1, .05); d.tour([ORANGE, '#fff6e6', ORANGE], a * 1.85, .2, 3.3, [(.26, 0), (.18, .2), (.12, .36), (.04, .58)], 9)

def securite(d):  # le casque, le feu tricolore et les plots
    pied(d, 3.8, '#c8c8cc'); C = JAUNE; d.tour(['#fff6e6', '#f4e6c8'], 0, .2, 0, [(2.6, 0), (2.6, 3.1), (2.5, 3.2)], 20); d.tour([ROUGE], 0, .2, 0, [(2.68, 0), (2.68, .5)], 20)
    d.tour([ton(C, -.12), C, C, ton(C, .1), ton(C, .1), ton(C, .15)], 0, 3, .1, [(3.3, 0), (3.35, .18), (2.8, .42), (2.72, 1.5), (2.2, 2.5), (1.2, 3.15), (.03, 3.35)], 24); [d.cable(ton(C, .12), [(x, 3.5 + 2.95 * sin(t) * (1 - .1 * abs(x)), .1 + 2.85 * cos(t) * (1 - .06 * abs(x))) for t in (pi * i / 12 for i in range(13))], .2, 6) for x in (-.75, 0, .75)]
    d.tour(['#fff6e6', '#3fae6a'], 0, 4.55, 2.62, [(.7, 0), (.7, .3), (.56, .32)], 16, (78, 0, 0)); [d.bloc('#ffffff', 0, 4.67 - h / 2, 2.98, l, h, .1, .02) for l, h in ((.72, .22), (.22, .72))]
    d.porte(0, .24, 2.55, 1.25, 2.1, BLEU, '#5d5866'); [d.fenetre(sin(a * .72) * 2.58, 1.2, cos(a * .72) * 2.58, .8, 1, '#5d5866', a * 41) for a in (-1, 1)]
    d.tube('#4b4a58', (2.85, .2, 2.2), (2.85, 2, 2.2), .1, n=7); d.bloc('#3a3a48', 2.85, 1.9, 2.2, .62, 1.75, .45, .1); [d.boule(c, 2.85, 2.15 + i * .55, 2.43, .2, (1, 1, .5), 9, g=.05) for i, c in enumerate(('#5fe07a', '#ffc53d', '#ff5a4c'))]
    for x, z in ((-2.4, 3), (-3.1, 2.4)): d.bloc(ORANGE, x, .1, z, .62, .1, .62, .03); d.tour([ORANGE, '#ffffff', ORANGE], x, .2, z, [(.24, 0), (.17, .3), (.12, .5), (.05, .82)], 9)
    dos(d, 0, .5, 1.2, '#5d5866', rond=2.6)

def chimie(d):  # la fiole géante
    pied(d, 3.8, '#d3cfe0'); G, L = '#dff4fb', '#a77bf0'; d.tour([ton(L, -.1), L, ton(L, .18), G, G, G, ton(G, .3)], 0, .25, 0, [(2.9, 0), (3.1, .35), (2.75, 1.3), (2.2, 2.5), (1.35, 4.05), (.95, 4.7), (.9, 5.55), (1.2, 5.7), (1.2, 5.95), (.85, 5.95)], 22); d.tour(ton(L, .4), 0, 2.74, 0, [(2.24, 0), (2.2, .1)], 20)
    [d.boule(c, x, y, z, r, 1, 9) for x, y, z, r, c in ((-.3, 6.35, .1, .42, '#c9a6ff'), (.35, 6.7, 0, .28, '#ff9fd0'), (-.1, 7.05, .1, .18, '#8fe3ff'))]; [d.boule(c, sin(a) * r, y, cos(a) * r, q, (1, 1, .6), 8, rot=(0, math.degrees(a), 0)) for a, r, y, q, c in ((.95, 2.5, 2.1, .25, '#d9c2ff'), (-.9, 2.75, 1.6, .3, '#d9c2ff'), (-1.3, 2.4, 2.4, .2, '#ff9fd0'), (1.35, 2.75, 1.4, .3, '#ff9fd0'), (2.6, 2.6, 1.9, .3, '#d9c2ff'), (-2.4, 2.7, 1.5, .26, '#8fe3ff'))]
    [d.nappe('#8d86b0', lambda u, v: (sin(.35 + (u - .5) * w) * r, y + .1 * v, cos(.35 + (u - .5) * w) * r), 3, 1, .08) for y, r, w in ((3.2, 1.86, .4), (3.65, 1.6, .28), (4.1, 1.36, .4))]; d.porte(0, .3, 2.72, 1.25, 2.1, JAUNE, '#6b5aa8')
    for x, c, h in ((2.6, '#5fd6a0', 1.5), (3.05, '#ff9a4a', 1.2)): d.tour([c, ton(c, .2), G, ton(G, .3)], x, .2, 2.2 - (x - 2.6), [(.2, 0), (.24, .1), (.24, h * .55), (.24, h), (.3, h + .05)], 9)
    d.tour([G, '#5ab8ff', G, ton(G, .3)], -2.75, .2, 2, [(.3, 0), (.72, .4), (.66, .85), (.24, 1.15), (.26, 1.6)], 12); [d.boule('#8fe3ff', -2.75 + a, y, 2, r, n=7) for a, y, r in ((.05, 2, .15), (-.12, 2.35, .1))]
    d.boule('#ff9fd0', 0, 1.6, -2.72, .34, (1, 1, .6), 8); d.boule('#d9c2ff', .9, 2, -2.3, .26, (1, 1, .6), 8)

def maths(d):  # les cubes et les règles
    pied(d, 3.9, rx=4.1); C = [ROUGE, BLEU, JAUNE, '#7cc65a', VIOLET, ORANGE]
    def cube(x, y, z, a, c, q, ry=0):
        with d.en(x, y, z, ry):
            d.bloc(c, 0, 0, 0, a, a, a, a * .09); e = a * .5; w = '#ffffff'; t = a * .11
            for s in (0, 90, -90, 180):
                with d.en(0, a / 2, 0, s): [d.bloc(w, x1, y1 - h / 2, e, l, h, .07, .015, (0, 0, r)) for x1, y1, l, h, r in {'+': [(0, 0, a * .55, t, 0), (0, 0, t, a * .55, 0)], '-': [(0, 0, a * .55, t, 0)], '=': [(0, a * .12, a * .5, t, 0), (0, -a * .12, a * .5, t, 0)], 'x': [(0, 0, a * .6, t, 45), (0, 0, a * .6, t, -45)], '': []}[q if s != 0 or y > 1 else '']]
    cube(-1.35, .2, 0, 2.65, C[1], '+'); cube(1.35, .2, 0, 2.65, C[0], 'x'); cube(0, 2.85, -.1, 2.5, C[2], '=', 8); cube(.15, 5.35, -.1, 1.55, C[3], '+', -14)
    for a in (-1, 1):  # les règles
        with d.en(a * 2.95, .2, .6, 0, 0, a * 5): d.bloc('#ffe39a', 0, 0, 0, .75, 5.6, .16, .04); [d.bloc('#5d5866', a * (.36 - (.17 if i % 5 == 0 else .1)), .35 + i * .3, .09, .34 if i % 5 == 0 else .2, .05, .03, 0) for i in range(17)]
    d.porte(0, .24, 1.45, 1.35, 2.2, '#fff6e6', '#4b5a8a'); [d.fenetre(a * 1.85, 1.05, 1.4, .85, .95, '#ffffff', arc=False) for a in (-1, 1)]; d.fenetre(.17, 3.55, 1.18, .95, .95, '#ffffff', 8, arc=False)
    with d.en(2.4, .2, 2.7, 25): d.plaque(TURQ, [(-.7, 0), (.7, 0), (-.7, 1.3)], .14, b=.03); d.plaque('#e6fffb', [(-.45, .2), (.1, .2), (-.45, .72)], .18)
    d.tour([VIOLET], -2.5, .2, 2.6, [(.5, 0), (.01, 1.1)], 4); d.boule(ORANGE, -3.1, .55, 2.2, .35, n=10)

def argent(d):  # la tirelire-cochon
    pied(d, 3.9); C = '#ff9fb8'; d.boule(C, 0, 3.1, -.35, 2.75, (1, .9, 1.12), 22, .2); [d.tour([ton(C, -.12)], a * 1.55, .15, z, [(.62, 0), (.68, 1.6)], 10) for a in (-1, 1) for z in (1, -1.7)]
    d.tour([ton(C, .15), ton(C, .1)], 0, 3.75, 2.35, [(.95, 0), (.92, .55), (.75, .62)], 16, (90, 0, 0), k=(1.1, .85)); [d.boule(ton(C, -.4), a * .33, 3.75, 2.98, .17, (1, 1.4, .4), 8) for a in (-1, 1)]; [d.boule('#3a3048', a * 1.12, 4.55, 2.02, .23, (1, 1.2, .6), 9) for a in (-1, 1)]; [d.boule('#ffffff', a * 1.12 + .07, 4.65, 2.17, .08, n=6) for a in (-1, 1)]; [d.boule('#ff7f9f', a * 1.55, 3.8, 2, .3, (1, .7, .4), 8) for a in (-1, 1)]
    for a in (-1, 1): d.plaque(ton(C, -.06), [(-.6, 0), (.6, 0), (.12, 1.1)], .3, a * 1.5, 5.05, .75, .08)
    d.cable(ton(C, -.1), [(.05 + sin(t * 1.3) * .3, 3.6 + t * .12, -3.35 - t * .07 - cos(t * 1.3) * .1) for t in range(8)], .12, 6); d.bloc('#5d3a4a', 0, 5.42, -.4, 1.6, .2, .42, .05); d.tour([OR, ton(OR, .25)], .15, 6.15, -.4, [(.85, -.12), (.85, .12), (.68, .14)], 18, (90, 0, 0)); d.plaque(ton(OR, -.2), etoile(.42), .34, .15, 6.15, -.4)
    d.bloc(C, 0, .2, 1.75, 1.9, 2.3, 1.5, .25); d.porte(0, .24, 2.5, 1.15, 1.95, JAUNE, '#c4597a')
    for x, z, n in ((2.7, 2.5, 5), (3.15, 1.8, 3), (-2.75, 2.5, 4)): [d.tour([OR, ton(OR, .25)], x + d.h.uniform(-.05, .05), .2 + i * .17, z, [(.4, 0), (.4, .13), (.32, .15)], 12) for i in range(n)]
    [d.fenetre(a * 2.55, 2.8, .1, .8, .95, '#fff1dc', a * 84) for a in (-1, 1)]

def emc(d):  # la maison de la balance : le juste et l'injuste, le cœur au milieu
    pied(d, 3.8, fleurs=(BLEU, '#ffffff', JAUNE)); M = '#fff0da'; d.bloc(M, 0, .2, 0, 4.7, 2.9, 3.9, .12); d.bloc(TURQ, 0, .2, 0, 4.85, .45, 4.05, .06); d.toit(TURQ, 0, 3.05, 0, 5.9, 4.7, 1.75, 4, pignon=(M, 4.7, 3.9))
    d.porte(0, .24, 1.95, 1.2, 2.05, ORANGE, '#6b5aa8'); [d.fenetre(a * 1.6, 1.25, 1.95, .8, 1.05, TURQ, bac=ROSE) for a in (-1, 1)]; d.plaque(ROSE, coeur(.48), .22, 0, 3.6, 2.1, .06)
    d.tour(OR, 0, 4.65, 0, [(.45, 0), (.3, .25), (.12, .4), (.1, 1.9), (.2, 2)], 10); d.plaque(ROUGE, coeur(.36), .22, 0, 6.95, 0, .06); d.cable(OR, [(-1.9, 6.3, 0), (-1, 6.5, 0), (0, 6.4, 0), (1, 6.5, 0), (1.9, 6.3, 0)], .1, 7)
    for a in (-1, 1):
        [d.tube(ton(OR, -.15), (a * 1.9, 6.3, 0), (a * 1.9 + sin(t) * .62, 5.25, cos(t) * .62), .03, n=4) for t in (0, tau / 3, -tau / 3)]; d.tour([OR, ton(OR, .2)], a * 1.9, 4.95, 0, [(.2, 0), (.75, .3), (.68, .3)], 14); [d.boule((BLEU, ROSE, JAUNE)[(i + (a > 0)) % 3], a * 1.9 + sin(t) * .3, 5.45, cos(t) * .3, .25, n=8) for i, t in enumerate((0, 2.1, 4.2))]
    dos(d, 1.95, 1.2, 1.3, TURQ, bac=JAUNE)

def francais(d):  # les crayons et la plume
    pied(d, 3.8); M = '#fff4dc'; d.bloc(M, 0, .2, -.1, 4.3, 3.2, 3.6, .1); [d.bloc('#9fc4ea', 0, .75 + i * .42, 1.72, 4.1, .05, .03, 0) for i in range(6)]
    def crayon(x, z, r, h, c): d.tour([ROSE, '#c9ccd6', c, '#f0cfa0', c], x, .2, z, [(r * .95, 0), (r, .4), (r, .75), (r, h), (r * .38, h + r * 1.9), (.02, h + r * 2.7)], 6, d=pi / 6)
    crayon(-2.45, 1.25, .62, 3.9, JAUNE); crayon(2.45, 1.25, .62, 3.5, ROUGE); crayon(-2.35, -1.5, .55, 4.2, BLEU); crayon(2.35, -1.5, .55, 4.4, '#7cc65a')
    d.toit(BLEU, 0, 3.35, -.1, 5.4, 4.1, 1.7, 4, pignon=(M, 4.3, 3.6)); d.texte(ROUGE, 'ABC', 1.25, .22, 0, 3.55, 1.98)
    with d.en(.3, 4.7, -.3, 20, 0, -16): d.nappe('#ffffff', lambda u, v: ((v - .5) * 1.15 * sin(pi * min(1, .12 + u)) ** .7 + u * u * .5, .3 + u * 2.6, .12 * sin(v * pi)), 8, 4, .07, .1); d.cable('#c9d6ea', [(0, -.4, 0), (.02, .5, .05), (.12, 1.6, .1), (.4, 2.75, .05)], .06, 5); d.tour(OR, 0, -.75, 0, [(.02, 0), (.12, .35), (.08, .5)], 6)
    d.porte(0, .24, 1.78, 1.2, 2.05, VIOLET, '#4b5a8a'); [d.fenetre(a * 1.38, 1.2, 1.72, .65, 1, BLEU) for a in (-1, 1)]; d.tour(['#38446b', '#4b5a8a', '#38446b'], 2.3, .2, 2.75, [(.4, 0), (.5, .15), (.45, .5), (.22, .6), (.26, .78)], 10)
    dos(d, 1.9, .95, 1.3, BLEU, .7, 1)

def anglais(d):  # la théière
    pied(d, 3.8); C = '#6fa8dc'; d.tour([ton(C, -.2), C, ton(C, .06), C, ton(C, -.1), '#fff6e6'], 0, .2, 0, [(1.9, 0), (2.7, .5), (3, 1.7), (2.75, 3), (2, 3.9), (1.9, 4.05), (1.6, 4.1)], 24)
    d.tour(['#fff6e6', C, ton(C, .1), C], 0, 4.2, 0, [(2.05, 0), (1.95, .18), (1.45, .7), (.6, 1.05), (.2, 1.1)], 22); d.boule(ROUGE, 0, 5.65, 0, .42, n=12)
    d.cable(C, [(-2.5, 1.7, 0), (-3.3, 2.1, 0), (-3.75, 3, 0), (-4.15, 3.95, 0)], .62, 10, r2=.32); d.tour('#fff6e6', -4.15, 3.85, 0, [(.36, 0), (.4, .15), (.28, .2)], 10, (0, 0, 20)); d.nuage(-4.3, 4.7, 0, .28); d.nuage(-4, 5.35, .1, .2); d.cable(ton(C, -.06), [(2.6, 3.3, 0), (3.5, 3.5, 0), (3.95, 2.7, 0), (3.6, 1.7, 0), (2.75, 1.3, 0)], .24, 8)
    for i in range(9): a = tau * (i + .5) / 9; abs(a - 0) > .4 and abs(a - tau) > .4 and (d.boule(ROSE, sin(a) * 2.93, 2.35, cos(a) * 2.93, .26, (1, 1, .4), 8, rot=(0, math.degrees(a), 0)), d.boule(JAUNE, sin(a) * 3.02, 2.35, cos(a) * 3.02, .11, n=6))
    d.porte(0, .24, 2.92, 1.2, 2.05, ROUGE, '#fff6e6'); d.nappe(lambda i, j: (ROUGE, '#fff6e6', '#38549b')[i % 3], lambda u, v: (-1.2 + 2.4 * u, 2.85 - .3 * v, 2.75 + .9 * v), 9, 1, .1); [d.fenetre(sin(a * .75) * 2.88, 1.35, cos(a * .75) * 2.88, .75, .95, '#fff6e6', a * 43) for a in (-1, 1)]
    d.tour(['#fff6e6', ROSE, '#fff6e6'], 2.7, .2, 2.6, [(.6, 0), (.68, .08), (.25, .1), (.46, .55), (.4, .55)], 12); [d.plaque((ROUGE, '#fff6e6', '#38549b')[i % 3], [(-.24, 0), (.24, 0), (0, -.45)], .05, -1.35 + i * .54, 4.12 - .25 * (1 - abs(i - 2.5) / 2.5), 2.02 + .05 * i * (5 - i) * .3) for i in range(6)]
    dos(d, 0, .4, 1.1, '#fff6e6', .7, .9, 2.95)

def espagnol(d):  # la maison blanche, l'arcade et le soleil
    pied(d, 3.8, '#dfb48f', fleurs=(ROUGE, ROSE, JAUNE)); M, T = '#fffaf0', '#d9683f'; d.bloc(M, -.6, .2, -.3, 4.2, 3.5, 3.6, .12); d.toit(T, -.6, 3.65, -.3, 5.2, 4.3, 1.25, 4, ep=.22, pignon=(M, 4.2, 3.6)); d.bloc(M, 2, .2, -.3, 1.8, 5, 1.9, .12)
    d.tour([T, ton(T, .1), T], 2, 5.75, -.3, [(1.55, 0), (1.45, .12), (.7, .75), (.05, 1.15)], 4, d=pi / 4); [d.bloc(M, 2 + a * .7, 5.1, -.3 + b * .72, .4, .75, .4, .04) for a in (-1, 1) for b in (-1, 1)]; d.tour(OR, 2, 5.05, -.3, [(.36, 0), (.3, .15), (.16, .5), (.03, .55)], 10)
    for a in (-1, 0, 1): d.tour([M, '#f0e2cc'], -.6 + a * 1.75, .2, 2.1, [(.2, 0), (.16, .15), (.16, 1.9), (.24, 2.05)], 9)
    for a in (-1, 1): q = [(-.88, 2.05)] + [(cos(pi - pi * i / 8) * .7, 2.05 + sin(pi * i / 8) * .62) for i in range(9)] + [(.88, 2.05), (.88, 3), (-.88, 3)]; d.plaque(M, q, .34, -.6 + a * .87, .2, 2.1)
    d.nappe(lambda i, j: ton(T, .12 * (i % 2)), lambda u, v: (-2.5 + 3.8 * u, 3.5 - .42 * v, 1.4 + 1.15 * v), 12, 1, .16); [d.bloc((BLEU, JAUNE, '#ffffff', TURQ)[i % 4], -2.35 + i * .39, .62, 1.52, .36, .36, .04, 0) for i in range(10) if not 3 < i < 7]; d.porte(-.6, .24, 1.5, 1.2, 2.1, '#3f7fb0', '#d98f4a'); d.fenetre(2, 2.7, .66, .7, 1.05, '#3f7fb0', bac=ROUGE); d.fenetre(-.6, 3.95, 1.52, .5, .5, '#3f7fb0', simple=True)
    d.plaque(OR, etoile(.72, .66, 12), .16, 2, 1.65, .75, .02); d.boule('#ffe39a', 2, 1.65, .82, .42, (1, 1, .35), 12); d.tour([T, ton(T, .1)], 2.75, .2, 2, [(.25, 0), (.42, .5), (.45, .55)], 9); d.caillou('#5fae4a', 2.75, 1.1, 2, .5); [d.boule(ROUGE, 2.75 + sin(t) * .42, 1.15 + .2 * sin(3 * t), 2 + cos(t) * .42, .13, n=6) for t in (0, 1, 2, 3, 4, 5)]
    d.fenetre(-1.6, 1.4, -2.12, .7, 1, '#3f7fb0', 180, bac=ROUGE); d.fenetre(.2, 1.4, -2.12, .7, 1, '#3f7fb0', 180, bac=ROSE)

def contes(d):  # le grand livre ouvert, posé comme un toit
    pied(d, 3.8); M = '#ffe9c8'; d.bloc(M, 0, .2, 0, 4.4, 3, 3.8, .12); [d.bloc(BOISF, a * 2.12, .2, z, .24, 3, .24, .04) for a in (-1, 1) for z in (-1.85, 1.85)]; d.bloc(BOISF, 0, 3.05, 0, 4.7, .22, 4.05, .04); C = '#8a4fc0'
    for a in (-1, 1):  # couverture, pages, page du dessus
        F = lambda e, k: lambda u, v: (a * u * (3.35 + k), 5.35 - 2.35 * u + .75 * sin(pi * u ** .7) + e, -2.5 - k + (5 + 2 * k) * v); d.nappe(C, F(0, .15), 8, 1, .16); [d.nappe(('#fff6e2', '#f3e0bc')[i % 2], F(.16 + i * .12, -.05 - .04 * i), 8, 1, .12, .04) for i in range(4)]
        [d.nappe('#b9a7c9', lambda u, v: F(.6, 0)(.25 + .55 * u, .2 + i * .15 + .035 * v), 4, 1, .03) for i in range(5)]
    d.nappe(ROUGE, lambda u, v: (.25 * sin(u * 6) * u + (v - .5) * .42, 5.95 - u * 2.1 + .2 * sin(pi * u), 2.45 + .35 * sin(u * 3)), 8, 1, .06); d.tube(ton(C, -.2), (0, 5.3, -2.7), (0, 5.3, 2.7), .2, n=8)
    with d.en(0, 5.7, 0): d.bloc('#ffd9e6', 0, 0, 0, .7, .75, .7, .05); d.cone(ROSE, 0, .7, 0, .62, .75, 2, 8); [(d.tour('#fff1f6', a * .55, -.15, .2, [(.22, 0), (.2, .95)], 8), d.cone(VIOLET, a * .55, .75, .2, .3, .55, 2, 8)) for a in (-1, 1)]
    [d.plaque(OR, etoile(r), .1, x, y, z, .02) for x, y, z, r in ((-1.7, 6.3, .4, .3), (1.75, 6.05, .3, .24), (-.9, 7, 0, .2), (1, 6.95, .3, .22))]; d.porte(0, .24, 1.95, 1.25, 2.1, '#c0603a'); [d.fenetre(a * 1.45, 1.2, 1.92, .75, 1.05, BOISF, bac=ROSE) for a in (-1, 1)]
    dos(d, 1.9, 1, 1.3, bac=JAUNE)

def musique(d):  # le tambour, les baguettes et les notes
    pied(d, 3.8); C = '#e8504a'; d.tour([OR, OR, C, ton(C, .05), OR, OR, '#fff6e2', '#fffdf6'], 0, .2, 0, [(3.1, 0), (3.15, .1), (3.1, .5), (2.9, .52), (2.9, 4), (3.1, 4.02), (3.15, 4.5), (2.95, 4.55), (.1, 4.72)], 24)
    for i in range(12): a = tau * i / 12; b = a + tau / 24; e = b + tau / 24; [d.tube('#fff6e2', (sin(p) * 2.98, .62, cos(p) * 2.98), (sin(q) * 2.98, 3.98, cos(q) * 2.98), .06, n=5) for p, q in ((a, b), (e, b)) if cos(b) < .93]; d.boule(OR, sin(b) * 3.05, 3.9, cos(b) * 3.05, .16, n=6)
    for a in (-1, 1): d.tube(BOISC, (a * 2.2, 4.75, -1), (-a * .9, 6.15, .6), .12, .1, 8); d.boule('#f0cf9a', -a * 1, 6.25, .68, .3, n=9)
    d.porte(0, .24, 2.88, 1.3, 2.15, BLEU, OR); [d.fenetre(sin(a * .7) * 2.93, 1.5, cos(a * .7) * 2.93, .8, 1, OR, a * 40) for a in (-1, 1)]
    def note(x, y, z, k, c, ry=0, double=False):
        with d.en(x, y, z, ry, k=k): d.boule(c, 0, 0, 0, .3, (1.25, .85, .6), 9, rot=(0, 0, 20)); d.tube(c, (.32, .05, 0), (.32, 1.35, 0), .06, n=5); (d.boule(c, 1, .15, 0, .3, (1.25, .85, .6), 9, rot=(0, 0, 20)), d.tube(c, (1.32, .2, 0), (1.32, 1.5, 0), .06, n=5), d.plaque(c, [(.27, 1.1), (1.37, 1.25), (1.37, 1.55), (.27, 1.4)], .12)) if double else d.nappe(c, lambda u, v: (.32 + .55 * u, 1.35 - .15 * v - .55 * u * u, 0), 4, 1, .1)
    note(-2.6, 5.2, 0, 1, VIOLET, 10, True); note(2.3, 5.5, .3, 1, TURQ, -15); note(.1, 6.6, -.6, .8, ORANGE)
    for x in (-2.7, 2.75): d.tour([OR, ton(OR, .2)], x, .2, 2.75, [(.5, 0), (.42, .25), (.2, .5), (.05, .55)], 10)
    dos(d, 0, .26, 1.6, OR, .7, .9, 2.93)

def terre(d):  # la colline habitée, l'arbre et le potager
    pied(d, 3.9, '#a8835f'); G = '#79c257'; d.tour(['#6fb54e', G, ton(G, .1), ton(G, .16)], 0, .15, -.4, [(3.6, 0), (3.4, 1.4), (2.6, 2.8), (1.4, 3.55), (.05, 3.8)], 20)
    d.bloc('#e8c79a', 0, .2, 2.1, 3.7, 2.45, 1.4, .3); [d.caillou(PIERRE, x, y, 2.75, r, (1, .8, .7), .15) for x, y, r in ((-1.75, .4, .4), (1.75, .4, .42), (-1.8, 1, .3), (1.85, 1.05, .3))]; d.nappe(ton(G, .05), lambda u, v: (-2.2 + 4.4 * u, 2.2 + .95 * sin(pi * u), 1 + 2.15 * v), 10, 2, .28)
    d.tour([BOISF, BOIS], 0, 1.35, 2.72, [(1.05, 0), (1.05, .16), (.9, .18)], 18, (90, 0, 0)); d.bloc(BOIS, 0, .24, 2.8, 1.5, .5, .2, .04); [d.bloc(ton(BOIS, .1), x, .55, 2.88, .05, 1.6, .08, 0) for x in (-.35, .35)]; d.boule(OR, .5, 1.3, 2.98, .09, n=6); [d.fenetre(a * 1.42, 1.25, 2.78, .5, .6, BOISF) for a in (-1, 1)]
    d.arbre(-.3, -.8, 3.9, '#5fae4a', 3.3); [d.boule(ROUGE, -.3 + sin(a) * r, y, -.8 + cos(a) * r, .17, n=7) for a, r, y in ((0, 1.35, 5.75), (1, 1.5, 6), (2.6, 1.4, 5.6), (-1.1, 1.45, 5.8), (4, 1.4, 6.1), (.4, 1.1, 6.6))]; cheminee(d, 1.6, 2.7, -.6, .9, '#b9a28a')
    for i in range(4): a = 1.2 + i * .38; x, z = sin(a) * 2.85, -.4 + cos(a) * 2.85; d.boule('#7a5636', x, 1.95, z, .36, .6, 7); d.tour([ORANGE, '#4f9a3f'], x, 1.98, z, [(.12, 0), (.17, .2), (.02, .6)], 6)
    [d.fleur(sin(a) * r, -.4 + cos(a) * r, .45, c, y) for a, r, y, c in ((-1, 3, 1.9, ROSE), (-1.5, 2.6, 2.7, '#ffffff'), (-.7, 2.5, 2.85, JAUNE), (-2.2, 2.9, 2.2, ROSE), (2.9, 2.6, 2.7, JAUNE))]
    d.fenetre(0, 1.3, -3.9, .8, .8, BOISF, 180, rx=0)

def temps(d):  # la tour de l'horloge
    pied(d, 3.4); M, B = '#ffe3b8', '#4f7fb0'; d.bloc('#d0c3b4', 0, .2, 0, 3.7, .7, 3.7, .1); d.bloc(M, 0, .85, 0, 3.1, 3.9, 3.1, .12, haut=(.92, .92)); d.bloc(B, 0, 4.6, 0, 3.4, .28, 3.4, .06); d.bloc(M, 0, 4.85, 0, 2.6, .95, 2.6, .1); d.tour([ton(B, -.15), B, ton(B, .15), B, ton(B, .15)], 0, 5.75, 0, [(2.15, 0), (2.05, .14), (1.45, .5), (1.4, .52), (.75, 1.05), (.03, 1.6)], 4, d=pi / 4); d.boule(OR, 0, 7.4, 0, .17, n=8)
    for s in (0, 90, 180, -90):
        with d.en(0, 3.75, 0, s): d.tour([OR, OR, '#fffaf0'], 0, 0, 1.4, [(1.08, 0), (1.08, .22), (.92, .24), (.9, .18)], 20, (90, 0, 0)); [d.bloc('#5d5866', sin(tau * i / 12) * .74, cos(tau * i / 12) * .74 - .07, 1.6, .06 if i % 3 else .1, .14, .04, 0, (0, 0, -30 * i)) for i in range(12)]; d.tube(ROUGE, (0, 0, 1.64), (.4, .28, 1.64), .05, .03, 5); d.tube('#38446b', (0, 0, 1.67), (-.12, .68, 1.67), .04, .025, 5); d.boule(OR, 0, 0, 1.68, .09, n=6)
    d.porte(0, .24, 1.82, 1.2, 2, '#c0603a'); [d.fenetre(a * 1.05, 5, 1.24, .4, .6, B, simple=True) for a in (-1, 1)]; d.tour(OR, 0, 5.0, 1.32, [(.26, 0), (.22, .1), (.12, .4), (.02, .45)], 9)
    for a in (-1, 1): d.bloc(M, a * 2.1, .2, -.1, 1.5, 1.9, 2.4, .1); d.toit(B, a * 2.1, 2.05, -.1, 2.1, 2.9, .85, 3, pignon=(M, 1.5, 2.4)); d.fenetre(a * 2.2, .85, 1.13, .55, .75, B, bac=ROSE)
    with d.en(2.55, .2, 2.35): d.tour([BOIS, '#dff4fb', '#ffd98a', '#dff4fb', BOIS], 0, 0, 0, [(.42, 0), (.42, .12), (.32, .14), (.06, .55), (.32, .95), (.42, .98), (.42, 1.1)][:6] + [(.42, 1.1)], 10)
    d.fenetre(0, 1.25, -1.55, .8, 1.1, '#4f7fb0', 180, bac=ROSE)

def logique(d):  # la tour d'échecs et son damier
    pied(d, 3.8, '#b8b2c8', False); C = '#f6ecd8'; N = '#5a4f86'; [d.bloc(N if (i + j) % 2 else '#fffaf0', -2.1 + i * 1.05, .18, 3.35 + j * 1.0 - .4, 1.03, .1, .98, .03) for i in range(5) for j in range(2)]
    d.tour([ton(C, -.15), C, N, C, C, C, N, C, C], 0, .2, -.2, [(3, 0), (3, .45), (2.65, .75), (2.55, 1), (2.15, 1.5), (1.95, 3.9), (2.2, 4.3), (2.35, 4.45), (2.5, 4.8), (2.5, 5.5)], 22); d.tour(N, 0, 5.72, -.2, [(2.05, 0), (2, .08)], 18)
    for i in range(6): a = tau * i / 6 + pi / 6; d.nappe(C, lambda u, v: (sin(a + (u - .5) * .68) * 2.28, 5.65 + .85 * v, -.2 + cos(a + (u - .5) * .68) * 2.28), 4, 1, .46)
    d.bloc(C, 0, .2, 2, 1.9, 2.6, 1.3, .15); d.porte(0, .24, 2.65, 1.25, 2.1, N, '#ffc53d'); [d.fenetre(sin(a) * 2.08, 2.7, -.2 + cos(a) * 2.08, .65, .9, N, math.degrees(a)) for a in (0, 1.25, -1.25, pi)]
    q = lambda c, x, y, z, k, ry=0: (d.en(x, y, z, ry, k=k), d.bloc(c, 0, 0, 0, 1, 1, .34, .05), d.tour(c, .5, .5, 0, [(.2, -.16), (.2, .16)], 10, (90, 0, 0)), d.tour(c, 0, 1, 0, [(.2, -.16), (.2, .16)], 10, (90, 0, 0)), d.m.pop()); q(TURQ, -2.7, .3, 2.3, .95, 15); q(ORANGE, 2.65, .3, 2.35, .85, -20); q(ROSE, 0, 5.8, -.2, 1.05, 10)

def apprendre(d):  # le cartable et l'ampoule des idées
    pied(d, 3.8); C, F = '#f08a4a', '#c9602f'; d.bloc(C, 0, .2, -.2, 4.6, 4.4, 3.3, .55); d.nappe(ton(C, .08), lambda u, v: (-2.36 + 4.72 * v, 4.55 - 2.2 * max(0, u - .4) / .6 + .22 * sin(pi * min(1, u / .5)), -1.7 + 3.3 * min(1, u / .45) + .12 * (u > .45)), 9, 1, .24)
    d.cable('#ffd98a', [(-2.36 + .1, 4.7, -1.5), (-2.26, 4.75, .6), (-2.26, 3.6, 1.72), (-2.15, 2.4, 1.78), (0, 2.38, 1.8), (2.15, 2.4, 1.78), (2.26, 3.6, 1.72), (2.26, 4.75, .6), (2.26, 4.7, -1.5)], .07, 5); d.cable(F, [(-.75, 4.6, -.3), (-.7, 5.15, -.3), (.7, 5.15, -.3), (.75, 4.6, -.3)], .14, 7)
    for a in (-1, 1): d.bloc(F, a * 1.35, 1.95, 1.62, .42, 1.6, .24, .06); d.bloc(OR, a * 1.35, 1.95, 1.72, .62, .5, .18, .06); d.fenetre(a * 1.45, .75, 1.5, .7, .85, '#fff1dc'); d.bloc(ton(C, -.08), a * 2.45, .45, -.2, .6, 1.9, 2.2, .2); d.cable(F, [(a * 1.4, 4.4, -1.8), (a * 1.5, 3.8, -2.25), (a * 1.5, 1.5, -2.25), (a * 1.4, .8, -1.8)], .16, 6)
    d.porte(0, .24, 1.55, 1.25, 1.95, BLEU, '#fff1dc'); d.tour(['#8d9bb0', '#b8c4d6', '#8d9bb0', '#ffe27a', '#fff0a8', '#fff6c8'], 0, 5.1, -.3, [(.32, 0), (.36, .12), (.32, .24), (.36, .36), (.75, .95), (.72, 1.45), (.4, 1.8), (.03, 1.9)], 14); [d.tube(JAUNE, (sin(t) * 1.05, 6.2 + cos(t) * 1.05, -.3), (sin(t) * 1.4, 6.2 + cos(t) * 1.4, -.3), .06, n=5) for t in (-1.6, -.95, -.32, .32, .95, 1.6)]
    d.tour([ROSE, '#c9ccd6', JAUNE, '#f0cfa0', '#5d5866'], 1.75, 3.6, -1.3, [(.19, 0), (.2, .2), (.2, .4), (.2, 2.1), (.07, 2.5), (.01, 2.65)], 6, (0, 0, -8)); d.bloc('#7cc65a', -1.6, 3.8, -1.3, .75, 1.9, .16, .03, (0, 0, 7)); [d.bloc('#ffffff', -1.4 - .13 * i * .2, 4.75 + i * .22, -1.2, .22, .04, .03, 0, (0, 0, 7)) for i in range(4)]

def globe(d, x, y, z, R, mer='#5ab4ea', n=4, sol='#7cc65a', graine=3):  # une planète aux continents imaginaires
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); o = V((graine * 7.3, 2.1, graine)); h = [noise.noise(p.co * 1.35 + o) for p in bm.verts]; v = [(x + p.co.x * R * (1.035 if e > .06 else 1), y + p.co.y * R * (1.035 if e > .06 else 1), z + p.co.z * R * (1.035 if e > .06 else 1)) for p, e in zip(bm.verts, h)]; f = [tuple(p.index for p in q.verts) for q in bm.faces]; c = [('#fdfdff' if abs(q.calc_center_median().y) > .9 else sol if sum(h[p.index] > .06 for p in q.verts) > 1 else mer) for q in bm.faces]; bm.free(); d.mets(v, f, c, .2)
def monde(d):  # le globe sur son pied
    pied(d, 3.8); W = '#a9643a'; d.tour([W, ton(W, .1), W], 0, .2, 0, [(3, 0), (3, .4), (2.4, .7), (1.5, .95), (1, 1.2)], 20); globe(d, 0, 4, -.1, 2.55)
    d.anneau(OR, 0, 4, -.1, 3, .13, 28, 7, (0, 0, 20), .62); [d.tour(OR, sin(math.radians(q)) * -2.6, 4 + cos(math.radians(q)) * 2.6, -.1, [(.2, 0), (.2, .3), (.1, .45)], 8, (0, 0, q)) for q in (20, 200)]
    d.bloc('#ffe9c8', 0, .2, 2.05, 2.3, 2.45, 1.7, .12); d.toit(ROUGE, 0, 2.55, 2.05, 3, 2.2, 1.05, 3, pignon=('#ffe9c8', 2.3, 1.7)); d.porte(0, .24, 2.93, 1.15, 1.95, BLEU); [d.fenetre(a * 1.18, 1, 2.2, .6, .8, W, a * 90) for a in (-1, 1)]
    d.nuage(-2.2, 5.6, 1.2, .5); d.nuage(2.3, 3.2, 1.3, .42); d.nuage(1.6, 6.1, -1.4, .45)
    with d.en(1.7, 6, 1.1, -60, 0, 14): d.boule('#ffffff', 0, 0, 0, .2, (3, 1, 1), 8); d.plaque(ROUGE, [(-.15, 0), (.25, 0), (-.3, .8), (-.5, .8)], .05) if False else d.bloc(ROUGE, 0, 0, 0, .28, .06, 1.5, .02); d.bloc(ROUGE, -.5, .05, 0, .2, .3, .05, .02)

def citoyennete(d):  # la petite mairie
    pied(d, 3.9, rx=4.1); M, T = '#fff1d8', '#5f7fa8'; d.bloc(M, 0, .2, -.3, 6, 3, 3.6, .1); d.bloc('#e3cfae', 0, .2, -.3, 6.15, .5, 3.75, .06); d.bloc('#e3cfae', 0, 3.1, -.3, 6.3, .26, 3.9, .06); d.bloc(T, 0, 3.34, -.3, 6.2, 1.1, 3.7, .1, haut=(.82, .6))
    d.bloc(M, 0, .2, 1.5, 2.6, 3.4, 1.2, .1); d.plaque(M, [(-1.55, 0), (1.55, 0), (0, 1.15)], 1.3, 0, 3.6, 1.5, .05); d.bloc(M, 0, 4.2, -.2, 1.5, 1.2, 1.5, .08); d.tour(['#e3cfae', T, ton(T, .15), T], 0, 5.35, -.2, [(1.2, 0), (1.15, .14), (.85, .6), (.35, .95), (.04, 1.55)], 4, d=pi / 4); d.tour([OR, '#fffaf0'], 0, 4.8, .53, [(.48, 0), (.48, .1), (.4, .12)], 14, (90, 0, 0)); d.tube('#38446b', (0, 4.8, .68), (0, 5.12, .68), .035, n=4); d.tube('#38446b', (0, 4.8, .68), (.2, 4.7, .68), .035, n=4)
    d.porte(0, .24, 2.1, 1.35, 2.2, '#3f6fa8', '#e3cfae'); [d.fenetre(x, 1.05, 1.52, .75, 1.3, '#ffffff', bac=c) for x, c in ((-2.35, ROUGE), (2.35, ROUGE))]; [d.bloc('#d8cdbd', 0, .2 + .0, 2.5 + i * .3, 2.4 - i * .1, .3 - i * .12, .5, .03) for i in range(2)]; d.plaque(ROUGE, coeur(.27), .1, 0, 3.98, 2.2, .02)
    for a in (-1, 1): [d.tube(OR, (a * .95, 2.85, 2.1), (a * (.95 + q), 4.2, 2.75), .04, n=5) for q in (.35,)]; d.nappe(lambda i, j: ('#3f6fd0', '#ffffff', '#ef5350')[i // 2], lambda u, v: (a * (1.3 + u * 1.15), 4.15 - .72 * v - .12 * u, 2.72 + .1 * sin(u * 5)), 6, 1, .05)
    d.drapeau(0, 6.85, -.2, .75, .01, ROUGE) if False else d.boule(OR, 0, 6.95, -.2, .14, n=7); d.bloc(BLEU, 3, .2, 2.3, .8, 1.05, .6, .06); d.bloc('#ffffff', 3, 1.22, 2.3, .5, .05, .1, 0); d.bloc('#ffffff', 3, 1.2, 2.3, .42, .35, .04, 0, (0, 0, 8)); d.plaque('#ffffff', etoile(.2), .06, 3, .72, 2.62)
    [d.fenetre(x, 1.05, -2.1, .75, 1.3, '#ffffff', 180) for x in (-2, 0, 2)]

def langues(d):  # les bulles qui parlent
    pied(d, 3.9)
    def bulle(x, y, z, r, c, k=.86, q=1, ry=0):
        with d.en(x, y, z, ry): d.plaque(c, [(sin(t) * r * (1 + .06 * cos(2 * t)), cos(t) * r * k) for t in (tau * i / 22 for i in range(22))], 2.6 * r / 2.2, b=.32 * r / 2.2); d.plaque(c, [(q * r * .2, -r * k * .8), (q * r * .75, -r * k * .7), (q * r * .85, -r * k * 1.35)], .7 * r / 2.2, b=.05)
    d.bloc('#fff0da', 0, .2, -.1, 4, 2.5, 3.2, .3); d.bloc(TURQ, 0, .2, -.1, 4.15, .45, 3.35, .08); bulle(-1.25, 4.3, 0, 2.15, BLEU, .8, -1); bulle(1.75, 5.55, -.3, 1.6, ROSE, .82, 1); bulle(2.35, 3.3, .2, 1.25, JAUNE, .82, 1)
    F = '#ffffff'; d.texte(F, 'Hello', 1, .16, -1.3, 4.1, 1.3); d.texte(F, '¡Hola!', .78, .16, 1.8, 5.25, .68); d.texte('#6b5aa8', 'Ciao', .72, .16, 2.35, 3.05, .96); [d.boule(F, -1.95 + i * .55, 3.5, 1.28, .13, (1, 1, .6), 7) for i in range(3)]
    [d.texte(F, m, h, .16, x, y, z, 180) for m, h, x, y, z in (('Salut', 1, -1.25, 4, -1.3),)]; d.porte(0, .24, 1.55, 1.25, 1.95, VIOLET, TURQ); [d.fenetre(a * 1.4, 1, 1.5, .7, .85, TURQ, bac=ROSE) for a in (-1, 1)]
    dos(d, 1.7, .95, 1, TURQ, .7, .9, bac=ROSE)

def cultures(d):  # la maison ronde aux frises et aux fanions
    pied(d, 3.9, '#dcb98f'); d.tour(['#c9683f', '#f3dcb0', TURQ, '#f3dcb0', '#f3dcb0', '#c9683f'], 0, .2, 0, [(2.95, 0), (2.95, .5), (2.9, .5), (2.9, 1), (2.9, 2.6), (2.95, 2.62), (2.95, 3)], 24)
    for i in range(24): a = tau * (i + .5) / 24; cos(a) < .955 and d.en(sin(a) * 2.93, 2.5, cos(a) * 2.93, math.degrees(a)).plaque((ROUGE, JAUNE, VIOLET, TURQ)[i % 4], [(-.33, 0), (.33, 0), (0, -.55)], .08) or cos(a) < .955 and d.m.pop()
    d.tour([ROUGE, JAUNE, ORANGE, JAUNE, '#c0397a', JAUNE, VIOLET], 0, 3.1, 0, [(3.65, 0), (3.5, .25), (2.55, 1.05), (2.45, 1.12), (1.6, 1.85), (1.5, 1.92), (.6, 2.7), (.3, 2.95)], 24); d.tour(OR, 0, 6, 0, [(.3, 0), (.42, .2), (.3, .42), (.08, .5), (.05, .95)], 10); d.boule(OR, 0, 7, 0, .12, n=7)
    for k in range(6):
        a = tau * k / 6 + pi / 6; P = lambda t: (sin(a) * (.25 + 3.75 * t), 6.2 - 2.9 * t - 1 * sin(pi * t), cos(a) * (.25 + 3.75 * t)); d.cable('#fff6e6', [P(i / 6) for i in range(7)], .025, 3)
        for i in range(5): p = P((i + .7) / 5.6); d.en(p[0], p[1], p[2], math.degrees(a) + 90); d.plaque((ROSE, TURQ, JAUNE, '#7cc65a', VIOLET)[(i + k) % 5], [(-.2, 0), (.2, 0), (0, -.42)], .04); d.m.pop()
        d.tube(BOISF, (sin(a) * 4, .1, cos(a) * 4), (sin(a) * 4, 3.4, cos(a) * 4), .06, n=5)
    d.porte(0, .24, 2.85, 1.3, 2.1, '#c0397a', JAUNE); [d.fenetre(sin(a * .75) * 2.9, 1.2, cos(a * .75) * 2.9, .7, .85, TURQ, a * 43) for a in (-1, 1)]
    for x, c in ((2.55, ORANGE), (-2.6, '#c0397a')): d.tour([c, '#fff1d8', c, '#f3dcb0'], x, .2, 2.7, [(.4, 0), (.32, .35), (.34, .7), (.46, 1.05), (.4, 1.07)], 11)
    dos(d, 0, .45, 1.15, TURQ, .7, .85, 2.9)

def evar(d):  # la maison douce : un cœur, des coussins
    pied(d, 3.8, fleurs=('#ffc2d4', '#fff1c4', '#d3c8ff')); M, T = '#ffeedd', '#f4a6b8'; d.bloc(M, 0, .2, 0, 4.9, 3, 4.1, .6); d.tour(['#e58ea2', T, ton(T, .1), ton(T, .18), ton(T, .25)], 0, 3, 0, [(2.9, 0), (3.2, .25), (2.9, 1.2), (2, 2.3), (1, 2.95), (.05, 3.1)], 22, k=(1, .9))
    d.plaque('#fff6ee', coeur(1.12, 22), .5, 0, 4.45, 2.35, .14); d.plaque('#f0708c', coeur(.84, 22), .5, 0, 4.47, 2.5, .14); d.porte(0, .24, 2.05, 1.3, 2.05, '#9fd3c7', '#fff6ee'); [d.fenetre(a * 1.62, 1.15, 2.02, .8, 1, '#fff6ee', bac='#ffc2d4') for a in (-1, 1)]; d.boule('#fff6ee', 0, 6.25, 0, .32, n=10)
    def coussin(x, z, r, c, ry=0, y=.2, rx=0):
        with d.en(x, y, z, ry, rx): d.bloc(c, 0, 0, 0, r * 2, r * .75, r * 2, r * .3); d.boule(ton(c, -.15), 0, r * .74, 0, r * .12, n=6)
    coussin(2.55, 2.5, .55, '#c5b6f2', 20); coussin(2.6, 2.45, .45, '#ffd98a', -15, .62); coussin(-2.55, 2.6, .52, '#9fd3c7', -20); coussin(-3.1, 1.7, .5, '#ffb8c9', 10)
    [d.nuage(a * 2.55, 6.2 - .3 * (a > 0), -.4, .42) for a in (-1, 1)]; [d.plaque(c, coeur(r), .1, x, y, .3, .02) for x, y, r, c in ((-1.6, 6.6, .22, '#f0708c'), (1.5, 6.9, .17, '#ffb8c9'))]
    dos(d, 2.05, 1.1, 1.15, '#fff6ee', bac='#ffc2d4')

if __name__ == '__main__': lancer({'maison-m-' + n: globals()[n] for n in 'biologie geographie histoire cuisine techno ia art sport securite chimie maths argent emc francais anglais espagnol contes musique terre temps logique apprendre monde citoyennete langues cultures evar'.split()})
