# Pipeline Blender (sans fenêtre) pour les modèles des jeux de Renardeau :
#   assets/3d/circuit, assets/3d/objets, assets/3d/objets-anim, assets/3d/animaux.
# Lancement, un modèle par processus :
#   blender.exe -b --factory-startup -P pipeline_jeux.py -- <source.glb> <sortie.glb> <rapport.json>
#
# Pour chaque GLB :
#   1. remet chaque nœud dans sa pose de repos (celle du fichier d'origine, pas celle d'une image d'animation) ;
#   2. allège les pièces lourdes (Decimate 0.5 au-delà de 700 triangles), lissage par angle 40° ;
#   3. fusionne par matériau les maillages immobiles qui ont le même nœud animé au-dessus d'eux
#      (jamais les nœuds animés, les pièces cachées d'échelle ~0.001, les nœuds qui ont des enfants ni « Siege ») ;
#   4. précalcule l'occlusion ambiante dans la couleur des sommets (COLOR_0), que three.js multiplie
#      par la couleur du matériau ;
#   5. ajoute un mouvement secondaire dans « Repos » (bras/ailes qui respirent, oreilles qui frémissent)
#      quand ces nœuds existent mais ne bougeaient pas au repos : boucle sans à-coup, même durée ;
#   6. réexporte un GLB : mêmes noms d'animations, de nœuds animés et de matériaux.
import bpy, bmesh, os, sys, json, math, struct
from mathutils import Quaternion, Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from quantifier import quantifier

SEUIL_TRIS = 700
RATIO = 0.5
PROTEGES = {'Siege', 'Affiche'}        # nœuds lus par le code (getObjectByName)
SECONDAIRES_BRAS = ('BrasG', 'BrasD', 'AileG', 'AileD')
SECONDAIRES_OREILLES = ('OreilleG', 'OreilleD')


