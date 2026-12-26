"""Blender 4.3: import original editable curve guides independently of rig.
blender -b -t 4 --python blender_groom_guides.py -- DIR_GUIDES OUT.blend
Each character collection is in the authoritative source-space coordinates.
Curves intentionally not parented to a rig: exports already have skinning.
"""
import bpy,json,sys,math
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:];src,out=args[:2]
names=sorted(x.stem for x in Path(src).glob('*.json')) if '--all' in args else ('lina','noe','awa','kenji')
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for k,name in enumerate(names):
 d=json.loads((Path(src)/(name+'.json')).read_text())
 coll=bpy.data.collections.new('Groom | '+name.title());bpy.context.scene.collection.children.link(coll)
 curve=bpy.data.curves.new('Guides éditables | '+name,'CURVE')
 curve.dimensions='3D';curve.resolution_u=1;curve.bevel_depth=1.;curve.bevel_resolution=2;curve.use_fill_caps=True
 mat=bpy.data.materials.new('Fibre | '+name);mat.use_nodes=True
 color=d['sourceColor'];lin=lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
 mat.diffuse_color=(*[lin(c) for c in color],1.)
 bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=mat.diffuse_color;bs.inputs['Roughness'].default_value=.60
 if bs.inputs.get('Sheen Weight'):bs.inputs['Sheen Weight'].default_value=.12
 curve.materials.append(mat)
 for f in d['guides']:
  spl=curve.splines.new('POLY');spl.points.add(len(f['points'])-1)
  for point,xyz,r in zip(spl.points,f['points'],f['radius']):
   point.co=(*xyz,1.);point.radius=max(float(r),.00006)
 ob=bpy.data.objects.new(name.title()+' | fibres '+str(len(d['guides'])),curve);coll.objects.link(ob)
 ob.location.x=(k-1.5)*.8 if len(names)<=4 else (k%7-3)*.8
 if len(names)>4:ob.location.y=(k//7)*.8
 ob['geometry']='Editable original-space curve guides; corresponding mesh baked in GLB.'
 ob['guides']=len(d['guides']);print('GUIDES',name,len(d['guides']),flush=True)
bpy.context.scene.unit_settings.system='METRIC'
bpy.ops.wm.save_as_mainfile(filepath=out,compress=True)
