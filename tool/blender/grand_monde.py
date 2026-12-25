"""Le Grand Monde : maisons des villages (modèles libres Kenney « City Kit Suburban », licence CC0, https://kenney.nl) et petit théâtre des épisodes.
Chaque maison devient un seul maillage : couleurs de la palette dans les sommets, ombre douce au pied et sous les toits, arêtes adoucies.
  python grand_monde.py <dossier des GLB Kenney> <dossier de sortie>   (module bpy), puis compresser.mjs <sortie> assets/3d/aventure"""
import sys, math, random
from pathlib import Path
import bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2]); OUT.mkdir(exist_ok=True, parents=True)
vide = lambda: bpy.ops.wm.read_factory_settings(use_empty=True)
lin = lambda c: tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)
hexa = lambda h: lin([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])


def cuire(ob, force=.55, portee=2.2, nb=60):
    """L'ombre de contact, dans la couleur des coins (`nb` rayons par sommet)."""
    me = ob.data; bm = bmesh.new(); bm.from_mesh(me); arbre = BVHTree.FromBMesh(bm); bm.free(); random.seed(4)
    rayons = []
    while len(rayons) < nb:
        v = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1)))
        if .1 < v.length < 1: rayons.append(v.normalized())
    coul = me.color_attributes['Color']; garde = {}
    for l in me.loops:
        n = l.normal; k = (l.vertex_index, round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if k not in garde:
            p = me.vertices[l.vertex_index].co + n * .02; t = 0; m = 0
            for r in rayons:
                r = r if r.dot(n) > 0 else -r; m += 1
                h = arbre.ray_cast(p, r, portee)
                t += (1 - h[3] / portee) if h[0] is not None else (0.6 if r.z < 0 and p.z < .6 else 0)
            garde[k] = 1 - force * t / m
        a = garde[k]; c = coul.data[l.index].color; coul.data[l.index].color = (c[0] * a, c[1] * a, c[2] * a, 1)


def sortir(ob, nom):
    m = bpy.data.materials.new('Peint'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .82
    n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Color'; m.node_tree.links.new(n.outputs[0], b.inputs['Base Color'])
    ob.data.materials.clear(); ob.data.materials.append(m); ob.name = nom
    while ob.data.uv_layers: ob.data.uv_layers.remove(ob.data.uv_layers[0])
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=str(OUT / f'{nom}.glb'), use_selection=True, export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print(nom, len(ob.data.loop_triangles) or sum(len(p.vertices) - 2 for p in ob.data.polygons), 'triangles')


def adoucir(ob, large, angle=.6):
    m = ob.modifiers.new('b', 'BEVEL'); m.width = large; m.segments = 1; m.limit_method = 'ANGLE'; m.angle_limit = angle; m.harden_normals = False
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.modifier_apply(modifier='b')


def maison(f, nom, haut):
    vide(); bpy.ops.import_scene.gltf(filepath=str(f)); obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    for o in obs:
        me = o.data; img = next((n.image for m in me.materials if m and m.use_nodes for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None)
        w, h = img.size; px = list(img.pixels); uv = me.uv_layers.active.data; c = me.color_attributes.get('Color') or me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
        for p in me.polygons:
            u = sum((uv[i].uv for i in p.loop_indices), Vector((0, 0))) / len(p.loop_indices); x, y = int(u.x % 1 * w) % w, int(u.y % 1 * h) % h; q = lin(px[(y * w + x) * 4:(y * w + x) * 4 + 3])
            for i in p.loop_indices: c.data[i].color = (*q, 1)
        me.color_attributes.active_color = c
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    z = [v.co.z for v in ob.data.vertices]; k = haut / (max(z) - min(z)); ob.scale = (k,) * 3; bpy.ops.object.transform_apply(scale=True)
    for p in ob.data.polygons: p.use_smooth = False
    cuire(ob, .3, .9); sortir(ob, nom)


class Atelier:
    def __init__(s): vide(); s.l = []
    def finir(s, ob, c, large=.05):
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        if large: adoucir(ob, large)
        a = ob.data.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER'); q = hexa(c)
        for d in a.data: d.color = (*q, 1)
        s.l.append(ob); return ob
    def cube(s, c, p, t, r=(0, 0, 0), large=.05): bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=r); o = bpy.context.object; o.scale = t; return s.finir(o, c, large)
    def tube(s, c, p, r1, r2, h, n=14, r=(0, 0, 0), large=.04): bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r1, radius2=r2, depth=h, location=p, rotation=r); return s.finir(bpy.context.object, c, large)
    def boule(s, c, p, t, n=14): bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, location=p); o = bpy.context.object; o.scale = t if isinstance(t, tuple) else (t,) * 3; bpy.ops.object.shade_smooth(); return s.finir(o, c, 0)
    def forme(s, c, pts, ep, p, r=(0, 0, 0), large=.05):
        bm = bmesh.new(); v = [bm.verts.new((x, 0, z)) for x, z in pts]; f = bm.faces.new(v); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, ep, 0), verts=[x for x in e['geom'] if isinstance(x, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new('f'); bm.to_mesh(me); o = bpy.data.objects.new('f', me); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = r; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; return s.finir(o, c, large)
    def fin(s, nom, force=.5):
        bpy.ops.object.select_all(action='DESELECT')
        for o in s.l: o.select_set(True)
        bpy.context.view_layer.objects.active = s.l[0]; bpy.ops.object.join(); ob = bpy.context.object; ob.data.color_attributes.active_color = ob.data.color_attributes['Color']; cuire(ob, force); sortir(ob, nom)


ETOILE = lambda R: [(math.sin(i * math.pi / 5) * (R if i % 2 == 0 else R * .46), math.cos(i * math.pi / 5) * (R if i % 2 == 0 else R * .46)) for i in range(10)]


def theatre():
    """Le cadre de scène d'un épisode : l'avant est vers -y (donc +z dans le jeu), l'ouverture fait 15 m."""
    a = Atelier(); bois, clair, or_, rouge, sombre = '#8a5630', '#c88a4e', '#ffc53d', '#c43d4e', '#9c2c40'
    for s in (-1, 1):
        a.cube('#7a6a5c', (s * 8.3, 0, .3), (1.9, 1.9, .6), large=.12); a.tube(bois, (s * 8.3, 0, 4.4), .62, .5, 7.8, 12)
        for z in (.95, 7.9): a.tube(or_, (s * 8.3, 0, z), .74, .74, .34, 14)
        for k in range(5): a.tube(clair, (s * 8.3, 0, 2 + k * 1.25), .66, .64, .12, 12)
        a.boule(or_, (s * 8.3, 0, 9.1), .62); a.boule('#fff3c4', (s * 8.3, -.75, 6.9), .34)
        for k in range(7):  # le rideau relevé
            z = 7.9; x = s * (7.55 - k * .46); a.tube(rouge if k % 2 else sombre, (x, .28 + (k % 2) * .16, z - (3.1 - k * .33)), .34, .27, (6.2 - k * .66), 8, large=0)
        a.boule(or_, (s * 7.1, -.05, 4.2), (.5, .4, .24))
    arc = [(math.cos(math.pi * t / 14) * 8.9, 7.9 + math.sin(math.pi * t / 14) * 2.1) for t in range(15)] + [(math.cos(math.pi * t / 14) * 8.1, 7.7 + math.sin(math.pi * t / 14) * .95) for t in range(14, -1, -1)]
    a.forme(bois, arc, .7, (0, -.35, 0), large=.08); a.forme(clair, [(x * .97, 7.86 + (z - 7.7) * .72) for x, z in arc], .84, (0, -.42, 0), large=.05)
    for k in range(9):  # les festons
        x = -6.8 + k * 1.7; z = 8.35 + .85 * math.sqrt(max(0, 1 - (x / 8.4) ** 2)); a.boule(rouge if k % 2 else sombre, (x, .05, z - .35), (.98, .26, .62), 12)
    a.forme(or_, ETOILE(1.35), .42, (0, -.7, 10.35), large=.08)
    for s in (-1, 1): a.forme('#ffe28a', ETOILE(.55), .3, (s * 4.6, -.62, 9.35), (0, s * .3, 0), large=.04)
    a.fin('theatre')


def fleche():
    """Le poteau indicateur des carrefours ; les noms sont écrits par le jeu."""
    a = Atelier(); a.tube('#8a5630', (0, 0, 1.9), .16, .13, 3.8, 10); a.boule('#ffc53d', (0, 0, 3.95), .24); a.cube('#7a6a5c', (0, 0, .12), (.8, .8, .24), large=.08)
    a.fin('poteau')


def totem():
    """La borne d'un quartier : un livre ouvert sur un socle, où tourne l'objet géant de la matière."""
    a = Atelier(); a.tube('#a99a86', (0, 0, .35), 2.9, 2.6, .7, 20, large=.14); a.tube('#c9bba4', (0, 0, .95), 2.2, 2, .5, 20, large=.12); a.tube('#ffc53d', (0, 0, 1.26), 2.05, 2.05, .14, 24, large=.05)
    for i in range(8): t = i * math.pi / 4; a.boule('#ffe9a8', (math.cos(t) * 2.62, math.sin(t) * 2.62, .78), .2, 10)
    a.fin('socle')


if __name__ == '__main__':
    quoi = sys.argv[3:] or ['maisons', 'theatre', 'poteau', 'socle']
    if 'maisons' in quoi:
        for i, (l, h) in enumerate([('a', 6.2), ('d', 6.4), ('g', 6.8), ('k', 6.2), ('n', 7), ('s', 7.2)]): maison(next(SRC.rglob(f'building-type-{l}.glb')), f'maison-{i + 1}', h)
    if 'theatre' in quoi: theatre()
    if 'poteau' in quoi: fleche()
    if 'socle' in quoi: totem()
