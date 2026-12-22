# Pipeline Blender pour les modèles de la carte de Renardeau (assets/3d/carte/*.glb).
# À lancer dans Blender (onglet Scripting ou via le serveur MCP) :
#   exec(open(r"...\outils\pipeline_carte.py", encoding="utf-8").read()); traiter_tout(SRC, DST)
#
# Pour chaque GLB :
#   1. allège les maillages lourds (sphères 28x18, cônes…) sans toucher aux pièces cachées ;
#   2. fusionne, par matériau, les pièces qui bougent ensemble (même nœud animé au-dessus d'elles) :
#      les animations restent identiques, il y a seulement beaucoup moins d'objets à dessiner ;
#   3. précalcule les ombres de contact (occlusion ambiante) dans la couleur des sommets (COLOR_0),
#      que three.js multiplie tout seul par la couleur du matériau ;
#   4. réexporte un GLB avec les mêmes noms d'animations, de nœuds animés et le matériau « Accent ».
import bpy, bmesh, os, json, math

TUILES = {'tuile-herbe', 'tuile-chemin', 'tuile-chemin-virage', 'tuile-chemin-croisement', 'tuile-eau'}
SEUIL_TRIS = 700      # au-delà, une pièce est allégée
RATIO = 0.5           # part des triangles gardés
AO_MIN = 0.62         # couleur la plus sombre dans les creux (1 = aucune ombre)
SCENE = "Pipeline_Carte"


def _scene():
    sc = bpy.data.scenes.get(SCENE) or bpy.data.scenes.new(SCENE)
    bpy.context.window.scene = sc
    return sc


def vider(sc):
    for o in list(sc.collection.all_objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for c in list(sc.collection.children):
        bpy.data.collections.remove(c)
    for a in list(bpy.data.actions):  # le fichier ne doit contenir que les animations du modèle en cours
        bpy.data.actions.remove(a)
    for _ in range(3):
        for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.armatures, bpy.data.images, bpy.data.curves, bpy.data.textures):
            for d in list(coll):
                if d.users == 0:
                    coll.remove(d)


def cibles_animees():
    """Noms des objets qui portent une piste d'animation (toutes actions confondues)."""
    noms = set()
    for o in bpy.context.scene.objects:
        ad = o.animation_data
        if not ad:
            continue
        acts = [ad.action] if ad.action else []
        for t in ad.nla_tracks:
            acts += [s.action for s in t.strips if s.action]
        if acts:
            noms.add(o.name)
    return noms


def tris(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


def alleger(o):
    if o.type != 'MESH' or tris(o) <= SEUIL_TRIS or max(o.scale) < 0.01:
        return 0
    avant = tris(o)
    if o.data.users > 1:  # géométrie partagée par le générateur : copie propre à cette pièce
        o.data = o.data.copy()
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
        if o.data.has_custom_normals:
            bpy.ops.mesh.customdata_custom_splitnormals_clear()
        m = o.modifiers.new("allege", 'DECIMATE'); m.ratio = RATIO; m.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier=m.name)
    lisser(o.data, 40)
    return avant - tris(o)


def lisser(me, angle_deg):
    """Ombrage lisse, arêtes vives au-delà de angle_deg (équivalent de « Smooth by Angle », sans modificateur)."""
    bm = bmesh.new(); bm.from_mesh(me)
    lim = math.radians(angle_deg)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > lim)
    bm.to_mesh(me); bm.free(); me.update()


def tuiles_sans_jointure():
    """Tuiles : les dalles (herbe, terre, eau) et les bandes de chemin qui touchent le bord de la case étaient
    des cubes arrondis, d'où une rainure visible entre deux tuiles. On les remplace par des pavés à arêtes vives
    de même taille : posées côte à côte, les tuiles forment un sol continu."""
    import mathutils
    n = 0
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH' or tris(o) > 320:
            continue
        pts = [o.matrix_world @ mathutils.Vector(c) for c in o.bound_box]
        lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
        touche = any(abs(lo[i]) > 0.99 or abs(hi[i]) > 0.99 for i in (0, 1))
        if not touche:
            continue
        loc = [min(c[i] for c in o.bound_box) for i in range(3)], [max(c[i] for c in o.bound_box) for i in range(3)]
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts:
            v.co = mathutils.Vector([loc[0][i] + (v.co[i] + 0.5) * (loc[1][i] - loc[0][i]) for i in range(3)])
        me = bpy.data.meshes.new(o.data.name + "_vif")
        bm.to_mesh(me); bm.free()
        for m in o.data.materials:
            me.materials.append(m)
        o.data = me
        n += 1
    return n


def ancetre_anime(o, anim):
    p = o.parent
    while p is not None and p.name not in anim:
        p = p.parent
    return p.name if p else None


