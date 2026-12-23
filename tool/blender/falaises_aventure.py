# Falaises et arches naturelles du mode aventure, modelisees par code (aucun service payant).
# Usage : python3 -m venv bl && bl/bin/pip install bpy scikit-image   (Python 3.13)
#         bl/bin/python tool/blender/falaises_aventure.py <falaise-1|falaise-2|falaise-3|falaise-grande|arche-1|arche-2> <dossier de sortie>
# Sortie : <nom>.glb (couleur WebP 1024 avec lumiere douce cuite, normale WebP 512) et trois vues PNG a regarder.
# Ensuite : node tool/blender/alleger_decors.mjs <dossier de sortie> assets/3d/aventure
# Choisir un dossier de sortie hors du depot : seuls les .glb vont dans assets/3d/aventure/.
import bpy, sys, math, os
import numpy as np
from skimage.measure import marching_cubes
from mathutils import Vector
from mathutils.bvhtree import BVHTree

NOM, OUT = sys.argv[1], sys.argv[2]
# graine, pas de la grille (m), triangles
CFG = {'falaise-1': (3, .05, 1800), 'falaise-2': (11, .05, 1800), 'falaise-3': (24, .06, 1900), 'falaise-grande': (31, .085, 3500),
       'arche-1': (5, .075, 2400), 'arche-2': (17, .045, 1600)}
graine, pas, TRI = CFG[NOM]
ECH = 1.6 if NOM == 'falaise-grande' else 1                          # la grande falaise est sculptee plus petite, puis agrandie
rng = np.random.default_rng(graine)

# ---------- outils de forme (champ de distance)
perm = rng.permutation(256)
grads = rng.normal(size=(256, 3)); grads /= np.linalg.norm(grads, axis=1)[:, None]
def bruit(x, y, z):
    xi, yi, zi = (np.floor(a).astype(int) for a in (x, y, z))
    xf, yf, zf = x - xi, y - yi, z - zi
    f = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
    u, v, w = f(xf), f(yf), f(zf); r = 0
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1):
                g = grads[perm[(perm[(perm[(xi + i) & 255] + yi + j) & 255] + zi + k) & 255]]
                d = g[..., 0] * (xf - i) + g[..., 1] * (yf - j) + g[..., 2] * (zf - k)
                r = r + d * (u if i else 1 - u) * (v if j else 1 - v) * (w if k else 1 - w)
    return r * 1.5
def fractal(x, y, z, o):
    return sum(bruit(x * 2**i + 7 * i, y * 2**i, z * 2**i) / 2**i for i in range(o))
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def bloc(X, Y, Z, c, t, n=9):
    """Bloc de roche : ellipsoide taille par des plans. c = centre, t = demi-dimensions."""
    x, y, z = (X - c[0]) / t[0], (Y - c[1]) / t[1], (Z - c[2]) / t[2]
    d = np.sqrt(x * x + y * y + z * z) - 1.12
    for i in range(n):
        a = 2 * math.pi * (i + rng.uniform(-.3, .3)) / n
        e = rng.uniform(-.25, .35)
        v = np.array([math.cos(a), math.sin(a), e]); v /= np.linalg.norm(v)
        d = smax(d, x * v[0] + y * v[1] + z * v[2] - rng.uniform(.72, .92), .06)
    d = smax(d, z + .12 * x * rng.uniform(-1, 1) + .12 * y * rng.uniform(-1, 1) - rng.uniform(.82, .95), .08)
    return d * min(t)
