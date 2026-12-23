# Kit de piste du mode aventure, modelise par code (aucun service payant).
# Usage : python3 -m venv bl && bl/bin/pip install bpy   (Python 3.13)
#         bl/bin/python tool/blender/piste_aventure.py <piece> <dossier de sortie>
# Pieces : piste-depart piste-turbo piste-vibreur piste-vibreur-virage piste-vibreur-serre piste-barriere piste-pont-bois piste-pont-pierre piste-tremplin
# Ensuite : node tool/blender/alleger_decors.mjs <dossier de sortie> assets/3d/aventure
# Repere du jeu dans ce fichier : x a droite, y en haut, z = sens de la course ; metres. Piste de 6 m de large, roulage a y = 0.
# Les pieces repetees (planches, pierres...) partagent la meme zone de texture : image plus nette pour le meme poids.
import bpy, bmesh, sys, math, os
import numpy as np
from mathutils import Vector

NOM, OUT = sys.argv[1], sys.argv[2]
TAILLE = 768 if NOM == 'piste-pont-pierre' else 512
RAYON = 9.25 if NOM == 'piste-vibreur-serre' else 12.25; ANGLE = 20            # vibreur de virage : rayon au milieu du vibreur (m), angle (degres)
SAUT_L, SAUT_H, SAUT_P = 3.5, 1.1, 1.0   # tremplin : hauteur = SAUT_H * t^SAUT_P, t de 0 a 1 sur SAUT_L metres
rng = np.random.default_rng(sum(map(ord, NOM)))
U = rng.uniform
protos, poses = [], []             # prototypes (geometrie + couleur + genre) et poses (indice, rotation, position)

def rgb(h):
    g = lambda u: u / 12.92 if u <= .04045 else ((u + .055) / 1.055)**2.4
    return tuple(g(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
def R(axe='y', deg=0):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[axe])
I = np.eye(3)
def proto(v, f, couleur, genre, lisse=40):
    protos.append(dict(v=np.array(v, float), f=f, c=rgb(couleur), g=genre)); return len(protos) - 1
def pose(p, t=(0, 0, 0), r=I): poses.append((p, r, np.array(t, float)))

# ---------- formes de base, allongees selon x
def prisme(profil, L, bout=0.0):
    """profil : points (y, z) dans l'ordre ; bout : retrait des extremites (chanfrein)."""
    n = len(profil); P = np.array(profil, float); c = P.mean(0); v = []
    coupes = [(-L / 2, bout), (-L / 2 + bout, 0), (L / 2 - bout, 0), (L / 2, bout)] if bout else [(-L / 2, 0), (L / 2, 0)]
    for x, b in coupes:
        q = c + (P - c) * (1 - b / max(np.ptp(P, axis=0).min() / 2, b * 1.5))
        v += [(x, y, z) for y, z in q]
    m = len(coupes); f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(m - 1) for i in range(n)]
    return v, f + [tuple(range(n))[::-1], tuple((m - 1) * n + i for i in range(n))]
def planche(L, e, l, c=.02):       # e epaisseur (y), l largeur (z)
    return prisme([(-e / 2, -l / 2), (e / 2 - c, -l / 2), (e / 2, -l / 2 + c), (e / 2, l / 2 - c), (e / 2 - c, l / 2), (-e / 2, l / 2)], L)
def rondin(L, r, n=8, bout=.03, irr=.05):
    return prisme([(r * U(1 - irr, 1 + irr) * math.cos(2 * math.pi * (i + .5) / n), r * U(1 - irr, 1 + irr) * math.sin(2 * math.pi * (i + .5) / n)) for i in range(n)], L, bout)
def pierre(a, b, c, ch=.07, irr=.03):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(a, b, c), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=ch, segments=1, affect='EDGES'); bm.verts.ensure_lookup_table()
    v = [tuple(np.array(q.co) + rng.normal(size=3) * irr * .5) for q in bm.verts]; f = [tuple(w.index for w in g.verts) for g in bm.faces]; bm.free(); return v, f
def entre(p, a, b):                # pose un rondin (selon x) du point a au point b
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a)
    h = np.array([0, 1., 0]) if abs(d[1]) < .95 else np.array([0, 0, 1.]); w = np.cross(d, h); w /= np.linalg.norm(w); u = np.cross(w, d)
    pose(p, (a + b) / 2, np.stack([d, u, w], 1))
def poly(pts, y0, y1):             # polygone (x, z) epaissi en hauteur
    n = len(pts); return [(x, y, z) for y in (y0, y1) for x, z in pts], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
