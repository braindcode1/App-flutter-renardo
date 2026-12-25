"""Le voyage : bateau, ponton, château de la princesse, pont arc-en-ciel, montgolfière, coffre, panneau, lanterne, puits, banc, arrêt de bus, pont de bois.
  python decors_a.py <sortie> [nom…] ; le coffre se greffe ensuite sur l'ancien (animations gardées) : node greffer-coffre.mjs"""
from atelier import *

def bateau(d):
    W = lambda u: .16 + .84 * (1 - max(0, (u - .4) / .6) ** 2.3) if u > .4 else .8 + .2 * u / .4
    bord = lambda u: .95 + 1.1 * max(0, u - .5) ** 1.6 + .5 * max(0, .25 - u); fond = lambda u: .62 * max(0, (u - .62) / .38) ** 1.8 + .18 * max(0, .3 - u)
    def coque(u, v): a = (v * 2 - 1) * pi / 2; w = W(u) * 1.02; return (sin(a) * w * (.75 + .25 * abs(sin(a))), bord(u) - (bord(u) - fond(u)) * cos(a) ** .75, -2.3 + 4.75 * u + .18 * abs(sin(a)) * u)
    d.nappe(lambda i, j: ['#fff3dc', '#d9573f', '#c98a4e', '#a9713f', '#b87e47'][min(j, 11 - j) if min(j, 11 - j) < 5 else 4], coque, 14, 12, .09)
    for a in (0, 1): d.cable(BOISF, [coque(i / 12, a) for i in range(13)], .075, 6)
    d.plaque('#b87e47', [(coque(0, j / 8)[0], coque(0, j / 8)[1]) for j in range(9)], .12, 0, 0, -2.28); d.bloc(BOISF, 0, .02, -2.42, .12, 1, .34); d.tube(BOISF, (0, 1, -2.35), (.35, 1.42, -1.55), .05, .04)
    for i in range(9): u = .1 + i * .083; d.bloc(ton(BOISC, .1 * (i % 2)), 0, .42, -2.3 + 4.75 * u, 2 * W(u) * .86, .08, .37, .02)  # le pont, dégagé au centre
    d.bloc(BOISC, 0, .8, -1.9, 1.55, .1, .42); d.tube(BOISF, (0, .4, 1.15), (0, 5.2, 1.15), .1, .06, 8); d.boule(OR, 0, 5.25, 1.15, .13, n=8); d.tube(BOISF, (-1.55, 4.75, 1.2), (1.55, 4.75, 1.2), .055); d.tube(BOISF, (-1.7, 2.2, 1.2), (1.7, 2.2, 1.2), .055)
    voile = lambda u, v: ((u * 2 - 1) * (1.4 + .2 * (1 - v)), 2.25 + v * 2.45, 1.3 + .75 * sin(pi * v) ** .8 * (1 - .55 * (u * 2 - 1) ** 2)); d.nappe(lambda i, j: '#fff6e2' if i % 2 else '#ffe9c4', voile, 8, 7, .05, .08)
    p = voile(.5, .5); d.plaque(OR, etoile(.62), .16, p[0], p[1], p[2] + .03, .03)
    for a in (-1, 1): d.cable('#e9d3a6', [(a * 1.55, 2.2, 1.2), (a * 1.1, 1.5, .2), (a * .9, 1.02, -.6)], .02, 4); d.anneau('#ff6b5a', a * 1.03, .82, .1, .26, .085, 12, 6, (0, 90, 0)); [d.bloc('#fff3dc', a * 1.03 + 0, .82 + y - .09, .1 + z, .19, .18, .12, .02) for y, z in ((.26, 0), (-.26, 0))]
    d.drapeau(0, 5.2, 1.15, .8, .8, '#ff6b5a', 90); d.lampion(0, 1.55, 2.42, .15); d.tube(BOISF, (0, 1.3, 2.3), (0, 1.8, 2.5), .04); d.boule(OR, 0, 1.38, 2.6, .12, n=8)

