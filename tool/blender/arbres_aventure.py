# Arbres et buissons du mode aventure, modelises par code (aucun service payant).
# Usage : python3 -m venv bl && bl/bin/pip install bpy   (Python 3.13)
#         bl/bin/python tool/blender/arbres_aventure.py <feuillu-1|feuillu-2|sapin|palmier|cerisier|buisson-1|buisson-2>   -> build/blender
# Ensuite : node tool/blender/alleger_decors.mjs build/blender assets/3d/aventure
# Volumes pleins + plans de feuilles decoupes (alphaMode MASK). Une matiere, une texture 512 (feuillage x2, fond de feuilles, ecorce).
# Attribut de sommet _VENT : 0 au tronc, 1 au bout des feuilles. COLOR_0 (rvb) : lumiere douce. Les feuilles sont dessinees en 3D puis photographiees.
import bpy, sys, math, os
import numpy as np
from mathutils import Vector
NOMS = {'feuillu-1': 3, 'feuillu-2': 12, 'sapin': 5, 'palmier': 7, 'cerisier': 9, 'buisson-1': 21, 'buisson-2': 34}
NOM = next(n for n in NOMS if n == sys.argv[1]); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build', 'blender'); os.makedirs(OUT, exist_ok=True)
graine = NOMS[NOM]
rng = np.random.default_rng(graine); U = rng.uniform; TAU = 2 * math.pi
def rgb(h):
    g = lambda u: u / 12.92 if u <= .04045 else ((u + .055) / 1.055)**2.4
    return np.array([g(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)])
PAL = {'feuillu-1': ('2f5a2c', '4f8a3c', '8fbf5e'), 'feuillu-2': ('3f5a26', '6f8f38', 'b3c060'), 'sapin': ('2a5238', '43794f', '86b174'), 'palmier': ('2f6030', '5a9a42', 'a9cf62'),
       'cerisier': ('b3617f', 'eda3bd', 'fde3ea'), 'buisson-1': ('335c2e', '57903f', '96c265'), 'buisson-2': ('35542f', '55803f', '8fb060')}[NOM]
PAL = [rgb(c) for c in PAL]
def nuance(t): t = min(max(t, 0), 1); return PAL[0] * (1 - 2 * t) + PAL[1] * 2 * t if t < .5 else PAL[1] * (2 - 2 * t) + PAL[2] * (2 * t - 1)

bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'

# ---------- photos de feuillage : petites feuilles en 3D, vues de face
def photo(tris, cols, l, h, fond=None):
    v = [p for t in tris for p in t]; me = bpy.data.meshes.new('f'); me.from_pydata([tuple(map(float, p)) for p in v], [], [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(tris))])
    c = np.ones((len(v), 4), np.float32); c[:, :3] = np.repeat(np.array(cols), 3, 0); me.attributes.new('c', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
    m = bpy.data.materials.new('f'); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); a = T.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'c'; e = T.nodes.new('ShaderNodeEmission'); o = T.nodes.new('ShaderNodeOutputMaterial'); T.links.new(a.outputs['Color'], e.inputs[0]); T.links.new(e.outputs[0], o.inputs[0]); me.materials.append(m)
    ob = bpy.data.objects.new('f', me); S.collection.objects.link(ob); cd = bpy.data.cameras.new('p'); cd.type = 'ORTHO'; cd.ortho_scale = max(l, h) / 256; cam = bpy.data.objects.new('p', cd); cam.location = (l / 512, h / 512, 10); S.collection.objects.link(cam); S.camera = cam
    S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.cycles.samples = 24; S.cycles.use_denoising = False; S.render.resolution_x, S.render.resolution_y = l, h; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = f'{OUT}/_{NOM}-photo.png'; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(S.render.filepath, check_existing=False); px = np.array(im.pixels[:], np.float32).reshape(h, l, 4); bpy.data.images.remove(im); bpy.data.objects.remove(ob); bpy.data.objects.remove(cam)
    px[..., :3] = np.where(px[..., 3:] > .02, px[..., :3], 0)
    if fond is not None: px[..., :3] = px[..., :3] * px[..., 3:] + fond * (1 - px[..., 3:]); px[..., 3] = 1
    else:                                                             # couleur etendue sous les bords, pour eviter les lisieres noires
        c, w = px[..., :3] * (px[..., 3:] > .6), (px[..., 3:] > .6).astype(np.float32); C, Wt = c.copy(), w.copy()
        for _ in range(60):
            C2 = sum(np.roll(C, s, a) for a in (0, 1) for s in (-1, 1)) + C; W2 = sum(np.roll(Wt, s, a) for a in (0, 1) for s in (-1, 1)) + Wt; m_ = w[..., 0] > 0; C, Wt = C2 / np.maximum(W2, 1e-6), (W2 > 0).astype(np.float32); C[m_] = c[m_]; Wt[m_] = 1
        px[..., :3] = C; px[..., 3] = np.maximum(px[..., 3], 1.5 / 255)
    return px
