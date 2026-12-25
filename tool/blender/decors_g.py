"""Le restaurant et son petit marché : le bâtiment est fait ici, les objets (four, étals, vaisselle, vélo…) viennent du jeu de restaurant de FoodEatUp
(modélisés en code Blender pour FoodEatUp) et, pour les plats, de Kenney « Food Kit » (CC0). Tout est fondu en un seul maillage peint.
  PIECES=<dossier des GLB décodés> python decors_g.py <sortie> [nom…]
La cuisine est ouverte vers +Z : l'enfant arrive au comptoir (z = -1,3), la terrasse est devant."""
import os
from atelier import *
P = Path(os.environ.get('PIECES', 'pieces')); K = 1.3
com = lambda d, n, x, y, z, ry=0, k=K: d.glb(P / f'com-{n}.glb', x, y, z, ry, k)
M, ROUGE, BLANC, B = '#fff1dc', '#e2574c', '#fffaf0', '#7a4a2a'

def table(d, x, z, ry=0, c=ROUGE):
    with d.en(x, 0, z, ry):
        d.tour([BOISF, BOIS], 0, 0, 0, [(.42, 0), (.09, .08), (.08, .96)], 9); d.tour(BLANC, 0, .96, 0, [(.92, 0), (.95, .04), (.92, .08)], 18)
        d.nappe(lambda i, j: c if (i + j) % 2 else BLANC, lambda u, v: (sin(tau * u) * (.94 * v + .02), 1.05 - .22 * max(0, v - .75) * 4 * (.8 + .2 * cos(tau * u * 8)), cos(tau * u) * (.94 * v + .02)), 16, 4, .02, .02)
        for a in (-1, 1):  # deux chaises rondes
            with d.en(a * 1.45, 0, 0, -90 * a): d.tour(['#e9a23b', '#f6bd5a'], 0, .58, 0, [(.36, 0), (.38, .06), (.33, .11)], 12); [d.tube(BOIS, (sin(t) * .22, .6, cos(t) * .22), (sin(t) * .32, 0, cos(t) * .32), .04, n=5) for t in (.8, 2.35, 3.95, 5.5)]; d.cable(BOIS, [(-.3, .6, -.24), (-.3, 1.15, -.34), (0, 1.32, -.38), (.3, 1.15, -.34), (.3, .6, -.24)], .045, 5)
def parasol(d, x, z, c):
    d.tube(BLANC, (x, 1, z), (x, 3.1, z), .05, n=6); n = 12
    d.mets([(x + sin(tau * i / n) * r, 2.75 + h, z + cos(tau * i / n) * r) for r, h in ((1.8, 0), (1, .42), (.02, .62), (1, .34), (1.8, -.08)) for i in range(n)], [(j * n + i, j * n + (i + 1) % n, ((j + 1) % 5) * n + (i + 1) % n, ((j + 1) % 5) * n + i) for j in range(5) for i in range(n)], [(c, BLANC)[i % 2] for j in range(5) for i in range(n)], .05); d.boule(OR, x, 3.42, z, .08, n=6)