def lire_gltf(f):
    b = open(f, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    return json.loads(b[20:20 + n])


def tris(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


def echelle_monde(o):
    return max(abs(x) for x in o.matrix_world.to_scale())


# ------------------------------------------------------------------ pose de repos

def repos_depuis_gltf(j):
    """{nom: (loc, quat, scale)} en axes Blender (Z en haut), d'après les nœuds du fichier d'origine."""
    res = {}
    for n in j['nodes']:
        if 'matrix' in n:
            m = n['matrix']
            M = Matrix([[m[0], m[4], m[8], m[12]], [m[1], m[5], m[9], m[13]], [m[2], m[6], m[10], m[14]], [0, 0, 0, 1]])
            t, r, s = M.decompose()
            t, r, s = list(t), [r.x, r.y, r.z, r.w], list(s)
        else:
            t = n.get('translation', [0, 0, 0]); r = n.get('rotation', [0, 0, 0, 1]); s = n.get('scale', [1, 1, 1])
        loc = Vector((t[0], -t[2], t[1]))
        quat = Quaternion((r[3], r[0], -r[2], r[1]))
        sca = Vector((s[0], s[2], s[1]))
        res[n.get('name', '')] = (loc, quat, sca)
    return res


def poser_au_repos(sc, repos):
    """Retire l'action active (gardée de côté) et remet les transformations de repos du fichier."""
    gardees = {}
    for o in sc.objects:
        ad = o.animation_data
        if ad:
            gardees[o.name] = (ad.action, ad.action_slot if ad.action else None)
            ad.action = None
        if o.name in repos:
            loc, quat, sca = repos[o.name]
            o.rotation_mode = 'QUATERNION'
            o.location = loc; o.rotation_quaternion = quat; o.scale = sca
    bpy.context.view_layer.update()
    return gardees


# ------------------------------------------------------------------ géométrie

def lisser(me, angle_deg):
    bm = bmesh.new(); bm.from_mesh(me)
    lim = math.radians(angle_deg)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > lim)
    bm.to_mesh(me); bm.free(); me.update()


def taille_monde(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return max(max(p[i] for p in pts) - min(p[i] for p in pts) for i in range(3))


def alleger(o, ratio, taille_modele, seuil=SEUIL_TRIS, ratio_petite=0.35, transfert=False):
    """Decimate : RATIO au-delà de SEUIL_TRIS ; les petites pièces (yeux, rivets, billes < 8 % du modèle)
    ont aussi trop de facettes pour la place qu'elles prennent à l'écran : ramenées à ~35 % (64 triangles minimum)."""
    if o.type != 'MESH' or echelle_monde(o) < 0.01 or max(o.scale) < 0.01:
        return 0
    avant = tris(o)
    petite = taille_monde(o) < 0.08 * taille_modele
    if avant > seuil:
        r = ratio * (0.7 if petite else 1.0)
    elif petite and avant > 160:
        r = max(64 / avant, ratio_petite)
    else:
        return 0
    if o.data.users > 1:
        o.data = o.data.copy()
    ref = None
    if transfert:  # maillages scannés (normales bruitées) : on garde l'ombrage d'origine en recopiant ses normales
        ref = o.copy(); ref.data = o.data.copy(); ref.animation_data_clear()
        bpy.context.scene.collection.objects.link(ref)
        ref.matrix_world = o.matrix_world
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
        if o.data.has_custom_normals:
            bpy.ops.mesh.customdata_custom_splitnormals_clear()
        m = o.modifiers.new("allege", 'DECIMATE'); m.ratio = r; m.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier=m.name)
    if ref is not None:
        lisser(o.data, 180)
        with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
            t = o.modifiers.new("normales", 'DATA_TRANSFER'); t.object = ref
            t.use_loop_data = True; t.data_types_loops = {'CUSTOM_NORMAL'}; t.loop_mapping = 'POLYINTERP_NEAREST'
            bpy.ops.object.modifier_apply(modifier=t.name)
        me_ref = ref.data
        bpy.data.objects.remove(ref, do_unlink=True); bpy.data.meshes.remove(me_ref)
    else:
        lisser(o.data, 40)
    return avant - tris(o)


def cibles_animees(sc):
    noms = set()
    for o in sc.objects:
        ad = o.animation_data
        if ad and (ad.action or any(s.action for t in ad.nla_tracks for s in t.strips)):
            noms.add(o.name)
    return noms


def ancetre_anime(o, anim):
    p = o.parent
    while p is not None and p.name not in anim:
        p = p.parent
    return p.name if p else None


def fusionner(sc, anim):
    groupes = {}
    for o in sc.objects:
        if o.type != 'MESH' or len(o.material_slots) != 1 or o.name in anim or o.name in PROTEGES:
            continue
        if o.children or max(o.scale) < 0.01 or echelle_monde(o) < 0.01:
            continue
        mat = o.material_slots[0].material
        groupes.setdefault((ancetre_anime(o, anim), mat.name if mat else ''), []).append(o)
    joints = 0
    for objs in groupes.values():
        if len(objs) < 2:
            continue
        actif = objs[0]
        if actif.data.users > 1:
            actif.data = actif.data.copy()
        with bpy.context.temp_override(active_object=actif, object=actif, selected_objects=objs, selected_editable_objects=objs):
            bpy.ops.object.join()
        joints += len(objs) - 1
    return joints


# ------------------------------------------------------------------ occlusion ambiante

def ombres(sc, ao_min, samples=24):
    cibles = [o for o in sc.objects if o.type == 'MESH' and echelle_monde(o) >= 0.01 and max(o.scale) >= 0.01]
    if not cibles:
        return 0
    pts = [o.matrix_world @ Vector(c) for o in cibles for c in o.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    taille = max((mx - mn).length, 0.01)
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = samples
    sc.cycles.device = 'CPU'
    sc.world = sc.world or bpy.data.worlds.new("Monde")
    sc.world.light_settings.distance = min(1.0, max(0.03, 0.18 * taille))
    me_sol = bpy.data.meshes.new("sol_provisoire")
    d = taille * 2
    me_sol.from_pydata([(-d, -d, 0), (d, -d, 0), (d, d, 0), (-d, d, 0)], [], [(0, 1, 2, 3)])
    sol = bpy.data.objects.new("sol_provisoire", me_sol)
    sc.collection.objects.link(sol)
    sol.location = ((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z - 0.001 * taille)
    for o in cibles:
        if o.data.users > 1:
            o.data = o.data.copy()
        me = o.data
        for a in list(me.color_attributes):
            me.color_attributes.remove(a)
        ca = me.color_attributes.new("Col", 'BYTE_COLOR', 'POINT')
        me.color_attributes.active_color = ca
        me.color_attributes.render_color_index = 0
    for o in sc.objects:
        o.select_set(o in cibles)
    bpy.context.view_layer.objects.active = cibles[0]
    sc.render.bake.target = 'VERTEX_COLORS'
    with bpy.context.temp_override(active_object=cibles[0], object=cibles[0], selected_objects=cibles, selected_editable_objects=cibles):
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    bpy.data.objects.remove(sol, do_unlink=True)
    bpy.data.meshes.remove(me_sol)
    for o in cibles:
        ca = o.data.color_attributes["Col"]
        for dd in ca.data:
            v = ao_min + (1 - ao_min) * dd.color[0]
            dd.color = (v, v, v, 1.0)
    return len(cibles)


# ------------------------------------------------------------------ animations

def channelbag(action, slot):
    for lay in action.layers:
        for st in lay.strips:
            cb = st.channelbag(slot)
            if cb:
                return cb
    return None


def eval_quat(action, slot, frame):
    cb = channelbag(action, slot)
    if not cb:
        return None
    fc = {f.array_index: f for f in cb.fcurves if f.data_path == 'rotation_quaternion'}
    if len(fc) < 4:
        return None
    return Quaternion([fc[i].evaluate(frame) for i in range(4)])


def actions_de(o):
    """[(action, slot, piste NLA)] pour un objet (pistes NLA créées par l'import glTF)."""
    res = []
    ad = o.animation_data
    if ad:
        for t in ad.nla_tracks:
            for s in t.strips:
                if s.action:
                    res.append((s.action, s.action_slot, t))
    return res


def axe_principal(o, repos_q):
    """Axe (local) et sens de la plus grande rotation de l'objet dans ses autres animations (Saut, Bravo, Coucou…)."""
    meilleur = (0.0, None)
    ordre = {'Saut': 0, 'Bravo': 1, 'Coucou': 2}
    for act, slot, _ in sorted(actions_de(o), key=lambda x: ordre.get(x[0].name, 9)):
        f0, f1 = act.frame_range
        n = max(2, int(f1 - f0))
        for k in range(n + 1):
            q = eval_quat(act, slot, f0 + (f1 - f0) * k / n)
            if q is None:
                break
            dq = repos_q.inverted() @ q
            if dq.w < 0:
                dq.negate()
            ang = dq.angle
            if ang > meilleur[0] + 1e-4:
                meilleur = (ang, dq.axis.copy())
        if meilleur[1] is not None and ordre.get(act.name, 9) < 9 and meilleur[0] > 0.2:
            break
    return meilleur[1]


def bosse(u, debut, duree):
    v = (u - debut) / duree
    return math.sin(math.pi * v) ** 2 if 0 <= v <= 1 else 0.0


def ajouter_secondaire(sc, repos, fps):
    """Ajoute à « Repos » des pistes de rotation pour bras/ailes (respiration) et oreilles (frémissement)."""
    act = bpy.data.actions.get('Repos')
    if not act:
        return []
    f0, f1 = act.frame_range
    T = f1 - f0
    if T <= 0:
        return []
    deja = {o.name for o in sc.objects for a, s, _ in actions_de(o) if a == act}
    modele_piste = None
    for o in sc.objects:
        for a, s, t in actions_de(o):
            modele_piste = t
            break
        if modele_piste:
            break
    ajoutes = []
    for nom in SECONDAIRES_BRAS + SECONDAIRES_OREILLES:
        o = sc.objects.get(nom)
        if not o or nom in deja or nom not in repos:
            continue
        q0 = repos[nom][1]
        axe = axe_principal(o, q0)
        if axe is None:
            continue
        oreille = nom in SECONDAIRES_OREILLES
        slot = act.slots.new(id_type='OBJECT', name=nom)
        strip = act.layers[0].strips[0]
        cb = strip.channelbag(slot, ensure=True)
        fcs = [cb.fcurves.new('rotation_quaternion', index=i) for i in range(4)]
        n = max(8, int(round(T / fps * 15)))  # 15 clés par seconde
        for k in range(n + 1):
            u = k / n
            if oreille:
                debut = 0.58 if nom.endswith('G') else 0.62
                # frémissement : un petit coup, puis un second plus faible (0 en dehors : boucle intacte)
                ang = math.radians(14) * (bosse(u, debut, 0.08) + 0.5 * bosse(u, debut + 0.09, 0.08))
            else:
                ang = math.radians(7) * (0.5 - 0.5 * math.cos(2 * math.pi * u))  # 0 aux deux bouts : boucle sans à-coup
            q = q0 @ Quaternion(axe, ang)
            for i in range(4):
                kp = fcs[i].keyframe_points.insert(f0 + T * u, q[i], options={'FAST'})
                kp.interpolation = 'LINEAR'
        for fc in fcs:
            fc.update()
        ad = o.animation_data or o.animation_data_create()
        tr = ad.nla_tracks.new()
        tr.name = 'Repos'
        st = tr.strips.new('Repos', int(f0), act)
        st.action_slot = slot
        if modele_piste is not None:
            tr.mute = modele_piste.mute
        ajoutes.append(nom)
    return ajoutes


# ------------------------------------------------------------------ export

def compter(sc):
    objs = [o for o in sc.objects if o.type == 'MESH']
    return len(objs), sum(tris(o) for o in objs)


def traiter(src, dst, options):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    j = lire_gltf(src)
    bpy.ops.import_scene.gltf(filepath=src, merge_vertices=True, import_webp_texture=True)
    repos = repos_depuis_gltf(j)
    m0, t0 = compter(sc)
    gardees = poser_au_repos(sc, repos)
    anim = cibles_animees(sc)
    visibles = [o for o in sc.objects if o.type == 'MESH' and echelle_monde(o) >= 0.01]
    pts = [o.matrix_world @ Vector(c) for o in visibles for c in o.bound_box] or [Vector()]
    taille = max(max(p[i] for p in pts) - min(p[i] for p in pts) for i in range(3))
    allege = sum(alleger(o, options.get('ratio', RATIO), taille, options.get('seuil', SEUIL_TRIS), options.get('ratio_petite', 0.35), options.get('transfert_normales', False)) for o in list(sc.objects)) if options.get('alleger', True) else 0
    joints = fusionner(sc, anim) if options.get('fusionner', True) else 0
    nb_ao = ombres(sc, options.get('ao_min', 0.62)) if options.get('ao', True) else 0
    sec = ajouter_secondaire(sc, repos, sc.render.fps) if options.get('secondaire', True) else []
    # l'action active n'est pas remise : toutes les animations sont dans les pistes NLA de l'import,
    # et sans action active les nœuds gardent exactement leur pose de repos à l'export.
    bpy.context.view_layer.update()
    kw = dict(filepath=dst, export_format='GLB', use_active_scene=True, export_animations=True,
              export_animation_mode='ACTIONS', export_force_sampling=options.get('echantillonner', False),
              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_yup=True, export_apply=True,
              export_extras=True, export_lights=False, export_cameras=False)
    if options.get('image_format'):
        kw['export_image_format'] = options['image_format']
    bpy.ops.export_scene.gltf(**kw)
    q = quantifier(dst) if options.get('quantifier', True) else {}
    m1, t1 = compter(sc)
    return {"modele": os.path.basename(src), "pieces": [m0, m1], "triangles": [t0, t1], "fusionnees": joints,
            "ao": nb_ao, "secondaire": sec, "quantification": q, "actions_actives_retirees": len(gardees)}


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:]
    src, dst, rapport = argv[0], argv[1], argv[2]
    options = json.loads(argv[3]) if len(argv) > 3 else {}
    try:
        res = traiter(src, dst, options)
    except Exception as e:
        import traceback
        res = {"modele": os.path.basename(src), "erreur": repr(e), "trace": traceback.format_exc()}
    json.dump(res, open(rapport, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
