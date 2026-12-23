# Cinématique « Bienvenue dans mon école » : Renardeau présente l'école, sur sa voix ecole-intro.mp3.
# Construit la scène à partir des GLB de l'appli, anime caméra, Renardeau (clips + lèvres sur la voix),
# salles, élèves et décor, puis enregistre le .blend. Rendu ensuite avec rendre_cinematique.py.
#   blender -b --factory-startup -P cinematique_ecole.py -- <dossier du dépôt> <sortie.blend>
import bpy, sys, os, json, math, random, mathutils

REPO, SORTIE = sys.argv[sys.argv.index('--') + 1:][:2]
R3D = os.path.join(REPO, 'assets', '3d')
FPS, FIN = 30, 440
VOIX_DEBUT = 61                  # la voix commence à 2 s
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS; sc.frame_start = 1; sc.frame_end = FIN


def importer(rel, loc, rotz=0.0, s=1.0, nom=None):
    avant = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(R3D, rel))
    neufs = [o for o in bpy.data.objects if o not in avant]
    g = bpy.data.objects.new(nom or ('G_' + os.path.basename(rel)[:-4]), None)
    sc.collection.objects.link(g)
    for o in neufs:
        if o.parent is None:
            o.parent = g
    g.location = loc; g.rotation_euler.z = rotz; g.scale = (s, s, s)
    return g, neufs


def boucler(objs, clip='Repos', decalage=0):
    """Joue `clip` en boucle sur toute la durée (pistes NLA créées par l'import glTF)."""
    for o in objs:
        ad = o.animation_data
        if not ad:
            continue
        ad.action = None
        for t in ad.nla_tracks:
            st = t.strips[0] if t.strips else None
            garde = bool(st and st.action and st.action.name.split('.')[0] == clip)
            t.mute = not garde
            if garde:
                long_ = max(1.0, st.action_frame_end - st.action_frame_start)
                st.frame_start = 1 - decalage % long_
                st.repeat = math.ceil((FIN + long_) / long_)


# ---------- sol : herbe, chemin, rivière, pont ----------
X_SALLES = [-15, -9, -3, 3, 9, 15]
SALLES = [('maths', '#34c759'), ('francais', '#ff5a7a'), ('geometrie', '#1aa6c8'),
          ('ia', '#6c63ff'), ('monde', '#1fa37a'), ('securite', '#e2572b')]
cases = {}
for x in range(-19, 20, 2):
    for y in range(-11, 12, 2):
        cases[(x, y)] = ('tuile-herbe', 0)
for x in range(-19, 20, 2):
    cases[(x, 1)] = ('tuile-chemin', math.pi / 2)
    cases[(x, -5)] = ('tuile-eau', 0)
for x in X_SALLES:
    cases[(x, 3)] = ('tuile-chemin', 0)
cases[(-3, 1)] = ('tuile-chemin-croisement', 0)
for y in (-1, -3, -7, -9):
    cases[(-3, y)] = ('tuile-chemin', 0)
for (x, y), (nom, rz) in cases.items():
    importer(f'carte/{nom}.glb', (x, y, 0), rz, 1.0)
importer('carte/pont.glb', (-3, -5, 0), 0, 1.4)

# ---------- salles (couleur de chaque salle sur le matériau « Accent ») ----------
def couleur(hexa):
    h = hexa.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c] + [1]

for x, (nom, coul) in zip(X_SALLES, SALLES):
    g, objs = importer(f'carte/salle-{nom}.glb', (x, 6.2, 0), 0, 3.0, nom='Salle_' + nom)
    for o in objs:
        if o.type == 'MESH':
            for slot in o.material_slots:
                if slot.material and 'Accent' in slot.material.name:
                    m = slot.material.copy(); m.name = 'Accent_' + nom
                    bsdf = m.node_tree.nodes.get('Principled BSDF')
                    if bsdf: bsdf.inputs['Base Color'].default_value = couleur(coul)
                    slot.material = m
    boucler(objs, 'Repos', decalage=x * 7)

# ---------- décor ----------
def decor(nom, loc, s=1.7, rz=0.0, clip='Repos'):
    g, objs = importer(f'carte/{nom}.glb', loc, rz, s)
    boucler(objs, clip, decalage=int(loc[0] * 13 + loc[1] * 5))
    return g