def restaurant(d):
    d.bloc('#d8cdbd', 0, 0, -4.4, 12.6, .24, 7.4, .06); [d.bloc(('#e9dcc6', '#d9b79a')[(i + j) % 2], -5.2 + i * 1.3, .2, -7 + j * 1.3, 1.28, .06, 1.28, 0) for i in range(9) for j in range(5)]
    d.bloc(M, 0, .2, -7.75, 11.8, 4, .4, .06); [d.bloc(M, a * 5.75, .2, -5.2, .4, 4, 5, .06) for a in (-1, 1)]; [d.bloc(B, a * 5.75, .2, -2.5, .5, 4.1, .5, .05) for a in (-1, 1)]; d.bloc(B, 0, 4, -2.5, 12.2, .42, .5, .05)
    [d.bloc(('#ffffff', '#9fd3c7')[(i + j) % 2], -5.2 + i * .65, 1.35 + j * .5, -7.52, .63, .48, .06, 0) for i in range(17) for j in range(2)]
    with d.en(0, 4.35, -5.05, 90): d.toit('#d9573f', 0, 0, 0, 7.6, 13.6, 2.3, 5, pignon=(M, 5.6, 11.6))
    d.bloc('#c9785a', 3.4, 5.2, -6, .9, 2.2, .9, .05); d.bloc('#8a5040', 3.4, 7.35, -6, 1.1, .2, 1.1, .04); d.nuage(3.5, 8.1, -6, .34); d.nuage(3.9, 8.9, -5.9, .24)
    # l'enseigne : la toque, la fourchette et la cuillère
    d.bloc(B, 0, 4.95, -1.75, 6.4, 1.15, .22, .06); d.bloc('#3f7f5f', 0, 5.03, -1.66, 6.1, .98, .16, .04); d.texte('#fff6dc', 'Restaurant', .72, .12, 0, 5.24, -1.54); d.tour([BLANC, '#f3ece0', BLANC], 0, 6.1, -1.75, [(.62, 0), (.6, .62), (.66, .66)], 14); [d.boule(BLANC, sin(a) * .5, 7.05, -1.75 + cos(a) * .36, .46, (1, .9, 1), 10) for a in (tau * i / 6 for i in range(6))]; d.boule(BLANC, 0, 7.3, -1.75, .5, n=10)
    for a in (-1, 1):
        with d.en(a * 1.5, 6.1, -1.75, 0, 0, -a * 14):
            d.tube(OR, (0, 0, 0), (0, 1.1, 0), .075, n=7)
            if a > 0: d.boule(OR, 0, 1.4, 0, .32, (.8, 1.15, .35), 10)
            else: d.bloc(OR, 0, 1.05, 0, .46, .2, .1, .03); [d.bloc(OR, x, 1.2, 0, .09, .5, .09, .02) for x in (-.18, 0, .18)]
    # l'auvent rayé et le comptoir
    d.nappe(lambda i, j: (ROUGE, BLANC)[i % 2], lambda u, v: (-5.9 + 11.8 * u, 3.95 - 1.0 * v - .12 * sin(pi * v), -2.4 + 2 * v), 14, 3, .1, .04); [d.tour([(ROUGE, BLANC)[i % 2]], -5.9 + 11.8 * (i + .5) / 14, 2.92, -.44, [(.42, -.05), (.42, .05)], 10, (90, 0, 0)) for i in range(14)]
    d.bloc(BOIS, -.9, .2, -1.9, 7.4, 1.15, .9, .04); d.bloc('#fff1dc', -.9, 1.34, -1.86, 7.7, .12, 1.12, .03); [d.bloc(ton(BOIS, .16), -4.05 + i * 1.05, .42, -1.45, .88, .72, .06, .03) for i in range(7)]
    com(d, 'boulangerie-vitrine_gateaux', -3.4, 1.46, -1.95, 0, 1.25); com(d, 'cafe-croissants', -1.85, 1.46, -1.85); com(d, 'boulangerie-corbeille_miches', 1.9, 1.46, -1.9, 0, 1.1)
    # la cuisine
    com(d, 'boulangerie-four_sole', -4.1, .24, -6.7, 0, 1.15); com(d, 'pizzeria-buches', -2.3, .24, -7.1, 0, 1.1); com(d, 'pizzeria-plan_pate', -.9, .24, -6.4); com(d, 'epicerie-etagere_conserves', 1.35, .24, -7.2, 0, 1.25); com(d, 'boulangerie-chariot_grilles', 3.1, .24, -6.9); com(d, 'supermarche-frigo_mural', 4.35, .24, -5.4, -90, 1.05); com(d, 'cafe-percolateur', 3.75, 1.46, -2.6, 0, 1.3); d.bloc(BOIS, 3.75, .24, -2.6, 1.5, 1.2, .9, .04); com(d, 'pizzeria-pelles', -5.45, .24, -5, 90)
    [d.tour(['#4a4048', c, '#ffe9a8'], x, 2.95, -3.6, [(.05, .75), (.09, .45), (.4, .1), (.3, .08)], 10) for x, c in ((-3.2, '#3f7f5f'), (-.9, ROUGE), (1.4, '#3f7f5f'))]; [d.tube('#4a4048', (x, 3.65, -3.6), (x, 4.3, -3.6), .03, n=4) for x in (-3.2, -.9, 1.4)]
    [d.fenetre(x, 1.7, -7.97, 1.2, 1.4, BLANC, 180, bac='#ff8fb0') for x in (-3.6, 0, 3.6)]; [d.fenetre(a * 5.97, 1.7, -5.3, 1.2, 1.4, BLANC, a * 90, bac='#ffd64a') for a in (-1, 1)]
    # la terrasse
    for x, z, r, c, u in ((-3.6, 2.2, 20, ROUGE, 1), (.2, 3.6, -12, '#3f8fc9', 0), (3.7, 1.7, 8, '#3f9a5f', 1)): table(d, x, z, r, c); parasol(d, x, z, c) if u else None
    com(d, 'boucherie-ardoise', 5.4, 0, 3.6, -20, 1.5); [com(d, 'foodeatup-plante', a * 6.6, 0, -1.4, 0, 1.4) for a in (-1, 1)]; com(d, 'boucherie-jardiniere', -6.2, 0, 3.6, 70, 1.4); com(d, 'epicerie-tonneau', 5.55, 0, -.9, 0, 1.1)
    for a in (-1, 1): d.tube(B, (a * 6.4, 0, 5.4), (a * 6.4, 3.9, 5.4), .08, n=6); d.boule(OR, a * 6.4, 3.95, 5.4, .13, n=7); d.cable('#5b4636', [(a * (6.4 - .5 * t), 3.8 - .9 * sin(pi * t), 5.4 - 5.7 * t) for t in (i / 8 for i in range(9))], .025, 4); [d.lampion(a * (6.4 - .5 * t), 3.6 - .9 * sin(pi * t), 5.4 - 5.7 * t, .13, ('#ffd166', '#ff9f68')[i % 2]) for i, t in enumerate((.2, .4, .6, .8))]