DEBOUT = R('z', 90); LONG = R('y', 90)
BOIS = ['9a6a3f', 'a87647', '8c5f38', 'b48252']; OR = 'e0a83a'; ROUGE = 'c8402f'; CREME = 'f4ead2'; PIERRE = 'b7a988'

# ---------- pieces
def depart():
    for s in (-1, 1):
        for y, a, k in ((.32, 1.25, 0), (.86, 1.0, 1)):
            if s == -1: globals().setdefault('_socle', {})[k] = proto(*pierre(a, .62 if k == 0 else .5, 1.5 if k == 0 else 1.2, .09), PIERRE, 'pierre')
            pose(_socle[k], (s * 4.32, y, 0), I if s < 0 else R('y', 180))
    pot = [proto(*rondin(6.2, .23, 9), BOIS[i], 'bois') for i in (0, 2)]
    for s in (-1, 1):
        for i, z in enumerate((-.32, .32)): pose(pot[i], (s * 4.25, 3.9, z), DEBOUT)
    pou = [proto(*rondin(10.4, .21, 9), BOIS[i], 'bois') for i in (1, 3)]
    pose(pou[0], (0, 5.42, 0)); pose(pou[1], (0, 6.62, 0))
    pose(proto(*planche(7.9, .10, .86, .015), CREME, 'damier'), (0, 6.02, .02), R('x', 90))           # bandeau a damier, vu des deux cotes
    et = proto(*rondin(3.0, .13, 7), BOIS[2], 'bois')
    for s in (-1, 1): entre(et, (s * 5.5, .1, 0), (s * 4.42, 2.9, 0))
    anneau = proto(*prisme([(.30 * math.cos(2 * math.pi * i / 10), .30 * math.sin(2 * math.pi * i / 10)) for i in range(10)], .16, .02), OR, 'metal')
    for s in (-1, 1):
        for z in (-.32, .32): pose(anneau, (s * 4.25, 1.35, z), DEBOUT); pose(anneau, (s * 4.25, 4.9, z), DEBOUT)
    disque = lambda r, e, n=14: prisme([(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)], e, .03)
    cadre = proto(*disque(.50, .50), OR, 'metal')
    for i, c in enumerate(('5cb044', 'ff7a1f', '4fb3d4', 'f2c14e', 'f3a9c9')):                          # terre, feu, eau, vent, air
        x = (i - 2) * 1.62; y = 7.02 - .06 * abs(i - 2)
        pose(cadre, (x, y, 0), LONG); pose(proto(*disque(.38, .60), c, 'email'), (x, y, 0), LONG)
    dalle = proto(*planche(4.0, .16, 3.7, .01), CREME, 'dalle')                                       # sol a damier 8 x 7,4 m, dessus a 3,5 cm
    for x in (-2, 2):
        for z in (-1.85, 1.85): pose(dalle, (x, -.045, z))
def turbo():
    n = 1.3; pose(proto(*poly([(-1.3, -1.12), (-1.12, -1.3), (1.12, -1.3), (1.3, -1.12), (1.3, 1.12), (1.12, 1.3), (-1.12, 1.3), (-1.3, 1.12)], -.05, .025), '8a4a24', 'metal'))
    pose(proto(*poly([(-1.12, -1.04), (-1.04, -1.12), (1.04, -1.12), (1.12, -1.04), (1.12, 1.04), (1.04, 1.12), (-1.04, 1.12), (-1.12, 1.04)], .0, .035), '23405e', 'email'))
    for i, c in enumerate(('ff7a1f', 'ffa62b', 'ffd84a')):
        z = -1.02 + i * .66
        for s in (-1, 1): pose(proto(*poly([(0, z + .37), (0, z + .74), (s * .92, z + .37), (s * .92, z)][::s], .03, .05), c, 'lueur'))
    clou = proto(*prisme([(.07 * math.cos(math.pi * i / 3), .07 * math.sin(math.pi * i / 3)) for i in range(6)], .05, .012), OR, 'metal')
    for x in (-1.2, 1.2):
        for z in (-1.03, 0, 1.03): pose(clou, (x, .025, z), DEBOUT)
def bloc_vibreur(L, courbe=None):
    v, f = prisme([(0, -.25), (.03, -.25), (.07, -.16), (.08, .01), (.068, .17), (.028, .25), (0, .25)], L - .02, .015)
    v = np.array(v) @ R('y', -90).T
    if courbe: a = v[:, 2] / courbe; r = courbe + v[:, 0]; v = np.stack([r * np.cos(a) - courbe, v[:, 1], r * np.sin(a)], 1)
    return v, f