def ponton(d):
    for i in range(17): d.bloc(ton(['#c08a54', '#b47c48', '#cb9660'][i % 3], d.h.uniform(-.06, .06)), d.h.uniform(-.04, .04), 1, -4.7 + i * .5875, 3, .13, .54, .03)
    for a in (-1, 1):
        d.bloc(BOISF, a * 1.15, .8, 0, .2, .2, 9.9, .03)
        for i in range(5): z = -4.6 + i * 2.3; h = 1.95 if i % 2 == 0 else 1.25; d.tour(BOISF, a * 1.5, 0, z, [(.17, 0), (.15, h - .06), (.1, h)], 7); d.tour('#f4e4bd', a * 1.5, h - .32, z, [(.18, 0), (.2, .09), (.18, .18)], 7)
        for i in range(2): z = -4.6 + i * 4.6; d.cable('#ecd6a6', [(a * 1.5, 1.72 - .4 * sin(pi * k / 5), z + 4.6 * k / 5) for k in range(6)], .035, 4)
        d.tube(BOISF, (a * 1.5, .15, -2.3), (a * -1.2, .8, -2.3), .07, n=6)
    d.tube(BOISF, (1.5, 1, 4.6), (1.5, 3.1, 4.6), .11, .08, 8); d.cable(BOISF, [(1.5, 3.05, 4.6), (1.3, 3.3, 4.6), (.95, 3.25, 4.6), (.8, 3.05, 4.6)], .05, 6); d.lampion(.8, 2.7, 4.6, .24)
    for x, z, y in ((1.62, 0, .9), (-1.62, 2.3, .85)): d.anneau('#ff5f4f', x * 1.06, y, z, .36, .12, 12, 6, (0, 90, 0)); [d.bloc('#fff6e6', x * 1.06, y + .36 * cos(t) - .1, z + .36 * sin(t), .27, .2, .2, 0) for t in (0, pi / 2, pi, -pi / 2)]
    for x, z, c in ((-2.15, 3.4, '#ff5f4f'), (2.2, -2.6, '#ffc53d')): d.tour([c, '#fff6e6', c, c], x, .1, z, [(.12, 0), (.42, .22), (.4, .46), (.22, .72), (.07, 1.05)], 10); d.boule('#fff6e6', x, 1.2, z, .1, n=6)
    d.tour(BOIS, -.95, 1.13, -4, [(.3, 0), (.36, .3), (.3, .62)], 10); d.tour(BOISF, -.95, 1.28, -4, [(.35, 0), (.37, .07)], 10); d.cable('#ecd6a6', [(sin(t * .7) * (.32 - t * .012) - .9, 1.16 + t * .012, cos(t * .7) * (.32 - t * .012) - 2.9) for t in range(14)], .035, 4)

