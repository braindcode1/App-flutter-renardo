# Grands decors du mode aventure : dessous d'iles flottantes (Air) et volcan (Feu), modelises par code (aucun service payant).
# Usage : python3 -m venv bl && bl/bin/pip install bpy scikit-image   (Python 3.13)
#         bl/bin/python tool/blender/mondes_aventure.py <ile-1|ile-2|ile-3|volcan> <dossier de sortie>
# Ensuite : node tool/blender/alleger_decors.mjs <dossier de sortie> assets/3d/aventure
# Deuxieme matiere : « cristal » (iles, meme texture) ou « lave » (volcan, texture a part qui se repete : la faire defiler en V).
import bpy, sys, math, os
import numpy as np
from skimage.measure import marching_cubes
from mathutils import Vector
from mathutils.bvhtree import BVHTree

NOM, OUT = sys.argv[1], sys.argv[2]
ILE = NOM.startswith('ile')
# graine, rayon (m), hauteur (m), triangles de roche, taille de texture
graine, RAY, HAUT, TRI, TAILLE = {'ile-1': (4, 10, 13, 2200, 832), 'ile-2': (15, 7, 10, 1700, 640), 'ile-3': (27, 4, 6, 1000, 512), 'volcan': (8, 31, 46, 4600, 1024)}[NOM]
rng = np.random.default_rng(graine); U = rng.uniform
perm = rng.permutation(256); grads = rng.normal(size=(256, 3)); grads /= np.linalg.norm(grads, axis=1)[:, None]
def bruit(x, y, z):
    x, y, z = np.broadcast_arrays(x, y, z); xi, yi, zi = (np.floor(a).astype(int) for a in (x, y, z)); xf, yf, zf = x - xi, y - yi, z - zi
    f = lambda t: t * t * t * (t * (t * 6 - 15) + 10); u, v, w = f(xf), f(yf), f(zf); r = 0
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1):
                g = grads[perm[(perm[(perm[(xi + i) & 255] + yi + j) & 255] + zi + k) & 255]]
                r = r + (g[..., 0] * (xf - i) + g[..., 1] * (yf - j) + g[..., 2] * (zf - k)) * (u if i else 1 - u) * (v if j else 1 - v) * (w if k else 1 - w)
    return r * 1.5
