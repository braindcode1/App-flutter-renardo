# Ajoute à chaque salle de classe un emblème au-dessus de la porte (plaque claire + symbole en relief),
# pour reconnaître la matière de loin. Le symbole utilise le matériau « Accent » : il prend la couleur
# de la salle, comme les murs. La plaque est rattachée au nœud « Batiment » : elle suit les animations
# (Fete, Ouverture…). À lancer après pipeline_carte.py, sur les GLB déjà optimisés.
import bpy, mathutils, os

EMBLEMES = {
    # citoyennete, histoire (colonnes devant la façade) et temps (tour-horloge) sont déjà reconnaissables : pas d'emblème
    'anglais': 'Hi!', 'apprendre': '?', 'argent': '€', 'contes': '★', 'cuisine': '♨',
    'francais': 'Aa', 'geometrie': '△', 'ia': '⚙', 'libre': '♪', 'logique': '♞',
    'maths': '1+2', 'monde': '✈', 'securite': '⚠',
}


def _bb(o):
    pts = [o.matrix_world @ mathutils.Vector(c) for c in o.bound_box]
    return [min(p[i] for p in pts) for i in range(3)], [max(p[i] for p in pts) for i in range(3)]


def _blanc(me, v=0.97):
    ca = me.color_attributes.new("Col", 'BYTE_COLOR', 'POINT')
    for d in ca.data:
        d.color = (v, v, v, 1)
    me.color_attributes.active_color = ca


def ajouter_embleme(texte):
    sc = bpy.context.scene
    murs = [o for o in sc.objects if o.type == 'MESH' and o.material_slots and o.material_slots[0].material
            and 'Accent' in o.material_slots[0].material.name and _bb(o)[0][2] < 0.08]  # un mur part du sol
    murs.sort(key=lambda o: -o.dimensions.x * o.dimensions.z)
    mur = murs[0]
    accent = mur.material_slots[0].material
    (x0, y0, z0), (x1, y1, z1) = _bb(mur)
    batiment = mur.parent
    # la porte : pièce non « Accent », centrée, posée au sol, haute de 0.4 à 0.75, la plus en avant
    portes = []
    for o in sc.objects:
        if o.type != 'MESH' or o is mur or not o.material_slots or not o.material_slots[0].material:
            continue
        if 'Accent' in o.material_slots[0].material.name:
            continue
        (a0, b0, c0), (a1, b1, c1) = _bb(o)
        if abs((a0 + a1) / 2) < 0.2 and c0 < 0.1 and 0.4 < c1 < 0.75 and (a1 - a0) < 0.6:
            portes.append((b0, c1, o))
    portes.sort(key=lambda t: t[0])
    cx = 0.0
    avant = min(y0, portes[0][0]) if portes else y0
    zc = (portes[0][1] + 0.16) if portes else z1 - 0.24
    largeur = 0.38
    # plaque
    bpy.ops.mesh.primitive_cube_add(size=1, location=(cx, avant - 0.02, zc))
    plaque = bpy.context.active_object
    plaque.name = "Embleme_plaque"
    plaque.scale = (largeur, 0.04, 0.26)
    bev = plaque.modifiers.new("arrondi", 'BEVEL'); bev.width = 0.035; bev.segments = 3
    with bpy.context.temp_override(object=plaque, active_object=plaque):
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bpy.ops.object.modifier_apply(modifier=bev.name)
    creme = bpy.data.materials.get("mat_fff7e6") or bpy.data.materials.new("mat_fff7e6")
    creme.use_nodes = True
    creme.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (1.0, 0.93, 0.79, 1)
    creme.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.5
    plaque.data.materials.append(creme)
    _blanc(plaque.data)
    # symbole en relief
    cu = bpy.data.curves.new("Embleme_symbole", 'FONT')
    cu.body = texte; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = 0.012; cu.resolution_u = 3
    sym = bpy.data.objects.new("Embleme_symbole", cu); sc.collection.objects.link(sym)
    sym.rotation_euler = (1.5708, 0, 0)
    dg = bpy.context.evaluated_depsgraph_get()
    w, h = sym.evaluated_get(dg).dimensions.x, sym.evaluated_get(dg).dimensions.y
    k = min(largeur * 0.78 / max(w, 1e-3), 0.19 / max(h, 1e-3))
    sym.scale = (k, k, k)
    sym.location = (cx, avant - 0.045, zc)
    with bpy.context.temp_override(object=sym, active_object=sym, selected_objects=[sym], selected_editable_objects=[sym]):
        bpy.ops.object.convert(target='MESH')
    sym = bpy.context.view_layer.objects.get("Embleme_symbole") or sym
    sym.data.materials.clear(); sym.data.materials.append(accent)
    _blanc(sym.data)
    for o in (plaque, sym):
        mw = o.matrix_world.copy(); o.parent = batiment; o.matrix_world = mw
    return mur.name, round(largeur, 2)


def traiter_salles(dossier):
    exec(open(os.path.join(os.path.dirname(__file__) if '__file__' in globals() else OUTILS, "pipeline_carte.py"), encoding="utf-8").read(), globals())
    res = {}
    for nom, texte in EMBLEMES.items():
        f = os.path.join(dossier, f"salle-{nom}.glb")
        sc = _scene(); vider(sc)
        bpy.ops.import_scene.gltf(filepath=f)
        res[nom] = ajouter_embleme(texte)
        bpy.ops.object.select_all(action='SELECT')
        bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, use_active_scene=True,
                                  export_animations=True, export_animation_mode='ACTIONS', export_vertex_color='ACTIVE',
                                  export_all_vertex_colors=False, export_yup=True, export_apply=True)
    return res
