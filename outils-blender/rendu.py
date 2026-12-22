# Rendu EEVEE d'un GLB (pose de repos, ou une image d'une animation) en PNG, pour comparer avant/après.
#   blender.exe -b --factory-startup -P rendu.py -- <modele.glb> <sortie.png> [animation] [temps_s]
import bpy, sys, os, math
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pipeline_jeux import lire_gltf, repos_depuis_gltf, poser_au_repos, echelle_monde, actions_de

argv = sys.argv[sys.argv.index('--') + 1:]
src, png = argv[0], argv[1]
anim = argv[2] if len(argv) > 2 else None
temps = float(argv[3]) if len(argv) > 3 else 0.0

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src, import_webp_texture=True)
poser_au_repos(sc, repos_depuis_gltf(lire_gltf(src)))
if anim:  # pose d'une animation : on l'active sur chaque objet qui l'a
    for o in sc.objects:
        for act, slot, tr in actions_de(o):
            if act.name == anim:
                o.animation_data.action = act
                o.animation_data.action_slot = slot
    sc.frame_set(int(round(temps * sc.render.fps)))

# la couleur des sommets (occlusion précalculée) multiplie la couleur de base, comme dans three.js
for o in sc.objects:
    if o.type != 'MESH' or not o.data.color_attributes:
        continue
    nom_attr = o.data.color_attributes[0].name
    for slot in o.material_slots:
        m = slot.material
        if not m or not m.use_nodes or m.get('_ao'):
            continue
        nt = m.node_tree
        bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not bsdf or any(n.type in ('VERTEX_COLOR', 'ATTRIBUTE') for n in nt.nodes):
            continue
        col = nt.nodes.new('ShaderNodeVertexColor'); col.layer_name = nom_attr
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        entree = bsdf.inputs['Base Color']
        if entree.links:
            nt.links.new(entree.links[0].from_socket, mix.inputs['A'])
        else:
            mix.inputs['A'].default_value = entree.default_value
        nt.links.new(col.outputs['Color'], mix.inputs['B'])
        nt.links.new(mix.outputs['Result'], entree)
        m['_ao'] = 1

vis = [o for o in sc.objects if o.type == 'MESH' and echelle_monde(o) >= 0.01]
pts = [o.matrix_world @ Vector(c) for o in vis for c in o.bound_box]
mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
centre = (mn + mx) / 2
taille = (mx - mn).length

cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'; cam_d.ortho_scale = taille * 0.95
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam)
direction = Vector((0.9, -1.3, 0.85)).normalized()
cam.location = centre + direction * taille * 2
cam.rotation_euler = (centre - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam_d.clip_end = taille * 10
sc.camera = cam

sun_d = bpy.data.lights.new('soleil', 'SUN'); sun_d.energy = 3.2; sun_d.angle = math.radians(8)
sun = bpy.data.objects.new('soleil', sun_d); sc.collection.objects.link(sun)
sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(35))
sc.world = bpy.data.worlds.new('ciel'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.55, 0.75, 0.9, 1); bg.inputs['Strength'].default_value = 0.9

# sol clair pour l'ombre portée
me = bpy.data.meshes.new('sol'); d = taille * 3
me.from_pydata([(-d, -d, 0), (d, -d, 0), (d, d, 0), (-d, d, 0)], [], [(0, 1, 2, 3)])
sol = bpy.data.objects.new('sol', me); sc.collection.objects.link(sol); sol.location = (centre.x, centre.y, mn.z)
ms = bpy.data.materials.new('sol'); ms.use_nodes = True
ms.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.85, 0.9, 0.8, 1); me.materials.append(ms)

sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x = sc.render.resolution_y = 720
sc.render.film_transparent = False
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = png
bpy.ops.render.render(write_still=True)