def fractal(x, y, z, o): return sum(bruit(x * 2**i + 7 * i, y * 2**i, z * 2**i) / 2**i for i in range(o))
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def rgb(h):
    g = lambda u: u / 12.92 if u <= .04045 else ((u + .055) / 1.055)**2.4
    return tuple(g(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'
def actif(*o): bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in o]; bpy.context.view_layer.objects.active = o[0]
def objet(nom, v, f, lisse=True):
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(map(float, q)) for q in v], [], [tuple(map(int, q)) for q in f]); o = bpy.data.objects.new(nom, me); S.collection.objects.link(o)
    actif(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    me.polygons.foreach_set('use_smooth', [lisse] * len(me.polygons)); return o

# ---------- la roche
lave = []; chaud = None
if ILE:
    E = RAY / 10; pas = .11                                            # sculpte a l'echelle d'un rayon de 10 m, puis reduit
    R, H = 10.0, HAUT / E
    ax = [np.arange(-R - 1.2, R + 1.2, pas)] * 2 + [np.arange(-H - .8, .2, pas)]
    X, Y, Z = (a.astype(np.float32) for a in np.meshgrid(*ax, indexing='ij')); D = np.full(X.shape, 9., np.float32)
    def pointe(cx, cy, r, h, n):                                      # cone taille a facettes, pointe en bas
        x, y, t = X - cx * (1 + .25 * Z / H), Y - cy * (1 + .25 * Z / H), np.clip(-Z / h, 0, 1.3); d = None; a0 = U(0, 6)
        for i in range(n):
            a = a0 + 2 * math.pi * (i + U(-.25, .25)) / n; q = (x * math.cos(a) + y * math.sin(a)) / U(.88, 1.06); d = q if d is None else smax(d, q, .25)
        return (d - r * np.sign(1 - t) * np.abs(1 - t)**.72) * .8
    D = smin(D, pointe(U(-.6, .6), U(-.6, .6), R * .60, H * .98, 7), .5)
    for i in range(6): a = 2 * math.pi * (i + U(-.2, .2)) / 6; D = smin(D, pointe(R * .47 * math.cos(a), R * .47 * math.sin(a), R * U(.30, .40), H * U(.42, .74), 6), .45)
    for i in range(11): a = 2 * math.pi * (i + U(-.2, .2)) / 11; D = smin(D, pointe(R * .72 * math.cos(a), R * .72 * math.sin(a), R * U(.24, .29), H * U(.17, .36), 5), .35)
    g = np.sqrt(sum(q * q for q in np.gradient(D, pas))); D = D / np.clip(g, .3, None)
    st = 1.5; w = Z + .12 * X + st * (.9 * bruit(X * .3, Y * .3, Z * .1) + .7 * bruit(X * .05 + 3, Y * .05, Z * .4)); f = w / st; f -= np.floor(f)
    D -= .34 * (np.where(f < .8, 1 - f / .8, (f - .8) / .2) - .5) * np.clip(.5 + 1.8 * bruit(X * .28 + 9, Y * .28, Z * .28), 0, 1.2)
    D -= .30 * fractal(X * .45, Y * .45, Z * .45, 3) + .06 * fractal(X * 2, Y * 2, Z * 2, 3)
    D = np.maximum(D, np.sqrt(X * X + Y * Y) - R * 1.02); D = np.maximum(D, Z + .3 / E)      # ne depasse pas du sol, s'arrete a -0,3 m
    D[[0, -1]] = 1; D[:, [0, -1]] = 1; D[:, :, [0, -1]] = 1
    v, f, _, _ = marching_cubes(D, 0, spacing=(pas,) * 3); v = (v + np.array([a[0] for a in ax])) * E; del X, Y, Z, D, g, w
else:
    nr, na = 300, 760; rc = 6.5; F = 46.0                              # rayon du cratere, hauteur du bord
    r = np.concatenate([np.linspace(.01, rc, 50), rc + (RAY + 1 - rc) * np.linspace(0, 1, nr - 49)[1:]**1.15]); a = 2 * math.pi * np.arange(na) / na
    Rr, A = np.meshgrid(r, a, indexing='ij'); X, Y = Rr * np.cos(A), Rr * np.sin(A)
    s = np.clip((Rr - rc) / (RAY - rc), 0, 1.05); k = 1.55
    h = F * (np.exp(-k * s) - math.exp(-k)) / (1 - math.exp(-k))
    dedans = Rr < rc; h = np.where(dedans, F - 9.5 * (1 - (Rr / rc)**3), h)
    cx, cy = np.cos(A), np.sin(A); pli = 1 - np.abs(bruit(cx * 3.1, cy * 3.1, s * .8)) * 2.4; pli2 = 1 - np.abs(bruit(cx * 7 + 4, cy * 7, s * 1.6)) * 2.4
    force = np.clip(s * 2.6, 0, 1) * np.clip((1.05 - s) * 3, 0, 1); h += force * (3.0 * (pli - .5) + 1.3 * (pli2 - .5))
    h += np.where(dedans, 0, 1) * 1.0 * fractal(X * .12, Y * .12, h * .12, 4) + .9 * bruit(cx * 2.2, cy * 2.2, 7) * np.exp(-((Rr - rc) / 3.5)**2) * 2.6
    palier = h / 5.2 + .6 * bruit(cx * 2, cy * 2, s * 2); palier -= np.floor(palier); h += force * .9 * (np.where(palier < .75, palier / .75, (1 - palier) / .25) - .5)
    chaud = np.where(dedans, np.clip(1.1 - (h - (F - 9.5)) / 8, 0, 1), 0.)
    # coulees de lave vers l'avant (+Z du jeu = -Y ici) : (angle, longueur, largeur)
    for a0, s1, l0 in ((-92, .98, 1.5), (-128, .66, 1.05), (-58, .80, 1.2), (-160, .42, .8), (-22, .50, .9)):
        rr = np.linspace(rc * .55, rc + (RAY - rc) * s1, 34); ss = np.clip((rr - rc) / (RAY - rc), 0, 1)
        ang = math.radians(a0) + .22 * bruit(ss * 2.6, a0 * .37, .5) * np.clip(ss * 4, 0, 1); lar = l0 * (.75 + .75 * ss) * np.clip((s1 * 1.0 - ss) / .10 + .25, .25, 1)
        angr = np.interp(Rr, rr, ang); larr = np.interp(Rr, rr, lar); d = np.abs((A - angr + math.pi) % (2 * math.pi) - math.pi) * Rr; ici = (Rr > rr[0]) & (Rr < rr[-1] + 1)
        h -= np.where(ici, 1.5 * np.exp(-(d / (larr * 1.15))**2) * np.clip((Rr - rc * .8) / 1.5, 0, 1), 0); h -= np.where(ici, 2.6 * np.exp(-(d / (larr * 2.6))**2) * np.exp(-((Rr - rc) / 2.0)**2), 0)
        chaud = np.maximum(chaud, np.where(ici, np.exp(-(d / (larr * 1.7))**2), 0)); lave.append((rr, ang, lar))
    niveau = F - 6.2                                                  # lac de lave
    h = np.where(Rr > RAY, -1.5, h); idx = np.arange(nr * na).reshape(nr, na); J = np.roll(idx, -1, 1)
    q = np.stack([idx[:-1], idx[1:], J[1:], J[:-1]], -1).reshape(-1, 4); f = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); v = np.stack([X, Y, h], -1).reshape(-1, 3)
