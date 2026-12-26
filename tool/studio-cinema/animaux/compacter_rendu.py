"""Optimise uniquement une COPIE de scène pour le rendu Cycles à mémoire contrainte.
Fusionne les Hair Curves de même parent animé et les lobes statiques de la crinière.
Positions, rayons, couleurs et nombre de poils conservés; Actions non modifiées.
blender -b lion-cinema.blend -t 1 --python compacter_rendu.py -- lion-rendu.blend
"""
import bpy,sys,pathlib,json,math
import numpy as np
from mathutils import Matrix

scene=bpy.context.scene;root=next(o for o in bpy.data.objects if 'clips' in o)
start_count=root['groom_racines'];groups={}
for o in bpy.data.objects:
 if o.type=='CURVES' and 'racines' in o and o.parent:
  parent=o.parent.parent or o.parent
  groups.setdefault(parent.name,[]).append(o)
for name,objects in groups.items():
 if len(objects)<2:continue
 parent=bpy.data.objects[name];points=[];radii=[];colors=[];sizes=[]
 mat=objects[0].data.materials[0]
 for o in objects:
  cu=o.data;k=len(cu.curves);npnt=len(cu.points)
  p=np.empty(npnt*3,np.float32);cu.position_data.foreach_get('vector',p);p=p.reshape(-1,3)
  m=np.array(parent.matrix_world.inverted()@o.matrix_world);p=p@m[:3,:3].T+m[:3,3]
  r=np.empty(npnt,np.float32);cu.attributes['radius'].data.foreach_get('value',r);r*=abs(np.linalg.det(m[:3,:3]))**(1/3)
  c=np.empty(k*4,np.float32);cu.attributes['FurColor'].data.foreach_get('color',c);c=c.reshape(-1,4)
  assert npnt%k==0;size=npnt//k;sizes.extend([size]*k)
  points.append(p.astype(np.float32));radii.append(r);colors.append(c)
 data=bpy.data.hair_curves.new('Groom compact '+name);data.add_curves(sizes)
 data.position_data.foreach_set('vector',np.concatenate(points).reshape(-1));ra=data.attributes.new('radius','FLOAT','POINT');ra.data.foreach_set('value',np.concatenate(radii))
 ca=data.attributes.new('FurColor','FLOAT_COLOR','CURVE');ca.data.foreach_set('color',np.concatenate(colors).reshape(-1));data.materials.append(mat)
 obj=bpy.data.objects.new('Duvet compact · '+name,data);objects[0].users_collection[0].objects.link(obj);obj.parent=parent;obj.matrix_parent_inverse=Matrix.Identity(4);obj.matrix_basis=Matrix.Identity(4);obj['racines']=len(sizes);obj['support']='Fusion de supports statiques du pivot '+name
 for o in objects:
  old=o.data;bpy.data.objects.remove(o,do_unlink=True)
  if old.users==0:bpy.data.hair_curves.remove(old)
# Join the static mane lobes: no animated node is touched.
head=bpy.data.objects.get('Tete');mane=[o for o in head.children if o.type=='MESH' and not o.hide_render and not o.animation_data and abs(o.location.y)<.12 and (o.location.x**2+o.location.z**2)**.5>.24 and max(o.dimensions)>.22]
if len(mane)>1:
 bpy.ops.object.select_all(action='DESELECT')
 for o in mane:o.select_set(True)
 bpy.context.view_layer.objects.active=mane[0];bpy.ops.object.join();bpy.context.object.name='Crinière compacte · volumes intacts'
assert sum(o.get('racines',0) for o in bpy.data.objects if o.type=='CURVES')==start_count
scene['Riko • Copie rendu']='Grooms et lobes statiques regroupés. Nombre de racines, pivots, couleurs, positions et Actions préservés.'
path=pathlib.Path(sys.argv[-1]);bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(path.resolve()),compress=True)
print('COPIE_COMPACTE',path,start_count,len(groups),len(mane),flush=True)