for x in range(-19, 20, 3):                       # forêt au fond
    for y in (9.5, 11.5):
        decor(random.choice(['arbre-rond', 'sapin', 'arbre-rond']), (x + random.uniform(-0.8, 0.8), y + random.uniform(-0.6, 0.6), 0),
              1.7 * random.uniform(0.85, 1.2), random.uniform(0, 6.28))
for x in (-19, 19):
    for y in range(-9, 9, 3):
        decor(random.choice(['arbre-rond', 'sapin']), (x, y + random.uniform(-0.5, 0.5), 0), 1.7 * random.uniform(0.9, 1.15))
for x in range(-17, 18, 4):                       # rive d'en face : arbres, buissons, rochers
    decor(random.choice(['arbre-rond', 'buisson', 'sapin', 'rocher']), (x + random.uniform(-1, 1), -9.5 + random.uniform(-0.6, 0.6), 0), 1.7)
for x in X_SALLES:                                # fleurs et buissons devant les classes
    decor('fleurs', (x - 2.1, 3.4, 0), 1.7)
    decor('buisson', (x + 2.2, 3.6, 0), 1.7)
for x in (-12, -5.5, 12):
    decor('lampadaire', (x, -0.35, 0), 1.7)
for x, rz in ((-7, 0), (7, 0)):
    decor('banc', (x, -0.5, 0), 1.15, rz)
decor('fontaine', (6, -2.3, 0), 1.7)
decor('bac-a-sable', (-11, -2.4, 0), 1.2)
decor('toboggan', (12.5, -2.5, 0), 1.5)
DRAPEAU = (2.4, -0.3, 0)
decor('drapeau-arrivee', DRAPEAU, 1.7)
for i, (x, y) in enumerate(((-14, 15), (-2, 14), (9, 15.5), (17, 13.5))):
    decor('nuage', (x, y, 9 + i % 2 * 1.5), 2.5)

# ---------- élèves ----------
for nom, loc, rz, clip in (('eleve-1', (-8.4, 0.9, 0), -0.3, 'Repos'), ('eleve-2', (-6.8, -0.6, 0), 0.5, 'Assis'),
                           ('eleve-3', (4.5, 1.4, 0), 0.2, 'Coucou'), ('eleve-5', (10.2, 0.5, 0), -0.4, 'Saute'),
                           ('eleve-6', (-12.5, 1.3, 0), 0.4, 'Coucou')):
    g, objs = importer(f'carte/{nom}.glb', loc, rz, 1.15)
    boucler(objs, clip, decalage=int(loc[0] * 11))

# ---------- Renardeau ----------
RENARD = mathutils.Vector((-0.6, 0.7, 0))
gR, objsR = importer('renardeau.glb', tuple(RENARD), 0, 1.0, nom='Renardeau')
for o in objsR:
    if o.name.startswith('Icosphere'):
        o.hide_render = True; o.hide_viewport = True
arm = [o for o in objsR if o.type == 'ARMATURE'][0]
meshR = [o for o in objsR if o.type == 'MESH' and not o.name.startswith('Icosphere')]
haut = max((o.matrix_world @ mathutils.Vector(c)).z for o in meshR for c in o.bound_box)
gR.scale = (1.7 / haut,) * 3
ad = arm.animation_data
ad.action = None
for t in list(ad.nla_tracks):
    ad.nla_tracks.remove(t)
acts = {a.name.split('.')[0]: a for a in bpy.data.actions if len(a.slots) and a.name.split('.')[0] in
        ('Idle_11', 'Wave_One_Hand', 'Talk_with_Hands_Open', 'Talk_with_Right_Hand_Open', 'Hop_with_Arms_Raised', 'Victory_Cheer', 'Oui')}
# enchaînement (clip, début, fin) ; pistes A/B alternées, fondus de 8 images
SEQUENCE = [('Idle_11', 1, 64), ('Wave_One_Hand', 56, 152), ('Talk_with_Hands_Open', 144, 292),
            ('Talk_with_Right_Hand_Open', 284, 362), ('Victory_Cheer', 354, FIN + 1)]
pistes = [ad.nla_tracks.new(), ad.nla_tracks.new()]
pistes[0].name, pistes[1].name = 'Corps_A', 'Corps_B'
for i, (clip, d, f) in enumerate(SEQUENCE):
    a = acts[clip]
    st = pistes[i % 2].strips.new(f'{clip}_{i}', d, a)
    if a.slots:
        st.action_slot = [s for s in a.slots][0]
    long_ = a.frame_range[1] - a.frame_range[0]
    st.repeat = max(1.0, (f - d) / long_)
    st.frame_end = f
    if i % 2:
        st.blend_in = st.blend_out = 8

