"""Rendre un geste Riko à partir du fichier .blend autonome, sans recréer le groom.
Exemple :
 blender -b ours-cinema.blend -t 2 -P rendre_clip_cinema.py -- Coucou /sortie --poster .5
 blender -b ours-cinema.blend -t 2 -P rendre_clip_cinema.py -- Danse /sortie --sequence --step 2
PNG sans musique, libre de monter ensuite dans le logiciel de montage souhaité.
"""
import argparse,sys,pathlib,json,math,importlib.util
import bpy
from mathutils import Vector

def load_renderer():
 spec=importlib.util.spec_from_file_location('riko_render',pathlib.Path(__file__).with_name('studio_animaux.py'))
 m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('clip');p.add_argument('out',type=pathlib.Path)
g=p.add_mutually_exclusive_group(required=True);g.add_argument('--poster',type=float);g.add_argument('--sequence',action='store_true')
p.add_argument('--step',type=int,default=1);p.add_argument('--res',type=int,default=768);p.add_argument('--samples',type=int,default=64);p.add_argument('--oidn',type=pathlib.Path)
p.add_argument('--no-fit',action='store_true')
a=p.parse_args(sys.argv[sys.argv.index('--')+1:]);a.out.mkdir(parents=True,exist_ok=True)
root=next(o for o in bpy.data.objects if 'clips' in o);clips=json.loads(root['clips'])
assert a.clip in clips,(a.clip,list(clips))
c=clips[a.clip];first=c['debut'];last=first+c['duree_frames'];scene=bpy.context.scene
scene.cycles.samples=a.samples;scene.cycles.use_denoising=False;scene.render.resolution_x=a.res;scene.render.resolution_y=a.res
scene.frame_start=first;scene.frame_end=math.floor(last)
def under_root(o):
 while o:
  if o==root:return True
  o=o.parent
 return False
if not a.no_fit:
 # Fit the whole requested clip, including a jump, rather than losing limbs from a fixed portrait.
 objs=[o for o in bpy.data.objects if o.type=='MESH' and not o.hide_render and under_root(o)]
 pts=[]
 for t in (0,.18,.36,.54,.72,.90,1):
  f=first+(last-first)*t;scene.frame_set(int(f),subframe=f-int(f));bpy.context.view_layer.update()
  pts.extend(o.matrix_world@Vector(v) for o in objs for v in o.bound_box)
 bounds=[Vector((min(v[i] for v in pts) for i in range(3))),Vector((max(v[i] for v in pts) for i in range(3)))]
 center=(bounds[0]+bounds[1])*.5;size=bounds[1]-bounds[0];cam=scene.camera
 view=(cam.rotation_euler.to_matrix()@Vector((0,0,-1))).normalized();dist=(cam.location-center).length
 cam.location=center-view*dist
 cam.data.ortho_scale=max(size.z,size.x,size.y)*1.25
render=load_renderer().render
if a.poster is not None:
 f=first+(last-first)*max(0,min(1,a.poster));scene.frame_set(int(f),subframe=f-int(f))
 path=a.out/(root.name.lower()+'-'+a.clip.lower()+'.png');render(scene,path,a.oidn)
else:
 for f in range(first,math.floor(last)+1,max(1,a.step)):
  scene.frame_set(f);render(scene,a.out/(root.name.lower()+'-'+a.clip.lower()+'-%04d.png'%(f-first)),a.oidn)
print('CLIP_RENDU',root.name,a.clip,a.out,flush=True)
