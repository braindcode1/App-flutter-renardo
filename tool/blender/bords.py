"""Le bord des routes du Grand Monde : trois petits ensembles par pays, un seul maillage peint chacun (posés en série, tout le long des 36 km).
Rochers, plantes, tentes, barques, feux : Kenney « Nature Kit », licence CC0 (https://kenney.nl). Le reste est fabriqué ici.
  python bords.py <dossier des GLB du Nature Kit> <dossier de sortie> [ensemble…]   (module bpy), puis compresser.mjs <sortie> assets/3d/aventure
Repère : la route passe devant (z > 0) ; chaque ensemble tient dans un cercle de 3,4 m et rien ne dépasse 4 m."""
import sys, math
from decors_3d import Decor, OUT, CACHE
from grand_monde import vide

class Bord(Decor):
    def sol(s): pass  # l'herbe du monde suffit

def fleurs(d, noms, n, r=2.9, h=(.45, .8)):
    for i in range(n): a = i * 2.4 + .4; q = r * math.sqrt((i + .6) / n); d.k(noms[i % len(noms)], math.sin(a) * q, math.cos(a) * q * .8, d.h.uniform(*h))
def cloture(d, x, z, ry, l=3, c='#a8713f'):
    with d.ici(x, z, ry):
        for i in range(4): d.tube(c, -l / 2 + l * i / 3, 0, 0, .09, 1.05, .07, 6); d.boule('#e0b27c', -l / 2 + l * i / 3, 1.08, 0, .1, .7, 6)
        for y in (.38, .76): d.cube('#c28a52', 0, y, .02, l + .3, .13, .07)
def panier(d, x, z, c, k=1):
    with d.ici(x, z, 0, k): d.tour('#b98244', 0, 0, 0, [(.34, 0), (.46, .42), (.5, .44)], 10); [d.boule(c, math.sin(i * 1.05) * .26 * (i > 0), .5 + .1 * (i == 0), math.cos(i * 1.05) * .26 * (i > 0), .17, n=6) for i in range(7)]
def banc(d, x, z, ry, c='#c28a52'):
    with d.ici(x, z, ry): d.cube(c, 0, .5, 0, 2, .12, .55); d.cube(c, 0, .85, -.3, 2, .4, .1, (12, 0, 0)); [d.cube('#6f4323', a * .8, 0, 0, .14, .5, .5) for a in (-1, 1)]

def terre_1(d):  # le vieux tronc et ses champignons
    d.k('log_large', 0, -.4, 1.1, 78); d.k('mushroom_redGroup', -1.7, .7, .95); d.k('mushroom_tanTall', 1.8, .2, .9); d.k('stump_roundDetailed', 2, -1.5, .7); fleurs(d, ['grass_leafs', 'flower_yellowA', 'plant_flatShort', 'flower_purpleB'], 9)
def terre_2(d):  # le campement
    d.k('tent_detailedOpen', -.7, -1, 2.3, 24, feuille='#e08a2e'); d.k('campfire_logs', 1.7, .9, .5); [d.boule(c, 1.7, y, .9, r, 1.5, 7) for c, y, r in (('#ff8a2b', .5, .24), ('#ffd04a', .6, .14))]; d.k('log', 2.5, -.7, .4, 60); d.k('grass_leafsLarge', -2.6, .8, .7); d.k('flower_redA', .2, 1.7, .6)
def terre_3(d):  # le potager au bord du chemin
    cloture(d, 0, -1.7, 0, 5); [d.boule('#7a5636', x, -.05, z, .62, .34, 8) for x in (-1.8, -.6, .6, 1.8) for z in (-.8, .5)]; [d.k(n, x, z, h) for n, x, z, h in (('crop_pumpkin', -1.8, -.8, .75), ('crop_carrot', -.6, -.8, .6), ('crop_melon', .6, -.8, .6), ('crops_cornStageD', 1.8, -.8, 1.7), ('crop_carrot', -1.8, .5, .6), ('crop_turnip', -.6, .5, .55), ('crop_pumpkin', .6, .5, .6), ('crops_leafsStageB', 1.8, .5, .7))]; panier(d, 2.7, 1.2, '#e4572e')
def eau_1(d):  # la barque et la mare
    d.tour('#6cc7ea', 0, .02, 0, [(2.9, 0), (2.7, .05)], 18); [d.k(f'rock_small{"ABCDEF"[i % 6]}', math.sin(i * .7) * 2.95, math.cos(i * .7) * 2.95, d.h.uniform(.3, .6)) for i in range(9)]; d.k('canoe', .2, -.4, .62, 64); d.k('lily_large', -1.3, 1.1, .14); d.k('lily_small', 1.5, 1.3, .1); d.boule('#ff9ec4', -1.3, .22, 1.1, .16, .7, 8)
    for i in range(6): x, z = -2 + i * .22, -1.8 + (i % 2) * .3; d.tube('#5fa844', x, 0, z, .035, 1.5 + (i % 3) * .25, n=5); d.tube('#7a4a26', x, 1.4 + (i % 3) * .25, z, .08, .34, n=6)