TR, CO = [], []
def feuille(x, y, a, L, l, z, t, forme='ovale'):
    d, n = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); P = lambda u, w: (*(np.array([x, y]) + d * L * u + n * l * w), z)
    prof = ((0, .0), (.22, .42), (.5, .5), (.78, .32), (1, 0)) if forme == 'ovale' else ((0, .25), (.3, .5), (.7, .35), (1, 0))
    for (u0, w0), (u1, w1) in zip(prof, prof[1:]):
        for s in (1, -1):
            c = nuance(t + s * .07 * math.copysign(1, math.sin(a - .8) + .01) + .10 * (u0 - .4))
            for tri in ((P(u0, 0), P(u1, 0), P(u1, s * w1)), (P(u0, 0), P(u1, s * w1), P(u0, s * w0))): TR.append(tri); CO.append(c)
def fleur(x, y, r, z, t):
    a0 = U(0, TAU); c = nuance(t)
    for k in range(5):
        a = a0 + TAU * k / 5; Q = [(x, y, z)] + [(x + r * q * math.cos(a + b), y + r * q * math.sin(a + b), z) for b, q in ((-.52, .62), (-.3, 1), (0, .9), (.3, 1), (.52, .62))]
        for i in range(1, 5): TR.append((Q[0], Q[i], Q[i + 1])); CO.append(c * (.92 + .16 * (k % 2)))
    for k in range(5): a, b = TAU * k / 5, TAU * (k + 1) / 5; TR.append(((x, y, z + .001), (x + r * .22 * math.cos(a), y + r * .22 * math.sin(a), z + .001), (x + r * .22 * math.cos(b), y + r * .22 * math.sin(b), z + .001))); CO.append(rgb('c9476f'))
def trait(x0, y0, x1, y1, e0, e1, z, c):
    d = np.array([x1 - x0, y1 - y0]); n = np.array([-d[1], d[0]]) / (np.linalg.norm(d) + 1e-9); a, b = np.array([x0, y0]), np.array([x1, y1]); q = [(*(a + n * e0), z), (*(a - n * e0), z), (*(b - n * e1), z), (*(b + n * e1), z)]
    TR.extend([(q[0], q[1], q[2]), (q[0], q[2], q[3])]); CO.extend([c, c])
def faire(l=256, h=256, fond=None):
    px = photo(TR, CO, l, h, fond); TR.clear(); CO.clear(); return px
def touffe():                                                         # bouquet rond
    n = 95
    for i in range(n):
        q = i / n; r = .40 * math.sqrt(U(0, 1)) * (1 - .35 * q); a = U(0, TAU); x, y = .5 + r * math.cos(a), .5 + r * math.sin(a)
        if NOM == 'cerisier':
            if i % 9 == 4: feuille(x, y, a, .12, .06, q, .2)
            else: fleur(x, y, U(.045, .07), q, .15 + .75 * q + U(-.1, .1))
        else: feuille(x - .05 * math.cos(a), y - .05 * math.sin(a), a + U(-.7, .7), U(.13, .19) * (1.1 if NOM[:4] == 'feui' else .9), U(.08, .11), q, .08 + .72 * q + U(-.1, .12))
    if NOM == 'buisson-2':
        for _ in range(9): r, a = .33 * math.sqrt(U(0, 1)), U(0, TAU); x, y = .5 + r * math.cos(a), .5 + r * math.sin(a); R0 = .028; [(TR.append(((x, y, 2), (x + R0 * math.cos(TAU * k / 8), y + R0 * math.sin(TAU * k / 8), 2), (x + R0 * math.cos(TAU * (k + 1) / 8), y + R0 * math.sin(TAU * (k + 1) / 8), 2))), CO.append(rgb('d8402f') * (1.25 if k in (1, 2) else .8))) for k in range(8)]
    return faire()