# lèvres : la mâchoire suit l'ouverture de bouche de ecole-intro (bouches.json, 20 valeurs/s, décodage de l'appli)
ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
code = json.load(open(os.path.join(REPO, 'assets', 'voix', 'bouches.json'), encoding='utf-8'))['ecole-intro']
levres = bpy.data.actions.new('Levres')
slot = levres.slots.new(id_type='OBJECT', name=arm.name)
couche = levres.layers.new('Couche'); bande = couche.strips.new(type='KEYFRAME')
sac = bande.channelbag(slot, ensure=True)
fcs = [sac.fcurves.new('pose.bones["Jaw"].rotation_quaternion', index=k) for k in range(4)]
for i, ch in enumerate(code + 'A'):
    ouvert = (ALPHA.index(ch) >> 3) / 7 if ch in ALPHA else 0
    q = mathutils.Quaternion((1, 0, 0), math.radians(15 * ouvert))
    fr = VOIX_DEBUT + i * FPS / 20
    for k in range(4):
        fcs[k].keyframe_points.insert(fr, q[k], options={'FAST'})
tl = ad.nla_tracks.new(); tl.name = 'Levres'
stl = tl.strips.new('Levres', VOIX_DEBUT, levres); stl.action_slot = slot

# ---------- caméra : vue aérienne → Renardeau → les classes → le drapeau → vue d'ensemble ----------
cible = bpy.data.objects.new('Cible', None); sc.collection.objects.link(cible)
cam = bpy.data.objects.new('Camera', bpy.data.cameras.new('Camera')); sc.collection.objects.link(cam)
cam.data.lens = 35; cam.data.clip_end = 300; sc.camera = cam
c = cam.constraints.new('TRACK_TO'); c.target = cible; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
tete = RENARD + mathutils.Vector((0, 0, 1.15))
PLANS = [  # image, position caméra, point visé
    (1,   (6, -44, 30),   (0, 3, 0)),
    (50,  (2, -33, 20),   (0, 2.5, 0.5)),
    (96,  (0.6, -6.2, 1.9), tuple(tete)),
    (140, (-0.2, -5.0, 1.7), tuple(tete)),
    (175, (-16, -7.5, 4.2), (-15, 6, 2.2)),
    (285, (16, -7.5, 4.2),  (15, 6, 2.2)),
    (318, (3.2, -6.5, 2.2), ((RENARD.x + DRAPEAU[0]) / 2, 0.2, 1.0)),
    (362, (2.6, -5.6, 2.0), ((RENARD.x + DRAPEAU[0]) / 2, 0.2, 1.0)),
    (FIN, (0, -30, 19),    (0, 3, 1)),
]
for fr, p, v in PLANS:
    cam.location = p; cam.keyframe_insert('location', frame=fr)
    cible.location = v; cible.keyframe_insert('location', frame=fr)
for o in (cam, cible):
    for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
        for k in fc.keyframe_points:
            k.interpolation = 'BEZIER'; k.easing = 'AUTO'
            k.handle_left_type = k.handle_right_type = 'AUTO_CLAMPED'

# ---------- lumière, ciel, rendu ----------
soleil = bpy.data.objects.new('Soleil', bpy.data.lights.new('Soleil', 'SUN')); sc.collection.objects.link(soleil)
soleil.data.energy = 3.6; soleil.data.angle = math.radians(4)
soleil.rotation_euler = (math.radians(48), 0, math.radians(28))
monde = bpy.data.worlds.new('Ciel'); sc.world = monde
monde.use_nodes = True
fond = monde.node_tree.nodes['Background']
fond.inputs['Color'].default_value = (0.52, 0.74, 1.0, 1); fond.inputs['Strength'].default_value = 1.15
sc.render.engine = 'BLENDER_EEVEE'
sc.eevee.taa_render_samples = 16
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.resolution_x, sc.render.resolution_y = 1280, 720
sc.render.film_transparent = False
bpy.ops.wm.save_as_mainfile(filepath=SORTIE)
print('SCENE_OK', len(sc.objects), 'objets')
