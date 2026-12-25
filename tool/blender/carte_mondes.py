# La carte « Où va-t-on ? » : les onze mondes de l'aventure sur la mer, avec les vrais modèles du jeu ; et la marmite du pays Gourmand au pied de l'arbre.
#   python3 carte_mondes.py <dossier> carte|marmite [largeur] [échantillons]        (bpy, rendu Cycles)
# Écrit aussi <dossier>/carte.json : la place de chaque île dans l'image, en %, pour les boutons (jeux-src/scene-aventure.js).
import bpy, json, math, os, random, sys
from mathutils import Matrix, Vector, noise
from bpy_extras.object_utils import world_to_camera_view
sortie, quoi = sys.argv[1:3]; LARGE = int(sys.argv[3]) if len(sys.argv) > 3 else 1024; ECH = int(sys.argv[4]) if len(sys.argv) > 4 else 48
D3 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', '3d')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(4)
lin = lambda h: tuple(pow(int(h[i:i + 2], 16) / 255, 2.2) for i in (1, 3, 5)) + (1,)

def matiere(nom, couleur=None, rugueux=.75, entre=None, echelle=.5, lueur=0):
    """Une couleur, les couleurs des sommets (couleur=None), ou un mélange tacheté de deux couleurs (entre)."""
    m = bpy.data.materials.new(nom); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rugueux
    if entre:
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = echelle; t.inputs['Detail'].default_value = 9; r = n.nodes.new('ShaderNodeValToRGB'); c = n.nodes.new('ShaderNodeTexCoord')
        for e, p, k in zip(r.color_ramp.elements, (.36, .68), entre): e.position = p; e.color = lin(k)
        n.links.new(c.outputs['Object'], t.inputs['Vector']); n.links.new(t.outputs['Fac'], r.inputs['Fac']); n.links.new(r.outputs['Color'], b.inputs['Base Color'])
    elif couleur: b.inputs['Base Color'].default_value = lin(couleur)
    else: a = n.nodes.new('ShaderNodeVertexColor'); n.links.new(a.outputs['Color'], b.inputs['Base Color'])
    if lueur: b.inputs['Emission Color'].default_value = lin(couleur); b.inputs['Emission Strength'].default_value = lueur
    return m
peint = matiere('peint')

def pose(nom, x, y, haut, tour=0, z=0, parent=None):
    """Un modèle du jeu, posé au sol, à la hauteur voulue ; la façade regarde la caméra."""
    avant = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(D3, (nom if '/' in nom else 'aventure/' + nom) + '.glb')); neufs = [o for o in bpy.data.objects if o not in avant]; bpy.context.view_layer.update()
    P = []
    for o in neufs:
        if o.type != 'MESH': continue
        if o.data.color_attributes and not any(k.type == 'TEX_IMAGE' for m in o.data.materials if m and m.node_tree for k in m.node_tree.nodes): o.data.color_attributes.active_color_index = 0; o.data.color_attributes.render_color_index = 0; o.data.materials.clear(); o.data.materials.append(peint)
        P += [o.matrix_world @ Vector(c) for c in o.bound_box]
    bas, h = min(p.z for p in P), max(p.z for p in P) - min(p.z for p in P); cx, cy = [(min(p[i] for p in P) + max(p[i] for p in P)) / 2 for i in (0, 1)]
    e = haut / h; v = bpy.data.objects.new(nom, None); sc.collection.objects.link(v)
    d = bpy.data.objects.new(nom + '-d', None); sc.collection.objects.link(d); d.parent = v; d.location = (-cx, -cy, -bas)
    for o in neufs:
        if o.parent is None: o.parent = d
    v.location = (x, y, z); v.rotation_euler = (0, 0, tour); v.scale = (e,) * 3; v.parent = parent; return v

def maille(nom, sommets, faces, mat, parent=None):
    m = bpy.data.meshes.new(nom); m.from_pydata(sommets, [], faces); m.materials.append(mat); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); o = bpy.data.objects.new(nom, m); sc.collection.objects.link(o); o.parent = parent; return o

boules = {}
def boule(x, y, z, r, mat, parent=None, plat=1, forme=0):
    k = (mat.name, forme)
    if k not in boules:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1); o = bpy.context.object
        for v in o.data.vertices: v.co *= 1 + .22 * noise.noise(v.co * 2.4 + Vector((forme * 7, 0, 0))) + .14 * noise.noise(v.co * 6 + Vector((forme, 3, 0)))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.materials.append(mat); boules[k] = o.data; bpy.data.objects.remove(o)
    o = bpy.data.objects.new('boule', boules[k]); sc.collection.objects.link(o); o.location = (x, y, z); o.scale = (r, r, r * plat); o.rotation_euler = (0, 0, x * 3 + y); o.parent = parent; return o

