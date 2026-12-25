"""Le pays Gourmand : le château-gâteau, la fête des jeux, le potager, et les aliments géants du bord des chemins.
  PIECES=<dossier des GLB décodés> python decors_h.py <sortie> [nom…]"""
from decors_g import *
CREME2, CHOCO, ROSE, VERTF = '#fff4e2', '#8a4f2f', '#ff9fc0', '#5fae4a'

def fraise(d, x, y, z, r, ry=0):
    if r < .5: d.tour(['#ee4353'], x, y, z, [(.02, 0), (r * .8, r * .8), (r * .6, r * 1.5), (.02, r * 1.6)], 8); d.tour(VERTF, x, y + r * 1.45, z, [(r * .75, 0), (.02, r * .25)], 5); return
    with d.en(x, y, z, ry): d.tour(['#d92f3f', '#ee4353', '#f25a66'], 0, 0, 0, [(.02, 0), (r * .5, r * .28), (r * .86, r * .95), (r * .72, r * 1.5), (r * .2, r * 1.68)], 14); [d.boule('#ffe39a', sin(a) * r * q * 1.0, h * r, cos(a) * r * q * 1.0, r * .055, (.6, 1.3, .6), 5) for h, q, n, o in ((.45, .63, 5, 0), (.8, .83, 7, .3), (1.15, .85, 6, .1)) for a in (tau * i / n + o for i in range(n))]; [d.nappe(VERTF, lambda u, v: (sin(a) * r * .75 * u + cos(a) * (v - .5) * r * .4 * sin(pi * min(1, .15 + u * .85)), r * 1.66 + r * .1 * sin(pi * u) - r * .25 * u, cos(a) * r * .75 * u - sin(a) * (v - .5) * r * .4 * sin(pi * min(1, .15 + u * .85))), 3, 1, r * .05) for a in (tau * i / 6 for i in range(6))]; d.tube(VERTF, (0, r * 1.6, 0), (r * .1, r * 2, 0), r * .06, n=5)
def coulis(d, c, r, y, n=18, l=.9):  # la crème qui coule d'un étage
    d.tour([c, c], 0, y, 0, [(r * 1.0, 0), (r * 1.035, .12), (r * 1.0, .32), (r * .9, .36)], 30)
    for i in range(n): a = tau * i / n; h = l * (.45 + .55 * abs(sin(i * 2.7))); d.cable(c, [(sin(a) * r * 1.01, y + .2, cos(a) * r * 1.01), (sin(a) * r * 1.03, y - h * .6, cos(a) * r * 1.03), (sin(a) * r * 1.02, y - h, cos(a) * r * 1.02)], .25, 5, r2=.22); d.boule(c, sin(a) * r * 1.02, y - h, cos(a) * r * 1.02, .26, 1, 6)

