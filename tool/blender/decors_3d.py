"""Les décors des dessins animés en 3D, tout autour des clairières du Grand Monde : un ensemble par décor de film (28), un seul maillage peint par ensemble.
Arbres, rochers, champignons : Kenney « Nature Kit », licence CC0 (https://kenney.nl). Tout le reste (étagères, étals, maisons, vitraux, planètes…) est fabriqué ici.
  python decors_3d.py <dossier des GLB du Nature Kit> <dossier de sortie> [décor…]   (module bpy), puis compresser.mjs <sortie> assets/3d/aventure
Repère : x vers la droite, z vers l'avant (la route), y vers le haut. La scène occupe |x| < 9,4 et z < 2 ; le chemin d'entrée |x| < 4,5 reste libre.
Écrit aussi <sortie>/murs.json : ce qui arrête les pas de l'enfant."""
import sys, math, random, json
from pathlib import Path
import bpy
from mathutils import Vector, Matrix
from grand_monde import cuire, sortir, vide, hexa, ETOILE

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2]); MURS = {}; CACHE = {}
# Le sol de chaque décor : la couleur moyenne du sol de son image, et sa façon (terre, pavés, planches)
SOLS = {'bibliotheque': '#b37052', 'chateau-brumes': '#9d705d', 'ciel': '#9daec7', 'desert': '#e3a068', 'ecole-foret': '#846b4e', 'espace': '#c87c58', 'foret-automne': '#bc794e', 'foret-hiver': '#e0c4d1', 'foret-nuit': '#734a3d', 'foret-printemps': '#cf9f7b', 'forge': '#b16d51', 'grotte': '#ae6846', 'jardin-fleurs': '#967d69', 'laboratoire': '#b47156', 'marche': '#a4776a', 'mer': '#d7996c', 'montagne': '#8e781f', 'moyen-age': '#a9785f', 'musee': '#c69d89', 'portail-temps': '#bc7146', 'potager': '#a97d56', 'riviere': '#a38462', 'scene-fete': '#916b56', 'temple': '#c39078', 'terrier': '#755339', 'village-champignons': '#817060', 'ville-antique': '#bb8869', 'ville': '#ab7b62'}
SOLS.update({'montagne': '#a3a03c', 'ciel': '#e6f0fb', 'foret-hiver': '#f1eef7'})
PAVES, PLANCHES = {'chateau-brumes', 'marche', 'moyen-age', 'scene-fete', 'village-champignons', 'ville-antique', 'ville', 'temple', 'musee', 'jardin-fleurs'}, {'bibliotheque', 'forge', 'laboratoire'}
# Les matières du kit, aux couleurs naturelles de nos films
PEINT = {'grass': '#6cb04c', 'leafsgreen': '#5fa844', 'leafsdark': '#3f7f45', 'leafsfall': '#e08a2e', 'woodbark': '#8a5f3d', 'woodbarkdark': '#6f4a30', 'wood': '#b07a48', 'wooddark': '#8a5630', 'woodinner': '#e6c79a', 'dirt': '#a8835f', 'dirtdark': '#8a6748', 'stone': '#b9b4ab', 'stonedark': '#9a958d', 'water': '#6cc7ea', 'colortan': '#e3b878'}
ORS = ['#d9782b', '#e39a2f', '#c9582c']
melange = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b))


def kenney(nom):
    """(sommets, faces, couleurs linéaires, noms des matières) d'un modèle du kit, debout, posé sur le sol, centré."""
    if nom not in CACHE:
        avant = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(SRC / f'{nom}.glb')); neufs = [o for o in bpy.data.objects if o not in avant]; v, f, c, n = [], [], [], []
        for o in neufs:
            if o.type != 'MESH': continue
            d = len(v); v += [o.matrix_world @ q.co for q in o.data.vertices]
            for p in o.data.polygons:
                m = o.data.materials[p.material_index]; f.append([d + i for i in p.vertices]); c.append(tuple(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3])); n.append(m.name.lower().split('.')[0])
        for o in neufs: bpy.data.objects.remove(o)
        b = [min(q.z for q in v), max(q.z for q in v), (min(q.x for q in v) + max(q.x for q in v)) / 2, (min(q.y for q in v) + max(q.y for q in v)) / 2]; CACHE[nom] = ([Vector((q.x - b[2], q.y - b[3], q.z - b[0])) for q in v], f, c, n, b[1] - b[0])
    return CACHE[nom]