feuilles = [matiere('f1', '#5d9a2c', entre=('#4a8424', '#7db43a'), echelle=3), matiere('f2', entre=('#356b20', '#5f9a30'), echelle=3), matiere('f3', entre=('#6a9f2c', '#a3c44c'), echelle=3)]
nuage = matiere('nuage', '#e9edf5', 1); nuage.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .93, .86, 1); nuage.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .06
def soleil(dirs, force, couleur, angle): l = bpy.data.lights.new('s', 'SUN'); l.energy = force; l.color = couleur; l.angle = angle; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = Vector(dirs).to_track_quat('-Z', 'Y').to_euler()

def camera(oeil, vise, champ):
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(c); sc.camera = c; c.location = oeil; c.rotation_euler = (Vector(vise) - Vector(oeil)).to_track_quat('-Z', 'Y').to_euler()
    c.data.sensor_fit = 'VERTICAL'; c.data.angle = math.radians(champ); c.data.clip_end = 2000; bpy.context.view_layer.update(); return c

# ——— les mondes : place dans l'image (% de gauche, % du haut, largeur en %), prairie, roche, décor (modèle, x, y, hauteur, tour) sur un disque de rayon 24
V, ROC = ('#3f7d22', '#86b83c'), ('#4a3320', '#b98d5c')
MONDES = {
    'terre': (24.5, 17.5, 23.5, V, ROC, [('temple-terre', 1, 9, 17), ('maison-m-biologie', -13, -3, 10, .3), ('maison-m-histoire', 13, -4, 10, -.3), ('repere-terre-1', 0, -11, 9), ('sapin', -17, 8, 12), ('sapin', 17, 9, 12), ('feuillu-1', -9, 17, 11), ('feuillu-2', 11, 18, 11), ('sapin', -19, -9, 8), ('feuillu-1', 19, -11, 8)]),
    'feu': (50, 14.5, 23.5, ('#5a3a26', '#a4623a'), ('#2c1c18', '#7a4a38'), [('volcan', 0, 7, 24), ('temple-feu', -12, -7, 11, .25), ('maison-m-techno', 12, -7, 10, -.25), ('repere-feu-1', 1, -15, 7), ('rocher-2', -18, 5, 5), ('rocher-4', 18, 5, 5)]),
    'air': (75.5, 18.5, 23, ('#7f6fc4', '#c3b2ee'), ('#6a5a94', '#c9bbe6'), [('temple-air', 0, 8, 17), ('maison-m-terre', -13, -4, 11, .3), ('repere-air-1', 12, -4, 11, -.3), ('fusee-jeu', 1, -13, 8), ('repere-air-2', 16, 9, 8), ('fleur-lumiere', -17, 7, 5)]),
    'arbre': (50, 38, 27.5, V, ROC, [('arbre-livre', 0, 7, 35), ('arche-pierre', -14, -1, 8, .9), ('arche-pierre', -9, -9, 8, .5), ('arche-pierre', 9, -9, 8, -.5), ('arche-pierre', 14, -1, 8, -.9), ('buisson-1', -19, 5, 4), ('buisson-2', 19, 5, 4), ('cerisier', -17, 13, 9), ('cerisier', 17, 13, 9)]),
    'eau': (21.5, 41, 23, ('#c79a56', '#f0d596'), ('#7c5b45', '#e0b98a'), [('temple-eau', -1, 9, 16), ('repere-eau-2', 11, -5, 9, -.3), ('repere-eau-1', -12, -5, 9, .3), ('maison-m-maths', 15, 8, 10, -.3), ('palmier', -17, 7, 11), ('palmier', -6, -15, 9), ('palmier', 20, 0, 9), ('bateau', 3, -14, 5, .5)]),
    'vent': (78.5, 41, 23, ('#5f9a4a', '#b5d678'), ('#5d4a34', '#c7a472'), [('moulin', -10, 9, 19), ('temple-vent', 7, 9, 14), ('moulin', 15, -3, 13, -.3), ('maison-m-musique', -12, -6, 10, .3), ('repere-vent-1', 3, -11, 9), ('feuillu-2', 19, 9, 8)]),
    'gourmand': (24, 62.5, 26.5, V, ROC, [('chateau-gateau', 0, 10.5, 18), ('maison-m-cuisine', -13, -4, 11, .35), ('restaurant', 13, -2, 9, -.3), ('geant-fraise', -6, -15, 5, .4), ('geant-carotte', 6.5, -16, 5), ('geant-ananas', 18, 9, 7), ('geant-sucette', -17, 7, 9), ('geant-pasteque', 15, -13, 4, .5), ('geant-fromage', -15, -13, 3.4, .3)]),
    'harmonie': (51, 60, 19.5, ('#d078a0', '#f6bcd2'), ('#8a5468', '#e6b0b8'), [('chateau-princesse', 0, 9, 21), ('cerisier', -14, 6, 12), ('cerisier', 14, 6, 12), ('maison-m-evar', -11, -7, 10, .3), ('maison-m-cultures', 11, -7, 10, -.3), ('cerisier', -19, -4, 8), ('repere-harmonie-1', 0, -14, 6)]),
    'ile': (77, 63, 23.5, V, ROC, [('grande-roue', -6, 9, 21, .2), ('carrousel', 12, 6, 12), ('arc-ballons', 0, -9, 9), ('kart-foret', -11, -8, 5, .8), ('kart-eau', 11, -10, 5, -.8), ('feuillu-1', 19, -3, 8), ('sapin', -19, 2, 9), ('tribune', -17, -2, 5, .6)]),
    'famille': (25.5, 84, 25.5, V, ROC, [('maison-1', -11, 6, 11, .3), ('maison-3', 11, 6, 11, -.3), ('maison-5', 0, 12, 12), ('maison-citrouille', -12, -9, 8, .4), ('puits', 1, -4, 5), ('banc-route', 9, -9, 2.6, -.4), ('feuillu-1', -19, 8, 11), ('feuillu-2', 19, 9, 11), ('cerisier', 17, -6, 8), ('buisson-1', -3, -16, 3)]),
    'grand': (69.5, 83.5, 34, V, ROC, [('chateau', 0, 13, 15), ('arret-de-bus', -11, -6, 5, .4), ('phare', 18, 6, 14), ('maison-m-geographie', -13, 9, 8, .3), ('repere-terre-2', 12, -1, 7, -.3), ('kart-vent', -2, -13.5, 3.6, 1.1), ('kart-feu', 6, -14.5, 3.6, 1.3), ('montgolfiere', -19, 3, 10), ('sapin', -19, 11, 9), ('feuillu-1', 11, 17, 9), ('poteau', 3, -7, 4)]),
}
SOL, VOLE = 5.2, {'air': 26}