def chateau_gateau(d):  # à la place du temple : on y cuisine ; 13 m de haut, porte vers +Z
    d.tour(['#e9d3b0', CREME2, '#f6e3c6'], 0, 0, 0, [(6.6, 0), (6.7, .3), (6.4, .42), (6.2, .44)], 30)
    for r, y, h, g, c in ((5.2, .42, 3.2, '#f2c27a', ROSE), (3.7, 3.9, 2.6, CHOCO, CREME2), (2.3, 6.8, 2.1, '#f7d79a', '#c79bf0')):
        d.tour([g, ton(g, -.12), CREME2, g, ton(g, -.12)], 0, y, 0, [(r, 0), (r, h * .4), (r * 1.005, h * .4), (r * 1.005, h * .52), (r, h * .52), (r, h)], 30); coulis(d, c, r, y + h, round(r * 3), h * .42)
    for i in range(11): a = tau * (i + .5) / 11; fraise(d, sin(a) * 4.5, 3.95, cos(a) * 4.5, .38, i * 40)
    for i in range(9): a = tau * i / 9; d.boule(('#ff7fa8', '#ffd64a', '#7cc6f0', '#8fdc8a')[i % 4], sin(a) * 3.05, 7.0, cos(a) * 3.05, .3, 1, 9)
    fraise(d, 0, 9.05, 0, 1.25); [(d.tube(c, (sin(a) * 1.65, 9.1, cos(a) * 1.65), (sin(a) * 1.65, 10.4, cos(a) * 1.65), .11, n=7), d.tour(['#ff9a34', '#ffe08a'], sin(a) * 1.65, 10.45, cos(a) * 1.65, [(.05, 0), (.13, .14), (.01, .42)], 7, g=0)) for a, c in ((.6, '#7cc6f0'), (2.0, '#ff9fc0'), (3.4, '#8fdc8a'), (4.8, '#ffd64a'))]
    d.porte(0, .44, 5.15, 2, 3, '#c0603a', CREME2); [d.fenetre(sin(a) * 5.2, 1.3, cos(a) * 5.2, .95, 1.25, CREME2, math.degrees(a)) for a in (.62, -.62, 1.35, -1.35, 2.3, -2.3, pi)]; [d.fenetre(sin(a) * 3.7, 4.5, cos(a) * 3.7, .75, 1, CREME2, math.degrees(a)) for a in (0, 1.1, -1.1, 2.4, -2.4)]
    for a in (-1, 1): d.tour([('#ff9fc0', '#ffffff')[i % 2] for i in range(8)], a * 5.6, .4, 3.6, [(.3, i * .42) for i in range(9)], 11); d.boule('#ff7fa8', a * 5.6, 4.15, 3.6, .62, 1, 13); d.cable('#ffffff', [(a * 5.6 + sin(t) * .12 * t, 4.15 + cos(t) * .12 * t, 4.22) for t in (i * .55 for i in range(9))], .05, 5)
    [d.bloc(CREME2, 0, i * .14, 6.9 - i * .32, 3.2 - i * .2, .16, .5, .04) for i in range(3)]

def fete_jeux(d):  # le stand des jeux : un comptoir rond, un grand cornet de glace, des lots
    d.tour(['#e9d3b0', '#f6e3c6'], 0, 0, 0, [(4.4, 0), (4.3, .2)], 24); n = 16
    d.tour(['#7b5cd6', '#8d6fe6', '#fff4e2'], 0, .2, 0, [(2.9, 0), (2.9, 1.05), (3.1, 1.08), (3.1, 1.22)], 24); [(d.en(sin(a) * 2.92, .78, cos(a) * 2.92, math.degrees(a)), d.plaque('#ffd64a', etoile(.3), .1), d.m.pop()) for a in (tau * i / 9 for i in range(9))]
    [d.tube('#ffffff', (sin(a) * 2.7, 1.2, cos(a) * 2.7), (sin(a) * 2.7, 3.5, cos(a) * 2.7), .09, n=7) for a in (tau * (i + .5) / 6 for i in range(6))]
    P = [(3.7, 3.35), (3.75, 3.6), (1.7, 4.75), (.5, 5.25)]; d.mets([(sin(tau * i / n) * r, y, cos(tau * i / n) * r) for r, y in P for i in range(n)], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)] + [tuple(range(n)), tuple(range(3 * n, 4 * n))], [('#7b5cd6', '#fff6e6')[i % 2] for j in range(3) for i in range(n)] + ['#fff6e6', '#7b5cd6'], .08)
    d.tour(['#d99a4e', '#e8b267', '#d99a4e'], 0, 5.0, 0, [(.12, 0), (.55, .7), (.95, 1.5), (1.05, 1.55)], 12); [d.boule(c, x, y, z, r, .95, 13) for x, y, z, r, c in ((-.42, 6.95, .1, .78, '#ff9fc0'), (.45, 6.95, -.05, .78, '#fff1c4'), (0, 7.75, 0, .76, '#9fdcc4'))]; d.boule('#e23b4b', .1, 8.55, 0, .24, 1, 9)
    for i, (x, c) in enumerate(((-1.4, '#ff7fa8'), (-.5, '#ffd64a'), (.5, '#7cc6f0'), (1.4, '#8fdc8a'))): d.boule(c, x, 1.7, 2.2, .3, 1, 10)
    com(d, 'boulangerie-vitrine_gateaux', -1.9, 1.42, -1.6, 220, 1.2); com(d, 'cafe-croissants', 2, 1.42, -1.4, 0, 1.3); d.drapeau(-3.9, .2, 1.8, 3, 1, '#ff7fa8'); d.drapeau(3.9, .2, 1.8, 3, 1, '#ffd64a')