class Decor:
    def __init__(s, nom): s.nom = nom; s.v = []; s.f = []; s.c = []; s.lisse = []; s.m = [Matrix()]; s.murs = []; s.h = random.Random(nom)
    # -- le repère courant
    def ici(s, x, z, ry=0, k=1, y=0): s.m.append(s.m[-1] @ Matrix.Translation((x, -z, y)) @ Matrix.Rotation(math.radians(ry), 4, 'Z') @ Matrix.Scale(k, 4)); return s
    def __enter__(s): return s
    def __exit__(s, *_): s.m.pop()
    def mur(s, r, x=0, z=0): p = s.m[-1] @ Vector((x, -z, 0)); s.murs.append([round(p.x, 1), round(-p.y, 1), round(r * s.m[-1].to_scale().x, 1)])
    # -- les formes
    def mets(s, v, f, c, lisse=False):
        d = len(s.v); s.v += [s.m[-1] @ q for q in v]; c = hexa(c) if isinstance(c, str) else c
        vus = set()
        for i, q in enumerate(f):
            if frozenset(q) in vus: e = len(s.v); s.v += [s.v[d + k] for k in q]; s.f.append(list(range(e, e + len(q))))  # l'autre côté d'une face mince
            else: vus.add(frozenset(q)); s.f.append([d + k for k in q])
            s.c.append(c[i] if isinstance(c, list) else c); s.lisse.append(lisse)
    def cube(s, c, x, y, z, l, h, p, r=(0, 0, 0)):  # centre x,z ; y = dessous
        from mathutils import Euler
        e = Euler([math.radians(a) for a in r]).to_matrix(); o = Vector((x, -z, y + h / 2)); v = [o + e @ Vector((a * l / 2, b * p / 2, d * h / 2)) for d in (-1, 1) for b in (-1, 1) for a in (-1, 1)]
        s.mets(v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], c)
    def tour(s, c, x, y, z, profil, n=10, lisse=False, e=None):  # solide de révolution : [(rayon, hauteur)…]
        v, f = [], []; e = e or Matrix()
        for r, h in profil: v += [Vector((x, -z, y)) + e.to_3x3() @ Vector((math.cos(math.tau * i / n) * r, math.sin(math.tau * i / n) * r, h)) for i in range(n)]
        for k in range(len(profil) - 1): f += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
        if profil[-1][0] > .01: f.append(tuple((len(profil) - 1) * n + i for i in range(n)))
        s.mets(v, f, c, lisse)
    def tube(s, c, x, y, z, r, h, r2=None, n=8): s.tour(c, x, y, z, [(r, 0), (r if r2 is None else r2, h)], n)
    def boule(s, c, x, y, z, r, k=1, n=10): m = n // 2; s.tour(c, x, y, z, [(max(.001, math.sin(math.pi * i / m)) * r, -math.cos(math.pi * i / m) * r * k) for i in range(m + 1)], n, True)
    def plaque(s, c, pts, ep, x, y, z):  # contour vu de face, épaisseur vers l'arrière
        n = len(pts); v = [Vector((x + a, -z, y + b)) for a, b in pts] + [Vector((x + a, -z + ep, y + b)) for a, b in pts]; s.mets(v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], c)
    def arbre(s, x, z, h, c, mince=False):  # un arbre touffu : un tronc, des racines, des boules de feuilles de trois tons
        c = hexa(c); t = '#7a5236'; R = h * (.2 if mince else .27); H = h * .46; q = s.h.uniform(0, 6.28); s.tour(t, x, 0, z, [(h * .07, 0), (h * .042, h * .09), (h * .032, H), (h * .02, H + R * .8)], 8, True)
        for i in range(4): a = q + i * 1.57; s.boule(t, x + math.cos(a) * h * .06, h * .012, z + math.sin(a) * h * .06, h * .035, .6, 6)
        def feuilles(a, y, r, k, ton):
            d = len(s.v); s.boule(ton, x + math.cos(a) * r, y, z + math.sin(a) * r, k, .86, 10)
            for i in range(d, len(s.v)): s.v[i] = s.v[i] + Vector([s.h.uniform(-1, 1) * k * .07 * s.m[-1].to_scale().x for _ in range(3)])
        for i in range(6): feuilles(q + i * 1.047, H + R * s.h.uniform(.35, .75), R * .78, R * s.h.uniform(.62, .78), melange(c, (0, .02, 0), .22))
        for i in range(4): feuilles(q + .5 + i * 1.57, H + R * s.h.uniform(1.25, 1.5), R * .5, R * s.h.uniform(.62, .74), c)
        feuilles(0, H + R * 2.05, 0, R * .62, melange(c, (1, .95, .55), .16))
    def k(s, nom, x, z, h, ry=None, feuille=None, neige=0, teinte=None, mur=0):  # un modèle du kit
        if nom.startswith('tree_') and 'palm' not in nom and 'pine' not in nom:
            s.arbre(x, z, h, feuille or (ORS[s.h.randrange(3)] if '_fall' in nom else '#4f8f3a'), 'thin' in nom or 'tall' in nom); return s.mur(mur, x, z) if mur else None
        v, f, c, n, H = kenney(nom); q = h / H; ry = s.h.uniform(0, 360) if ry is None else ry; r = []
        for i, p in enumerate(f):
            t = hexa(PEINT[n[i]]) if n[i] in PEINT else c[i]
            if feuille and ('leaf' in n[i] or 'grass' in n[i]): t = melange(hexa(feuille), t, .18)
            if teinte: t = melange(t, hexa(teinte), .6)
            if neige:
                a, b, d = (v[p[0]], v[p[1]], v[p[2]]); w = (b - a).cross(d - a)
                if w.length and w.normalized().z > .15: t = (.86, .9, 1)
            r.append(t)
        with s.ici(x, z, ry, q): s.mets(v, f, r)
        if mur: s.mur(mur, x, z)
    # -- les choses
    def colonne(s, x, z, h=6, c='#efe2c8', r=.5): s.cube(c, x, 0, z, r * 2.9, .35, r * 2.9); s.tour(c, x, .35, z, [(r * 1.25, 0), (r * 1.25, .2), (r, .35), (r * .86, h - 1), (r * 1.2, h - .75), (r * 1.2, h - .6)], 12); s.cube(c, x, h - .25, z, r * 2.9, .35, r * 2.9); s.mur(r * 1.5, x, z)
    def etagere(s, x, z, ry, quoi='livres', h=5, l=3.4):
        coul = ['#b23a48', '#2f6690', '#3a7d44', '#d98e04', '#7b4b94', '#c8553d', '#1b998b', '#e9c46a']
        with s.ici(x, z, ry):
            s.cube('#6f4323', 0, 0, -.4, l, h, .12)
            for a in (-1, 1): s.cube('#8a5630', a * l / 2, 0, 0, .18, h, .9)
            n = 4
            for i in range(n + 1): s.cube('#9c6638', 0, i * (h - .16) / n, 0, l, .16, .9)
            for i in range(n):
                y = i * (h - .16) / n + .16; X = -l / 2 + .2
                while X < l / 2 - .3:
                    if quoi == 'livres': w = s.h.uniform(.13, .26); H = s.h.uniform(.62, .95); s.cube(s.h.choice(coul), X + w / 2, y, .08, w - .02, H * (h / n - .3), .6); X += w
                    else: w = .5; s.tour(s.h.choice(['#e9a23b', '#c8553d', '#8ab17d', '#d9b26a', '#9c5a7d']), X + w / 2, y, .05, [(.19, 0), (.2, .5), (.13, .58)], 7); s.tube('#8a5630', X + w / 2, y + .58, .05, .15, .1, n=7); X += w + .06
            s.mur(1, -1); s.mur(1, 1)
    def maison(s, x, z, ry, mur='#f0dcb4', toit='#a8502f', l=4.4, h=3.6, p=3.6, bois='#6f4323', lum='#ffd98a'):  # maison à colombages
        with s.ici(x, z, ry):
            s.cube('#a99a86', 0, 0, 0, l + .2, .6, p + .2); s.cube(mur, 0, .6, 0, l, h - .6, p); s.cube(bois, 0, h - .1, 0, l + .3, .22, p + .3); f = p / 2 + .03
            s.plaque(mur, [(-l / 2, 0), (l / 2, 0), (0, l * .62)], p, 0, h, p / 2)
            for a in (-1, 1): s.cube(bois, a * (l / 2 - .08), .6, f - .1, .2, h - .6, .2); s.cube(bois, a * l * .24, 1, f - .06, .14, h - 1.2, .12, (0, a * 24, 0))
            o, H = l / 2 + .5, h + l * .62 + .25; b = h - .35; e = .24  # le toit : deux pans épais
            for a in (-1, 1): s.plaque(toit, [(0, H), (a * o, b), (a * o, b - e), (0, H - e * 1.6)] if a > 0 else [(0, H), (0, H - e * 1.6), (a * o, b - e), (a * o, b)], p + .9, 0, 0, p / 2 + .45)
            s.cube(bois, 0, .6, f - .04, 1, 2, .14); s.cube('#8a5630', 0, .6, f, .8, 1.85, .12); s.boule('#ffc53d', .26, 1.5, f + .1, .07, n=6)
            for a in (-1, 1): s.cube(bois, a * l * .33, 1.5, f - .03, .95, 1, .12); s.cube(lum, a * l * .33, 1.6, f, .75, .8, .12); s.cube(bois, a * l * .33, 1.58, f + .03, .08, .84, .12); s.cube('#d85a7f', a * l * .33, 1.34, f + .12, .9, .2, .24)
            s.cube(bois, 0, h + .5, f - .03, .8, .8, .12); s.cube(lum, 0, h + .58, f, .62, .64, .12); s.cube('#8d7a69', l * .27, h + .6, -p * .2, .5, l * .55, .5); s.mur(l * .52)
    def champi(s, x, z, ry, k=1, c='#c65a3a'):  # maison-champignon
        with s.ici(x, z, ry, k):
            s.tour('#f1e2c4', 0, 0, 0, [(1.7, 0), (1.55, 1), (1.35, 2.3)], 14, True); s.tour(c, 0, 2, 0, [(.9, .12), (2.7, 0), (2.75, .3), (2.3, 1.15), (1.4, 1.8), (.5, 2.15), (.02, 2.2)], 16, True)
            for i in range(9): t = i * 2.4; r = .7 + (i % 3) * .72; y = 2 + {0: 2.02, 1: 1.78, 2: 1.2}[i % 3]; s.boule('#fff1d6', math.sin(t) * r, y, math.cos(t) * r, .27, .6, 7)
            s.plaque('#6f4323', [(-.5, 0), (.5, 0), (.5, 1.1), (.3, 1.45), (0, 1.6), (-.3, 1.45), (-.5, 1.1)], .3, 0, 0, 1.68); s.boule('#ffc53d', .28, .8, 1.72, .07, n=6)
            for a in (-1, 1): s.boule('#6f4323', a * 1.05, 1.35, 1.12, .34, n=8); s.boule('#ffd98a', a * 1.09, 1.35, 1.2, .27, n=8)
            s.tube('#8d7a69', 1.1, 3, -.5, .25, 1.4, n=7); s.mur(1.9)
    def lampe(s, x, z, h=4, c='#3d3a45'): s.tube(c, x, 0, z, .3, .3, .2); s.tube(c, x, .3, z, .1, h - .3, .08); s.tour('#ffdf8c', x, h, z, [(.16, 0), (.32, .3), (.3, .62), (.1, .8)], 6); s.tour(c, x, h + .74, z, [(.38, 0), (.05, .36)], 6); s.mur(.35, x, z)
    def guirlande(s, x1, z1, x2, z2, h=5.2, n=6):
        for x, z in ((x1, z1), (x2, z2)): s.tube('#6f4323', x, 0, z, .14, h, .1); s.boule('#ffc53d', x, h, z, .2, n=8); s.mur(.35, x, z)
        for i in range(1, n): t = i / n; x, z, y = x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, h - math.sin(math.pi * t) * .9; s.tube('#5b4636', x, y - .02, z, .03, .16, n=4); s.tour(['#ffd166', '#ff9f68', '#ffe9a8', '#ff7f7f'][i % 4], x, y - .5, z, [(.12, 0), (.27, .16), (.27, .34), (.12, .5)], 8)
        for i in range(n): a, b = i / n, (i + 1) / n; q = lambda t: Vector((x1 + (x2 - x1) * t, -(z1 + (z2 - z1) * t), h - math.sin(math.pi * t) * .9)); A, B = q(a), q(b); u = Vector((0, 0, .035)); s.mets([A, B, B + u, A + u], [(0, 1, 2, 3), (3, 2, 1, 0)], '#5b4636')
    def etal(s, x, z, ry, c='#c43d4e', fruits=('#e4572e', '#f3a712', '#7cb518')):
        with s.ici(x, z, ry):
            s.cube('#9c6638', 0, 0, 0, 3.4, 1, 1.5); s.cube('#c88a4e', 0, 1, 0, 3.6, .14, 1.7)
            for a in (-1, 1): s.tube('#6f4323', a * 1.65, 0, .75, .08, 3, n=6); s.tube('#6f4323', a * 1.65, 0, -.7, .08, 3.5, n=6)
            for i in range(6):
                X = -1.6 + i * .64; v = [Vector((X - .32, 1, 3.5)), Vector((X + .32, 1, 3.5)), Vector((X + .32, -1.3, 2.75)), Vector((X - .32, -1.3, 2.75)), Vector((X - .32, -1.3, 2.4)), Vector((X + .32, -1.3, 2.4))]; f = [(3, 2, 1, 0), (0, 1, 2, 3), (4, 5, 2, 3), (3, 2, 5, 4)]; s.mets(v, f, c if i % 2 else '#fff6e6')
            for i in range(3):
                X = -1.15 + i * 1.15; s.cube('#8a5630', X, 1.14, .1, 1, .26, 1.1)
                for j in range(7): s.boule(fruits[i % len(fruits)], X - .3 + (j % 3) * .3, 1.46 + (j // 6) * .2, -.16 + (j // 3 % 2) * .42, .19, n=6)
            s.mur(1.1, -1); s.mur(1.1, 1)
    def cristal(s, x, z, h, c, n=4):
        for i in range(n): t = i * 2.3; H = h * (1 if i == 0 else s.h.uniform(.4, .7)); r = H * .17; e = Matrix.Rotation(0 if i == 0 else .45, 4, Vector((math.cos(t), math.sin(t), 0))); s.tour(melange(hexa(c), (1, 1, 1), .12 * i), x + math.sin(t) * r * (i > 0), -.1, z + math.cos(t) * r * (i > 0), [(r * .75, 0), (r, H * .3), (r * .92, H * .72), (.01, H)], 6, e=e)
        s.mur(h * .22 + .3, x, z)
    def nuage(s, x, y, z, k, c='#ffffff'):
        for a, b, r in ((-1, 0, .8), (0, .28, 1.1), (1.1, 0, .85), (.4, -.1, .9), (-.4, -.1, .8)): s.boule(c, x + a * k, y + b * k, z + a * .2 * k, r * k, .72, 10)
    def planete(s, x, y, z, r, c, c2, anneau=None):
        s.boule(c, x, y, z, r, n=16)
        for h in (-.45, .1, .5): q = math.sqrt(1 - h * h) * r * 1.012; s.tour(c2, x, y + h * r - r * .06, z, [(q * .985, 0), (q, r * .06), (q * .97, r * .13)], 16, True)
        if anneau: e = Matrix.Rotation(.45, 4, 'Y'); s.tour(anneau, x, y, z, [(r * 1.35, 0), (r * 1.95, .03), (r * 1.95, -.03), (r * 1.35, 0)], 24, e=e)
    def vitrail(s, x, z, ry, c, h=5.6):
        arc = lambda w, H: [(-w, 0), (w, 0), (w, H - w * 1.3), (w * .72, H - w * .5), (0, H), (-w * .72, H - w * .5), (-w, H - w * 1.3)]
        with s.ici(x, z, ry):
            s.plaque('#dcc7a1', arc(1.15, h), .6, 0, 0, .3); s.plaque(c, [(a, b + .7) for a, b in arc(.78, h - 1.3)], .06, 0, 0, .34); C = melange(hexa(c), (1, 1, 1), .55)
            for i in range(4): s.plaque(C, [(-.32, 0), (0, -.45), (.32, 0), (0, .45)], .03, 0, 1.55 + i * .85, .37) if 1.55 + i * .85 < h - 1.6 else None
            s.cube('#dcc7a1', 0, 0, 0, 2.7, .4, 1.1); s.mur(1.2)
    def table(s, x, z, ry, l=2.8, c='#8a5630'):
        s.m.append(s.m[-1] @ Matrix.Translation((x, -z, 0)) @ Matrix.Rotation(math.radians(ry), 4, 'Z')); s.cube(c, 0, 1.05, 0, l, .16, 1.3); [s.cube('#6f4323', a * (l / 2 - .2), 0, b * .45, .18, 1.05, .18) for a in (-1, 1) for b in (-1, 1)]; s.mur(l * .4)
        return s
    def tonneau(s, x, z, k=1): s.tour('#9c6638', x, 0, z, [(.42 * k, 0), (.55 * k, .55 * k), (.42 * k, 1.1 * k)], 10); s.tour('#4a4038', x, .22 * k, z, [(.5 * k, 0), (.53 * k, .1 * k)], 10); s.tour('#4a4038', x, .8 * k, z, [(.53 * k, 0), (.5 * k, .1 * k)], 10); s.mur(.55 * k, x, z)
    def caisse(s, x, z, k=1, c='#b27a45'): s.cube(c, x, 0, z, k, k, k, (0, 0, s.h.uniform(-20, 20))); s.mur(k * .7, x, z)
    def torche(s, x, z, h=2.4): s.tube('#6f4323', x, 0, z, .12, h); s.tour('#ff8c1a', x, h, z, [(.22, 0), (.3, .22), (.01, .85)], 7); s.tour('#ffe066', x, h + .05, z, [(.24, 0), (.31, .12), (.02, .4)], 7); s.mur(.35, x, z)
    def banniere(s, x, z, c, h=5):
        s.tube('#8a5630', x, 0, z, .11, h, n=6); s.boule('#ffc53d', x, h, z, .17, n=6); s.cube('#8a5630', x, h - .45, z + .05, 1.5, .1, .1); s.plaque(c, [(-.62, 0), (0, -.45), (.62, 0), (.62, 2.6), (-.62, 2.6)], .05, x, h - 3, z + .1); s.plaque('#ffe28a', [(a * .32, b * .32) for a, b in ETOILE(1)][::-1], .03, x, h - 1.55, z + .14); s.mur(.35, x, z)
    def bosquet(s, noms, places, hauts=(4, 7), **o):
        for i, (x, z) in enumerate(places): s.k(noms[i % len(noms)], x, z, s.h.uniform(*hauts), mur=.6, **o)
    def sol(s):
        c, h, R = hexa(SOLS[s.nom]), s.h, 14.4; ton = lambda f: tuple(x * h.uniform(1 - f, 1 + f) for x in c)
        if s.nom in PAVES:
            for i in range(-10, 11):
                for j in range(-10, 11):
                    x, z = (i + (j % 2) * .5) * 1.45, j * 1.45
                    if math.hypot(x, z) < R - .4: s.mets([Vector((x + a * .69, -z + b * .69, .09)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], ton(.13))
            s.tour(tuple(x * .62 for x in c), 0, 0, 0, [(R + .5, .0), (R + .3, .07), (.01, .07)], 40)
        elif s.nom in PLANCHES:
            for i in range(-14, 15):
                x = i * 1.0; L = math.sqrt(max(0, R * R - x * x)); m = h.uniform(-.4, .4) * L
                for a, b in ((-L, m), (m, L)): s.mets([Vector((x - .47, -b, .1)), Vector((x + .47, -b, .1)), Vector((x + .47, -a - .06, .1)), Vector((x - .47, -a - .06, .1))], [(0, 1, 2, 3)], ton(.14))
            s.tour(tuple(x * .5 for x in c), 0, 0, 0, [(R + .5, .0), (R + .3, .07), (.01, .07)], 40)
        else:
            n = 36; bord = [R + .3 + math.sin(t * 5 * math.tau / n) * .5 + h.uniform(-.35, .35) for t in range(n)]; v = [Vector((math.cos(t * math.tau / n) * q, math.sin(t * math.tau / n) * q, y)) for k, y in ((1.03, -.05), (.95, .09), (.6, .1)) for t in range(n) for q in (bord[t] * k,)] + [Vector((0, 0, .1))]
            s.mets(v, [(r * n + t, r * n + (t + 1) % n, (r + 1) * n + (t + 1) % n, (r + 1) * n + t) for r in (0, 1) for t in range(n)] + [(2 * n + t, 2 * n + (t + 1) % n, 3 * n) for t in range(n)], [ton(.025) for _ in range(3 * n)], True)
    def fin(s):
        s.sol()
        me = bpy.data.meshes.new(s.nom); me.from_pydata(s.v, [], s.f); a = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
        for p, c, l in zip(me.polygons, s.c, s.lisse):
            p.use_smooth = l
            for i in p.loop_indices: a.data[i].color = (*c, 1)
        ob = bpy.data.objects.new(s.nom, me); bpy.context.collection.objects.link(ob); me.color_attributes.active_color = a; bpy.context.view_layer.objects.active = ob; cuire(ob, .42, 1.6, 24); sortir(ob, f'scene-{s.nom}'); MURS[s.nom] = s.murs; bpy.data.objects.remove(ob)


FOND = [(-11.5, -5), (11.5, -5), (-13.5, -1), (13.5, -1)]; COTES = [(-12, 3.5), (12.4, 3.2), (-10.6, 8.2), (10.8, 8)]
ROUX, OR, ROUGE = '#d9712b', '#f0a530', '#c0432e'
def pres(d, liste, h=(.4, .8), n=10, **o):
    """De petites choses semées au bord de l'allée et des côtés."""
    for i in range(n): a = -1 if i % 2 else 1; d.k(d.h.choice(liste), a * d.h.uniform(4.9, 12), d.h.uniform(4.5, 11.5), d.h.uniform(*h), **o)


def bibliotheque(d):
    for a in (-1, 1): d.etagere(a * 11.6, -2, -a * 32, h=6); d.etagere(a * 11.8, 3, -a * 55, h=4.6); d.lampe(a * 6.4, 9.5, 3)
    with d.table(-9.8, 7.4, 30): [d.cube(c, .1 * i, 1.21 + i * .17, 0, 1 - i * .08, .16, .7, (0, 0, i * 13)) for i, c in enumerate(['#b23a48', '#2f6690', '#e9c46a', '#3a7d44'])]
    with d.ici(10, 7.4, -25): d.tube('#6f4323', 0, 0, 0, .55, .2); d.tube('#6f4323', 0, .2, 0, .12, 1.1); d.boule('#4d9de0', 0, 2.05, 0, .8, n=14); d.boule('#6bbf59', .28, 2.25, .38, .52, n=8); d.boule('#6bbf59', -.35, 1.9, .36, .45, n=8); d.mur(.9)
    d.bosquet(['tree_oak_fall'], [(-14, 1), (14, 0)], (6, 7.5))
def chateau_brumes(d):
    for a in (-1, 1):
        with d.ici(a * 12, -1.5): d.tour('#9a8f9e', 0, 0, 0, [(1.7, 0), (1.5, 1), (1.45, 6.5), (1.8, 6.9), (1.8, 7.6)], 14); d.tour('#5a4b8a', 0, 7.6, 0, [(2, 0), (.03, 3.6)], 14); d.cube('#ffd98a', 0, 4.4, 1.46, .5, 1, .2); d.cube('#ffd98a', 0, 2, 1.5, .5, 1, .2); d.plaque('#b18cff', [(0, 0), (1.3, .35), (0, .7)], .05, 0, 11.1, 0); d.tube('#6f4323', 0, 11, 0, .06, 1); d.mur(1.8)
        for i in range(3): d.cube('#8b8090', a * 11.6, 0, 1.6 + i * 1.7, .8, 2.3, 1.6); d.cube('#a79cab', a * 11.6, 2.3, 1.3 + i * 1.7, .9, .5, .7); d.mur(.9, a * 11.6, 1.6 + i * 1.7)
        d.cube('#8b8090', a * 6.2, 0, 9.6, 1.1, 1.7, 1.1); d.boule('#a79cab', a * 6.2, 2.2, 9.6, .6); d.mur(.8, a * 6.2, 9.6); d.torche(a * 9.6, 9)
    d.nuage(-13.5, .5, 5, .8, '#cfc3e6'); d.nuage(13.8, .5, 5.5, .8, '#cfc3e6'); d.bosquet(['tree_oak_fall', 'tree_thin_fall'], [(-14.5, -4), (14.5, -4)], (6, 8), feuille=ROUX)
def ciel(d):
    for i, (x, y, z, k) in enumerate([(-12, 1, -3, 1.7), (12, 1.2, -2, 1.8), (-13, 5.6, 0, 1.1), (13.4, 6.4, 1, 1.2), (-11.5, .8, 5, 1.2), (11.6, .8, 5.6, 1.2), (-6.4, .4, 10, .6), (6.4, .4, 10, .6)]): d.nuage(x, y, z, k); d.mur(k * 1.5, x, z) if y < 2 else None
    for a in (-1, 1):
        for i, c in enumerate(['#ff6b6b', '#ff9f43', '#ffe066', '#6bd98a', '#5cb8ff', '#b18cff']):
            r = 3.4 - i * .28; pts = [(math.cos(math.pi * t / 14) * r, math.sin(math.pi * t / 14) * r) for t in range(15)] + [(math.cos(math.pi * t / 14) * (r - .28), math.sin(math.pi * t / 14) * (r - .28)) for t in range(14, -1, -1)]
            with d.ici(a * 12.4, 1.6, -a * 30, y=1): n = 15; d.mets([Vector((p, 0, q)) for p, q in pts] + [Vector((p, .3, q)) for p, q in pts], [(t, 29 - t, 28 - t, t + 1) for t in range(14)] + [(t + 31, 58 - t, 59 - t, t + 30) for t in range(14)] + [(t, t + 1, t + 31, t + 30) for t in range(14)], c)
        d.tour(['#ff6b6b', '#5cb8ff'][a > 0], a * 9.8, 5.2, 7.6, [(.25, 0), (.8, .7), (1, 1.5), (.7, 2.2), (.02, 2.5)], 12, True); d.cube('#9c6638', a * 9.8, 3.9, 7.6, .55, .5, .55); [d.tube('#6f4323', a * 9.8 + u * .25, 4.4, 7.6, .02, .85, n=4) for u in (-1, 1)]
def desert(d):
    for a in (-1, 1): d.k('tree_palmDetailedTall', a * 11.4, -3, 8.5, mur=.6); d.k('tree_palmBend', a * 12.6, 2.4, 6.4, mur=.6); d.k('cactus_tall', a * 10.2, 6.4, 2.6, mur=.5); d.k('cactus_short', a * 6.6, 9.6, 1.1, mur=.4); d.k('rock_largeB', a * 13.4, -1.5, 1.7, teinte='#e2a15e', mur=1.5)
    with d.ici(12.2, 5.8, -30): d.k('tent_detailedOpen', 0, 0, 2.6, 0, mur=1.8)
    with d.ici(-12, 5.6, 25):  # une petite pyramide
        for i in range(5): d.cube('#e6b56a' if i % 2 else '#d9a457', 0, i * .6, 0, 3.8 - i * .74, .6, 3.8 - i * .74)
        d.mur(2.2)
    pres(d, ['rock_smallA', 'rock_smallC', 'plant_flatShort', 'rock_smallFlatA'], (.25, .5), 10, teinte='#dca763')
def ecole_foret(d):
    for a in (-1, 1): d.maison(a * 12.2, -1.6, -a * 28, '#c9a27a', '#7a4a2c', bois='#5a3820'); d.bosquet(['tree_oak', 'tree_fat'], [(a * 14.4, 3.4), (a * 13.6, -5.4)], (6.5, 9)); d.k('fence_simple', a * 7.4, 9.4, .9, 0); d.k('fence_simple', a * 9.8, 9.2, .9, 0)
    with d.ici(-10.4, 5.4, 28): d.cube('#6f4323', 0, .9, 0, 2.6, 1.7, .16); d.cube('#2f4a3c', 0, 1, .06, 2.3, 1.5, .12); [d.cube('#6f4323', u, 0, -.1, .14, 2.8, .14) for u in (-1, 1)]; d.plaque('#ffffff', [(a * .3, b * .3) for a, b in ETOILE(1)][::-1], .02, -.6, 1.8, .14); d.cube('#ffffff', .4, 1.9, .13, .9, .06, .02); d.cube('#ffffff', .3, 1.6, .13, .7, .06, .02); d.mur(1.2)
    with d.ici(10.6, 5.6, -20): d.cube('#c88a4e', 0, .55, 0, 2.2, .12, .55); [d.cube('#6f4323', u, 0, 0, .14, .55, .5) for u in (-.85, .85)]; d.cube('#b23a48', -.4, .67, 0, .5, .6, .34); d.mur(1)
    d.tube('#6f4323', 6.4, 0, 10.4, .1, 2.6); d.tour('#ffc53d', 6.4, 2.3, 10.4, [(.42, 0), (.3, .2), (.2, .5), (.02, .6)], 10, True)
def espace(d):
    d.planete(-12.6, 5.2, -1, 2.3, '#e07a5f', '#f2cc8f', '#f6e7c1'); d.planete(12.8, 6.4, -2, 1.7, '#7b6cf6', '#b9b0ff'); d.planete(11.4, 3, 4.6, .8, '#4d9de0', '#8fd3ff'); d.planete(-11.4, 2.4, 6, .7, '#8ab17d', '#d6f0b8')
    for x, z in ((-12.6, -1), (12.8, -2), (11.4, 4.6), (-11.4, 6)): d.tube('#6d6a8f', x, 0, z, .5, .3, .3); d.tube('#a7a4c9', x, .3, z, .1, 5, n=6) if abs(x) > 12 else d.tube('#a7a4c9', x, .3, z, .08, 2, n=6); d.mur(.6, x, z)
    for a in (-1, 1): d.k('rock_tallC', a * 14.2, 2.4, 4, teinte='#c97b6a', mur=1.3); d.cristal(a * 10.2, 9, 1.8, '#a58bff'); d.k('rock_largeA', a * 11, -5, 1.4, teinte='#c97b6a', mur=1.4)
    with d.ici(-6.4, 9.8): d.tour('#eef2ff', 0, .5, 0, [(.35, 0), (.62, .5), (.6, 1.7), (.3, 2.5), (.02, 2.9)], 12, True); d.boule('#5cb8ff', 0, 2, .46, .24, n=8); [d.plaque('#ff6b6b', [(0, 0), (.6, -.35), (.5, .4), (0, 1)] if a > 0 else [(0, 0), (0, 1), (-.5, .4), (-.6, -.35)], .08, a * .5, .5, 0) for a in (-1, 1)]; d.tour('#ff9f43', 0, 0, 0, [(.02, 0), (.24, .5)], 8); d.mur(.8)
def foret_automne(d):
    d.bosquet(['tree_oak_fall', 'tree_detailed_fall', 'tree_fat_fall', 'tree_tall_fall'], FOND + COTES[:2], (6, 9.5)); [d.k(n, x, z, h, mur=r) for n, x, z, h, r in (('stump_roundDetailed', -10, 7.4, .8, .8), ('log_large', 10.2, 7.2, .8, 1.1), ('mushroom_redGroup', -6.6, 9.4, .8, .4), ('mushroom_tanTall', 6.8, 9.6, 1.1, .4))]; pres(d, ['plant_bushSmall', 'grass_leafs', 'mushroom_red'], (.35, .8), 12, feuille=ROUX)
def foret_hiver(d):
    d.bosquet(['tree_pineTallA_detailed', 'tree_pineRoundC', 'tree_pineTallC_detailed', 'tree_pineRoundF'], FOND + COTES[:2], (6, 10), neige=1)
    with d.ici(9.8, 7.4, -20): [d.boule('#f4f8ff', 0, y, 0, r) for y, r in ((.75, .85), (1.95, .62), (2.85, .44))]; d.tour('#ff8c42', 0, 2.85, .42, [(.09, 0), (.01, .5)], 6, e=Matrix.Rotation(math.pi / 2, 4, 'X')); [d.boule('#2b2b33', a, 3, .38, .06, n=6) for a in (-.16, .16)]; [d.boule('#2b2b33', 0, y, .62, .07, n=6) for y in (1.8, 2.1)]; d.tour('#c43d4e', 0, 2.4, 0, [(.5, 0), (.52, .2)], 12); d.tube('#2b2b33', 0, 3.2, 0, .55, .08, n=12); d.tube('#2b2b33', 0, 3.25, 0, .36, .55, n=12); d.mur(1)
    for a in (-1, 1): [d.boule('#eef4ff', a * x, 0, z, r, .45, 10) for x, z, r in ((10.6, 4, 1.6), (12.6, 7, 2), (6.4, 10, .9))]
    d.k('log_stack', -10, 7, 1.1, 20, neige=1, mur=1.2); d.lampe(-6.2, 9.4, 2.8); d.lampe(6.2, 9.4, 2.8)
def foret_nuit(d):
    d.bosquet(['tree_oak_dark', 'tree_detailed_dark', 'tree_fat_darkh', 'tree_tall_dark'], FOND + COTES[:2], (6.5, 9.5), feuille='#1f4f5c'); d.guirlande(-11, 8.6, -5.6, 10.6, 3.6, 4); d.guirlande(5.6, 10.6, 11, 8.6, 3.6, 4)
    for x, z, c in ((-10, 5.6, '#6ff0d0'), (10.2, 5.4, '#a48bff'), (-6.6, 8.4, '#ff8bd0'), (6.8, 8.3, '#6ff0d0'), (12.4, 7, '#ff8bd0'), (-12.6, 6.6, '#a48bff')): d.tube('#e8e4ff', x, 0, z, .16, .8, .12); d.tour(c, x, .7, z, [(.1, .06), (.62, 0), (.5, .3), (.02, .55)], 12, True); d.mur(.4, x, z)
def foret_printemps(d):
    d.bosquet(['tree_oak', 'tree_detailed', 'tree_fat', 'tree_default'], FOND + COTES[:2], (6, 9.5), feuille='#5fb04a'); pres(d, ['flower_redA', 'flower_yellowB', 'flower_purpleA', 'flower_purpleC', 'grass_leafs'], (.45, .8), 18); d.k('stump_old', -10, 7.4, .9, mur=.8); d.k('log', 10.2, 7.4, .7, mur=1); d.k('plant_bushDetailed', -6.4, 9.8, .9, mur=.6); d.k('plant_bushDetailed', 6.4, 9.8, .9, mur=.6)
def forge(d):
    with d.ici(-11.8, -1.4, 30): d.cube('#7d5a4a', 0, 0, 0, 3, 2.6, 2.2); d.cube('#5e4238', 0, 2.6, -.2, 2, 5.4, 1.4); d.cube('#2b1a16', 0, .7, 1.05, 1.7, 1.4, .2); d.tour('#ff8c1a', 0, .75, 1.15, [(.6, 0), (.5, .4), (.02, 1.1)], 8); d.tour('#ffe066', .1, .75, 1.25, [(.35, 0), (.3, .25), (.02, .7)], 8); d.mur(2)
    with d.ici(11.8, -1.6, -30): d.cube('#7a4a2c', 0, 0, -.4, 3.8, 4.4, .2); [d.cube(c, x, 1.6, -.2, .12, h, .1) for x, h, c in ((-1.3, 1.6, '#8a5630'), (-.5, 2, '#8a5630'), (.4, 1.4, '#8a5630'), (1.2, 1.8, '#8a5630'))]; [d.cube('#9aa3ad', x, y, -.16, l, h, .22) for x, y, l, h in ((-1.3, 3.1, .7, .4), (-.5, 3.4, .5, .5), (.4, 2.9, .8, .3), (1.2, 3.3, .4, .7))]; d.mur(1.8)
    with d.ici(-10, 5.8, 20): d.tube('#8a5630', 0, 0, 0, .6, .8, n=12); d.cube('#5f6670', 0, .8, 0, .7, .4, .5); d.cube('#79818c', 0, 1.2, 0, 1.7, .35, .7); d.mur(.9)
    with d.ici(10.2, 5.6): d.tour('#8d939c', 0, 1.6, 0, [(1.5, -.15), (1.5, .15)], 20, e=Matrix.Rotation(math.pi / 2, 4, 'X')); [d.cube('#8d939c', math.sin(i * math.pi / 5) * 1.6, 1.4 + math.cos(i * math.pi / 5) * 1.6, 0, .4, .4, .3, (0, i * 36, 0)) for i in range(10)]; d.boule('#ffc53d', 0, 1.6, .16, .35, n=8); d.mur(1.2)
    d.tonneau(-12.8, 4, 1.2); d.tonneau(12.8, 4.4, 1.2); d.tonneau(-8, 8.6); d.caisse(8.2, 8.8, 1.1); d.torche(-6, 10); d.torche(6, 10)
def grotte(d):
    for a in (-1, 1): d.k('rock_tallE', a * 12.4, -3, 8, teinte='#8a5f58', mur=2); d.k('rock_tallH', a * 14, 2, 6, teinte='#7d5350', mur=1.7); d.k('rock_largeD', a * 11.6, 5.2, 1.4, teinte='#8a5f58', mur=1.6)
    for x, z, h, c in ((-10.4, -.6, 3.2, '#ff9f43'), (10.6, -.8, 3.4, '#a06bff'), (-10, 7.6, 2.3, '#5cc8ff'), (10.2, 7.8, 2.3, '#ff7ad0'), (-6.2, 9.8, 1.3, '#a06bff'), (6.3, 9.8, 1.3, '#5cc8ff'), (12.6, 4, 2, '#ff9f43')): d.cristal(x, z, h, c)
def jardin_fleurs(d):
    for a in (-1, 1): d.champi(a * 12.2, -1.8, -a * 28, 1.1, '#b9a5d6'); d.bosquet(['tree_default'], [(a * 13.6, 4)], (5, 6), feuille='#c39be0'); [d.k(n, a * (9.6 + i * .8), 5 + (i % 3) * 1.4, .9) for i, n in enumerate(['flower_purpleA', 'flower_redB', 'flower_purpleC', 'flower_yellowA', 'flower_purpleB', 'flower_redC'])]
    for a in (-1, 1): d.tube('#7a5a3c', a * 5.2, 0, 9.8, .16, 3.4); d.mur(.4, a * 5.2, 9.8)
    for i in range(23): t = math.pi * i / 22; x, y = math.cos(t) * 5.2, 3.3 + math.sin(t) * 2.1; d.boule(['#6fae5c', '#c39be0', '#f3a6c8', '#6fae5c', '#ffffff'][i % 5], x, y, 9.8, .42, n=7)
    pres(d, ['plant_bushSmall', 'flower_purpleB', 'flower_redA', 'grass_leafs'], (.4, .8), 14)
def laboratoire(d):
    for a in (-1, 1): d.etagere(a * 12, -1.6, -a * 34, 'bocaux', 5)
    def fiole(x, y, z, c, k=1): d.tour(c, x, y, z, [(.3 * k, 0), (.36 * k, .1 * k), (.12 * k, .55 * k)], 10, True); d.tube('#eaf6ff', x, y + .55 * k, z, .12 * k, .3 * k); d.tube('#c88a4e', x, y + .85 * k, z, .13 * k, .1 * k)
    for a in (-1, 1):
        with d.table(a * 10.4, 5.4, -a * 35, 3.2): [fiole(-1.1 + i * .72, 1.21, (i % 2) * .4 - .2, c) for i, c in enumerate(['#7ee081', '#a06bff', '#ff9f43', '#5cc8ff'])]
        d.tour('#3f7d8c' if a < 0 else '#a3492f', a * 6.4, 0, 9.6, [(.9, 0), (1, .5), (.95, 1.1), (1.05, 1.25)], 14, True); d.tour('#7ee081' if a < 0 else '#ffd166', a * 6.4, 1.18, 9.6, [(.95, 0), (.01, .06)], 14); [d.boule('#d8ffd9' if a < 0 else '#fff1b8', a * 6.4 + u, 1.5 + v, 9.6, .16, n=6) for u, v in ((.2, 0), (-.3, .35), (.1, .8))]; d.mur(1, a * 6.4, 9.6)
    with d.ici(12.6, 1.6, -40): [d.tube('#6f4323', math.sin(t) * .6, 0, math.cos(t) * .6, .07, 2, n=5) for t in (0, 2.1, 4.2)]; d.tour('#ffc53d', 0, 2.1, 0, [(.32, -1), (.42, 1.3)], 10, e=Matrix.Rotation(.9, 4, 'X')); d.mur(.8)
def marche(d):
    for a in (-1, 1): d.etal(a * 11.6, -1.6, -a * 32, ['#c43d4e', '#3a7d44'][a > 0]); d.etal(a * 11.2, 4.4, -a * 58, ['#d98e04', '#2f6690'][a > 0], ('#9b5de5', '#ffe066', '#ef476f')); d.lampe(a * 6.2, 9.8, 3.8); d.caisse(a * 9.2, 8.4, .9); d.tonneau(a * 10.6, 8.8, .9)
    d.maison(-14.4, -5, 25); d.maison(14.4, -5, -25, '#e7c9a5', '#8f4630')
def mer(d):
    for a in (-1, 1): d.k('tree_palmDetailedTall', a * 12.2, -3.4, 8, mur=.6); d.k('rock_largeC', a * 13.2, .4, 1.6, mur=1.6)
    with d.ici(-11.4, 4.6, 40): d.tour('#ffffff', 0, 2.5, 0, [(2, 0), (1.3, .5), (.03, .85)], 12); [d.mets([Vector((0, 0, 3.36)), Vector((math.cos(i * math.pi / 6) * 2.02, math.sin(i * math.pi / 6) * 2.02, 2.52)), Vector((math.cos((i + 1) * math.pi / 6) * 2.02, math.sin((i + 1) * math.pi / 6) * 2.02, 2.52))], [(0, 1, 2)], '#ff6b6b') for i in range(0, 12, 2)]; d.tube('#c88a4e', 0, 0, 0, .07, 3.4, n=6); d.cube('#5cb8ff', 1.4, .02, .6, 1.1, .08, 2.2); d.mur(.5)
    with d.ici(11.4, 5, -35): d.tour('#2f6690', 0, .1, 0, [(.02, 0), (.7, .25), (1, .8)], 4, e=Matrix.Diagonal((2.1, .9, 1, 1))); d.tube('#8a5630', 0, .6, 0, .08, 4.4, n=6); d.mets([Vector((.12, 0, 1.2)), Vector((1.9, 0, 1.2)), Vector((.12, 0, 4.8)), Vector((-.12, 0, 1.3)), Vector((-1.4, 0, 1.3)), Vector((-.12, 0, 4.2))], [(0, 1, 2), (2, 1, 0), (3, 5, 4), (4, 5, 3)], '#fff6e6'); d.mur(1.6)
    for a in (-1, 1):  # un château de sable, un phare
        with d.ici(a * 7, 9.4): (([d.tube('#e9c98a', x, 0, z, .35, h, .3) for x, z, h in ((-.6, 0, .9), (.6, 0, .9), (0, -.4, 1.5))], d.cube('#e9c98a', 0, 0, 0, 1.2, .6, .5), d.plaque('#ff6b6b', [(0, 0), (.5, .15), (0, .3)], .03, 0, 1.75, -.4), d.tube('#8a5630', 0, 1.5, -.4, .02, .6, n=4)) if a < 0 else ([d.tour('#ff6b6b' if i % 2 else '#ffffff', 0, i * .7, 0, [(.8 - i * .09, 0), (.71 - i * .09, .7)], 14) for i in range(5)], d.tour('#ffe066', 0, 3.5, 0, [(.35, 0), (.35, .6)], 10), d.tour('#c43d4e', 0, 4.1, 0, [(.5, 0), (.02, .5)], 12))); d.mur(1)
    pres(d, ['rock_smallFlatA', 'rock_smallB', 'plant_flatShort'], (.2, .45), 8, teinte='#e5c489')
def montagne(d):
    for x, z, h in ((-13, -4.6, 9), (13.2, -5, 10), (-14.6, .6, 6), (14.8, .4, 6.4)): d.tour('#8f8a9a', x, 0, z, [(h * .42, 0), (h * .3, h * .4), (h * .16, h * .7)], 7); d.tour('#f7faff', x, h * .69, z, [(h * .175, 0), (h * .09, h * .17), (.02, h * .33)], 7); d.mur(h * .33, x, z)
    d.bosquet(['tree_pineTallA_detailed', 'tree_pineRoundD', 'tree_oak_fall'], [(-11, 1.6), (11.2, 1.4), (-12.6, 5), (12.8, 5)], (4.5, 7)); d.k('tent_detailedOpen', -9.8, 7.8, 2.1, 30, mur=1.5); d.k('campfire_logs', -6.4, 9.6, .7, mur=.6); d.k('sign', 6.4, 9.6, 1.6, 0, mur=.4); d.k('rock_largeE', 10.4, 7.2, 1, mur=1.2)
def moyen_age(d):
    for a in (-1, 1): d.maison(a * 12.2, -2.6, -a * 28, h=4.6); d.maison(a * 13, 3.4, -a * 62, '#e3c7a0', '#7f4a35', l=3.8); d.banniere(a * 6.2, 9.8, ['#b23a48', '#2f6690'][a > 0], 4.6); d.tonneau(a * 9.8, 6.4)
    with d.ici(9.6, 8.6, 0): d.tour('#a99a86', 0, 0, 0, [(1, 0), (1, .9), (.75, .9), (.75, .3)], 12); [d.cube('#6f4323', u, .8, 0, .16, 1.7, .16) for u in (-.9, .9)]; d.plaque('#a8502f', [(-1.3, 2.4), (1.3, 2.4), (0, 3.3)], 1.4, 0, 0, .7); d.mur(1.1)
    d.k('log_stack', -9.6, 8.8, .9, 10, mur=1)
def musee(d):
    for a in (-1, 1): d.colonne(a * 11, -3.4, 7.4); d.colonne(a * 12.2, .4, 7.4); d.cube('#f4ead6', a * 11.6, 7.2, -1.5, 1.6, .7, 6, (0, 0, a * 17)); d.banniere(a * 10.4, 3.6, ['#b23a48', '#2f6690'][a > 0], 5.4)
    def socle(x, z): d.cube('#f4ead6', x, 0, z, 1.5, 1.1, 1.5); d.mur(1.1, x, z)
    socle(-10.6, 7); d.tour('#ff9f43', -10.6, 1.1, 7, [(.3, 0), (.7, .8), (.35, 1.4), (.6, 2), (.4, 2.5), (.02, 2.6)], 14, True); socle(10.6, 7); [d.cube(c, 10.6 + x, 1.1 + y, 7, .8, .8, .8, (0, 0, r)) for x, y, r, c in ((0, 0, 10, '#3a86ff'), (.1, .8, 35, '#ffbe0b'), (-.1, 1.6, 60, '#ff006e'))]; socle(-6.3, 10); d.boule('#7b4b94', -6.3, 1.8, 10, .7, n=14); d.tour('#ffc53d', -6.3, 1.75, 10, [(.95, 0), (.95, .1)], 18, e=Matrix.Rotation(.4, 4, 'X')); socle(6.3, 10); d.k('statue_head', 6.3, 10, 1.6, 0); 
    d.k('pot_large', -12.6, 4.6, .8, mur=.6); d.k('pot_large', 12.6, 4.6, .8, mur=.6); d.k('plant_bushDetailed', -12.6, 4.6, 1.9); d.k('plant_bushDetailed', 12.6, 4.6, 1.9)
def portail_temps(d):
    for a in (-1, 1):
        with d.ici(a * 12, -1, -a * 34, y=2.6):
            for i in range(14): t = i * math.tau / 14; d.cube('#8d8577' if i % 2 else '#a39a8a', math.sin(t) * 2.5, math.cos(t) * 2.5 - .4, 0, 1.05, .8, .9, (0, math.degrees(t), 0))
            for i in range(5): r = 2.1 - i * .4; d.plaque(['#ffb703', '#ffd166', '#ffe8a3', '#fff6d6', '#ffffff'][i], [(math.cos(t * math.tau / 18) * r, math.sin(t * math.tau / 18) * r) for t in range(18)], .04, 0, 0, .05 + i * .05)
            d.mur(2.4)
        with d.ici(a * 10.2, 6.2, -a * 25): d.cube('#8a5630', 0, 0, 0, 1.2, .4, .9); d.cube('#a86c3c', 0, .4, 0, .85, 1.9, .65); d.cube('#8a5630', 0, 2.3, 0, 1.3, 1.2, .9); d.plaque('#fff6e6', [(math.cos(t * math.tau / 16) * .46, math.sin(t * math.tau / 16) * .46) for t in range(16)], .05, 0, 2.9, .5); d.cube('#2b2b33', 0, 2.9, .53, .06, .36, .03); d.cube('#2b2b33', .12, 2.87, .53, .28, .06, .03); d.cube('#3a2417', 0, .6, .3, .5, 1.5, .08); d.boule('#ffc53d', .05, 1, .42, .17, n=8); d.plaque('#8a5630', [(-.75, 0), (.75, 0), (0, .5)], .9, 0, 3.5, .45); d.mur(.9)
        with d.ici(a * 6.3, 9.8): [d.tube('#8a5630', 0, y, 0, .55, .16, n=12) for y in (0, 1.7)]; d.tour('#d9f1ff', 0, .16, 0, [(.46, 0), (.44, .4), (.08, .77), (.44, 1.14), (.46, 1.54)], 12, True); d.tour('#f3c66a', 0, .17, 0, [(.47, 0), (.45, .3), (.02, .5)], 12); d.mur(.7)
    d.bosquet(['tree_oak_fall', 'tree_detailed_fall'], [(-14.4, -5), (14.4, -5), (-13.6, 4), (13.6, 4)], (6, 8), feuille=OR)
def potager(d):
    for a in (-1, 1):
        for r in range(3):
            x, z = a * (10.2 + r * 1.9), 2.6 + r * .4; d.cube('#9c6638', x, 0, z, 1.5, .4, 6); d.cube('#5b3a26', x, .32, z, 1.3, .14, 5.8); d.mur(1, x, z - 2); d.mur(1, x, z + 2)
            for i in range(5): d.k([['crop_carrot', 'crops_leafsStageB', 'crop_pumpkin'], ['crop_melon', 'crops_cornStageD', 'crop_turnip']][a > 0][r], x, z - 2.3 + i * 1.15, [.7, .8, .6][r] * (2 if a > 0 and r == 1 else 1) + .3, None)
    d.maison(-12.6, -3.8, 28, '#a06a3c', '#6f4323', 3, 2.8, 2.6); d.bosquet(['tree_default', 'tree_small'], [(12.8, -4), (14.6, 7), (-14.8, 7)], (4.5, 6)); [d.k('fence_planks', a * x, 9.6, 1, 0) for a in (-1, 1) for x in (5.6, 7.6, 9.6)]
    with d.ici(8, 7.4): d.tube('#8a5630', 0, 0, 0, .09, 2.6, n=6); d.cube('#8a5630', 0, 1.6, 0, 2, .12, .12); d.tour('#c43d4e', 0, .9, 0, [(.5, 0), (.38, .8), (.2, 1)], 8); d.boule('#f3d9a4', 0, 2.35, 0, .38, n=10); d.tour('#e9b44c', 0, 2.55, 0, [(.75, 0), (.4, .06), (.34, .45), (.02, .5)], 12); [d.boule('#2b2b33', u, 2.4, .35, .05, n=6) for u in (-.13, .13)]; d.mur(.5)
def riviere(d):
    for a in (-1, 1):
        for i, (x, z, r) in enumerate(((12, 1.4, 2.4), (11, 5.2, 2), (13.2, 7.4, 2.2))): d.tour('#cdbb95', a * x, 0, z, [(r + .35, 0), (r + .2, .1)], 16); d.tour('#5cc3e8', a * x, .09, z, [(r, 0), (.01, .03)], 16)
        d.k('lily_large', a * 12.4, 1.8, .16); d.k('lily_large', a * 11.2, 5.8, .16); d.k('canoe', a * 13.2, 7.3, .5, 30); d.mur(1.8, a * 12, 1.4); d.mur(1.6, a * 11, 5.2)
        for i in range(5): x, z = a * (9.8 + i * .25), 2.6 + i * 1.1; d.tube('#5e9c4a', x, 0, z, .04, 1.3 + .2 * (i % 2), n=4); d.tube('#7a4a2c', x, 1.1 + .2 * (i % 2), z, .09, .4, n=6)
        d.k('bridge_woodRound', a * 6.6, 9.4, 1, 90, mur=.8); d.bosquet(['tree_default', 'tree_fat'], [(a * 14.8, 3.6)], (5, 7), feuille='#7dbb57')
    d.champi(-12.4, -3.6, 28, 1, '#a07a4e'); d.maison(12.4, -3.8, -28, '#d9c49c', '#8d6a42', 3.8, 3)
def scene_fete(d):
    for a in (-1, 1): d.maison(a * 12.4, -2.4, -a * 28, '#d8b98e', '#6b3f3a', lum='#ffcf5c'); d.maison(a * 13.2, 3.6, -a * 60, '#c9a47c', '#5b3a4a', l=3.8, lum='#ffcf5c')
    d.guirlande(-10.6, 7.6, -5.2, 10.6, 4.6, 6); d.guirlande(5.2, 10.6, 10.6, 7.6, 4.6, 6); d.guirlande(-10.4, 2.4, -10.6, 7.6, 4.6, 5); d.guirlande(10.4, 2.4, 10.6, 7.6, 4.6, 5)
    for a in (-1, 1):
        with d.ici(a * 7.8, 8.2): d.tour(['#c43d4e', '#2f6690'][a > 0], 0, 0, 0, [(.7, 0), (.7, .9)], 12); d.tour('#fff6e6', 0, .9, 0, [(.72, 0), (.72, .08)], 12); d.tour('#ffc53d', 0, .1, 0, [(.74, 0), (.74, .1)], 12); d.mur(.8)
def temple(d):
    C = ['#ef476f', '#ff9f1c', '#ffd60a', '#2dc653', '#3a86ff', '#9b5de5', '#ff70a6']
    for i, (x, z, r) in enumerate(((-10.8, -4, 34), (-12, -1, 48), (-12.8, 2.4, 62), (10.8, -4, -34), (12, -1, -48), (12.8, 2.4, -62))): d.vitrail(x, z, r, C[i], 7 - abs(z + 1) * .3)
    for a in (-1, 1): d.colonne(a * 11.6, 5.8, 5.4, '#dcc7a1', .42); d.torche(a * 9.6, 8, 2.2); d.colonne(a * 6.2, 9.8, 2.2, '#dcc7a1', .36); d.boule(C[2 if a < 0 else 5], a * 6.2, 2.75, 9.8, .5, n=12)
    d.bosquet(['tree_oak_fall'], [(-15, 5), (15, 5)], (6, 7), feuille=ROUX)
def terrier(d):
    for a in (-1, 1):
        d.etagere(a * 11.8, -1.4, -a * 34, 'bocaux', 4.4)
        for i in range(4): t = Matrix.Rotation(a * (.5 + i * .12), 4, 'Y'); d.tour('#6b4a33', a * (10.6 + i * .9), -.2, 3.6 + i * .8 - 7 * (i % 2), [(.55, 0), (.34, 2.4), (.18, 4.4), (.03, 5.6)], 7, e=t)
        with d.ici(a * 12.6, 5, -a * 40): d.tour('#7a5a3c', 0, 0, 0, [(2.4, 0), (2.2, 1.2), (1.4, 2.2), (.02, 2.7)], 12, True); d.tour('#6fae5c', 0, .75, 0, [(2.36, .3), (1.5, 1.52), (.02, 2.05)], 12, True); d.plaque('#8a5630', [(math.cos(t * math.tau / 14) * .85, .9 + math.sin(t * math.tau / 14) * .85) for t in range(14)], .3, 0, 0, 2.32); d.boule('#ffc53d', .4, .9, 2.36, .1, n=6); d.mur(2.3)
        d.lampe(a * 6.2, 9.8, 2.2, '#6f4323')
    with d.table(-8.6, 8, 20, 2): [d.tour(c, x, 1.21, 0, [(.18, 0), (.24, .3)], 8) for x, c in ((-.5, '#5cb8ff'), (.4, '#ff9f43'))]
    d.k('mushroom_redGroup', 9.2, 8.4, .9, mur=.5); d.k('mushroom_tanGroup', -10.6, 7, .7)
def village_champignons(d):
    for a in (-1, 1): d.champi(a * 12.2, -2.2, -a * 28, 1.25, ['#c65a3a', '#b0503c'][a > 0]); d.champi(a * 12.4, 4.4, -a * 55, .95, ['#d98a3d', '#c65a3a'][a > 0]); d.k('mushroom_redTall', a * 9.6, 8, 1.8, mur=.4); d.lampe(a * 6.2, 9.8, 2.6, '#6f4323')
    pres(d, ['mushroom_red', 'mushroom_tan', 'mushroom_redGroup', 'grass_leafs'], (.35, .8), 12); d.bosquet(['tree_oak', 'tree_fat'], [(-14.6, 0), (14.6, 0)], (7, 9)); [d.k('path_stone', x, z, .08) for x, z in ((-1.2, 8.4), (1, 9.6), (-.6, 10.8))]
def ville_antique(d):
    for a in (-1, 1):
        for i in range(4): d.colonne(a * (10.6 + i * .75), -4.4 + i * 2.5, 6)
        d.cube('#efe2c8', a * 11.7, 5.95, -.65, 1.5, .8, 9, (0, 0, a * 16.5)); d.k('tree_pineTallA', a * 13.8, 4.6, 7, feuille='#3f6b3a', mur=.6); d.k('statue_columnDamaged', a * 9.8, 7.8, 1.9, mur=.7); d.tour('#c9743f', a * 6.3, 0, 9.8, [(.3, 0), (.66, .7), (.55, 1.2), (.26, 1.45), (.4, 1.7)], 14, True); d.mur(.7, a * 6.3, 9.8)
    d.bosquet(['tree_oak'], [(-14.6, -4), (14.6, -4)], (5, 6.5), feuille='#8fa35b')
def ville(d):
    for a in (-1, 1): d.maison(a * 12.4, -3, -a * 28, ['#e8a87c', '#f1d6a8'][a > 0], '#8f4630', 4.4, 6); d.lampe(a * 6.2, 9.8, 4.2); d.k('tree_oak_fall', a * 14.6, 7, 6, feuille=ROUX, mur=.6)
    with d.ici(12, 4, -70): d.cube('#b3261e', 0, .6, 0, 6, 1.4, 2); d.cube('#fff1d6', 0, 2, 0, 6, .2, 2.02); d.cube('#b3261e', 0, 3.1, 0, 6.2, .35, 2.2); [d.cube('#6f1a14', x, 2.2, 0, .16, .9, 1.9) for x in (-2.9, -1.45, 0, 1.45, 2.9)]; [d.cube('#ffe9a8', x, 2.25, 0, 1.2, .8, 1.7) for x in (-2.17, -.72, .72, 2.17)]; [d.tour('#2b2b33', x, .45, z, [(.45, -.1), (.45, .1)], 12, e=Matrix.Rotation(math.pi / 2, 4, 'X')) for x in (-1.9, 1.9) for z in (-1, 1)]; d.mur(1.5, -1.8); d.mur(1.5); d.mur(1.5, 1.8)
    for i, z in enumerate((3, 6.4)):
        with d.ici(-10.8 - i * .4, z): d.tube('#3d3a45', 0, 0, 0, .08, 1, n=6); d.tube('#f4ead6', 0, 1, 0, .8, .1, n=14); d.tour('#c43d4e', 0, 2.6, 0, [(1.5, 0), (.03, .6)], 8); d.tube('#8a5630', 0, 1, 0, .05, 1.9, n=5); [d.tube('#6f4323', u, 0, 0, .3, .55, n=8) for u in (-1.2, 1.2)]; d.mur(1.2)


if __name__ == '__main__':
    tous = {n.replace('_', '-'): f for n, f in list(globals().items()) if callable(f) and getattr(f, '__code__', None) and f.__code__.co_varnames[:1] == ('d',) and f.__code__.co_argcount == 1 and n not in ('pres',)}
    for n in sys.argv[3:] or sorted(tous): vide(); CACHE.clear(); d = Decor(n); tous[n](d); d.fin()
    f = OUT / f'murs-{sys.argv[3] if len(sys.argv) > 3 else "tout"}.json'; f.write_text(json.dumps(MURS))