def ile(id, cam):
    u, v, l, prairie, roche, decor = MONDES[id]; haut = SOL + VOLE.get(id, 0); R0 = 24
    # le rayon de l'image qui passe par (u, v) touche le plan du sol de l'île
    q = cam.matrix_world; t = math.tan(cam.data.angle / 2); d = (q.to_3x3() @ Vector(((u / 100 - .5) * 2 * t * 2 / 3, (.5 - v / 100) * 2 * t, -1))); k = (haut - q.translation.z) / d.z; c = q.translation + d * k
    e = (l / 100 * 2 * t * 2 / 3 * k) / (2 * R0); g = bpy.data.objects.new(id, None); sc.collection.objects.link(g); g.location = c; g.scale = (e,) * 3
    N, gr = 144, Vector((u, v, 0)); prof = (26 if id in VOLE else (haut + 1.5) / e)
    bord = [R0 * (1 + .12 * noise.noise(Vector((math.cos(k / N * math.tau) * 1.6, math.sin(k / N * math.tau) * 1.6, 0)) + gr)) for k in range(N)]; s, f, C = [], [], 14
    for j in range(C + 1):
        z = j / C
        for k in range(N): a = k / N * math.tau; p = Vector((math.cos(a) * 3, math.sin(a) * 3, z * 2.2)) + gr; r = bord[k] * (1 - .93 * z ** 1.6 if id in VOLE else 1 + .07 * z) + (2.4 * noise.noise(p * 1.5) + 1.4 * abs(noise.noise(p * 4))) * min(1, z * 3) * (1 - .7 * z if id in VOLE else 1); s.append((math.cos(a) * r, math.sin(a) * r, -z * prof))
    f = [(j * N + k, (j + 1) * N + k, (j + 1) * N + (k + 1) % N, j * N + (k + 1) % N) for j in range(C) for k in range(N)]
    maille('falaise', s, f, matiere('roche-' + id, rugueux=.9, entre=roche, echelle=.35), g)
    s, f = [(0, 0, 0)], [(0, 1 + k, 1 + (k + 1) % N) for k in range(N)]
    for j in range(1, 13):
        for k in range(N): a = k / N * math.tau; r = (bord[k] + .7) * j / 12; s.append((math.cos(a) * r, math.sin(a) * r, 0 if j < 12 else -1 - 1.3 * abs(noise.noise(Vector((k * .35, u, v))))))
    f += [(1 + (j - 1) * N + k, 1 + j * N + k, 1 + j * N + (k + 1) % N, 1 + (j - 1) * N + (k + 1) % N) for j in range(1, 12) for k in range(N)]
    maille('prairie', s, f, matiere('herbe-' + id, entre=prairie, echelle=.5), g)
    # les chemins : une bande souple qui relie le bord avant aux maisons (sur le Grand Monde et Mon île : une vraie route en anneau)
    route = id in ('grand', 'ile'); mat = chemins[route]
    def bande(pts, l, z):
        s, n = [], len(pts)
        for i, p in enumerate(pts): d = (Vector(pts[min(i + 1, n - 1)]) - Vector(pts[max(i - 1, 0)])).normalized() * l / 2; s += [(p[0] - d.y, p[1] + d.x, z), (p[0] + d.y, p[1] - d.x, z)]
        maille('chemin', s, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], mat, g)
    if route: bande([(math.cos(a / 60 * math.tau) * (16.5 + 1.5 * math.sin(a / 60 * math.tau * 3)), math.sin(a / 60 * math.tau) * 14 - 1) for a in range(61)], 4.2, .07)
    else:
        bande([(math.sin(i * .5) * 1.1, -23 + i * 1.6) for i in range(16)], 3, .06)
        for c2 in (-1, 1): bande([(c2 * i * 1.1, -8.5 + 1.6 * math.sin(i / 10 * 1.6)) for i in range(11)], 2.3, .08)
    for m in decor: pose(m[0], m[1], m[2], m[3] * (1 if m[0] in ('arbre-livre', 'volcan') else 1.2), m[4] if len(m) > 4 else 0, 0, g)
    if id not in ('feu',):
        for i in range(34):
            a = random.random() * math.tau
            if abs(math.sin(a) + 1) < .03: continue
            r = R0 * (.9 + random.random() * .07); boule(math.cos(a) * r, math.sin(a) * r, .1, .5 + random.random() * .8, FLEURI.get(id, feuilles)[i % 3], g, .85, i % 3)
    if id in VOLE:
        for i in range(26): a = i * 2.4; r = 10 + (i * 5.3) % 17; boule(math.cos(a) * r, math.sin(a) * r * .8 - 2, -12 - (i * 3.7) % 9, 4.5 + (i * 2.3) % 4, nuage, g, .62, i % 3)
    return c, R0 * e