def vibreur(n=8, L=.5, courbe=None):
    P = [proto(*bloc_vibreur(L, courbe), (ROUGE, CREME)[i % 2], 'peinture') for i in range(4)]
    for i in range(n):
        s = (i - (n - 1) / 2) * L
        if courbe is None: pose(P[i % 4], (0, 0, s))
        else: a = math.degrees(s / courbe); r = R('y', -a); pose(P[i % 4], np.array([-courbe, 0, 0]) + r @ np.array([courbe, 0, 0]), r)
def barriere():
    pot = [proto(*rondin(.96, .12, 8), BOIS[i], 'bois') for i in (0, 2)]
    for i, z in enumerate((-1.35, 1.35)): pose(pot[i], (0, .42, z), DEBOUT @ R('x', 40 * i))
    for i, y in enumerate((.34, .70)): pose(proto(*rondin(3.98, .085, 7), BOIS[1 + 2 * i], 'bois'), (.13, y + .0, 0), LONG @ R('z', (-1)**i * .5))
    corde = proto(*prisme([(.145 * math.cos(math.pi * i / 4), .145 * math.sin(math.pi * i / 4)) for i in range(8)], .10, .015), 'd9b878', 'corde')
    for z in (-1.35, 1.35):
        for y in (.34, .70): pose(corde, (.045, y, z), DEBOUT)
    cale = proto(*pierre(.34, .2, .28, .05), PIERRE, 'pierre')
    for z, x, a in ((-1.47, .16, 20), (1.25, -.15, 80), (1.53, .1, 200)): pose(cale, (x, .06, z), R('y', a))
def pont_bois():
    P = [proto(*planche(6.9, .11, .292, .022), BOIS[i % 4], 'bois') for i in range(6)]
    n = 27; L = 8.0
    for i in range(n): pose(P[int(rng.integers(6))] if i > 5 else P[i], (U(-.05, .05), .0, -L / 2 + L * (i + .5) / n), R('y', 180 * int(rng.integers(2))) @ R('y', U(-.35, .35)))
    lon = proto(*rondin(7.9, .20, 8), BOIS[2], 'bois')
    for x in (-2.7, 0, 2.7): pose(lon, (x, -.25, 0), LONG)
    pot = [proto(*rondin(1.45, .13, 8), BOIS[i], 'bois') for i in (0, 2)]
    for s in (-1, 1):
        for i, z in enumerate((-3.6, -1.2, 1.2, 3.6)): pose(pot[i % 2], (s * 3.32, .21, z), DEBOUT @ R('x', 70 * i))
    main = proto(*rondin(7.96, .10, 7), BOIS[3], 'bois'); mil = proto(*rondin(7.9, .07, 6), BOIS[1], 'bois')
    for s in (-1, 1): pose(main, (s * 3.32, .87, 0), LONG); pose(mil, (s * 3.32, .48, 0), LONG)
    corde = proto(*prisme([(.155 * math.cos(math.pi * i / 4), .155 * math.sin(math.pi * i / 4)) for i in range(8)], .12, .015), 'd9b878', 'corde')
    for s in (-1, 1):
        for z in (-3.6, -1.2, 1.2, 3.6): pose(corde, (s * 3.32, .76, z), DEBOUT)
    pieu = proto(*rondin(3.2, .21, 8), BOIS[0], 'bois'); tra = proto(*rondin(6.6, .17, 8), BOIS[2], 'bois'); cx = proto(*rondin(5.4, .10, 6), BOIS[1], 'bois')
    for z in (-2.4, 2.4):
        for x in (-2.7, 2.7): pose(pieu, (x, -1.95, z), DEBOUT)
        pose(tra, (0, -.55, z)); entre(cx, (-2.7, -2.6, z + .18), (2.7, -.75, z + .18)); entre(cx, (2.7, -2.6, z - .18), (-2.7, -.75, z - .18))