def eau_2(d):  # la plage : parasol, serviette, château de sable
    d.boule('#f3d9a0', 0, -.12, 0, 3, .1, 16); d.tube('#f4ead6', -.8, 0, -.4, .07, 2.7, n=6)
    for i in range(8): a = i * math.tau / 8; e = math.tau / 8; from mathutils import Vector; p = lambda t, r, y: Vector((-.8 + math.sin(t) * r, .4 - math.cos(t) * r, y)); d.mets([p(a, 1.7, 2.35), p(a + e, 1.7, 2.35), Vector((-.8, .4, 3))], [(0, 1, 2), (2, 1, 0)], ['#ff6b6b', '#fff6e6'][i % 2])
    d.cube('#5cb8ff', -.6, .15, .9, 1.1, .05, 1.9, (0, 0, 0)); d.cube('#fff6e6', -.6, .16, .9, .4, .06, 1.92)
    for x, z in ((1.2, -.2), (2, -.2), (1.2, .6), (2, .6)): d.tube('#e6bf7a', x, 0, z, .24, .8, .22, 9); d.tour('#e6bf7a', x, .8, z, [(.28, 0), (.02, .34)], 9)
    d.cube('#e6bf7a', 1.6, 0, .2, .8, .55, .8); d.tube('#8a5630', 1.6, .5, .2, .025, .8, n=4); d.plaque('#ff6b6b', [(0, 0), (.4, .13), (0, .28)], .04, 1.6, 1, .2); d.boule('#ff9f43', .3, .28, 2, .26, n=10)
def eau_3(d):  # le ponton du pêcheur
    [d.cube(['#b07a48', '#c08a56'][i % 2], 0, .5, -1.8 + i * .42, 2, .1, .38) for i in range(8)]; [d.tube('#7a5236', a * .95, 0, z, .13, 1.2, n=7) for a in (-1, 1) for z in (-1.8, .1, 1.3)]; panier(d, .5, -.8, '#8fd3e8', .9); d.k('rock_largeA', -2.3, -.8, 1.1); d.k('grass_leafsLarge', 2.1, .6, .8); d.k('canoe_paddle', 1.6, -1.2, .24, 70); d.lampe(-1.4, 1.6, 2.1, '#6f4323')