if quoi == 'carte':
    sc.render.resolution_x, sc.render.resolution_y = LARGE, LARGE * 3 // 2; cam = camera((0, -190, 200), (0, 0, 0), 32)
    chemins = {False: matiere('chemin', entre=('#c79a5e', '#e6c88e'), echelle=1.2), True: matiere('route', entre=('#4b5563', '#5f6b7a'), echelle=1)}
    rose = [matiere('r1', entre=('#d4608f', '#f59cc0'), echelle=3), matiere('r2', entre=('#5f9a40', '#9cc45c'), echelle=3), matiere('r3', entre=('#e98bb0', '#ffd0e0'), echelle=3)]; violet = [matiere('v1', entre=('#7a5cc8', '#b79cf0'), echelle=3), matiere('v2', entre=('#5c79c8', '#a5c0f2'), echelle=3), nuage]
    FLEURI = {'harmonie': rose, 'air': violet}
    places = {id: ile(id, cam) for id in MONDES}
    # la mer : claire autour des îles, avec un liseré d'écume
    X, Y, P = 220, 300, 1.15; ls = [(c.x, c.y, r) for id, (c, r) in places.items() if id not in VOLE]; s, col = [], []
    prof_, clair, ecume = Vector(lin('#0a5f9c')[:3]), Vector(lin('#2fb6c4')[:3]), Vector((.95, 1, 1))
    for j in range(Y):
        for i in range(X):
            x, y = (i - X / 2) * P, (j - Y / 2) * P; d = min(math.hypot(x - a, y - b) - r * 1.08 for a, b, r in ls) + 1.1 * noise.noise(Vector((x * .35, y * .35, 0))); t = min(1, max(0, d / 9)) ** .7; s.append((x, y, 0)); k = clair.lerp(prof_, min(1, t + .12 * noise.noise(Vector((x * .06, y * .06, 5))))); w = max(0, 1 - abs(d - .9) / .8) * .85; col.append((*k.lerp(ecume, w), 1))
    eau = matiere('mer', None, .16); n = eau.node_tree; w = n.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = .55; w.inputs['Detail'].default_value = 5; bu = n.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; co = n.nodes.new('ShaderNodeTexCoord'); n.links.new(co.outputs['Object'], w.inputs['Vector']); n.links.new(w.outputs['Fac'], bu.inputs['Height']); n.links.new(bu.outputs['Normal'], n.nodes['Principled BSDF'].inputs['Normal'])
    m = maille('mer', s, [(j * X + i, j * X + i + 1, (j + 1) * X + i + 1, (j + 1) * X + i) for j in range(Y - 1) for i in range(X - 1)], eau); a = m.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [k for c in col for k in c]); m.data.color_attributes.render_color_index = 0; m.data.color_attributes.active_color_index = 0
    q = cam.matrix_world; t = math.tan(cam.data.angle / 2)
    def sur(u, v, z): d = q.to_3x3() @ Vector(((u / 100 - .5) * 2 * t * 2 / 3, (.5 - v / 100) * 2 * t, -1)); return q.translation + d * ((z - q.translation.z) / d.z)
    for k, (u, v, z, r) in enumerate([(4, 3, 20, 7), (16, 1, 20, 7), (34, 1, 20, 6), (66, 1, 20, 6), (88, 2, 20, 8), (99, 9, 20, 8), (1, 27, 16, 6), (99, 30, 16, 6), (1, 53, 14, 5), (100, 53, 14, 6), (2, 73, 12, 5), (99, 97, 12, 6), (3, 98, 12, 6), (45, 99.5, 10, 4)]): # des nuages au bord
        c = sur(u, v, z)
        for i in range(7): a = i * 2.4; boule(c.x + math.cos(a) * r * (i > 0) * 1.1, c.y + math.sin(a) * r * .5 * (i > 0), c.z + (i % 3) * .5, r * (.62 if i else .85), nuage, None, .6, (i + k) % 3)
    for u, v, tour in [(37, 50, .6), (62, 49, -.7), (48, 72, 2.2), (37, 27, -.5), (64, 27, .8)]: c = sur(u, v, 0); pose('bateau', c.x, c.y, 5.5, tour, -.4)
    soleil((-.62, .30, -.72), 4.4, (1, .82, .58), .02); soleil((.5, .8, -.5), .9, (.62, .8, 1), .4)
    ou = {}
    for id, (c, r) in places.items(): p = world_to_camera_view(sc, cam, c); ou[id] = [round(p.x * 100, 1), round((1 - p.y) * 100, 1)]
    json.dump(ou, open(os.path.join(sortie, 'carte.json'), 'w')); ciel = (.62, .76, .98, 1); force = .7
else:
    sc.render.resolution_x = sc.render.resolution_y = LARGE; sc.render.film_transparent = True
    pose('maison-m-cuisine', 0, 0, 8.2); pose('geant-fraise', 4.6, -2.8, 1.9, .4); pose('geant-carotte', -4.6, -2.6, 2.4)
    for i, (x, y) in enumerate([(-3.9, 1), (4.1, 1.2), (-4.9, -.6), (5.2, -.6), (-2.9, 2.4), (3, 2.6)]): boule(x, y, .3, .75 + .2 * (i % 3), feuilles[i % 3], None, .9, i % 3)
    bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.is_shadow_catcher = True
    camera((5.5, -21, 7.5), (0, 0, 2.7), 37); soleil((-.75, .15, -.6), 4.6, (1, .78, .48), .03); soleil((.5, .8, -.5), .8, (.62, .8, 1), .4); ciel = (.9, .85, .6, 1); force = .5
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; b = sc.world.node_tree.nodes['Background']; b.inputs[0].default_value = ciel; b.inputs[1].default_value = force
sc.render.engine = 'CYCLES'; sc.cycles.samples = ECH; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 12; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = os.path.join(sortie, quoi + '.png'); bpy.ops.render.render(write_still=True)