def relief(d, X, Y, Z, strate, force):
    gx, gy, gz = np.gradient(d, pas); g = np.sqrt(gx * gx + gy * gy + gz * gz)
    d = d / np.clip(g, .25, None); pente = np.clip(gz / np.clip(g, .05, None), 0, 1)   # vraie distance en metres
    # etages irreguliers : epaisseur variable en hauteur, decales d'un pilier a l'autre
    w = Z + .10 * X + strate * (.9 * bruit(X * .55, Y * .4, Z * .12) + .8 * bruit(X * .06 + 3, Y * .06, Z * .55 / strate))
    f = w / strate; f = f - np.floor(f)
    corniche = np.where(f < .8, f / .8, (1 - f) / .2)                 # corniches : la roche avance puis casse
    ici = np.clip(.5 + 2.0 * bruit(X * .45 + 9, Y * .45, Z * .45), 0, 1.25)
    d = d - force * (corniche - .5) * ici * (1 - pente**2)          # pas de corniche sur les sommets (sinon : pointes)
    d = d - .16 * fractal(X * .7, Y * .7, Z * .7, 3) - .035 * fractal(X * 3.1, Y * 3.1, Z * 3.1, 3)
    return d

ouverture = None
if NOM.startswith('falaise'):
    L, P, H = {'falaise-1': (8, 3.2, 6), 'falaise-2': (6.5, 3.4, 8), 'falaise-3': (12, 3.8, 5), 'falaise-grande': (14.2, 6.0, 11.2)}[NOM]
    lim = (L / 2 + .8, P / 2 + .9, H + .8)
else:
    dl, dh, ep, base = {'arche-1': (4.25, 6.6, 1.35, 1.9), 'arche-2': (1.75, 3.5, .8, 1.0)}[NOM]
    ouverture = (dl, dh); lim = (dl + 2 * base + 1.0, base + 1.2, dh + 2 * ep + 1.0)