def nappe():                                                          # fond de feuilles, opaque
    for i in range(420):
        q = i / 420; x, y, a = U(-.05, 1.05), U(-.05, 1.05), U(0, TAU)
        if NOM == 'cerisier': fleur(x, y, U(.04, .065), q, .05 + .6 * q + U(-.08, .08))
        elif NOM == 'sapin': feuille(x, y, -math.pi / 2 + U(-.6, .6), U(.10, .17), .02, q, .02 + .5 * q + U(-.1, .1))
        else: feuille(x, y, a, U(.12, .18), U(.07, .10), q, .02 + .55 * q + U(-.08, .08))
    return faire(fond=np.array([.13, .20, .10], np.float32) if NOM != 'cerisier' else np.array([.45, .22, .30], np.float32))
def rameau():                                                         # branche de sapin, pied en bas
    brun = rgb('5a4230'); trait(.5, .0, .5, .9, .014, .005, 0, brun)
    for i in range(11):
        t = i / 11; y = .06 + .80 * t; L = .42 * (1 - t)**.65 + .05
        for s in (-1, 1):
            a = math.pi / 2 - s * (1.02 + U(-.08, .08)); x1, y1 = .5 + L * math.cos(a), y + L * math.sin(a); trait(.5, y, x1, y1, .006, .003, .05, brun); n = int(9 + 26 * L / .45)
            for k in range(n):
                u = (k + .5) / n
                for c in (-1, 1): feuille(.5 + (x1 - .5) * u, y + (y1 - y) * u, a + c * U(.5, .8), .075, .017, .1 + .5 * u, .12 + .6 * u + .15 * t + U(-.12, .12))
            feuille(x1, y1, a, .06, .02, .8, .85)
    for k in range(26): feuille(.5, .1 + .8 * k / 26, math.pi / 2 + (-1)**k * .6, .07, .017, .9, .5 + U(-.1, .2))
    return faire()
def palme():                                                          # palme, pied a gauche, 512 x 256
    trait(0, .5, 1.96, .5, .022, .004, 1, rgb('a9b45c'))
    for i in range(58):
        t = i / 58; x = .10 + 1.82 * t; L = .46 * (math.sin(math.pi * min(1, .18 + .86 * t)))**.55 + .03
        for s in (-1, 1): feuille(x, .5, s * (1.12 - .55 * t + U(-.06, .06)), L * U(.92, 1.04) / math.sin(1.12 - .35 * t), .048, .2 + .3 * U(0, 1), .30 + .28 * t + U(-.16, .22), 'lame')
    return faire(512, 256)
def ecorce():
    n = 256; g = np.arange(n) / n; x, y = np.meshgrid(g, g); r = np.zeros((n, n)); 
    for f, a in ((1, .5), (2, .35), (4, .22)):
        for _ in range(7): kx, ky = int(U(4, 15) * f), int(U(0, 3) * f); r += a / 2.6 * np.sin(TAU * (kx * x + ky * y) + U(0, TAU) + 1.6 * np.sin(TAU * (int(U(1, 3)) * y) + U(0, TAU)))
    r = np.clip(.5 + .5 * r, 0, 1); c0, c1 = {'palmier': ('6f5a41', 'b89f78'), 'cerisier': ('3f2b2b', '7f5d55'), 'sapin': ('4a3426', '8a6547')}.get(NOM, ('4e3a2a', '95754f'))
    if NOM == 'palmier': q = (y * 6 + .05 * np.sin(TAU * x * 3)) % 1; r = np.clip(r * .55 + .55 * q - .25 * (q > .93), 0, 1)
    s = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); px = np.ones((n, n, 4), np.float32); px[..., :3] = s(c0) * (1 - r[..., None]) + s(c1) * r[..., None]; return px
