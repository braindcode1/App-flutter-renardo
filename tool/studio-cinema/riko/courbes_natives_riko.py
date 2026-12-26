"""Convertit les tubes skinnés du Riko cinéma en objets Curves natifs de Blender.
Un support filaire invisible hérite des poids de peau. Geometry Nodes copie sa
position évaluée sur les vrais points des cheveux (rayon, couleurs, courbes).
Usage: blender -b Riko_Cinema.blend -t 3 --python courbes_natives_riko.py -- Riko_Cinema_Natif.blend
"""
import bpy,sys,numpy as np
from pathlib import Path
from collections import defaultdict
scene=bpy.context.scene
OUT=Path(sys.argv[sys.argv.index('--')+1]).resolve()
groom=bpy.data.collections['02 • GROOM CINÉMA / fibres skinnées']
supports=bpy.data.collections.new('04 • SUPPORTS DE PEAU / invisibles au rendu');scene.collection.children.link(supports)
mat=bpy.data.materials.new('Riko • cheveux natifs Cycles / couleur par fibre')
mat.use_nodes=True;nt=mat.node_tree;nt.nodes.clear()
out=nt.nodes.new('ShaderNodeOutputMaterial');out.location=(470,0)
hair=nt.nodes.new('ShaderNodeBsdfHairPrincipled');hair.location=(160,0);hair.parametrization='COLOR'
hair.inputs['Roughness'].default_value=.49
hair.inputs['Radial Roughness'].default_value=.58
hair.inputs['IOR'].default_value=1.48
hair.inputs['Coat'].default_value=.055
hair.inputs['Random Roughness'].default_value=.07
att=nt.nodes.new('ShaderNodeAttribute');att.attribute_name='FurColor';att.location=(-180,0)
nt.links.new(att.outputs['Color'],hair.inputs['Color']);nt.links.new(hair.outputs['BSDF'],out.inputs['Surface'])
def hair_nodes(support):
    ng=bpy.data.node_groups.new('Riko • transfert skinné '+support.name,'GeometryNodeTree')
    ng.interface.new_socket(name='Geometry',in_out='INPUT',socket_type='NodeSocketGeometry')
    ng.interface.new_socket(name='Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry')
    n=ng.nodes;l=ng.links
    inp=n.new('NodeGroupInput');inp.location=(-500,200)
    obj=n.new('GeometryNodeObjectInfo');obj.transform_space='RELATIVE';obj.inputs['Object'].default_value=support;obj.inputs['As Instance'].default_value=False;obj.location=(-500,0)
    pos=n.new('GeometryNodeInputPosition');pos.location=(-500,-240)
    idx=n.new('GeometryNodeInputIndex');idx.location=(-500,-340)
    sample=n.new('GeometryNodeSampleIndex');sample.data_type='FLOAT_VECTOR';sample.domain='POINT';sample.clamp=False;sample.location=(-200,0)
    l.new(obj.outputs['Geometry'],sample.inputs['Geometry']);l.new(pos.outputs['Position'],sample.inputs['Value']);l.new(idx.outputs['Index'],sample.inputs['Index'])
    setp=n.new('GeometryNodeSetPosition');setp.location=(50,180)
    l.new(inp.outputs['Geometry'],setp.inputs['Geometry']);l.new(sample.outputs['Value'],setp.inputs['Position'])
    sm=n.new('GeometryNodeSetMaterial');sm.inputs['Material'].default_value=mat;sm.location=(270,180);l.new(setp.outputs['Geometry'],sm.inputs['Geometry'])
    go=n.new('NodeGroupOutput');go.location=(500,180);l.new(sm.outputs['Geometry'],go.inputs['Geometry'])
    return ng
count_all=0
for o in list(groom.objects):
    count=int(o.get('Riko_fibres',0))
    if not count:continue
    old=o.data;name=o.name;assert len(old.vertices)==count*9
    a=np.empty(len(old.vertices)*3,np.float32);old.vertices.foreach_get('co',a);a=a.reshape(count,3,3,3)
    mid=a.mean(2);rad=np.linalg.norm(a-mid[:,:,None,:],axis=-1).mean(2)
    ca=np.empty(len(old.vertices)*4,np.float32);old.color_attributes['FurColor'].data.foreach_get('color',ca);ca=ca.reshape(count,3,3,4).mean(2)
    names=[g.name for g in o.vertex_groups];weights=defaultdict(list)
    for i in range(count):
        for g in old.vertices[i*9].groups:
            q=int(round(g.weight*32))
            if q>0:weights[(g.group,q)].append(i)
    me=bpy.data.meshes.new(name+' • support skinné')
    me.vertices.add(count*3);me.vertices.foreach_set('co',mid.astype(np.float32).ravel())
    edge=(np.arange(count,dtype=np.int32)[:,None,None]*3+np.array([[0,1],[1,2]],np.int32)[None,:,:]).reshape(-1,2)
    me.edges.add(len(edge));me.edges.foreach_set('vertices',edge.ravel());me.update()
    o.data=me;o.vertex_groups.clear()
    groups={i:o.vertex_groups.new(name=names[i]) for i in sorted({i for i,q in weights})}
    for (i,q),ids in weights.items():
        vs=(np.array(ids,np.int32)[:,None]*3+np.arange(3)[None,:]).ravel()
        groups[i].add(vs.tolist(),q/32,'REPLACE')
    o.name='Support • '+name;groom.objects.unlink(o);supports.objects.link(o)
    o.hide_render=True;o.display_type='WIRE';o.hide_set(True)
    del o['Riko_fibres'];o['Riko_support_fibres']=count
    c=bpy.data.hair_curves.new(name+' • courbes natives');c.add_curves(np.full(count,3,np.int32).tolist())
    c.attributes['position'].data.foreach_set('vector',mid.astype(np.float32).ravel())
    r=c.attributes.new('radius','FLOAT','POINT');r.data.foreach_set('value',rad.astype(np.float32).ravel())
    color=c.color_attributes.new(name='FurColor',type='BYTE_COLOR',domain='POINT');color.data.foreach_set('color',ca.ravel())
    c.materials.append(mat)
    co=bpy.data.objects.new(name,c);groom.objects.link(co)
    co.parent=o.parent;co.matrix_parent_inverse=o.matrix_parent_inverse.copy();co.matrix_basis=o.matrix_basis.copy()
    mod=co.modifiers.new('Armature → positions des vraies courbes','NODES');mod.node_group=hair_nodes(o)
    co['Riko_fibres']=count;co['Riko_support']=o.name;co['Riko_fibre_points']=3
    co['Riko_groom_mode']='Hair Curves natifs / Sample Index après Armature'
    count_all+=count
    bpy.data.meshes.remove(old)
    assert len(c.curves)==count and len(c.points)==count*3
    print('HAIR_CURVES',co.name,count,'fibres',len(c.points),'points',flush=True)
assert count_all==scene['Riko_Cinema_Fibres']
for layer in scene.view_layers:
    if 'Animation légère' in layer.name:layer.layer_collection.children[supports.name].exclude=True
scene['Riko_Groom_Mode']='Hair Curves natifs Blender, shader cheveux Cycles, centres skinnés via Geometry Nodes'
scene['Riko_Cinema_Points']=count_all*3
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(OUT),compress=True)
print('HAIR_CURVES_OK',count_all,OUT,flush=True)