def potager(d):  # la serre, les carrés de légumes et l'étal de saison
    d.tour(['#a8835f', '#b99468'], 0, 0, 0, [(6.2, 0), (6, .1)], 26, k=(1, .8)); V, G = '#4f9a6e', '#c9f2ea'
    d.bloc(V, 0, .1, -2.3, 5, .7, 3, .06); d.bloc(G, 0, .8, -2.3, 4.7, 1.7, 2.7, .02); d.toit(G, 0, 2.45, -2.3, 5.4, 3.2, 1.35, 1, V, 0, .08, pignon=(G, 4.7, 2.7)); [d.bloc(V, x, .8, z, .12, 1.75, .12, 0) for x in (-2.4, -.8, .8, 2.4) for z in (-.92, -3.68)]; [d.cable(V, [(-2.7, 2.42, z), (0, 3.85, z), (2.7, 2.42, z)], .06, 5) for z in (-.72, -2.3, -3.88)]; d.porte(0, .1, -.9, 1.1, 2, CREME2, V); [d.caillou((VERTF, HERBE2)[i % 2], x, 1.35, -1.35, .5, (1, 1, .5), .2) for i, x in enumerate((-1.7, 1.7, -1.1, 1.2))]
    for i, (x, z) in enumerate(((-3.6, 1.5), (-1.25, 2.5), (1.25, 2.5), (3.6, 1.5))):
        d.bloc(BOIS, x, .1, z, 2, .42, 1.3, .04); d.bloc('#6f4a30', x, .46, z, 1.85, .08, 1.15, 0)
        for k in range(6):
            X, Z = x - .62 + (k % 3) * .62, z - .3 + (k // 3) * .6
            if i == 0: d.tour(['#ff8a2b', '#ff9f45'], X, .5, Z, [(.09, 0), (.14, .1), (.05, .16)], 7); [d.tube(VERTF, (X, .62, Z), (X + sin(t) * .12, .98, Z + cos(t) * .12), .025, n=4) for t in (0, 2, 4)]
            elif i == 1: d.caillou('#8fd05a', X, .66, Z, .24, (1, .8, 1), .18)
            elif i == 2: d.tube(VERTF, (X, .5, Z), (X, 1.2, Z), .03, n=4); [d.boule('#e5443c', X + sin(t) * .13, .72 + t * .1, Z + cos(t) * .13, .1, 1, 7) for t in (.5, 2.6, 4.4)]
            else: d.boule('#7d3f9a', X, .72, Z, .14, (1, 1.5, 1), 8); d.boule(VERTF, X, .94, Z, .1, .5, 6)
    com(d, 'primeur-bio-courges', -4.6, .1, -.8, 30, 1.3); com(d, 'primeur-bio-brouette', 4.7, .1, -.6, 200, 1.3); com(d, 'primeur-bio-panier_saison', 0, .1, 3.9, 0, 1.4)
HERBE2 = '#7cc65a'

# les aliments géants : 2 à 4 m, dans un cercle de 1,7 m
def geant_fraise(d): fraise(d, 0, -.15, 0, 1.45, 20)
def geant_carotte(d): d.tour(['#e87a1e', '#f58c2e', '#f79a44', '#f58c2e'], 0, -.1, 0, [(1.15, 0), (1.3, .5), (1.22, 1.1), (.8, 1.45), (.3, 1.55)], 15); [d.anneau('#d96f18', 0, y, 0, r, .05, 16, 4, (90, 0, 0)) for y, r in ((.35, 1.27), (.8, 1.27))]; [d.cable(('#5fae4a', '#79c257')[i % 2], [(0, 1.4, 0), (sin(a) * .5, 2.4, cos(a) * .5), (sin(a) * 1.15, 3.3 + (i % 3) * .2, cos(a) * 1.15)], .17, 6, r2=.05) for i, a in enumerate(tau * i / 7 for i in range(7))]
def geant_ananas(d):
    d.tour(['#d98f1e', '#eba52e', '#f2b544', '#eba52e'], 0, -.1, 0, [(.85, 0), (1.25, .6), (1.3, 1.5), (1, 2.3), (.55, 2.55)], 14); [d.boule('#b8701a', sin(a) * r, y, cos(a) * r, .13, (1, 1, .6), 5, rot=(0, math.degrees(a), 0)) for k, (y, r) in enumerate(((.45, 1.18), (.95, 1.29), (1.45, 1.3), (1.95, 1.14))) for a in (tau * (i + .5 * (k % 2)) / 9 for i in range(9))]
    for i in range(12): a = i * 2.4; s = 1 - i / 16; d.nappe(('#4f9a4a', '#6cb84c')[i % 2], lambda u, v: (sin(a) * (.15 + s * .9 * u ** 1.6) + cos(a) * (v - .5) * .4 * (1 - u), 2.45 + 1.5 * u * (1.25 - s * .5), cos(a) * (.15 + s * .9 * u ** 1.6) - sin(a) * (v - .5) * .4 * (1 - u)), 4, 1, .05)
def geant_pasteque(d):  # une grande tranche posée debout
    N = 14; arc = lambda r: [(cos(pi + pi * i / N) * r, 2.0 + sin(pi + pi * i / N) * r) for i in range(N + 1)]; d.plaque('#3f8f3f', arc(2.05), .95, 0, 0, 0, .1); d.plaque('#e9f7d0', arc(1.88), 1.0, 0, .03, 0); d.plaque('#f0505c', arc(1.7), 1.06, 0, .06, 0); [d.boule('#3a2a2a', x, y, s * .54, .09, (.7, 1.3, .5), 6) for s in (-1, 1) for x, y in ((-1, 1.5), (-.35, 1.2), (.35, 1.35), (1, 1.55), (0, .75), (-.7, .95), (.65, .85))]
def geant_fromage(d):
    d.plaque('#f7c948', [(-1.7, 0), (1.7, 0), (1.7, 1.5), (-1.7, .55)], 1.7, 0, 0, 0, .1); [d.boule('#dca52a', x, y, .86, r, (1, 1, .25), 10) for x, y, r in ((-.8, .4, .2), (.2, .55, .3), (1.05, .95, .27), (1.1, .35, .17))]; [d.boule('#dca52a', x, y, -.86, r, (1, 1, .25), 10) for x, y, r in ((.7, .8, .3), (-.3, .4, .22))]; d.tour(['#e2574c', '#ef6a5e', '#fff1d8'], -1.3, 0, 1.3, [(.55, 0), (.55, .42), (.5, .46), (.3, .47)], 14)
def geant_sucette(d): [d.tube('#ffffff', (x, 0, z), (x, h, z), .09, n=7) or d.boule(c, x, h + r * .8, z, r, (1, 1, .45), 16) or d.cable('#ffffff', [(x + sin(t) * r * .1 * t, h + r * .8 + cos(t) * r * .1 * t, z + r * .43) for t in (i * .5 for i in range(17))], r * .07, 5) for x, z, h, r, c in ((0, 0, 2.2, .95, '#ff7fa8'), (-1.15, .4, 1.4, .62, '#7cc6f0'), (1.1, .5, 1.2, .56, '#ffd64a'))]
if __name__ == '__main__': lancer({'chateau-gateau': chateau_gateau, 'fete-jeux': fete_jeux, 'potager': potager, **{'geant-' + n: globals()['geant_' + n] for n in ('fraise', 'carotte', 'ananas', 'pasteque', 'fromage', 'sucette')}})