atlas = np.zeros((512, 512, 4), np.float32); atlas[:256, 256:] = ecorce(); atlas[:256, :256] = nappe()
if NOM == 'palmier': atlas[256:] = palme()
elif NOM == 'sapin': atlas[256:, :256] = rameau(); atlas[256:, 256:] = rameau()
else: atlas[256:, :256] = touffe(); atlas[256:, 256:] = touffe()
img = bpy.data.images.new(NOM + '-couleur', 512, 512, alpha=True); img.pixels.foreach_set(atlas.ravel()); img.filepath_raw = f'{OUT}/{NOM}-couleur.png'; img.file_format = 'PNG'; img.save(); os.remove(f'{OUT}/_{NOM}-photo.png')

# ---------- l'arbre (z en haut ici ; avant = -y)
V, F, UV, NO, LU, VE = [], [], [], [], [], []
def zone(z, u, v): x0, y0, l = {'A': (0, .5, .5), 'B': (.5, .5, .5), 'C': (0, 0, .5), 'D': (.5, 0, .5), 'P': (0, .5, 1)}[z]; e = .008 if z in 'CD' else .022; return x0 + e + (l - 2 * e) * u, y0 + e + (.5 - 2 * e) * v
def som(p, uv, n, lum, vent): V.append(tuple(map(float, p))); UV.append(uv); NO.append(tuple(Vector(n).normalized())); LU.append(lum); VE.append(min(max(float(vent), 0), 1)); return len(V) - 1
def tube(pts, rays, n=6, vent=(0, 0), rep=1.0, lum=1.0):
    pts = [np.array(p, float) for p in pts]; b = len(V); lg = 0
    for j, (p, r) in enumerate(zip(pts, rays)):
        T = Vector(pts[min(j + 1, len(pts) - 1)] - pts[max(j - 1, 0)]).normalized(); e1 = T.cross(Vector((0, 1, 0)) if abs(T.y) < .9 else Vector((1, 0, 0))).normalized(); e2 = T.cross(e1); t = j / (len(pts) - 1); v_ = (j % 2 if len(pts) > 2 else j) if rep == 1 else t * rep % 1.0001
        for k in range(n + 1): d = e1 * math.cos(TAU * k / n) + e2 * math.sin(TAU * k / n); som(p + np.array(d) * r, zone('D', k / n, v_), d, lum * (.62 + .38 * min(1, p[2] / .8)), vent[0] + (vent[1] - vent[0]) * t)
    for j in range(len(pts) - 1): F.extend([(b + j * (n + 1) + k, b + j * (n + 1) + k + 1, b + (j + 1) * (n + 1) + k + 1, b + (j + 1) * (n + 1) + k) for k in range(n)])
def ico(n):
    import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); v = [np.array(q.co) for q in bm.verts]; f = [tuple(w.index for w in q.verts) for q in bm.faces]; bm.free(); return v, f