def fusionner(anim, tout_fusionner=False):
    """Regroupe les maillages non animés par (nœud animé au-dessus, matériau) et les joint."""
    groupes = {}
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or len(o.material_slots) != 1:
            continue
        if not tout_fusionner and o.name in anim:
            continue
        if max(o.scale) < 0.01:  # pièces cachées (confettis, cadenas…) : animées par la taille, on n'y touche pas
            continue
        mat = o.material_slots[0].material
        cle = (None if tout_fusionner else ancetre_anime(o, anim), mat.name if mat else '')
        groupes.setdefault(cle, []).append(o)
    joints = 0
    for (_, _), objs in groupes.items():
        if len(objs) < 2:
            continue
        actif = objs[0]
        if actif.data.users > 1:  # sinon la fusion se recopierait dans toutes les pièces qui partagent ce maillage
            actif.data = actif.data.copy()
        with bpy.context.temp_override(active_object=actif, selected_editable_objects=objs, selected_objects=objs, object=actif):
            bpy.ops.object.join()
        joints += len(objs) - 1
    return joints


def ombres(sc):
    """Occlusion ambiante précalculée dans la couleur des sommets, avec un sol provisoire pour l'ombre au pied."""
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 24
    sc.cycles.device = 'CPU'
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -0.001))
    sol = bpy.context.active_object
    cibles = [o for o in sc.objects if o.type == 'MESH' and o is not sol and max(o.scale) >= 0.01 and o.visible_get()]
    for o in cibles:
        if o.data.users > 1:  # chaque pièce reçoit ses propres ombres
            o.data = o.data.copy()
        me = o.data
        for a in list(me.color_attributes):
            me.color_attributes.remove(a)
        ca = me.color_attributes.new("Col", 'BYTE_COLOR', 'POINT')  # par sommet : pas de sommets dédoublés, fichier plus léger
        me.color_attributes.active_color = ca
        me.color_attributes.render_color_index = 0
    bpy.ops.object.select_all(action='DESELECT')
    for o in cibles:
        o.select_set(True)
    bpy.context.view_layer.objects.active = cibles[0]
    sc.render.bake.target = 'VERTEX_COLORS'
    sc.world = sc.world or bpy.data.worlds.new("Monde")
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    bpy.data.objects.remove(sol, do_unlink=True)
    for o in cibles:  # creux à AO_MIN, surfaces dégagées à 1 : jamais noir
        ca = o.data.color_attributes["Col"]
        for d in ca.data:
            v = AO_MIN + (1 - AO_MIN) * d.color[0]
            d.color = (v, v, v, 1.0)
    return len(cibles)


def compter():
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    return len(objs), sum(tris(o) for o in objs)


def traiter(src, dst, ao=True):
    nom = os.path.splitext(os.path.basename(src))[0]
    sc = _scene(); vider(sc)
    bpy.ops.import_scene.gltf(filepath=src)
    m0, t0 = compter()
    anim = cibles_animees()
    if nom in TUILES:
        tuiles_sans_jointure()
    allege = sum(alleger(o) for o in list(sc.objects))
    joints = fusionner(anim, tout_fusionner=nom in TUILES)  # tuiles : l'appli ne joue pas leur animation
    nb_ao = ombres(sc) if ao else 0
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', use_selection=True, use_active_scene=True, export_animations=True,
                              export_animation_mode='ACTIONS', export_vertex_color='ACTIVE',
                              export_all_vertex_colors=False, export_yup=True, export_apply=True,
                              export_extras=False, export_lights=False, export_cameras=False)
    m1, t1 = compter()
    return {"modele": nom, "pieces": [m0, m1], "triangles": [t0, t1], "fusionnees": joints, "ao": nb_ao}


def traiter_tout(src_dir, dst_dir, noms=None, ao=True):
    os.makedirs(dst_dir, exist_ok=True)
    res = []
    for f in sorted(os.listdir(src_dir)):
        if not f.endswith('.glb') or (noms and f[:-4] not in noms):
            continue
        try:
            res.append(traiter(os.path.join(src_dir, f), os.path.join(dst_dir, f), ao=ao))
        except Exception as e:  # on continue : le rapport dit lequel a échoué
            res.append({"modele": f, "erreur": repr(e)})
    with open(os.path.join(dst_dir, "_rapport.json"), "w", encoding="utf-8") as fh:
        json.dump(res, fh, ensure_ascii=False, indent=1)
    return res


# ---------- lancement sans bloquer Blender (un modèle par tour de minuterie) ----------
def lancer_en_fond(src_dir, dst_dir, noms=None, ao=True):
    os.makedirs(dst_dir, exist_ok=True)
    fichiers = [f for f in sorted(os.listdir(src_dir)) if f.endswith('.glb') and (not noms or f[:-4] in noms)]
    etat = {"fait": [], "reste": len(fichiers)}
    rapport = os.path.join(dst_dir, "_rapport.json")
    def tour():
        if not fichiers:
            etat["fini"] = True
            json.dump(etat, open(rapport, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            return None
        f = fichiers.pop(0)
        try:
            etat["fait"].append(traiter(os.path.join(src_dir, f), os.path.join(dst_dir, f), ao=ao))
        except Exception as e:
            etat["fait"].append({"modele": f, "erreur": repr(e)})
        etat["reste"] = len(fichiers)
        json.dump(etat, open(rapport, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        return 0.05
    bpy.app.timers.register(tour, first_interval=0.1)