hi = objet('hi', v, f)
if ILE:
    actif(hi); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
    P = sorted((o for o in S.objects if o.type == 'MESH'), key=lambda o: -len(o.data.vertices)); hi = P[0]; [bpy.data.objects.remove(o) for o in P[1:]]
if chaud is not None: hi.data.attributes.new('chaud', 'FLOAT', 'POINT').data.foreach_set('value', chaud.astype(np.float32).ravel())
arbre = BVHTree.FromPolygons([q.co.copy() for q in hi.data.vertices], [p.vertices[:] for p in hi.data.polygons])
lo = hi.copy(); lo.data = hi.data.copy(); lo.name = lo.data.name = NOM; S.collection.objects.link(lo); actif(lo)
lo.data.calc_loop_triangles(); m = lo.modifiers.new('d', 'DECIMATE'); m.ratio = TRI / len(lo.data.loop_triangles); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
if ILE:
    for q in lo.data.vertices:
        if q.co.z > -.33: q.co.z = -.3

# ---------- racines, cristaux, lave
racines = cristaux = coulee = None
if ILE:
    E = RAY / 10; V, Fa = [], []
    def surface(a, z):                                                # point de la roche vu de l'exterieur
        d = Vector((math.cos(a), math.sin(a), 0)); hit, n, _, _ = arbre.ray_cast(d * 40 + Vector((0, 0, z)), -d); return hit, n, d
    for i in range(9 if RAY > 5 else 6):                              # racines : longent la roche puis pendent
        a = 2 * math.pi * (i + U(-.3, .3)) / (9 if RAY > 5 else 6); L = HAUT * U(.26, .5); r0 = U(.16, .24) * E**.6; n = 8; pts = []; rmin = None
        for j in range(n):
            t = j / (n - 1); hit, _, d = surface(a + .10 * math.sin(3 * t + i), -.45 - L * t); rad = (hit.xy.length if hit else 0) + r0 * .55
            rad = max(rad, (rmin or 0) - (1.5 if t < .7 else .5) * E); rmin = rad if j else rad; pts.append(d * (rad + .12 * E * math.sin(5 * t + i)) + Vector((0, 0, -.45 - L * t)))
        for j, p in enumerate(pts):
            t = j / (n - 1); T = (pts[min(j + 1, n - 1)] - pts[max(j - 1, 0)]).normalized(); e1 = T.cross(Vector((0, 1, 0)) if abs(T.y) < .8 else Vector((1, 0, 0))).normalized(); e2 = T.cross(e1); b = len(V) if j == 0 else b
            V += [p + (e1 * math.cos(2 * math.pi * k / 5) + e2 * math.sin(2 * math.pi * k / 5)) * r0 * (1 - .82 * t) for k in range(5)]
            if j: Fa += [(b + (j - 1) * 5 + k, b + (j - 1) * 5 + (k + 1) % 5, b + j * 5 + (k + 1) % 5, b + j * 5 + k) for k in range(5)]
        Fa.append(tuple(b + (n - 1) * 5 + k for k in range(5)))
    racines = objet('racines', V, Fa)
    cristaux = []
    for c in range(3):                                                # rose, turquoise, or
        V, Fa = [], []
        for g_ in range(3 if RAY > 5 else 2):
            a = 2 * math.pi * (g_ * 3 + c + U(-.25, .25)) / (9 if RAY > 5 else 6) + .35; hit, n, d = surface(a, -HAUT * U(.10, .42))
            if hit is None: continue
            ba = (n + d * .5 + Vector((0, 0, -.25))).normalized()
            for k in range(4):
                di = (ba + Vector(rng.normal(size=3)) * (.38 if k else .08)).normalized(); lo_ = (1.9 if k == 0 else U(.8, 1.4)) * E**.7; ra = lo_ * U(.15, .20)
                e1 = di.cross(Vector((0, 0, 1))).normalized(); e2 = di.cross(e1); p = hit - di * .25 * lo_ + (e1 * U(-.35, .35) + e2 * U(-.35, .35)) * (E**.7 if k else 0); b = len(V)
                for t, q in ((0, .8), (.72, 1)): V += [p + di * lo_ * 1.2 * t + (e1 * math.cos(math.pi * j / 3) + e2 * math.sin(math.pi * j / 3)) * ra * q for j in range(6)]
                V.append(p + di * lo_ * 1.2); Fa += [(b + j, b + (j + 1) % 6, b + 6 + (j + 1) % 6, b + 6 + j) for j in range(6)] + [(b + 6 + j, b + 6 + (j + 1) % 6, b + 12) for j in range(6)]
        cristaux.append(objet(f'cristal{c}', V, Fa, False))