def pont_pierre():
    L, l, bas, w, h, n = 8.0, 3.62, -3.4, 2.95, 2.75, 12
    arc = [(-w * math.cos(math.pi * i / n), bas + h * math.sin(math.pi * i / n)) for i in range(n + 1)]
    haut = [-L / 2 + (L) * i / n for i in range(n + 1)]
    v = [(l, y, z) for z, y in arc] + [(l, .05, z) for z in haut] + [(l, bas, -L / 2), (l, bas, L / 2)]; k = n + 1
    f = [(i, i + 1, k + i + 1, k + i) for i in range(n)] + [(2 * k, 0, k), (n, 2 * k + 1, 2 * k - 1)]
    m = proto(v, f, PIERRE, 'mur'); protos[m]['sens'] = (1, 0, 0); pose(m); pose(m, r=R('y', 180))                      # facades
    v = [(x, y, z) for x in (-l, l) for z, y in arc]; m = proto(v, [(i, i + 1, k + i + 1, k + i) for i in range(n)], PIERRE, 'mur'); protos[m]['sens'] = 'bas'; pose(m)
    m = proto([(-l, bas, 0), (l, bas, 0), (l, .05, 0), (-l, .05, 0)], [(0, 1, 2, 3)], PIERRE, 'mur'); protos[m]['sens'] = (0, 0, 1); pose(m, (0, 0, L / 2)); pose(m, (0, 0, -L / 2), R('y', 180))
    v = [(x, .05 + .05 * (1 - (x / 3.1)**2) * (z == 0), z) for z in (-L / 2, 0, L / 2) for x in np.linspace(-3.1, 3.1, 7)]
    m = proto(v, [(j * 7 + i, j * 7 + i + 1, j * 7 + i + 8, j * 7 + i + 7) for j in range(2) for i in range(6)], 'c2b594', 'pave'); protos[m]['sens'] = (0, 1, 0); pose(m)
    clef = [proto(*pierre(.42, .62, .60 * 1.02, .06), c, 'pierre') for c in ('c7b993', 'b7a988', 'ab9c7b')]
    for s in (-1, 1):                                                                                                    # claveaux de l'arche
        for i in range(n):
            a = math.pi * (i + .5) / n; z, y = -w * math.cos(a) * 1.07, bas + h * math.sin(a) * 1.09
            pose(clef[i % 3], (s * (l - .08), y, z), R('x', math.degrees(math.atan2(-math.cos(a) * h, math.sin(a) * w))))
    par = [proto(*pierre(.56, .72, 1.23, .07), c, 'pierre') for c in ('b7a988', 'c2b594', 'a99b7c', 'b3a27e')]
    cou = [proto(*pierre(.68, .17, 1.48, .05), c, 'pierre') for c in ('d0c4a4', 'c7b993')]
    for s in (-1, 1):
        for i in range(6): pose(par[(i + (s > 0)) % 4], (s * 3.36, .38, (L - .5) * ((i + .5) / 6 - .5)), R('y', 180 * (i % 2)))
        for i in range(5): pose(cou[i % 2], (s * 3.38, .81, (L - .5) * ((i + .5) / 5 - .5)))
    pil = [proto(*pierre(.86, 1.35, .86, .1), 'c2b594', 'pierre') for _ in range(2)]
    for s in (-1, 1):
        for z in (-1, 1): pose(pil[s * z > 0], (s * 3.50, .58, z * (L / 2 - .45)), R('y', 180 if s > 0 else 0))
def tremplin():
    H = lambda t: SAUT_H * max(t, 0)**SAUT_P; n = 12; Lp = SAUT_L
    for i in range(n):
        a, b = i / n, (i + 1) / n; ya, yb = H(a), H(b); d = math.hypot(yb - ya, Lp / n)
        pose(proto(*planche(6.0 + U(-.06, .06), .09, d * 1.0, .015), BOIS[i % 4], 'fleche'), (U(-.03, .03), (ya + yb) / 2 - .0 + .0, -Lp / 2 + Lp * (a + b) / 2), R('x', -math.degrees(math.atan2(yb - ya, Lp / n))))
    for s in (-2.7, 0, 2.7):
        lim = proto(*rondin(.95, .10, 6), BOIS[2], 'bois') if s == -2.7 else lim
        for i in range(1, 4): a, b = i / 4, (i + 1) / 4; entre(lim, (s, H(a) - .13, -Lp / 2 + Lp * a), (s, H(b) - .13, -Lp / 2 + Lp * b))
    for t in (.72, .96):
        y = H(t) - .1; pot = proto(*rondin(y + .1, .13, 8), BOIS[0], 'bois')
        for x in (-2.7, 0, 2.7): pose(pot, (x, (y - .1) / 2, -Lp / 2 + Lp * t), DEBOUT)
    y = H(.96); cx = proto(*rondin(2.85, .075, 6), BOIS[3], 'bois'); z = -Lp / 2 + Lp * .96 + .12
    for x in (-2.7, 0): entre(cx, (x, .1, z), (x + 2.7, y - .25, z)); entre(cx, (x + 2.7, .1, z - .26), (x, y - .25, z - .26))
    bord = proto(*rondin(6.1, .10, 8), ROUGE, 'peinture'); pose(bord, (0, SAUT_H - .16, Lp / 2 - .10))
    cale = proto(*pierre(.5, .3, .42, .07), PIERRE, 'pierre')
    for s in (-1, 1):
        for t, a in ((.72, 30), (.96, 140)): pose(cale, (s * 2.95, .1, -Lp / 2 + Lp * t), R('y', a * s))