def chateau_princesse(d):
    d.m[0] = Matrix.Scale(.9, 4)  # 62 m avec le drapeau
    A, B, C, P = '#cfe6ff', '#f7d3ee', '#d9ccff', '#fff4e6'; TOITS = ['#ff8fb8', '#8f7bff', '#5cb8ff']; Y = 19
    d.tour(['#8d7a9c', '#9c88a8', '#ab96b4', '#b8a4bf', '#c3b0c8'], 0, 0, 0, [(.6, 0), (3.2, 4), (7.5, 9.5), (12.5, 14.2), (16.6, 17.4), (16.8, 18.6)], 13, d=.2)  # l'île volante
    for i in range(12): a = i * 2.4; r = 5 + (i % 4) * 3; d.tour(ton('#9c88a8', .1 * (i % 3) - .08), sin(a) * r, 19 - r * .25 - 12 + r * .55, cos(a) * r, [(.05, -3.4), (1.7, 0), (2.4, 4.4)], 6, d=a)
    d.tour(['#7cc65a', '#8fd468'], 0, Y - .5, 0, [(16.9, 0), (17.4, .5), (15.5, 1), (.1, 1.2)], 26); Y = 19.6
    for i in range(20): a = i * tau / 20 + .1; abs(sin(a)) < .3 and cos(a) > 0 or d.caillou(['#5fae4a', '#79c257', '#ff9fc4'][i % 3], sin(a) * 15.6, Y + .5, cos(a) * 15.6, 1.25, n=0)
    def tour(x, z, r, h, c, t, k=1, y=Y, n=7):  # une tour de cristal et son toit pointu
        with d.en(x, y, z, 22.5):
            d.tour([P, c, ton(c, .25), c, P, P], 0, 0, 0, [(r * 1.25, 0), (r * 1.12, h * .1), (r * .95, h * .3), (r * .92, h * .62), (r, h * .9), (r * 1.28, h * .95), (r * 1.28, h)], n); [d.bloc(P, sin(tau * i / n + pi / n) * r * 1.12, h, cos(tau * i / n + pi / n) * r * 1.12, r * .42, r * .36, r * .3, 0, (0, 360 * i / n + 180 / n, 0)) for i in range(n)]
            d.tour([t, ton(t, .16), ton(t, .05), ton(t, .25)], 0, h, 0, [(r * 1.08, 0), (r * .74, h * .13 + r * .5), (r * .4, h * .2 + r * 1.3), (r * .16, h * .24 + r * 2.2), (.02, h * .26 + r * 3.1)], n); H = h * 1.26 + r * 3.1
        d.drapeau(x, y + H - .3, z, r * 1.5, r * 1.3, OR, 20, '#ffe9a8'); [d.fenetre(x + sin(a) * r * .93, y + h * f, z + cos(a) * r * .93, r * .42, r * .9, P, math.degrees(a), simple=True) for a, f in k]
    f, g = 0, pi; tour(0, -3, 3.4, 27, A, TOITS[0], [(f, .72), (f, .45), (g, .6), (pi / 2, .66), (-pi / 2, .66)])
    for a, x, z, r, h, c, t in ((-1, 6.2, -5.2, 2.2, 20, B, 1), (1, 6.2, -5.2, 2.2, 22.5, C, 2), (-1, 8.6, 4.4, 1.9, 13, C, 2), (1, 8.6, 4.4, 1.9, 13, B, 1), (-1, 3.4, 1.4, 1.35, 17.5, B, 2), (1, 3.4, 1.4, 1.35, 15.5, A, 1)): tour(a * x, z, r, h, c, TOITS[t], [(f, .55), (g if z < 0 else a * pi / 2, .6)])
    for x, z, l, p, h in ((0, 4.6, 15.5, 1.4, 7), (-8, -.6, 1.4, 9.5, 6.5), (8, -.6, 1.4, 9.5, 6.5), (0, -5.6, 12, 1.4, 9)):  # les murs
        d.bloc(P, x, Y, z, l, h, p, .1, g=.1); n = round(max(l, p) / 1.7); [d.bloc('#fff9f0', x + (l / n * (i - n / 2 + .5) if l > p else 0), Y + h, z + (0 if l > p else p / n * (i - n / 2 + .5)), .85 if l > p else 1.5, .8, 1.5 if l > p else .85, 0) for i in range(n)]
    d.bloc(P, 0, Y, 5, 5.4, 9, 2.6, .15); d.plaque(TOITS[2], [(-3.3, 0), (3.3, 0), (0, 3.6)], 3, 0, Y + 9, 5, .1); d.plaque(OR, coeur(.75), .3, 0, Y + 10.2, 6.6, .06); d.porte(0, Y, 6.35, 2.8, 5, '#e88bb0', '#f6cf6a'); [d.fenetre(a * 5.2, Y + 2.6, 5.35, 1, 2.1, '#f6cf6a') for a in (-1, 1)]; d.fenetre(0, Y + 6, 6.35, 1.2, 1.7, '#f6cf6a')
    d.nappe('#ffe3b8', lambda u, v: ((v - .5) * (2.8 + u * .8) + sin(u * 3) * .9, Y + .35 - .1 * u, 6.8 + u * 9.6), 6, 1, .25); [d.sapin(a * x, z, h, '#59b98a', Y) for a in (-1, 1) for x, z, h in ((12.2, 6.5, 5), (13.4, 0, 4.2), (4.6, 10.5, 3.2))]
    for x, z, h, c, q in ((-12, -6, 5, A, 14), (12, -6.4, 6, B, -12), (-10.6, 9.4, 3.4, C, 18), (0, -13, 5.5, C, 0)): [d.tour(ton(c, .1 * i), x + i * 1.1 - 1, Y - .2, z + (i % 2), [(h * .1, 0), (h * .16, h * (.6 - .12 * i)), (.02, h * (1 - .2 * i))], 6, (0, 0, q + i * 12 - 12)) for i in range(3)]
    eau = lambda u, v: (9.6 + (v - .5) * (3 + u * 1.6), Y + .35 - max(0, u - .22) ** 1.7 * 23, 9 + 6.6 * min(1, u / .3) ** .8 + 1.6 * u); d.nappe(lambda i, j: ['#8fdcff', '#d8f6ff', '#6cc7f2', '#eafbff'][(j + i // 3) % 4], eau, 12, 4, .3, .05)  # la cascade
    d.boule('#7fd6fb', 9.6, Y + .15, 8.6, 2.5, .12, 12); [d.boule('#ffffff', 9.6 + a, 5.2 + b, 17.2, r, .8, 8) for a, b, r in ((-1.6, 0, 1.2), (0, -.5, 1.5), (1.7, .1, 1.2))]
    d.nuage(-11, 9, 9, 3.2); d.nuage(9.5, 6.5, -10, 3.6); d.nuage(-7.5, 3, -7, 2.6)

def pont_arc_en_ciel(d):
    y = lambda u: 5 * (1 - (2 * u - 1) ** 2) + .25; R = ['#ff6b6b', '#ff9f43', '#ffd93d', '#6bcb77', '#4d9de0', '#7b6cf6', '#c77dff']
    for i, c in enumerate(R): d.nappe(c, lambda u, v: (-2.1 + (i + v) * .6, y(u), -20 + 40 * u), 18, 1, .5, .04)
    for a in (-1, 1):
        d.nappe('#fff6e6', lambda u, v: (a * (2.1 + v * .3), y(u) + .12, -20 + 40 * u), 18, 1, .7, .04); d.cable(OR, [(a * 2.27, y(i / 18) + 1.15, -20 + 40 * i / 18) for i in range(19)], .07, 5)
        for i in range(13): u = i / 12 * .96 + .02; d.tube('#fff6e6', (a * 2.27, y(u) + .3, -20 + 40 * u), (a * 2.27, y(u) + 1.15, -20 + 40 * u), .07, n=5); i % 3 == 0 and d.en(a * 2.27, y(u) + 1.5, -20 + 40 * u, 90 * a).plaque(OR, etoile(.38), .16, b=.03) or i % 3 == 0 and d.m.pop()
        for z in (-19.4, 19.4): d.nuage(a * 3, .75, z, 1.25, n=7)

def montgolfiere(d):
    C = ['#ff6b5a', '#fff1cf', '#ffc53d', '#fff1cf', '#38b6c9', '#fff1cf']; P = [(.75, 4.05), (1.25, 4.6), (2.2, 5.7), (3.05, 6.9), (3.5, 8.1), (3.42, 9.3), (2.75, 10.4), (1.6, 11.15), (.5, 11.42), (.02, 11.46)]
    n = 24; v = [(sin(tau * (i + .0) / n) * r * (1 + (.035 if i % 2 else -.02) * (r > .6)), h, cos(tau * i / n) * r * (1 + (.035 if i % 2 else -.02) * (r > .6))) for r, h in P for i in range(n)]
    f, c = [], []
    for j in range(len(P) - 1):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)); c.append(C[(i // 2) % 6] if j not in (4,) else ['#7b5cd6', '#8d6fe6'][i % 2])
    f.append(tuple(range(n))); c.append('#7a3a30'); d.mets(v, f, c, .1)
    for i in range(12): a = tau * i / 12; i % 2 == 0 and (d.en(sin(a) * 3.62, 8.7, cos(a) * 3.62, math.degrees(a), 0).plaque(OR, etoile(.42), .1, b=.02), d.m.pop())
    for i in range(12): a, b = tau * i / 12, tau * (i + 1) / 12; d.nappe(C[(i % 3) * 2], lambda u, v: (sin(a + (b - a) * u) * (1.28 - .5 * v), 4.62 - .55 * v - .22 * sin(pi * u) * v, cos(a + (b - a) * u) * (1.28 - .5 * v)), 2, 1, .05)
    d.tour(OR, 0, 11.4, 0, [(.3, 0), (.34, .08), (.12, .2), (.02, .42)], 10)
    # la nacelle d'osier : 2 m de large, le bord à 1,05 m
    rr = lambda a, r: (abs(cos(a)) ** 4 + abs(sin(a)) ** 4) ** -.25 * r
    for k in range(5):
        N = 16; y0, y1 = .14 + k * .18, .14 + (k + 1) * .18; q = [(sin(tau * i / N) * rr(tau * i / N, r + .03 * ((i + k) % 2)), y, cos(tau * i / N) * rr(tau * i / N, r + .03 * ((i + k) % 2))) for r, y in ((.86 + k * .022, y0), (.88 + k * .022, y1), (.8 + k * .022, y1), (.78 + k * .022, y0)) for i in range(N)]
        d.mets(q, [(j * N + i, j * N + (i + 1) % N, ((j + 1) % 4) * N + (i + 1) % N, ((j + 1) % 4) * N + i) for j in range(4) for i in range(N)], ['#c9924f', '#b67d3e'][k % 2], .1)
    for y, r, c in ((.1, .86, BOISF), (1.07, 1, '#8a4f2c')): d.cable(c, [(sin(t) * rr(t, r), y, cos(t) * rr(t, r)) for t in (tau * i / 16 for i in range(16))], .085, 5, True)
    d.tour(BOISC, 0, .06, 0, [(1, 0), (1, .1)], 4, d=pi / 4)
    for i in range(4): a = pi / 4 + i * pi / 2; d.tube(BOISF, (sin(a) * 1.1, 1, cos(a) * 1.1), (sin(a) * .62, 3.1, cos(a) * .62), .05, n=6); d.tube('#e9d3a6', (sin(a) * .62, 3.1, cos(a) * .62), (sin(a) * .8, 4.3, cos(a) * .8), .025, n=4); d.boule('#e4c48a', sin(a + .75) * 1.0, .62, cos(a + .75) * 1.0, .2, 1.2, 8); d.tube('#ecd6a6', (sin(a + .75) * 1, .85, cos(a + .75) * 1), (sin(a + .75) * .98, 1.06, cos(a + .75) * .98), .03, n=4)
    d.anneau('#8d8f98', 0, 3.1, 0, .62, .05, 14, 5, (90, 0, 0)); d.tour('#8d8f98', 0, 3.02, 0, [(.2, 0), (.26, .3), (.2, .36)], 8); [d.tube('#8d8f98', (a * .6, 3.1, 0), (a * .2, 3.1, 0), .035, n=4) for a in (-1, 1)]; d.tour(['#ff9a34', '#ffc53d', '#fff0a8'], 0, 3.38, 0, [(.13, 0), (.2, .22), (.12, .5), (.01, .85)], 8)

def panneau_tresor(d):
    d.tube(BOISF, (-.75, 0, 0), (-.72, 2.1, 0), .1, .085, 7); d.tube(BOISF, (.75, 0, 0), (.72, 2.2, 0), .1, .085, 7); d.boule(OR, -.72, 2.13, 0, .12, n=8); d.boule(OR, .72, 2.23, 0, .12, n=8)
    [d.bloc(ton(BOIS, .1 * i), 0, .82 + i * .42, .1, 2.05 - .1 * (i % 2), .39, .13, .035, (0, 0, (-1.5, 1, -1)[i])) for i in range(3)]
    d.nappe('#f7e0ac', lambda u, v: (-.76 + 1.52 * u + .03 * sin(v * 9), .95 + 1 * v + .025 * sin(u * 11), .2 + .05 * sin(u * pi) - .02 * cos(v * 6)), 6, 4, .03, .06); [d.tube('#e6c37c', (-.8, y, .22), (.8, y, .22), .055, n=7) for y in (.95, 1.97)]
    for i in range(7): t = i / 6; d.bloc('#a5713a', -.58 + t * .82, 1.15 + .3 * sin(t * 4.5) * .7 + .1 * t, .255 + .03 * sin(pi * (.12 + t * .55)), .075, .045, .03, 0, (0, 0, 40 * cos(t * 4.5)))
    for a in (-45, 45): d.bloc('#e5443c', .46, 1.36, .27, .34, .085, .05, .015, (0, 0, a))
    d.tour(['#6fc26a', '#59ad58'], -.5, 1.62, .235, [(.16, 0), (.12, .05), (.02, .09)], 7, (90, 0, 0)); d.tour('#6cc7ea', .15, 1.75, .25, [(.15, 0), (.1, .03)], 8, (90, 0, 0)); d.plaque(OR, etoile(.17), .07, .66, 2.12, .2, .02)
    with d.en(1.15, 2.02, .1, 0, 0, 14): d.plaque('#ffc53d', [(-.55, -.17), (.3, -.17), (.3, -.32), (.68, 0), (.3, .32), (.3, .17), (-.55, .17)], .11, b=.025)
    d.buisson(-.95, .15, .26); d.caillou(PIERRE, .95, .12, .25, .24); [d.fleur(x, z, h, c) for x, z, h, c in ((-.5, .4, .38, '#ff7fa8'), (.45, .42, .32, '#ffd64a'), (-1.25, .45, .3, '#8f7bff'))]

def lanterne(d):
    N = 8; d.tour(['#8f8a92', '#a8a2a8', '#8f8a92', '#b9b2b8', '#8f8a92'], 0, 0, 0, [(.4, 0), (.4, .1), (.33, .15), (.31, .25), (.2, .33), (.17, .4)], N); [d.caillou('#79b35a', sin(a) * .36, .05, cos(a) * .36, .1, (1, .6, 1), n=0) for a in (.6, 2.9, 4.4)]
    d.tour(['#4a3b52', '#5b4a66', OR, '#5b4a66'], 0, .4, 0, [(.13, 0), (.075, .1), (.065, .42), (.12, .45), (.12, .5), (.07, .54)], N); C = '#c9784a'
    d.tour([C, ton(C, -.2)], 0, .92, 0, [(.08, 0), (.3, .07), (.33, .13), (.26, .15)], 6)
    with d.lueur(): d.tour(['#ffa62e', '#ffc858', '#ffb53f'], 0, 1.06, 0, [(.2, 0), (.28, .14), (.29, .34), (.25, .46)], 6, g=0)
    for i in range(6): a = tau * i / 6; d.cable(C, [(sin(a) * r, 1.05 + h, cos(a) * r) for r, h in ((.24, 0), (.315, .14), (.32, .34), (.28, .48))], .028, 5)
    d.tour([ton(C, -.2), C, ton(C, .12), ton(C, -.1)], 0, 1.52, 0, [(.27, 0), (.44, .01), (.4, .06), (.2, .22), (.09, .29), (.07, .31)], 6); d.boule(OR, 0, 1.86, 0, .062, n=8); [d.boule(OR, sin(tau * i / 6) * .43, 1.55, cos(tau * i / 6) * .43, .035, n=6) for i in range(6)]

def puits(d):
    for k in range(3):
        for i in range(9): a = tau * (i + .5 * (k % 2)) / 9; d.bloc(ton(['#c2b8ab', '#aea498', '#d0c7ba'][(i * 2 + k) % 3], d.h.uniform(-.06, .06)), sin(a) * .98, k * .315, cos(a) * .98, .69, .305, .3, .055, (0, math.degrees(a), 0))
    [d.bloc('#ddd3c4', sin(a) * .98, .94, cos(a) * .98, .76, .13, .42, .035, (0, math.degrees(a), 0)) for a in (tau * i / 9 for i in range(9))]; d.tour('#4db4e8', 0, .1, 0, [(.86, 0), (.86, .5)], 14, g=0); [d.boule('#a9e4fb', x, .6, z, r, .12, 8) for x, z, r in ((.2, .1, .3), (-.35, -.2, .18))]
    for a in (-1, 1): d.tube(BOISF, (a * 1.02, .5, 0), (a * .98, 2.35, 0), .1, .085, 8); d.tube(BOISF, (a * .98, 1.9, 0), (a * .5, 2.3, 0), .05, n=6)
    d.tube(BOIS, (-1.05, 1.75, 0), (1.18, 1.75, 0), .085, n=8); d.tube('#ecd6a6', (-.3, 1.75, 0), (.3, 1.75, 0), .14, n=8); d.tube('#ecd6a6', (.05, 1.7, .1), (.05, 1.36, .1), .025, n=5); d.cable('#5d5866', [(1.18, 1.75, 0), (1.3, 1.75, 0), (1.3, 1.5, .16), (1.48, 1.5, .16)], .035, 5)
    d.tour(['#b87e47', '#6d6876', '#c98a4e', '#6d6876'], .05, 1.02, .1, [(.15, 0), (.16, .06), (.165, .1), (.19, .26), (.2, .31)], 9); d.anneau('#6d6876', .05, 1.3, .1, .18, .018, 10, 4, arc=.5, rot=(0, 0, -90)); d.en(0, 2.2, 0, 90); d.toit('#d9573f', 0, 0, 0, 2.3, 2.6, .85, 4, BOISF, .1, .1); d.m.pop()
    d.buisson(-1.25, .45, .28); [d.fleur(x, z, h, c) for x, z, h, c in ((.6, 1.3, .4, '#ff7fa8'), (.95, 1.1, .32, '#ffd64a'), (-.7, 1.25, .36, '#8f7bff'))]; [d.boule('#ff7fa8', x, y, .47, .09, n=6) for x, y in ((-1.3, .42), (-1.05, .3))]

def banc_route(d):
    for i in range(3): d.bloc(ton('#e08a4a', .1 * (i % 2)), 0, .5, -.2 + i * .2, 2.2, .085, .18, .025)
    for i in range(2): d.bloc(ton('#e08a4a', .1 * i), 0, .72 + i * .24, -.36 - i * .05, 2.2, .2, .08, .025, (-10, 0, 0))
    d.plaque('#fff3dc', coeur(.13), .06, 0, .97, -.32, .015)
    for a in (-1, 1): d.cable('#4f7a5a', [(a * .92, 0, .3), (a * .92, .42, .22), (a * .92, .46, -.1), (a * .92, .46, -.3), (a * .92, 1.2, -.47), (a * .92, 1.28, -.55)], .05, 6); d.tube('#4f7a5a', (a * .92, .45, -.25), (a * .92, 0, -.42), .05, n=6); d.cable('#4f7a5a', [(a * .92, .45, .24), (a * .92, .76, .25), (a * .92, .8, .12), (a * .92, .78, -.36)], .045, 6); d.boule(OR, a * .92, 1.28, -.57, .06, n=6)
    d.buisson(1.42, -.1, .27); [d.fleur(x, z, h, c) for x, z, h, c in ((-1.3, -.1, .45, '#ff7fa8'), (-1.42, .15, .34, '#ffd64a'), (-1.2, .2, .28, '#fff3dc'))]

def arret_de_bus(d):
    J, B = '#ffc53d', '#3f8fc9'; d.bloc('#cfc7bb', 0, 0, 0, 4.3, .16, 2, .05); [d.tube(B, (x, .1, z), (x, 2.5, z), .075, n=8) for x in (-1.85, 1.85) for z in (-.75, .75)]
    d.nappe(lambda i, j: J if (j // 1) % 2 else '#fff3dc', lambda u, v: (-2.2 + 4.4 * v, 2.62 + .34 * sin(pi * (.12 + u * .76)) - .1 * u, -1.05 + 2.1 * u), 6, 8, .14, .05); d.bloc(B, 0, 2.52, 1, 4.1, .16, .1, .03)
    d.bloc('#bfe8f5', 0, .5, -.76, 3.55, 1.85, .05, 0); [d.bloc(B, 0, y, -.76, 3.65, .09, .1, .02) for y in (.45, 1.4, 2.3)]; [d.bloc('#bfe8f5', a * 1.86, .5, -.05, .05, 1.85, 1.35, 0) for a in (-1,)]; [d.tube(B, (x, .5, -.76), (x, 2.3, -.76), .04, n=6) for x in (-.6, .6)]
    [d.bloc(ton('#e08a4a', .1 * i), -.3, .55, -.45 + i * .2, 2.6, .08, .18, .025) for i in range(2)]; [d.bloc(B, x, .14, -.36, .1, .42, .34, .02) for x in (-1.35, .75)]
    d.bloc('#fff3dc', 1.3, .85, -.7, .75, 1.05, .07, .02); [d.bloc(c, 1.3, y, -.655, l, .09, .03, 0) for c, y, l in (('#ff6b5a', 1.65, .5), ('#6bcb77', 1.45, .56), ('#4d9de0', 1.25, .42), ('#ffc53d', 1.05, .56))]
    d.tube('#5d5866', (2.45, 0, .7), (2.45, 2.75, .7), .06, n=8); d.tour(J, 2.45, 2.95, .7, [(.5, -.05), (.5, .05)], 20, (90, 0, 0)); d.tour('#fff8ea', 2.45, 2.95, .7, [(.42, -.07), (.42, .07)], 20, (90, 0, 0))
    for a in (1, -1): d.bloc(B, 2.45, 2.78, .7 + a * .075, .52, .34, .04, .015); [d.bloc('#d8f2ff', 2.45 + x, 2.94, .7 + a * .1, .13, .12, .02, 0) for x in (-.16, 0, .16)]; [d.boule('#3a3442', 2.45 + x, 2.77, .7 + a * .09, .055, n=6) for x in (-.15, .15)]
    d.tour([ton(B, -.1), OR], -2.45, 0, .6, [(.2, 0), (.24, .55), (.27, .58), (.27, .66)], 9); d.buisson(-2.5, -.5, .32)

def pont_bois(d):
    y = lambda u: .55 + 1.05 * sin(pi * u)
    for i in range(18): u = (i + .5) / 18; q = math.degrees(math.atan(1.05 * pi * cos(pi * u) / 10)); d.bloc(ton(['#c08a54', '#b47c48', '#cb9660'][i % 3], d.h.uniform(-.06, .06)), d.h.uniform(-.03, .03), y(u), -5 + 10 * u, 3.1, .12, .53, .03, (-q, 0, 0))
    for a in (-1, 1):
        d.nappe(BOISF, lambda u, v: (a * 1.3, y(u) - .28 + .27 * v, -5 + 10 * u), 10, 1, .2); d.cable('#c98a4e', [(a * 1.52, y(i / 10) + 1.05, -5 + 10 * i / 10) for i in range(11)], .085, 6); d.cable('#b87e47', [(a * 1.52, y(i / 10) + .6, -5 + 10 * i / 10) for i in range(11)], .05, 4)
        for i in range(7): u = i / 6; h = 1.4 if i in (0, 3, 6) else 1.1; d.tour(BOISF, a * 1.52, y(u) - .1, -5 + 10 * u, [(.12, 0), (.1, h - .1), (.12, h - .06), (.05, h + .08)], 7)
        for i in (0, 6): d.boule(OR, a * 1.52, y(i / 6) + 1.42, -5 + 10 * i / 6, .1, n=8)
        for z in (-2.1, 2.1): d.tube(BOISF, (a * 1.25, 0, z * 1.12), (a * 1.25, 1.35, z), .13, .11, 8)
        for z in (-5, 5): [d.caillou(ton(PIERRE, k), a * x, .15, z * q, r, n=1) for x, q, r, k in ((1.6, .95, .55, 0),)]; a * z > 0 and d.buisson(a * 2.1, z * .98, .3)
    for z in (-2.1, 2.1): d.tube(BOISF, (-1.25, .3, z * 1.1), (1.25, 1.1, z), .07, n=6)

def coffre(d, part):  # quatre pièces, aux repères de l'ancien coffre
    B, F = '#b5683a', '#8a4a28'
    if part == 'corps':
        [d.bloc(ton(B, .1 * (i % 2)), 0, .05 + i * .115, 0, .8, .112, .54, .015) for i in range(3)]; d.bloc(F, 0, 0, 0, .84, .06, .58, .015); d.bloc(OR, 0, .37, .265, .86, .05, .05, .012); d.bloc(OR, 0, .37, -.265, .86, .05, .05, .012); [d.bloc(OR, a * .405, .37, 0, .05, .05, .55, .012) for a in (-1, 1)]
        for a in (-1, 1): [d.bloc(OR, a * .3, .04, z, .1, .34, .035, .01) for z in (.275, -.275)]; [d.bloc(OR, a * .4, .02, z, .07, .37, .07, .015) for z in (.265, -.265)]; [d.boule('#fff0b0', a * .3, y, .295, .018, n=6) for y in (.1, .3)]; d.anneau('#6d6876', a * .425, .24, 0, .075, .016, 10, 5, (0, 90, 0))
        d.bloc('#7a4a2a', 0, .3, 0, .74, .06, .46, 0)
        d.plaque('#ff6b8f', coeur(.05), .03, 0, .16, .285, .008)
    if part == 'couvercle':  # repère : la charnière, à l'arrière
        N = 8; arc = lambda r, i: (cos(pi * i / N) * r, sin(pi * i / N) * r * .85)
        for x, l, r, c in [(-.33 + .11 * i, .108, .27, ton(B, .1 * (i % 2))) for i in range(7)] + [(-.3, .1, .287, OR), (.3, .1, .287, OR), (-.4, .06, .292, OR), (.4, .06, .292, OR)]: q = [arc(r, i) for i in range(N + 1)] + [arc(r - .05, N - i) for i in range(N + 1)]; d.en(x, .02, .25, -90); d.plaque(c, q, l); d.m.pop()
        for a in (-1, 1): d.en(a * .39, .02, .25, -90); d.plaque(F, [arc(.25, i) for i in range(N + 1)], .04); d.m.pop()
        d.bloc(OR, 0, 0, .525, .86, .05, .045, .012); d.bloc(OR, 0, -.12, .545, .17, .2, .05, .02); d.boule('#4a3040', 0, -.005, .572, .026, n=8); d.bloc('#4a3040', 0, -.07, .568, .02, .06, .015, 0); d.plaque(OR, etoile(.075), .03, 0, .2, .47, .008)
    if part == 'tresor':
        d.boule('#e9a92c', 0, -.02, 0, .34, (1, .42, .64), 14)
        for i in range(26): a = i * 2.4; r = .3 * math.sqrt((i + .5) / 26); d.tour(['#ffd34d', '#ffe27a'], sin(a) * r, .125 - r * r * 1.05, cos(a) * r * .64, [(.045, 0), (.045, .014)], 9, (d.h.uniform(-35, 35), 0, d.h.uniform(-35, 35)), g=.05)
        for x, z, r, c in ((.17, .08, .06, '#ff4d6d'), (-.18, .05, .055, '#4f9dff'), (.02, -.09, .06, '#6fdc8c'), (-.04, .13, .045, '#c07bff')): d.tour([c, ton(c, .35), ton(c, .5)], x, .09, z, [(.01, 0), (r, r * .9), (r * .62, r * 1.35), (.01, r * 1.4)], 6, (12, 0, -10))
        d.cable('#fff6ee', [(-.02 + .15 * cos(t * .42), .12 - .03 * t / 10, .02 + .1 * sin(t * .42)) for t in range(13)], .016, 5)
    if part == 'eclats':
        with d.lueur(): [d.plaque('#fff2a8', etoile(r), .035, x, y, z, .008) for x, y, z, r in ((-.24, .12, .05, .085), (.22, .2, .02, .1), (0, .34, 0, .075), (.05, .05, .12, .06))]

def coffre_tresor(d):
    out = Path(sys.argv[1]) / 'coffre'; out.mkdir(exist_ok=True)
    for p in ('corps', 'couvercle', 'tresor', 'eclats'): e = Piece(p); coffre(e, p); o = e.objet(.4, .2, False); ecrire([o], out / f'{p}.glb'); print('coffre', p, sum(len(q.vertices) - 2 for q in o.data.polygons)); bpy.data.objects.remove(o)
    return 0

if __name__ == '__main__': lancer({n.replace('_', '-'): f for n, f in list(globals().items()) if getattr(f, '__module__', '') == '__main__' and callable(f) and n != 'coffre'})