def marche(d):  # trois étals et ce qui les entoure
    d.tour(['#cbbba4', '#dccdb6'], 0, 0, 0, [(5, 0), (4.9, .1)], 22, k=(1, .62))
    for x, c, n, e in ((-2.9, '#3f9a5f', 'primeur-etal_gradins', '#ffffff'), (0, ROUGE, 'primeur-etal_exterieur', '#fff6e6'), (2.9, '#3f8fc9', 'poissonnerie-etal_glace', '#ffffff')):
        with d.en(x, .1, -.7):
            [d.tube(B, (a * 1.25, 0, b), (a * 1.25, 2.9 + (.45 if b < 0 else 0), b), .06, n=6) for a in (-1, 1) for b in (-.8, .85)]; d.nappe(lambda i, j: (c, e)[i % 2], lambda u, v: (-1.42 + 2.84 * u, 3.4 - .5 * v - .08 * sin(pi * v), -.95 + 2.1 * v), 8, 2, .06, .04)
        com(d, n, x, .1, -.6, 0, 1.3)
    com(d, 'primeur-bio-brouette', -4.5, .1, 1.6, 130, 1.3); com(d, 'primeur-bio-courges', -1.5, .1, 1.7, 15, 1.2); com(d, 'primeur-cagettes_pile', 1.45, .1, 1.3, -20, 1.2); com(d, 'boulangerie-velo_livreur', 4.6, .1, 1.7, 35, 1.25); com(d, 'fromagerie-bidon_lait', 4.75, .1, -.9, 0, 1.2); com(d, 'primeur-bio-panier_saison', .2, .1, 1.8, 0, 1.3)
def plat(n, k): return lambda d: (d.tour(['#ffffff', '#f4efe6', '#ffffff'], 0, 0, 0, [(.2, 0), (.42, .05), (.44, .08), (.3, .05)], 18), d.glb(P / f'pro-{n}.glb', 0, .06, 0, 20, k))[0]
if __name__ == '__main__': lancer({'restaurant': restaurant, 'marche': marche, 'plat-pizza': plat('pizza', 2), 'plat-pasteque': plat('watermelon', 2), 'plat-pain': plat('loaf-round', 2)})