{'piste-depart': depart, 'piste-turbo': turbo, 'piste-vibreur': vibreur, 'piste-barriere': barriere, 'piste-pont-bois': pont_bois, 'piste-pont-pierre': pont_pierre, 'piste-tremplin': tremplin,
 'piste-vibreur-virage': lambda: vibreur(8, RAYON * math.radians(ANGLE) / 8, RAYON), 'piste-vibreur-serre': lambda: vibreur(6, RAYON * math.radians(ANGLE) / 6, RAYON)}[NOM]()

# ---------- normales vers l'exterieur, coins arrondis lisses
for p in protos:
    bm = bmesh.new(); vs = [bm.verts.new(q) for q in p['v']]
    for q in p['f']: bm.faces.new([vs[i] for i in q])
    bm.verts.index_update()
    if 'sens' not in p: bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    else:
        bm.normal_update()
        for q in bm.faces[:]:
            s = -q.normal.y if p['sens'] == 'bas' else q.normal.dot(Vector(p['sens']))
            if s < 0: q.normal_flip()
    p['f'] = [tuple(w.index for w in q.verts) for q in bm.faces]; bm.free()

# ---------- maillages : A = pose du milieu de chaque prototype (cuite), B = repetitions (font de l'ombre)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'
def actif(*o):
    bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in o]; bpy.context.view_layer.objects.active = o[0]
JB = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)                # repere du jeu -> Blender
A, B = [], []
for i in range(len(protos)):                                            # on cuit la pose du milieu : la plus representative
    q = [k for k in poses if k[0] == i]; A.append(q.pop(len(q) // 2)); B += q
genres = sorted({p['g'] for p in protos}); mats = {g: bpy.data.materials.new(g) for g in genres}
def maillage(nom, liste):
    v, f, c, loc, mi, qui = [], [], [], [], [], []
    for i, r, t in liste:
        p = protos[i]; b = len(v); v += list((p['v'] @ r.T + t) @ JB.T); f += [tuple(b + k for k in q) for q in p['f']]
        c += [(*p['c'], 1)] * len(p['v']); loc += list(p['v'] + (i * 3.7, 0, 0) if p['g'] in ('bois', 'fleche') else p['v']); mi += [genres.index(p['g'])] * len(p['f']); qui += [i] * len(p['f'])
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(q) for q in v], [], f)
    me.attributes.new('coul', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.array(c, np.float32).ravel())
    me.attributes.new('loc', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.array(loc, np.float32).ravel())
    for g in genres: me.materials.append(mats[g])
    me.polygons.foreach_set('material_index', mi); o = bpy.data.objects.new(nom, me); S.collection.objects.link(o)
    actif(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(52 if NOM == 'piste-pont-pierre' else 38)); return o, qui   # 52 : chanfreins des pierres lisses, moins de sommets
oa, qa = maillage(NOM, A); actif(oa)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=.006); bpy.ops.object.mode_set(mode='OBJECT')
if B:
    ob, qb = maillage('rep', B); uva = oa.data.uv_layers[0].data; uvb = ob.data.uv_layers.new(name=oa.data.uv_layers[0].name).data; zone = {}
    for p, i in zip(oa.data.polygons, qa): zone.setdefault(i, []).append([tuple(uva[l].uv) for l in p.loop_indices])
    rang = {}; prec = None
    for p, i in zip(ob.data.polygons, qb):
        k = rang.get(i, 0); rang[i] = k + 1; u = zone[i][k % len(zone[i])]
        for l, w in zip(p.loop_indices, u): uvb[l].uv = w