def boule(c, r, H0, H1, Rm, plat=.8, sub=2, ncartes=26, taille=.62, vent=.6):
    """Volume de feuillage plein + plans decoupes tournes vers l'exterieur. H0..H1, Rm : bas, haut et rayon de l'arbre pour la lumiere."""
    c = np.array(c, float); vv, ff = ico(sub); b = len(V); ex = lambda p: np.array([p[0], p[1], (p[2] - (H0 + H1) / 2) * 1.1 + .35 * Rm]); ph = U(0, 9)
    lum = lambda p: min(1.12, .50 + .42 * (p[2] - H0) / (H1 - H0) + .22 * min(1, np.linalg.norm(p[:2]) / Rm))
    for d in vv:
        k = r * (.86 + .10 * math.sin(3 * d[0] + ph) * math.sin(3 * d[1] + ph) + .05 * math.sin(6 * d[2] + ph)); p = c + d * k * np.array([1, 1, plat]); th = math.acos(max(-1, min(1, d[2]))) / math.pi; a = math.atan2(d[1], d[0]); som(p, zone('C', .5 + .5 * th * math.cos(a), .5 + .5 * th * math.sin(a)), ex(p) * .6 + d * r * .6, lum(p) * .86, vent * .7)
    F.extend([tuple(b + i for i in q) for q in ff])
    for i in range(ncartes):                                          # plans : spirale reguliere, un peu inclines
        z = 1 - 1.62 * (i + .5) / ncartes; a = i * 2.39996 + ph; s = math.sqrt(max(0, 1 - z * z)); d = np.array([s * math.cos(a), s * math.sin(a), z]); p = c + d * r * U(.86, 1.02) * np.array([1, 1, plat]); q = r * taille * U(.85, 1.15)
        n = Vector(d + rng.normal(size=3) * .32).normalized(); e1 = n.cross(Vector((0, 0, 1)) if abs(n.z) < .9 else Vector((1, 0, 0))).normalized(); e2 = n.cross(e1); ro = U(0, TAU); e1, e2 = np.array(e1 * math.cos(ro) + e2 * math.sin(ro)), np.array(e2 * math.cos(ro) - e1 * math.sin(ro))
        if np.cross(e1, e2) @ d < 0: e2 = -e2
        o = [som(p + e1 * x * q + e2 * y * q, zone('AB'[i % 2], x / 2 + .5, y / 2 + .5), ex(p) * .6 + d * r * .6, lum(p), vent + .4 * min(1, .5 + .5 * z)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; F.append(tuple(o))
def feuillu(H, Rm, boules, tronc, r0, cartes, sub=2, plat=.8, taille=.62):
    H0 = min(b[2] - b[3] * plat for b in boules); tube(tronc, np.linspace(r0, r0 * .55, len(tronc)) * np.array([1.35] + [1] * (len(tronc) - 1)), 7, (0, .12)); h = np.array(tronc[-1], float)
    for b in boules[1:]: tube([h * .8 + np.array(tronc[-2]) * .2, np.array(b[:3]) * .75 + h * .25], (r0 * .42, r0 * .2), 5, (.1, .3), 2, .8)
    for b in boules: boule(b[:3], b[3], H0, H, Rm, plat, sub, max(8, int(cartes * b[3]**2 / sum(q[3]**2 for q in boules))), taille)
if NOM == 'feuillu-1': feuillu(6, 2.3, [(0, 0, 4.55, 1.55), (1.15, .25, 3.75, 1.18), (-1.05, .45, 3.85, 1.2), (.15, -1.15, 3.7, 1.15), (-.1, 1.15, 3.6, 1.05)], [(0, 0, -.1), (.06, .02, .9), (-.04, .04, 1.9), (.05, 0, 2.9)], .27, 118)
elif NOM == 'feuillu-2': feuillu(6, 1.8, [(0, .05, 4.75, 1.25), (.65, .1, 3.75, 1.15), (-.7, -.1, 3.4, 1.15), (.1, -.7, 2.85, 1.0), (-.1, .75, 3.3, 1.0)], [(0, 0, -.1), (-.08, .03, .8), (.10, -.02, 1.7), (.02, 0, 2.6)], .22, 120, plat=.95)
elif NOM == 'cerisier': feuillu(5, 2.5, [(.1, 0, 3.95, 1.25), (1.4, .2, 3.35, 1.1), (-1.35, .3, 3.45, 1.1), (.3, -1.25, 3.2, 1.0), (-.3, 1.25, 3.15, 1.0)], [(0, 0, -.1), (.14, .04, .7), (-.08, .06, 1.45), (.06, 0, 2.15)], .25, 120, plat=.72, taille=.60)
elif NOM == 'buisson-1': [boule(*b, 0, 1.2, 1.0, .85, 2, n, .66, .45) for b in (((0, 0, .50), .76, 22), ((.58, .15, .36), .52, 13), ((-.52, .22, .38), .54, 13)) for b, n in [((b[0], b[1]), b[2])]]
elif NOM == 'buisson-2': [boule(*b, 0, 1.2, .8, 1.0, 2, n, .66, .45) for b in (((.05, 0, .55), .62, 22), ((-.38, -.12, .34), .46, 13), ((.36, .22, .32), .42, 12)) for b, n in [((b[0], b[1]), b[2])]]
elif NOM == 'sapin':
    tube([(0, 0, -.1), (0, 0, 1.4), (0, 0, 5)], (.27, .19, .06), 6, (0, .3)); n = 8
    for i in range(n):
        t = i / (n - 1); z = 1.15 + 5.75 * t**.94; r = 2.0 * (1 - t)**.85 + .44; hc = 1.65 - .55 * t; b = len(V); lum = .70 + .38 * t; m = 8
        for k in range(m + 1): a = TAU * k / m + i; d = np.array([math.cos(a), math.sin(a), .55]); som((d[0] * r * .66, d[1] * r * .66, z - .12), zone('C', k / m, .04), d, lum * .80, .35 + .3 * t)
        for k in range(m + 1): a = TAU * k / m + i; d = np.array([math.cos(a), math.sin(a), .55]); som((d[0] * .05, d[1] * .05, z + hc * .82), zone('C', k / m, .96), d, lum, .2 + .5 * t)
        F.extend([(b + k, b + k + 1, b + m + 2 + k, b + m + 1 + k) for k in range(m)]); nb = int(round(12 - 6 * t))
        for k in range(nb):                                          # branches : plans plies qui retombent
            a = TAU * (k + U(-.18, .18)) / nb + i * .8; d = np.array([math.cos(a), math.sin(a), 0]); c = np.array([-d[1], d[0], 0]); L = r * U(.92, 1.10); la = L * .50 + .10; zz = z + hc * .34 + U(-.08, .08); pr = [(.02, 0), (.55, -.10 * L), (1.0, -.42 * L)]; o = []
            for u, dz in pr:
                for s in (-1, 1): p = d * L * u + c * s * la + np.array([0, 0, zz + dz - .06 * L * (u > .3)]); o.append(som(p, zone('AB'[k % 2], .5 + s * .5, u), d * .8 + np.array([0, 0, .75]) + c * s * .3, lum * (.72 + .36 * u), .3 + .3 * t + .4 * u))
            F.extend([(o[0], o[2], o[3], o[1]), (o[2], o[4], o[5], o[3])])
    b = [som(p, zone('A', *w), (0, -.5, .8), 1.05, 1) for p, w in (((-.24, 0, 7.05), (.15, .3)), ((.24, 0, 7.05), (.85, .3)), ((.05, 0, 8.0), (.55, 1)), ((-.05, 0, 8.0), (.45, 1)))]; F.append(tuple(b)); b = [som(p, zone('A', *w), (.5, 0, .8), 1.05, 1) for p, w in (((0, -.24, 7.05), (.15, .3)), ((0, .24, 7.05), (.85, .3)), ((0, .05, 8.0), (.55, 1)), ((0, -.05, 8.0), (.45, 1)))]; F.append(tuple(b))
else:                                                                 # palmier
    q = [(.75 * (i / 8)**1.7, 0, -.1 + 4.75 * i / 8) for i in range(9)]; tube(q, [.30, .22, .19, .175, .165, .16, .155, .155, .17], 7, (0, .35)); c = np.array(q[-1]) + np.array([.02, 0, .02])
    for i in range(3): a = 2.1 * i + .5; vv, ff = ico(1); b = len(V); [som(c + np.array([.20 * math.cos(a), .20 * math.sin(a), -.16]) + d * .13, zone('D', .5 + .3 * d[0], .5 + .3 * d[1]), d, .60, .35) for d in vv]; F.extend([tuple(b + k for k in f) for f in ff])
    for et, (n, el, L0, chute) in enumerate(((7, .95, 2.35, 1.15), (8, .42, 2.75, 1.45), (6, -.10, 2.35, 1.25))):
        for k in range(n):
            a = TAU * (k + U(-.15, .15)) / n + et * .5; d = np.array([math.cos(a), math.sin(a), 0]); s_ = np.array([-d[1], d[0], 0]); L = L0 * U(.93, 1.06); p = c.copy(); an = el + U(-.08, .08); m = 5; o = []; lum = (1.05, .92, .70)[et]
            for j in range(m + 1):
                u = j / m; la = .50 * math.sin(math.pi * min(1, .22 + .80 * u))**.6 + .03; up = np.array([0, 0, 1]) * math.cos(an) - d * math.sin(an); creux = .34 * la
                for w, v_ in ((-1, 0), (0, .5), (1, 1)): o.append(som(p + s_ * w * la * .92 - up * abs(w) * creux, zone('P', u, v_), up + s_ * w * .45 + np.array([0, 0, .3]), lum * (.78 + .26 * u), .35 + .65 * u))
                p = p + (d * math.cos(an) + np.array([0, 0, math.sin(an)])) * L / m; an -= chute / m * (1 + .5 * u)
            for j in range(m):
                for w in (0, 1): F.append((o[j * 3 + w], o[j * 3 + 3 + w], o[j * 3 + 4 + w], o[j * 3 + 1 + w]))

ech = {'sapin': 8, 'palmier': 6, 'cerisier': 5, 'buisson-1': 1.2, 'buisson-2': 1.2}.get(NOM, 6) / max(q[2] for q in V); V = [tuple(k * ech for k in q) for q in V]   # hauteur demandee
me = bpy.data.meshes.new(NOM); me.from_pydata(V, [], F); ob = bpy.data.objects.new(NOM, me); S.collection.objects.link(ob)
for p in me.polygons:                                                 # face vue = cote de la normale douce
    if p.normal.dot(sum((Vector(NO[i]) for i in p.vertices), Vector())) < 0: p.flip()
me.update(); uv = me.uv_layers.new(name='UVMap').data
for l in me.loops: uv[l.index].uv = UV[l.vertex_index]
ca = me.color_attributes.new('Color', 'BYTE_COLOR', 'POINT'); ca.data.foreach_set('color', np.array([[min(1, l), min(1, l), min(1, l * 1.0 + .03 * (1 - l)), 1] for l in LU], np.float32).ravel()); me.color_attributes.active_color = ca
me.attributes.new('_VENT', 'FLOAT', 'POINT').data.foreach_set('value', np.array(VE, np.float32))
me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.normals_split_custom_set_from_vertices(NO)
# houppiers : plans tournes vers l'exterieur, vus d'un seul cote
mt = bpy.data.materials.new(NOM); mt.use_nodes = True; mt.use_backface_culling = NOM not in ('sapin', 'palmier'); T = mt.node_tree; b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .85; b.inputs['Metallic'].default_value = 0
t = T.nodes.new('ShaderNodeTexImage'); t.image = img; T.links.new(t.outputs[0], b.inputs['Base Color']); m = T.nodes.new('ShaderNodeMath'); m.operation = 'GREATER_THAN'; m.inputs[1].default_value = .5; T.links.new(t.outputs['Alpha'], m.inputs[0]); T.links.new(m.outputs[0], b.inputs['Alpha']); me.materials.append(mt)
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; glb = f'{OUT}/{NOM}.glb'
bpy.ops.export_scene.gltf(filepath=glb, use_selection=True, export_yup=True, export_image_format='WEBP', export_image_quality=60, export_attributes=True, export_vertex_color='ACTIVE', export_cameras=False, export_lights=False, export_animations=False)
me.calc_loop_triangles(); co = np.array(V); print('INFO', NOM, 'tri', len(me.loop_triangles), 'sommets', len(V), 'x %.1f..%.1f z %.1f..%.1f h %.2f' % (co[:, 0].min(), co[:, 0].max(), -co[:, 1].max(), -co[:, 1].min(), co[:, 2].max()), 'ko %.0f' % (os.path.getsize(glb) / 1024))