ax = [np.arange(-lim[0], lim[0], pas), np.arange(-lim[1], lim[1], pas), np.arange(-.5, lim[2], pas)]
X, Y, Z = (a.astype(np.float32) for a in np.meshgrid(*ax, indexing='ij'))
D = np.full(X.shape, 9., np.float32)
if ouverture is None:
    n = {'falaise-1': 5, 'falaise-2': 4, 'falaise-3': 7, 'falaise-grande': 7}[NOM]
    for i in range(n):                                                # grands piliers serres
        x = -L / 2 + L * (i + .5) / n
        h = H * (rng.uniform(.55, 1.0) if i != n // 2 else 1.0)
        D = smin(D, bloc(X, Y, Z, (x, rng.uniform(-.45, .45), h * .42), (L / n * .82, P * .42, h * .62)), .12)
    for i in range(n - 1):                                            # gradins et eboulis devant
        x = rng.uniform(-L * .42, L * .42); h = H * rng.uniform(.16, .42)
        D = smin(D, bloc(X, Y, Z, (x, -P * rng.uniform(.24, .34), h * .4), (rng.uniform(.8, 1.3) * ECH, .95 * ECH, h * .62)), .10)
    D = relief(D, X, Y, Z, H / 5.5, .20)
    for i in range(3):                                                # fissures verticales
        xf = L * (-.30 + .30 * i) + rng.uniform(-.5, .5); x = X - xf - .45 * bruit(Z * .45, Y * .3, Z * 0 + 5 * i) - .10 * bruit(Z * 1.9, Y, Z * 0 + 9 * i)
        z0 = H * rng.uniform(0, .3)
        D = D + .42 * np.exp(-(x / .11)**2) * np.clip((Z - z0) / .6 + (z0 < .5), 0, 1)
else:
    n = 11
    for i in range(n):
        a = math.pi * i / (n - 1); ca, sa = math.cos(a), math.sin(a)
        q = 2 / 2.8
        cx = math.copysign(abs(ca)**q, ca) * (dl + ep * .8); cz = abs(sa)**q * (dh + ep * .75)
        g = 1 - sa                                                    # pieds plus epais que la voute
        t = ep * 1.12 + (base - ep) * g
        D = smin(D, bloc(X, Y, Z, (cx + math.copysign(.5 * base * g, ca), rng.uniform(-.2, .2), cz), (t * 1.12, t * rng.uniform(.95, 1.15), t * 1.1)), .22)
    for s in (-1, 1):                                                 # gros rochers au pied
        D = smin(D, bloc(X, Y, Z, (s * (dl + base), rng.uniform(-.3, .3), dh * .16), (base * 1.0, base * 1.05, dh * .30)), .18)
    D = relief(D, X, Y, Z, dh / 5, .13 * ep)
    trou = ((np.abs(X) / dl)**3.5 + (np.maximum(Z, 0) / dh)**3.5)**(1 / 3.5) - 1   # passage garanti
    D = smax(D, -trou * dl * .8, .12)
D[[0, -1]] = 1; D[:, [0, -1]] = 1; D[:, :, [0, -1]] = 1
v, f, _, _ = marching_cubes(D, 0, spacing=(pas,) * 3)
v += np.array([a[0] for a in ax]); v *= ECH; del X, Y, Z, D

# ---------- maillages
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'
def actif(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
me = bpy.data.meshes.new('hi'); me.from_pydata(v.tolist(), [], f.tolist())
hi = bpy.data.objects.new('hi', me); S.collection.objects.link(hi); actif(hi)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
parts = sorted((o for o in S.objects if o.type == 'MESH'), key=lambda o: -len(o.data.vertices))
hi = parts[0]
for o in parts[1:]: bpy.data.objects.remove(o)                       # miettes detachees
actif(hi); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.shade_smooth()
lo = hi.copy(); lo.data = hi.data.copy(); lo.name = lo.data.name = NOM; S.collection.objects.link(lo); actif(lo)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.bisect(plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); bpy.ops.object.mode_set(mode='OBJECT')
lo.data.calc_loop_triangles(); m = lo.modifiers.new('d', 'DECIMATE'); m.ratio = TRI / len(lo.data.loop_triangles)
m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
co = np.array([q.co for q in lo.data.vertices])
if ouverture is None:
    dx, dy = (co[:, 0].min() + co[:, 0].max()) / 2, (co[:, 1].min() + co[:, 1].max()) / 2
    for o in (hi, lo):
        for q in o.data.vertices: q.co.x -= dx; q.co.y -= dy
for q in lo.data.vertices:
    if q.co.z < .02: q.co.z = 0
for p in lo.data.polygons: p.use_smooth = True
actif(lo); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')

# ---------- matiere fine, en emission (couleur + lumiere douce cuite)
mat = bpy.data.materials.new('hi'); mat.use_nodes = True; T = mat.node_tree; T.nodes.clear(); N = T.nodes.new; K = T.links.new
def rgb(h):
    g = lambda u: u / 12.92 if u <= .04045 else ((u + .055) / 1.055)**2.4
    return tuple(g(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
geo = N('ShaderNodeNewGeometry'); sep = N('ShaderNodeSeparateXYZ'); K(geo.outputs['Normal'], sep.inputs[0])
pos = N('ShaderNodeSeparateXYZ'); K(geo.outputs['Position'], pos.inputs[0])
def tex(sc, det=6, rough=.6, etire=(1, 1, 1)):
    t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = det; t.inputs['Roughness'].default_value = rough
    a = N('ShaderNodeVectorMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = etire; a.inputs[2].default_value = (graine * 3.7,) * 3
    K(geo.outputs['Position'], a.inputs[0]); K(a.outputs[0], t.inputs['Vector']); return t.outputs[0]
def ramp(i, st):
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position, e[0].color = st[0]; e[1].position, e[1].color = st[-1]
    for p, c in st[1:-1]: e.new(p).color = c
    K(i, r.inputs[0]); return r.outputs[0]
def ma(op, a, b):
    n = N('ShaderNodeMath'); n.operation = op
    for i, z in enumerate((a, b)):
        if isinstance(z, (int, float)): n.inputs[i].default_value = z
        else: K(z, n.inputs[i])
    return n.outputs[0]
def mix(f, a, b, mode='MIX'):
    n = N('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode
    if isinstance(f, (int, float)): n.inputs[0].default_value = f
    else: K(f, n.inputs[0])
    K(a, n.inputs[6]); K(b, n.inputs[7]); return n.outputs[2]
pierre = ramp(tex(.9), [(.3, rgb('8b7d63')), (.5, rgb('b7a988')), (.7, rgb('d0c4a4'))])
bandes = ramp(tex(1.6, 4, .55, (.18, .18, 1.6)), [(.36, (.70, .66, .62, 1)), (.5, (1, 1, 1, 1)), (.66, (1.10, 1.05, .96, 1))])
pierre = mix(1, pierre, bandes, 'MULTIPLY')
pierre = mix(1, pierre, ramp(tex(14, 4), [(.3, (.76, .76, .76, 1)), (.7, (1.12, 1.1, 1.06, 1))]), 'MULTIPLY')
mousse = mix(ramp(tex(.75, 3), [(.42, (0, 0, 0, 1)), (.60, (1, 1, 1, 1))]), ramp(tex(7, 6, .7), [(.32,rgb('3e7039')),(.5,rgb('5f9150')),(.68,rgb('88b56c'))]), ramp(tex(7, 6, .7), [(.32,rgb('56602f')),(.5,rgb('7d8747')),(.68,rgb('a3a866'))]))   # deux verts
q = ma('ADD', sep.outputs[2], ma('MULTIPLY', ma('SUBTRACT', tex(.8), .5), 1.3))
q = ma('ADD', q, ma('MULTIPLY', ma('SUBTRACT', tex(6), .5), .4))
pied = ma('MULTIPLY', ma('SUBTRACT', 1, ma('MINIMUM', ma('DIVIDE', pos.outputs[2], .9), 1)), .45)   # mousse au pied
q = ma('ADD', q, pied)
col = mix(ramp(q, [(.44, (0, 0, 0, 1)), (.58, (1, 1, 1, 1))]), pierre, mousse)
ao = N('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 1.1 * ECH; ao.samples = 16
col = mix(1, col, ramp(ao.outputs['AO'], [(.2, (.32, .29, .30, 1)), (.92, (1, 1, 1, 1))]), 'MULTIPLY')
col = mix(1, col, ramp(ma('ADD', ma('MULTIPLY', sep.outputs[2], .5), .5), [(.1, (.62, .62, .70, 1)), (.9, (1.05, 1.03, .97, 1))]), 'MULTIPLY')
em = N('ShaderNodeEmission'); K(col, em.inputs[0]); o = N('ShaderNodeOutputMaterial'); K(em.outputs[0], o.inputs[0])
hi.data.materials.clear(); hi.data.materials.append(mat)

# ---------- cuisson et export
mt = bpy.data.materials.new(NOM); mt.use_nodes = True; mt.use_backface_culling = True; T = mt.node_tree
b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .92; b.inputs['Metallic'].default_value = 0
ic = bpy.data.images.new(NOM + '-couleur', 1024, 1024); inn = bpy.data.images.new(NOM + '-normale', 512, 512); inn.colorspace_settings.name = 'Non-Color'
tc = T.nodes.new('ShaderNodeTexImage'); tc.image = ic; tn = T.nodes.new('ShaderNodeTexImage'); tn.image = inn; nm = T.nodes.new('ShaderNodeNormalMap')
lo.data.materials.clear(); lo.data.materials.append(mt)
bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
kw = dict(use_selected_to_active=True, cage_extrusion=.18 * ECH, max_ray_distance=.5 * ECH, margin=6)
S.cycles.samples = 12; T.nodes.active = tc; bpy.ops.object.bake(type='EMIT', **kw)
S.cycles.samples = 4; T.nodes.active = tn; bpy.ops.object.bake(type='NORMAL', **kw)
T.links.new(tc.outputs[0], b.inputs['Base Color']); T.links.new(tn.outputs[0], nm.inputs['Color']); T.links.new(nm.outputs[0], b.inputs['Normal'])
for i in (ic, inn): i.filepath_raw = f'{OUT}/{i.name}.png'; i.file_format = 'PNG'; i.save()
bpy.data.objects.remove(hi); actif(lo); glb = f'{OUT}/{NOM}.glb'
bpy.ops.export_scene.gltf(filepath=glb, use_selection=True, export_yup=True, export_image_format='WEBP', export_image_quality=30,
                          export_cameras=False, export_lights=False, export_animations=False)

# ---------- mesures
lo.data.calc_loop_triangles(); co = np.array([q.co for q in lo.data.vertices]); t = np.ptp(co, axis=0)
print('INFO', NOM, 'tri', len(lo.data.loop_triangles), 'L %.1f P %.1f H %.1f' % tuple(t), 'ko %.0f' % (os.path.getsize(glb) / 1024))
bas = co[co[:, 2] < (.5 if ouverture is None else 1.7)]
if ouverture is None:
    print('INFO  emprise au sol x %.2f..%.2f  y %.2f..%.2f' % (bas[:, 0].min(), bas[:, 0].max(), bas[:, 1].min(), bas[:, 1].max()))
else:
    for s in (-1, 1):
        p = bas[bas[:, 0] * s > 0][:, :2]; c = (p.min(0) + p.max(0)) / 2
        print('INFO  pied centre x %.2f y %.2f rayon %.2f' % (*c, np.linalg.norm(p - c, axis=1).max()))
    arbre = BVHTree.FromPolygons([q.co.copy() for q in lo.data.vertices], [p.vertices[:] for p in lo.data.polygons])
    libre = lambda x, z: arbre.ray_cast(Vector((x, -50, z)), Vector((0, 1, 0)))[0] is None
    for h in ((1, 2, 3, 4, 5, 6) if NOM == 'arche-1' else (.5, 1, 1.7, 2.5, 3)):
        w = [next((x for x in np.arange(0, 9, .05) if not libre(s * x, h)), 9) for s in (-1, 1)]
        print('INFO  passage a %.1f m de haut : x de -%.2f a %.2f' % (h, *w))

# ---------- vues depuis le GLB relu, avec un repere rouge de 1,7 m
bpy.data.objects.remove(lo); bpy.ops.import_scene.gltf(filepath=glb)
bpy.ops.mesh.primitive_plane_add(size=120); g = bpy.context.object; gm = bpy.data.materials.new('sol'); gm.use_nodes = True
next(n for n in gm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = rgb('6f9a4c'); g.data.materials.append(gm)
bpy.ops.mesh.primitive_cylinder_add(radius=.25, depth=1.7, location=(0 if ouverture else 1.5, 0 if ouverture else -t[1] / 2 - 1, .85)); r = bpy.context.object
rm = bpy.data.materials.new('r'); rm.use_nodes = True; next(n for n in rm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (.8, .05, .03, 1); r.data.materials.append(rm)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; fd = w.node_tree.nodes['Background']; fd.inputs[0].default_value = (.55, .68, .9, 1); fd.inputs[1].default_value = .7
su = bpy.data.lights.new('s', 'SUN'); su.energy = 3.2; su.color = (1, .86, .68); su.angle = .05; so = bpy.data.objects.new('s', su); so.rotation_euler = (math.radians(50), 0, math.radians(-35)); S.collection.objects.link(so)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.lens = 50
S.view_settings.view_transform = 'AgX'; S.cycles.samples = 16; S.cycles.use_denoising = False; S.render.resolution_x = 640; S.render.resolution_y = 480
R = max(t[0], t[2] * 1.33) * 1.75
for i, a in enumerate((-15, 50, 180)):
    a = math.radians(a); cam.location = (R * math.sin(a), -R * math.cos(a), t[2] * .55)
    cam.rotation_euler = (Vector((0, 0, t[2] * .45)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    S.render.filepath = f'{OUT}/{NOM}-vue{i + 1}.png'; bpy.ops.render.render(write_still=True)