def vent_1(d):  # le champ de blé
    cloture(d, 0, 1.5, 0, 5)
    for i in range(22): d.k('crops_wheatStageB', -2.6 + (i % 7) * .87 + d.h.uniform(-.1, .1), -1.8 + i // 7 * .85, d.h.uniform(1, 1.4), feuille='#e9b63c')
    with d.ici(.2, .7): d.tube('#8a5630', 0, 0, 0, .08, 2.1, n=6); d.cube('#8a5630', 0, 1.35, 0, 1.7, .1, .1); d.tour('#4f86c6', 0, .85, 0, [(.36, 0), (.3, .75), (.1, .85)], 8); d.boule('#f3d08a', 0, 2.05, 0, .28, n=10); d.tour('#c0702c', 0, 2.2, 0, [(.52, 0), (.5, .05), (.26, .08), (.2, .42)], 10); [d.boule('#3a2a20', a * .1, 2.1, .25, .035, n=6) for a in (-1, 1)]; [d.boule('#f3d08a', a * .85, 1.4, 0, .12, n=6) for a in (-1, 1)]
def vent_2(d):  # la récolte : ballots et citrouilles
    from mathutils import Matrix
    for x, z, y in ((-1, -.8, .62), (.45, -.8, .62), (-.28, -.8, 1.72)): d.tour('#e3b04b', x, y, z - .5, [(.62, 0), (.62, 1.05)], 14, e=Matrix.Rotation(math.pi / 2, 4, 'X')); d.tour('#c98f33', x, y, z + .52, [(.4, -1.05), (.4, .02)], 12, e=Matrix.Rotation(math.pi / 2, 4, 'X'))
    [d.k('crop_pumpkin', x, z, h) for x, z, h in ((1.9, .3, 1), (2.5, -.6, .7), (-1.8, 1, .8))]; panier(d, .4, 1.1, '#d9822b', 1.1)
def vent_3(d):  # les moulins à vent des enfants
    for x, z, h, c in ((-1.5, 0, 2.2, '#ff6b6b'), (0, -.7, 3, '#ffc53d'), (1.5, .1, 2.4, '#5cb8ff')):
        d.tube('#fff6e6', x, 0, z, .06, h, n=6)
        for i in range(6): a = i * math.tau / 6; d.plaque(c if i % 2 else '#fff6e6', [(0, 0), (math.cos(a) * .75, math.sin(a) * .75), (math.cos(a + .75) * .62, math.sin(a + .75) * .62)], .05, x, h, z + .12)
        d.boule('#e39a2f', x, h, z + .17, .1, n=8)
    fleurs(d, ['flower_yellowA', 'flower_yellowB', 'grass_leafsLarge', 'flower_redB'], 12)
def feu_1(d):  # les cactus et les rochers rouges
    d.k('cactus_tall', -.9, -.4, 2.7, 20); d.k('cactus_short', 1.3, .5, 1.2); d.k('rock_tallB', 1.6, -1.3, 1.9, teinte='#b5573a'); d.k('rock_largeC', -2.2, .6, .8, teinte='#b5573a'); [d.boule('#ff7fa8', x, y, z, .13, n=7) for x, y, z in ((-.9, 2.7, -.4), (1.3, 1.24, .5))]; d.k('rock_smallB', .3, 1.5, .35, teinte='#c96a48')
def feu_2(d):  # la petite lave
    d.tour('#6e4437', 0, 0, 0, [(2.7, 0), (1.9, .9), (1.2, 1.9), (.75, 2.5)], 11); d.tour('#ff7a26', 0, 2.38, 0, [(.72, 0), (.05, .1)], 11); [d.boule('#ffb52e', math.sin(a) * .3, 2.5, math.cos(a) * .3, .17, n=7) for a in (0, 2.1, 4.2)]
    for a in (.2, 2.4, 4.4): [d.boule(['#ff7a26', '#ff9a34'][k % 2], math.sin(a + .12 * math.sin(k)) * (.8 + k * .115), 2.4 - k * .148, math.cos(a + .12 * math.sin(k)) * (.8 + k * .115), .27, .7, 8) for k in range(13)]
    d.k('rock_largeE', 2.5, 1, .6, teinte='#8a4a38'); d.k('rock_smallD', -2.5, 1.1, .5, teinte='#8a4a38')
def feu_3(d):  # la halte du forgeron
    d.tube('#6f4323', 0, 0, 0, .5, .55, .44, 10); d.cube('#5a5f6b', 0, .55, 0, .5, .3, .4); d.cube('#6b7280', 0, .82, 0, 1.3, .26, .5); d.tour('#6b7280', .65, .95, 0, [(.02, -.1), (.13, 0), (.02, .1)], 6); d.k('campfire_stones', -1.8, .2, .4); [d.boule(c, -1.8, y, .2, r, 1.6, 7) for c, y, r in (('#ff6a1f', .45, .32), ('#ffd04a', .6, .18))]; d.k('log_stack', 1.9, -.9, .9, 20); d.lampe(1.6, 1.3, 2.3, '#4a4048'); d.cube('#c0392b', .15, 1.1, .05, .5, .1, .12, (0, 0, 20))
def air_1(d):  # les cristaux des étoiles
    for x, z, h, c, r in ((0, -.4, 3.2, '#8f7bff', 8), (-.95, .2, 2.1, '#5cc8ff', -16), (1, 0, 2.4, '#c58bff', 18), (-1.7, -.7, 1.3, '#ff9fe0', -24), (1.8, .6, 1.2, '#7be0ff', 26), (.3, .9, 1, '#ffd36b', 6)):
        from mathutils import Matrix; d.tour(c, x, -.1, z, [(h * .13, 0), (h * .17, h * .66), (.01, h)], 6, e=Matrix.Rotation(math.radians(r), 4, 'Y'))
    d.k('rock_smallFlatA', 2.2, -.9, .4, teinte='#6d5fa8'); d.k('rock_smallE', -2.3, .6, .5, teinte='#6d5fa8')
def air_2(d):  # le télescope
    from mathutils import Matrix
    [d.tour('#8a5630', math.sin(a) * .7, 0, math.cos(a) * .7, [(.07, 0), (.06, 1.75)], 6, e=Matrix.Rotation(math.cos(a) * .4, 4, 'X') @ Matrix.Rotation(-math.sin(a) * .4, 4, 'Y')) for a in (0, 2.09, 4.19)]; e = Matrix.Rotation(-.95, 4, 'Y'); d.tour('#5a4fcf', .75, 1.2, 0, [(.2, 0), (.2, .7), (.27, .72), (.27, 1.9), (.32, 1.92), (.32, 2.1)], 12, e=e); d.tour('#ffc53d', .75, 1.2, 0, [(.23, .62), (.23, .74)], 12, e=e); d.tour('#ffc53d', .75, 1.2, 0, [(.13, -.3), (.13, .02)], 10, e=e)
    banc(d, 1.9, -1.1, -25, '#7d6bd6'); [d.boule('#ffe35c', x, .18, z, .17, n=6) for x, z in ((-1.9, .9), (-1.2, 1.7), (1.5, 1.6))]; d.k('flower_purpleA', -2.1, -.6, .8); d.k('flower_purpleC', -1.5, -1.3, .7)
def air_3(d):  # les anneaux de planète
    from mathutils import Matrix
    for x, z, y, r, c, k in ((0, -.3, 2.6, .85, '#ff9f68', '#ffe3b8'), (-1.7, .5, 1.4, .5, '#6fd6c8', '#e6fff9'), (1.7, .4, 1.6, .55, '#c58bff', '#f3e3ff')):
        d.tube('#6f5fb5', x, 0, z, .09, y - r * .9, .06, 6); d.boule(c, x, y, z, r, n=14); d.tour(k, x, y, z, [(r * 1.25, 0), (r * 1.7, .02), (r * 1.7, .07), (r * 1.25, .07), (r * 1.25, 0)], 20, e=Matrix.Rotation(.42, 4, 'Y')); d.tube('#8d7cd0', x, 0, z, .35, .14, .28, 9)
def harmonie_1(d):  # le massif de fleurs en rond
    d.tour('#d9b8a2', 0, 0, 0, [(2.4, 0), (2.4, .34), (2.15, .34), (2.15, .2)], 20); d.tour('#8a5f43', 0, .2, 0, [(2.15, 0), (.02, .16)], 16)
    with d.ici(0, 0, 0, 1, .28): fleurs(d, ['flower_redA', 'flower_purpleA', 'flower_yellowA', 'flower_redC', 'flower_purpleC'], 22, 1.95, (.6, .95))
def harmonie_2(d):  # le banc sous l'arche fleurie
    banc(d, 0, 0, 0, '#f4ead6'); [d.tube('#f4ead6', a * 1.5, 0, 0, .09, 2.3, n=7) for a in (-1, 1)]
    for i in range(15): a = math.pi * i / 14; x, y = -math.cos(a) * 1.5, 2.3 + math.sin(a) * 1.05; d.boule(['#5fa844', '#6cb04c'][i % 2], x, y, 0, .27, n=7); d.boule(['#ff7fa8', '#fff1f6', '#ffb3cf'][i % 3], x, y + .02, .23, .14, n=7)
    for a in (-1, 1): [d.boule(['#ff7fa8', '#ffb3cf', '#5fa844'][i % 3], a * 1.5 + math.sin(i * 2) * .1, .35 + i * .3, .1 + math.cos(i * 2) * .08, .15, n=6) for i in range(6)]; d.k('pot_large', a * 2.4, .4, .6, teinte='#d98a6a'); d.k('flower_redB', a * 2.4, .4, 1.15)
def harmonie_3(d):  # la charrette de fleurs
    from mathutils import Matrix
    d.cube('#ff9fb8', 0, .75, 0, 2.4, .55, 1.3); d.cube('#fff1f6', 0, 1.24, 0, 2.5, .1, 1.4)
    for x in (-.85, .85):
        for z in (-.72, .72): d.tour('#8a5630', x, .52, z, [(.52, -.05), (.52, .05)], 14, e=Matrix.Rotation(math.pi / 2, 4, 'X')); d.tour('#ffe3b8', x, .52, z, [(.38, -.06), (.38, .06)], 12, e=Matrix.Rotation(math.pi / 2, 4, 'X'))
    [d.cube('#8a5630', 1.75, .85, a * .5, 1.2, .09, .09, (0, 0, 0)) for a in (-1, 1)]
    with d.ici(0, 0, 0, 1, 1.25):
        for i in range(18): d.k(['flower_redA', 'flower_purpleB', 'flower_yellowB', 'flower_redC'][i % 4], -1 + (i % 6) * .4, -.45 + i // 6 * .45, d.h.uniform(.5, .8))

if __name__ == '__main__':
    tous = {n.replace('_', '-'): f for n, f in list(globals().items()) if callable(f) and n[-2:] in ('_1', '_2', '_3')}
    for n in sys.argv[3:] or sorted(tous): vide(); CACHE.clear(); d = Bord(n); tous[n](d); d.fin(); (OUT / f'scene-{n}.glb').rename(OUT / f'bord-{n}.glb')