# ---------- matieres fines, en emission (couleur + lumiere douce cuite)
img = bpy.data.images.new(NOM + '-couleur', TAILLE, TAILLE)
def matiere(m, g):
    m.use_nodes = True; T = m.node_tree; T.nodes.clear(); N = T.nodes.new; K = T.links.new
    def att(n): a = N('ShaderNodeAttribute'); a.attribute_name = n; return a
    base = att('coul').outputs['Color']; loc = att('loc').outputs['Vector']; geo = N('ShaderNodeNewGeometry')
    sep = N('ShaderNodeSeparateXYZ'); K(geo.outputs['Normal'], sep.inputs[0]); P = N('ShaderNodeSeparateXYZ'); K(geo.outputs['Position'], P.inputs[0])
    def ma(op, a, b=0):
        n = N('ShaderNodeMath'); n.operation = op
        for i, z in enumerate((a, b)):
            if isinstance(z, (int, float)): n.inputs[i].default_value = z
            else: K(z, n.inputs[i])
        return n.outputs[0]
    def tex(sc, et=(1, 1, 1), det=5, src=loc):
        t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = det; a = N('ShaderNodeVectorMath'); a.operation = 'MULTIPLY'
        a.inputs[1].default_value = et; K(src, a.inputs[0]); K(a.outputs[0], t.inputs['Vector']); return t.outputs[0]
    def ramp(i, st, dur=False):
        r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = st[0][0], (*st[0][1], 1); e[1].position, e[1].color = st[-1][0], (*st[-1][1], 1)
        for p, c in st[1:-1]: e.new(p).color = (*c, 1)
        K(i, r.inputs[0]); return r.outputs[0]
    def mix(f, a, b, mode='MIX'):
        n = N('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode
        for k, z in ((0, f), (6, a), (7, b)):
            if isinstance(z, tuple): n.inputs[k].default_value = (*z, 1)
            elif isinstance(z, (int, float)): n.inputs[k].default_value = z
            else: K(z, n.inputs[k])
        return n.outputs[2]
    gris = lambda a: (a, a, a)
    if g in ('bois', 'fleche'):
        c = mix(1, base, ramp(tex(9, (.10, 1, 1)), [(.32, (.55, .50, .46)), (.5, gris(1)), (.68, (1.28, 1.24, 1.16))]), 'MULTIPLY')
        c = mix(1, c, ramp(tex(34, (.05, 1, 1), 3), [(.36, gris(.70)), (.52, gris(1.05))]), 'MULTIPLY')
        c = mix(1, c, ramp(tex(.9), [(.3, gris(.82)), (.7, gris(1.15))]), 'MULTIPLY')
        if g == 'fleche':                                               # chevrons peints dans le sens de la course (+z du jeu = -y de Blender)
            d = ma('ADD', ma('MULTIPLY', P.outputs[1], -1), ma('MULTIPLY', ma('ABSOLUTE', P.outputs[0]), .62)); d = ma('FRACT', ma('ADD', ma('DIVIDE', d, 1.45), 10.55))
            k = ma('MULTIPLY', ma('LESS_THAN', d, .42), ma('LESS_THAN', ma('ABSOLUTE', P.outputs[0]), 1.9))
            k = ma('MULTIPLY', k, ramp(tex(7), [(.34, gris(.15)), (.46, gris(1))]))
            c = mix(k, c, mix(ramp(tex(5), [(.3, gris(0)), (.7, gris(1))]), rgb('f08a1c'), rgb('ffc22e')))
            b2 = ma('GREATER_THAN', ma('ABSOLUTE', P.outputs[0]), 2.7); c = mix(ma('MULTIPLY', b2, .88), c, rgb(ROUGE))
    elif g in ('pierre', 'mur', 'pave'):
        src = geo.outputs['Position']; c = mix(1, base, ramp(tex(2.4, src=src), [(.3, (.74, .72, .70)), (.5, gris(1)), (.7, (1.16, 1.14, 1.08))]), 'MULTIPLY')
        c = mix(1, c, ramp(tex(17, src=src), [(.3, gris(.78)), (.7, gris(1.13))]), 'MULTIPLY')
        if g != 'pierre':                                               # appareil de pierres : cellules et joints
            et = (1.0, 1.0, 1.75) if g == 'mur' else (1.7, 1.7, .01); a = N('ShaderNodeVectorMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = et; K(src, a.inputs[0])
            V = []
            for ty in ('DISTANCE_TO_EDGE', 'F1'):
                q = N('ShaderNodeTexVoronoi'); q.feature = ty; q.inputs['Scale'].default_value = 1.45; q.inputs['Randomness'].default_value = .72; K(a.outputs[0], q.inputs['Vector']); V.append(q)
            hsv = N('ShaderNodeSeparateColor'); K(V[1].outputs['Color'], hsv.inputs[0])
            c = mix(1, c, ramp(hsv.outputs[0], [(0, (.74, .73, .74)), (.5, gris(1)), (1, (1.18, 1.13, 1.02))]), 'MULTIPLY')
            c = mix(1, c, ramp(V[0].outputs['Distance'], [(.012, (.40, .36, .32)), (.05, (.92, .92, .92)), (.12, gris(1.04))]), 'MULTIPLY')
        q = ma('ADD', ma('MULTIPLY', sep.outputs[2], .55 if g != 'pave' else 0), ma('MULTIPLY', ma('SUBTRACT', tex(1.3, src=src), .5), 1.7)); q = ma('ADD', q, ma('MULTIPLY', ma('SUBTRACT', tex(9, src=src), .5), .5))
        if g == 'mur': q = ma('ADD', q, ma('MULTIPLY', ma('ADD', P.outputs[2], 2.2), -.13))
        if g == 'pave': q = ma('ADD', q, ma('SUBTRACT', ma('MULTIPLY', ma('ABSOLUTE', P.outputs[0]), .28), .52))
        c = mix(ramp(q, [(.46, gris(0)), (.60, gris(1))]), c, mix(ramp(tex(1.6, src=src), [(.42, gris(0)), (.60, gris(1))]), ramp(tex(12, src=src), [(.32,rgb('3e7039')),(.5,rgb('5f9150')),(.68,rgb('88b56c'))]), ramp(tex(12, src=src), [(.32,rgb('56602f')),(.5,rgb('7d8747')),(.68,rgb('a3a866'))])))
    elif g in ('damier', 'dalle'):
        q = N('ShaderNodeTexChecker'); a = N('ShaderNodeVectorMath'); a.operation = 'MULTIPLY_ADD'; pas = 1 if g == 'dalle' else .3
        a.inputs[1].default_value = (1, 0, 1 / .925 if g == 'dalle' else 1); a.inputs[2].default_value = (30, .5, 30) if g == 'dalle' else (30, .15, 30); K(loc, a.inputs[0]); K(a.outputs[0], q.inputs['Vector']); q.inputs['Scale'].default_value = 1 / pas
        q.inputs['Color1'].default_value = (*rgb('2b2a33'), 1); q.inputs['Color2'].default_value = (*rgb(CREME), 1)
        c = mix(1, q.outputs['Color'], ramp(tex(6), [(.3, gris(.80)), (.7, gris(1.08))]), 'MULTIPLY')
    elif g == 'corde':
        c = mix(1, base, ramp(ma('FRACT', ma('MULTIPLY', ma('ADD', N_x(N, K, loc), ma('MULTIPLY', tex(3), .02)), 32)), [(0, gris(.45)), (.35, gris(1.05)), (.75, gris(1)), (1, gris(.45))]), 'MULTIPLY')
    elif g == 'metal': c = mix(1, base, ramp(tex(5), [(.3, (.68, .62, .58)), (.5, gris(1)), (.72, (1.25, 1.22, 1.15))]), 'MULTIPLY')
    elif g == 'lueur': c = mix(1, base, ramp(tex(3), [(.3, gris(1.0)), (.7, gris(1.2))]), 'MULTIPLY')
    else: c = mix(1, base, ramp(tex(4), [(.3, gris(.84)), (.7, gris(1.1))]), 'MULTIPLY')
    # aretes usees : plus claires la ou la normale arrondie s'ecarte de la vraie
    bv = N('ShaderNodeBevel'); bv.samples = 8; bv.inputs['Radius'].default_value = .035; dt = N('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'
    K(bv.outputs[0], dt.inputs[0]); K(geo.outputs['True Normal'], dt.inputs[1]); us = ma('MULTIPLY', ramp(dt.outputs['Value'], [(.80, gris(1)), (.985, gris(0))]), ramp(tex(8), [(.35, gris(.2)), (.6, gris(1))]))
    if g not in ('mur', 'pave', 'damier', 'dalle', 'lueur'): c = mix(ma('MULTIPLY', us, .42), c, mix(1, c, gris(1.9), 'MULTIPLY') if g != 'peinture' else rgb('b9a789'))
    if g != 'lueur':
        ao = N('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .7; ao.samples = 16
        c = mix(1, c, ramp(ao.outputs['AO'], [(.15, (.34, .30, .30)), (.9, gris(1))]), 'MULTIPLY')
        c = mix(1, c, ramp(ma('ADD', ma('MULTIPLY', sep.outputs[2], .5), .5), [(.1, (.64, .64, .72)), (.9, (1.05, 1.03, .97))]), 'MULTIPLY')
    em = N('ShaderNodeEmission'); K(c, em.inputs[0]); o = N('ShaderNodeOutputMaterial'); K(em.outputs[0], o.inputs[0]); ti = N('ShaderNodeTexImage'); ti.image = img; T.nodes.active = ti
def N_x(N, K, v): s = N('ShaderNodeSeparateXYZ'); K(v, s.inputs[0]); return s.outputs[0]
for g in genres: matiere(mats[g], g)
actif(oa); S.cycles.samples = 24; bpy.ops.object.bake(type='EMIT', margin=5)
img.filepath_raw = f'{OUT}/{NOM}-couleur.png'; img.file_format = 'PNG'; img.save()
if B: actif(oa, ob); bpy.ops.object.join()
if NOM == 'piste-pont-pierre': m = oa.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; actif(oa); bpy.ops.object.modifier_apply(modifier='n')   # grandes faces planes
lo = oa; mt = bpy.data.materials.new(NOM); mt.use_nodes = True; mt.use_backface_culling = True; T = mt.node_tree
b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .85; b.inputs['Metallic'].default_value = 0
tc = T.nodes.new('ShaderNodeTexImage'); tc.image = img; T.links.new(tc.outputs[0], b.inputs['Base Color'])
lo.data.materials.clear(); lo.data.materials.append(mt); lo.data.polygons.foreach_set('material_index', [0] * len(lo.data.polygons))
for n in ('coul', 'loc'): lo.data.attributes.remove(lo.data.attributes[n])
glb = f'{OUT}/{NOM}.glb'; actif(lo)
bpy.ops.export_scene.gltf(filepath=glb, use_selection=True, export_yup=True, export_image_format='WEBP', export_image_quality=62 if TAILLE == 512 else 28,
                          export_cameras=False, export_lights=False, export_animations=False)
lo.data.calc_loop_triangles(); co = np.array([q.co for q in lo.data.vertices]) @ JB
print('INFO', NOM, 'tri', len(lo.data.loop_triangles), 'x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f' % tuple(np.stack([co.min(0), co.max(0)], 1).ravel()), 'ko %.0f' % (os.path.getsize(glb) / 1024))
if NOM == 'piste-depart':
    k = (np.abs(co[:, 0]) < 3.5) & (co[:, 1] > .04) & (co[:, 1] < 5); print('INFO  sommets dans le passage 7 x 5 :', int(k.sum()), '| bas de poutre %.2f' % co[(np.abs(co[:, 0]) > 5) & (co[:, 1] > 4), 1].min(), '| bord interieur %.2f' % np.abs(co[(co[:, 1] > .1) & (co[:, 1] < 5), 0]).min())
if 'pont' in NOM:
    k = (co[:, 1] > .15); print('INFO  largeur libre entre parapets : %.2f' % (2 * np.abs(co[k, 0]).min()), '| roulage y max %.2f' % co[np.abs(co[:, 0]) < 2.9, 1].max())

# ---------- vues depuis le GLB relu, avec un repere rouge de 1,7 m
bpy.data.objects.remove(lo); bpy.ops.import_scene.gltf(filepath=glb); t = np.ptp(co, axis=0); pont = 'pont' in NOM
bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 0, -3.3 if pont else -.002)); g = bpy.context.object; gm = bpy.data.materials.new('sol'); gm.use_nodes = True
next(n for n in gm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (*rgb('5b9aa8' if pont else 'a08a68'), 1); g.data.materials.append(gm)
X = {'piste-depart': (1.5, 0), 'piste-tremplin': (3.2, 0), 'piste-turbo': (2, 0)}.get(NOM, (1.2, 0) if not pont else (1.5, 1))
bpy.ops.mesh.primitive_cylinder_add(radius=.25, depth=1.7, location=(*X, .85 + (.08 if pont else 0))); r = bpy.context.object
rm = bpy.data.materials.new('r'); rm.use_nodes = True; next(n for n in rm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (.8, .05, .03, 1); r.data.materials.append(rm)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; fd = w.node_tree.nodes['Background']; fd.inputs[0].default_value = (.55, .68, .9, 1); fd.inputs[1].default_value = .8
su = bpy.data.lights.new('s', 'SUN'); su.energy = 3.2; su.color = (1, .86, .68); su.angle = .05; so = bpy.data.objects.new('s', su); so.rotation_euler = (math.radians(50), 0, math.radians(-35)); S.collection.objects.link(so)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.lens = 50
S.view_settings.view_transform = 'AgX'; S.cycles.samples = 16; S.cycles.use_denoising = False; S.render.resolution_x = 640; S.render.resolution_y = 480
D = max(t[0], t[2], t[1] * 1.33, 2.6) * 1.75; cy = (co[:, 1].min() + co[:, 1].max()) / 2
for i, (a, e) in enumerate(((-28, .30), (55, .45), (180, .22))):
    a = math.radians(a); cam.location = (D * math.sin(a), -D * math.cos(a), cy + D * e)
    cam.rotation_euler = (Vector((0, 0, cy)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); S.render.filepath = f'{OUT}/{NOM}-vue{i + 1}.png'; bpy.ops.render.render(write_still=True)