else:
    V, Fa, UVs = [], [], []; sol = lambda x, y: arbre.ray_cast(Vector((x, y, 90)), Vector((0, 0, -1)))[0].z
    for rr, ang, lar in lave:                                         # rubans poses dans les coulees ; V suit le courant
        b = len(V); lg = 0; prec = None
        for j, (q, an, la) in enumerate(zip(rr, ang, lar)):
            c = Vector((q * math.cos(an), q * math.sin(an), 0)); tg = Vector((-math.sin(an), math.cos(an), 0)); hs = [sol(*(c + tg * la * u).xy) for u in (-.95, -.5, 0, .5, .95)]
            zc = max(hs[2], (hs[1] + hs[3]) / 2) + .42; zc = max(zc, niveau) if q < rc else zc; p = c + Vector((0, 0, zc)); lg += (p - prec).length if prec else 0; prec = p
            for u, z in ((-1.15, min(zc - .5, hs[0] - .15)), (-.5, zc - .06), (.5, zc - .06), (1.15, min(zc - .5, hs[4] - .15))): V.append(c + tg * la * u + Vector((0, 0, z))); UVs.append((.5 + u / 2.3 * la / 5, -lg / 13))
            if j: Fa += [(b + (j - 1) * 4 + k, b + (j - 1) * 4 + k + 1, b + j * 4 + k + 1, b + j * 4 + k) for k in range(3)]
    b = len(V); V.append(Vector((0, 0, niveau + .05))); UVs.append((0, 0))
    for k in range(18): an = 2 * math.pi * k / 18; V.append(Vector((math.cos(an) * rc * .96, math.sin(an) * rc * .96, niveau + .05))); UVs.append((math.cos(an) * .9, math.sin(an) * .9)); Fa.append((b, b + 1 + k, b + 1 + (k + 1) % 18))
    coulee = objet('lave', V, Fa); co = coulee.data
    if sum(p.normal.z for p in co.polygons) < 0: co.flip_normals()
    for p in co.polygons:
        if p.normal.z < 0: p.flip()
    co.update(); uv = co.uv_layers.new(name='UVMap').data
    for l in co.loops: uv[l.index].uv = UVs[l.vertex_index]

