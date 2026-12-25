"""Les haltes du Grand Monde : le ruisseau que franchit le pont de bois et l'étang du ponton, posés à plat sur le sol.
  python decors_f.py <sortie> [nom…]"""
from atelier import *
from decors_d import coquille
def roseaux(d, x, z, n=6):
    for i in range(n): a = i * 2.4; q = .16 + .1 * i ** .5; X, Z = x + sin(a) * q, z + cos(a) * q; h = 1.2 + (i % 3) * .3; d.tube('#5fa844', (X, 0, Z), (X + .05, h, Z), .035, n=4); d.tube('#7a4a26', (X + .05, h - .1, Z), (X + .05, h + .26, Z), .08, n=5)
def nenuphar(d, x, z, r, c=None): d.tour('#5fae4a', x, .13, z, [(r, 0), (r * .9, .05)], 10); c and [d.boule(c, x + sin(a) * .13, .28, z + cos(a) * .13, .12, (.6, 1.3, .6), 6) for a in (0, 1.26, 2.5, 3.8, 5)]
def bande(d, c, pts, l, y, ep):  # un ruban plat le long d'une courbe
    n = len(pts) - 1; d.nappe(c, lambda u, v: (pts[round(u * n)][0], y, pts[round(u * n)][1] + (v - .5) * l * (1 - .55 * abs(2 * u - 1) ** 4)), n, 4, ep, .02)
def ruisseau(d):
    P = [(-11 + i * 22 / 22, .9 * sin(i * .55)) for i in range(23)]; bande(d, '#d9c79a', P, 5.2, .02, .06); bande(d, lambda i, j: ('#5cc0ea', '#7fd6f6', '#6accf0', '#8fdcf8')[(i + j * 2) % 4], P, 3.8, .08, .05)
    for i, (x, z) in enumerate(P):
        for a in (-1, 1):
            if abs(x) > 2.4 and (i + (a > 0)) % 2: d.caillou(ton('#b4aca2', d.h.uniform(-.12, .12)), x + d.h.uniform(-.3, .3), .12, z + a * (2.2 - .9 * (abs(x) / 11) ** 4), d.h.uniform(.28, .55), (1, .7, 1), .2)
    roseaux(d, -7, -2.6); roseaux(d, 6, 2.5); nenuphar(d, -5, .2, .42, '#ff8fb0'); nenuphar(d, 4.6, -.3, .4, '#ffffff'); nenuphar(d, 7.4, .4, .3); [d.fleur(x, z, .5, c) for x, z, c in ((-3.4, 2.8, '#ffd64a'), (3.2, -2.9, '#ff8fb0'), (8, -2.6, '#ffffff'), (-8.4, 2.7, '#ff8fb0'))]
def etang(d):
    F = lambda r, k=1: [(sin(t) * r * (1 + .05 * sin(3 * t)), cos(t) * r * (1 + .05 * sin(3 * t))) for t in (tau * i / 28 for i in range(28))]
    for c, r, y in (('#d9c79a', 8.7, .04), ('#8fdcf8', 8, .09), ('#6accf0', 6.6, .115), ('#5cc0ea', 4.6, .14)): p = F(r); d.mets([(x, y, z) for x, z in p] + [(x * 1.005, y - .12, z * 1.005) for x, z in p], [tuple(range(28)), tuple(range(28, 56))] + [(i, (i + 1) % 28, 28 + (i + 1) % 28, 28 + i) for i in range(28)], c, .02)
    for i in range(18):
        a = tau * (i + .5) / 18
        if abs(sin(a / 2)) > .28: d.caillou(ton('#b4aca2', d.h.uniform(-.12, .12)), sin(a) * 8.4, .16, cos(a) * 8.4, d.h.uniform(.35, .75), (1, .7, 1), .2)
    roseaux(d, -6.6, -3.6, 9); roseaux(d, 6.9, -2.8, 8); roseaux(d, 3, -7.4, 7); [nenuphar(d, x, z, r, c) for x, z, r, c in ((-3.6, 1.6, .55, '#ff8fb0'), (-4.8, -.4, .42, None), (3.8, .4, .5, '#ffffff'), (2.4, -4.6, .55, '#ff8fb0'), (-1.8, -5.6, .45, '#ffffff'), (5.2, -2, .36, None))]; coquille(d, 6.4, 5, .32, '#ffb08a', 40, .1)
if __name__ == '__main__': lancer({'ruisseau': ruisseau, 'etang': etang})