# ---------- matieres fines, en emission (couleur + lumiere douce cuite)
def matiere(nom, genre, teinte=None):
    mat = bpy.data.materials.new(nom); mat.use_nodes = True; T = mat.node_tree; T.nodes.clear(); N = T.nodes.new; K = T.links.new
    geo = N('ShaderNodeNewGeometry'); sep = N('ShaderNodeSeparateXYZ'); K(geo.outputs['Normal'], sep.inputs[0]); pos = N('ShaderNodeSeparateXYZ'); K(geo.outputs['Position'], pos.inputs[0])
    def tex(sc, det=6, rough=.6, et=(1, 1, 1)):
        t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = det; t.inputs['Roughness'].default_value = rough
        a = N('ShaderNodeVectorMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = et; a.inputs[2].default_value = (graine * 3.7,) * 3; K(geo.outputs['Position'], a.inputs[0]); K(a.outputs[0], t.inputs['Vector']); return t.outputs[0]
    def ramp(i, st):
        r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = st[0][0], (*st[0][1], 1); e[1].position, e[1].color = st[-1][0], (*st[-1][1], 1)
        for p, c in st[1:-1]: e.new(p).color = (*c, 1)
        K(i, r.inputs[0]); return r.outputs[0]
    def ma(op, a, b=0):
        n = N('ShaderNodeMath'); n.operation = op
        for i, z in enumerate((a, b)):
            if isinstance(z, (int, float)): n.inputs[i].default_value = z
            else: K(z, n.inputs[i])
        return n.outputs[0]
    def mix(f, a, b, mode='MIX'):
        n = N('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode
        for k, z in ((0, f), (6, a), (7, b)):
            if isinstance(z, tuple): n.inputs[k].default_value = (*z, 1)
            elif isinstance(z, (int, float)): n.inputs[k].default_value = z
            else: K(z, n.inputs[k])
        return n.outputs[2]
    gris = lambda a: (a, a, a); e = 1 / max(RAY / 10, .5)
    if genre == 'ile':
        c = ramp(tex(.55 * e), [(.3, rgb('a3957a')), (.5, rgb('cabd9e')), (.7, rgb('e2d7bb'))])
        c = mix(1, c, ramp(tex(.9 * e, 4, .55, (.2, .2, 1.6)), [(.36, (.70, .66, .64)), (.5, gris(1)), (.66, (1.10, 1.05, .97))]), 'MULTIPLY'); c = mix(1, c, ramp(tex(8 * e, 4), [(.3, gris(.78)), (.7, (1.12, 1.1, 1.06))]), 'MULTIPLY')
        v1 = ramp(tex(5 * e, 6, .7), [(.32, rgb('3e7039')), (.5, rgb('5f9150')), (.68, rgb('88b56c'))]); v2 = ramp(tex(5 * e, 6, .7), [(.32, rgb('56602f')), (.5, rgb('7d8747')), (.68, rgb('a3a866'))])
        bord = ma('ADD', ma('DIVIDE', pos.outputs[2], 1.7 / e), ma('MULTIPLY', ma('SUBTRACT', tex(1.0 * e, 4, .6, (1, 1, .25)), .5), 3.2))                    # herbe qui retombe du bord
        q = ma('MAXIMUM', ma('ADD', bord, 1.35), ma('ADD', sep.outputs[2], ma('MULTIPLY', ma('SUBTRACT', tex(1.2 * e), .5), 1.2))); c = mix(ramp(q, [(.46, gris(0)), (.60, gris(1))]), c, mix(ramp(tex(.5 * e, 3), [(.42, gris(0)), (.6, gris(1))]), v1, v2))
    elif genre == 'volcan':
        c = ramp(tex(.16), [(.3, rgb('4a2c28')), (.48, rgb('7a4032')), (.62, rgb('9c4a30')), (.74, rgb('b0653f'))]); c = mix(1, c, ramp(tex(.20, 4, .55, (.25, .25, 2.2)), [(.36, (.62, .58, .60)), (.5, gris(1)), (.66, (1.16, 1.06, .96))]), 'MULTIPLY')
        c = mix(1, c, ramp(tex(1.7, 5), [(.3, gris(.70)), (.7, (1.18, 1.14, 1.08))]), 'MULTIPLY')
        cendre = ma('ADD', ma('DIVIDE', pos.outputs[2], 46), ma('MULTIPLY', ma('SUBTRACT', tex(.22), .5), .5)); c = mix(ma('MULTIPLY', ramp(cendre, [(.62, gris(0)), (.92, gris(1))]), .75), c, mix(ramp(tex(.8), [(.35, gris(0)), (.65, gris(1))]), rgb('3b3133'), rgb('6b5a56')))
        at = N('ShaderNodeAttribute'); at.attribute_name = 'chaud'; c = mix(ma('MULTIPLY', at.outputs['Fac'], .0), c, c); chaleur = at.outputs['Fac']
    elif genre == 'racine': c = mix(1, ramp(tex(3 * e, 5, .6, (1, 1, .3)), [(.3, rgb('4d3423')), (.5, rgb('75512f')), (.7, rgb('9a7146'))]), ramp(tex(12 * e, 3), [(.35, gris(.75)), (.65, gris(1.1))]), 'MULTIPLY')
    else:
        fr = N('ShaderNodeVectorMath'); fr.operation = 'DOT_PRODUCT'; K(geo.outputs['True Normal'], fr.inputs[0]); fr.inputs[1].default_value = (.45, -.55, .70)
        c = mix(ramp(ma('ADD', ma('MULTIPLY', fr.outputs['Value'], .5), .5), [(.1, gris(0)), (.9, gris(1))]), tuple(a * .62 for a in rgb(teinte)), tuple(min(1, a * 1.05 + .16) for a in rgb(teinte))); c = mix(1, c, ramp(tex(4 * e, 2), [(.35, gris(.88)), (.65, gris(1.12))]), 'MULTIPLY')
    if genre != 'cristal':
        ao = N('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = RAY * .13; ao.samples = 16; c = mix(1, c, ramp(ao.outputs['AO'], [(.2, (.34, .31, .33)), (.92, gris(1))]), 'MULTIPLY')
        c = mix(1, c, ramp(ma('ADD', ma('MULTIPLY', sep.outputs[2], .5), .5), [(.0, (.74, .72, .80) if ILE else (.6, .6, .66)), (.9, (1.05, 1.03, .97))]), 'MULTIPLY')
    if genre == 'volcan': c = mix(ma('MULTIPLY', ma('POWER', chaleur, 3), .62), c, rgb('ff6a1c')); c = mix(ma('MULTIPLY', chaleur, .12), c, rgb('c8371a'))
    em = N('ShaderNodeEmission'); K(c, em.inputs[0]); o = N('ShaderNodeOutputMaterial'); K(em.outputs[0], o.inputs[0]); return mat
def habiller(o, m): o.data.materials.clear(); o.data.materials.append(m)
bas = [lo]; hauts = [hi]
def double(o):                                                       # la meme forme sert de fine et de legere
    d = o.copy(); d.data = o.data.copy(); S.collection.objects.link(d); return d
habiller(hi, matiere('f', 'ile' if ILE else 'volcan'))
def finale(nom):
    mt = bpy.data.materials.new(nom); mt.use_nodes = True; mt.use_backface_culling = True; b = next(n for n in mt.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .35 if nom == 'cristal' else .92; b.inputs['Metallic'].default_value = 0
    t = mt.node_tree.nodes.new('ShaderNodeTexImage'); t.name = 'cible'; return mt, b, t
ic = bpy.data.images.new(NOM + '-couleur', TAILLE, TAILLE); inn = bpy.data.images.new(NOM + '-normale', 512, 512); inn.colorspace_settings.name = 'Non-Color'
FM = [finale(NOM)]; habiller(lo, FM[0][0])
if ILE:
    FM.append(finale('cristal'))
    d = double(racines); habiller(d, FM[0][0]); bas.append(d); habiller(racines, matiere('r', 'racine')); hauts.append(racines)
    for o, c in zip(cristaux, ('f59ac4', '58d6cf', 'f6c95a')): d = double(o); habiller(d, FM[1][0]); bas.append(d); habiller(o, matiere('c' + c, 'cristal', c)); hauts.append(o)
actif(*bas)
if len(bas) > 1: bpy.ops.object.join()
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT'); lo.data.uv_layers[0].name = 'UVMap'
def cible(im):
    for mt, _, t in FM: t.image = im; mt.node_tree.nodes.active = t
actif(lo, *hauts); kw = dict(use_selected_to_active=True, cage_extrusion=.028 * RAY, max_ray_distance=.07 * RAY, margin=6)
cible(ic); S.cycles.samples = 12; bpy.ops.object.bake(type='EMIT', **kw); cible(inn); S.cycles.samples = 4; bpy.ops.object.bake(type='NORMAL', **kw)
for i in (ic, inn): i.filepath_raw = f'{OUT}/{i.name}.png'; i.file_format = 'PNG'; i.save()
for mt, b, t in FM:
    T = mt.node_tree; t.image = ic; T.links.new(t.outputs[0], b.inputs['Base Color'])
    if mt.name != 'cristal': tn = T.nodes.new('ShaderNodeTexImage'); tn.image = inn; nm = T.nodes.new('ShaderNodeNormalMap'); T.links.new(tn.outputs[0], nm.inputs['Color']); T.links.new(nm.outputs[0], b.inputs['Normal'])
if coulee:                                                            # texture de lave : se repete dans les deux sens
    n = 256; g = np.arange(n) / n; Ut, Vt = np.meshgrid(g, g); tour = lambda fu, fv, z: bruit(np.cos(2 * math.pi * Ut) * fu + z, np.sin(2 * math.pi * Ut) * fu + np.cos(2 * math.pi * Vt) * fv, np.sin(2 * math.pi * Vt) * fv + z)
    a = tour(1.1, .8, 2) + .4 * tour(2.4, 1.7, 9) + .15 * tour(5, 4, 5); vei = np.clip(1 - np.abs(a) * 2.2, 0, 1); b2 = np.clip(.5 + .9 * tour(1.1, .9, 14), 0, 1); q = np.clip(.10 + .72 * vei**1.8 + .34 * b2, 0, 1)
    pal = np.array([[0, .30, .05, .04], [.3, .72, .14, .05], [.55, 1, .40, .08], [.8, 1, .70, .20], [1, 1, .93, .60]]); px = np.stack([np.interp(q, pal[:, 0], pal[:, k]) for k in (1, 2, 3)] + [np.ones_like(q)], -1)
    il = bpy.data.images.new('volcan-lave', n, n); il.pixels.foreach_set(px.astype(np.float32).ravel()); il.filepath_raw = f'{OUT}/volcan-lave.png'; il.file_format = 'PNG'; il.save()
    ml, b, t = finale('lave'); t.image = il; T = ml.node_tree; T.links.new(t.outputs[0], b.inputs['Base Color']); T.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1; habiller(coulee, ml); actif(lo, coulee); bpy.ops.object.join()
[bpy.data.objects.remove(o) for o in hauts]
for n in [a.name for a in lo.data.attributes if a.name == 'chaud']: lo.data.attributes.remove(lo.data.attributes[n])
actif(lo); glb = f'{OUT}/{NOM}.glb'
bpy.ops.export_scene.gltf(filepath=glb, use_selection=True, export_yup=True, export_image_format='WEBP', export_image_quality=28, export_cameras=False, export_lights=False, export_animations=False)
lo.data.calc_loop_triangles(); co = np.array([q.co for q in lo.data.vertices]); mi = [t.material_index for t in lo.data.loop_triangles]
print('INFO', NOM, 'tri', len(mi), {m.name: mi.count(i) for i, m in enumerate(lo.data.materials)}, 'x %.1f..%.1f z %.1f..%.1f y %.2f..%.2f' % (co[:, 0].min(), co[:, 0].max(), -co[:, 1].max(), -co[:, 1].min(), co[:, 2].min(), co[:, 2].max()), 'ko %.0f' % (os.path.getsize(glb) / 1024))

# ---------- vues depuis le GLB relu
bpy.data.objects.remove(lo); bpy.ops.import_scene.gltf(filepath=glb)
def uni(c): m = bpy.data.materials.new('u'); m.use_nodes = True; next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (*c, 1); return m
if ILE: bpy.ops.mesh.primitive_cylinder_add(radius=RAY, depth=.32, vertices=64, location=(0, 0, -.16)); habiller(bpy.context.object, uni(rgb('6f9a4c')))
else: bpy.ops.mesh.primitive_plane_add(size=900); habiller(bpy.context.object, uni(rgb('7a5a48')))
bpy.ops.mesh.primitive_cylinder_add(radius=.25, depth=1.7, location=(0, -RAY * (.6 if ILE else 1.05), .85)); habiller(bpy.context.object, uni((.8, .05, .03)))
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; fd = w.node_tree.nodes['Background']; fd.inputs[0].default_value = (.55, .68, .9, 1); fd.inputs[1].default_value = .9
su = bpy.data.lights.new('s', 'SUN'); su.energy = 3.2; su.color = (1, .86, .68); su.angle = .05; so = bpy.data.objects.new('s', su); so.rotation_euler = (math.radians(58), 0, math.radians(-35)); S.collection.objects.link(so)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.lens = 50; cam.data.clip_end = 2000
S.view_settings.view_transform = 'AgX'; S.cycles.samples = 16; S.cycles.use_denoising = False; S.render.resolution_x = 640; S.render.resolution_y = 480; cz = -HAUT * .45 if ILE else HAUT * .42; Dc = max(2 * RAY, HAUT * 1.33) * 1.75
for i, (a, e) in enumerate(((-15, .10), (75, -.22 if ILE else .12), (200, .02)) if ILE else ((0, .0), (40, .12), (0, .75))):
    a = math.radians(a); cam.location = (Dc * math.sin(a), -Dc * math.cos(a), cz + Dc * e); cam.rotation_euler = (Vector((0, 0, cz)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); S.render.filepath = f'{OUT}/{NOM}-vue{i + 1}.png'; bpy.ops.render.render(write_still=True)
