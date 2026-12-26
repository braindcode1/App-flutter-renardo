"""L’école de Riko — version cinéma autonome (Blender 4.3+, Cycles).
Entrée : un GLB animal v2/v3 issu de jeux-src/outils/animaux-finition.mjs.
Sortie : .blend (groom natif), rendu réel et contrôle d'intégrité des 10 clips.
Utilisation : blender -b -t 2 -P studio_animaux.py -- INPUT.glb OUTPUT_DIR --density 24000 --res 768 --samples 48 --before
Les objets de poils/plumes restent enfants de leur support : tous les gestes sont conservés.
Ce fichier est distinct des GLB mobiles; aucun poids supplémentaire dans l'AAB.
"""
import argparse, sys, pathlib, hashlib, json, math, re, array, subprocess, tempfile
import numpy as np
import bpy
import bmesh
from mathutils import Vector, Matrix, Quaternion
from mathutils.kdtree import KDTree

ANIMAUX=('souris','poule','poussin','mouton','cochon','canard','tortue','loup','lion','vache','herisson','ecureuil','chouette','lapin','castor','blaireau','ours','faon')
CLIPS=('Repos','Coucou','Saut','Danse','Bravo','Oups','Roulade','Gigote','ClinOeil','FouRire')
BIRDS={'poule','poussin','canard','chouette'}
MAMMALS=set(ANIMAUX)-BIRDS-{'tortue','cochon'}
SNOUTS={'souris','lapin','lion','loup','castor','ecureuil','faon','herisson','ours','blaireau'}
ROOT=None
def args():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('input',type=pathlib.Path);p.add_argument('output',type=pathlib.Path)
 p.add_argument('--sans-sdf',action='store_true',help='Mode mémoire réduite : garde les volumes de tête séparés')
 p.add_argument('--density',type=int,default=26000,help='Nombre de racines de poils au mètre carré')
 p.add_argument('--res',type=int,default=768);p.add_argument('--samples',type=int,default=48)
 p.add_argument('--oidn',type=pathlib.Path,help='Binaire oidnDenoise officiel, optionnel (si Blender est compilé sans OIDN)')
 p.add_argument('--before',action='store_true');p.add_argument('--no-render',action='store_true');p.add_argument('--no-save',action='store_true')
 p.add_argument('--pose',default='Repos',choices=CLIPS);p.add_argument('--fraction',type=float,default=.16)
 return p.parse_args(sys.argv[sys.argv.index('--')+1:])
def vectornorm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-10)
def smooth(a,b,x):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def srgb_linear(x): return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
def hexcol(s): return tuple(srgb_linear(int(s[i:i+2],16)/255) for i in (0,2,4))
def mat_color(obj):
 if not obj.data.materials:return np.array([.25,.16,.08])
 m=obj.data.materials[0]
 if m.use_nodes:
  n=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
  if n:return np.array(n.inputs['Base Color'].default_value[:3])
 return np.array(m.diffuse_color[:3])
def principled(m):
 m.use_nodes=True;return next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
def set_input(n,k,v):
 if n and k in n.inputs:n.inputs[k].default_value=v
def clear_input(m,n,k):
 if n and k in n.inputs:
  for link in list(n.inputs[k].links):m.node_tree.links.remove(link)
def mesh_role(o):return o.data.materials[0].name.split('_')[0] if o.type=='MESH' and o.data.materials else ''
def in_group(o,g):
 while o:
  if o.name.startswith(g):return True
  o=o.parent
 return False
def namebase(o):return o.name.split('.')[0]
def is_main_head(o):
 return o.type=='MESH' and o.parent and o.parent.name=='Tete' and abs(o.location.x)<.04 and abs(o.location.y)<.06 and abs(o.location.z)<.09 and min(o.dimensions)>.30 and max(o.dimensions)>.50
def is_main_body(o):
 return o.type=='MESH' and o.parent and o.parent.name=='Interieur' and abs(o.location.x)<.06 and abs(o.location.y)<.10 and o.location.z>.25 and min(o.dimensions)>.32 and max(o.dimensions)>.50
def is_muzzle(o):
 return o.type=='MESH' and o.parent and o.parent.name=='Tete' and abs(o.location.x)<.025 and o.location.y<-.18 and o.location.z<-.025 and .10<max(o.scale)<.30
def is_nose(o):
 return o.type=='MESH' and o.parent and o.parent.name=='Tete' and abs(o.location.x)<.025 and o.location.y<-.25 and -.16<o.location.z<.01 and .026<max(o.scale)<.09 and mesh_role(o)=='fini'
def is_foot(o):
 return o.type=='MESH' and o.parent and o.parent.name=='Interieur' and abs(o.location.x)>.08 and o.location.z<.11 and max(o.scale)>.065
def is_mane(o,species):
 return species=='lion' and o.type=='MESH' and o.parent and o.parent.name=='Tete' and abs(o.location.y)<.12 and (o.location.x**2+o.location.z**2)**.5>.24 and max(o.scale)>.12
def is_mask_patch(o,species):
 return species=='blaireau' and o.type=='MESH' and o.parent and o.parent.name=='Tete' and .08<abs(o.location.x) and o.scale.x<.18 and o.location.z>-.25
def find_mesh(g,pred):return next((o for o in bpy.data.objects if o.type=='MESH' and o.parent==g and pred(o)),None)
def freeze_data(o):
 # Import may share sphere geometry among many instances. All sculpting is local to one object.
 if o.data.users>1:o.data=o.data.copy()
 return o.data
def smooth_mesh(o):
 if o.type=='MESH':
  for p in o.data.polygons:p.use_smooth=True

def actions_fingerprint():
 out=[]
 for a in sorted(bpy.data.actions,key=lambda x:x.name):
  fcs=[]
  for f in a.fcurves:
   fcs.append((f.data_path,f.array_index,[(tuple(k.co),tuple(k.handle_left),tuple(k.handle_right),k.interpolation) for k in f.keyframe_points]))
  out.append((a.name,fcs))
 return {'actions':len(out),'fcurves':sum(len(z[1]) for z in out),'keyframes':sum(len(f[2]) for z in out for f in z[1]),'sha256':hashlib.sha256(json.dumps(out).encode()).hexdigest()}
def arranger_clips(scene,root):
 durations={}
 for o in bpy.data.objects:
  if not o.animation_data:continue
  for t in o.animation_data.nla_tracks:
   for s in t.strips:
    if t.name in CLIPS:durations[t.name]=max(durations.get(t.name,0),float(s.action_frame_end-s.action_frame_start))
 assert set(durations)==set(CLIPS),durations
 starts={};pos=1
 for name in CLIPS:
  starts[name]=pos;scene.timeline_markers.new(name,frame=pos);pos+=math.ceil(durations[name])+9
 for o in bpy.data.objects:
  if not o.animation_data:continue
  ad=o.animation_data;ad.action=None;ad.use_nla=True
  for t in ad.nla_tracks:
   if t.name not in starts:continue
   t.mute=False;t.is_solo=False
   for s in t.strips:
    dur=s.action_frame_end-s.action_frame_start
    s.frame_start=starts[t.name];s.frame_end=starts[t.name]+dur
    s.blend_type='REPLACE';s.extrapolation='NOTHING';s.influence=1;s.use_auto_blend=False
    s.action.use_fake_user=True
 scene.frame_start=1;scene.frame_end=pos-9;scene.render.fps=24
 root['clips']=json.dumps({k:{'debut':starts[k],'duree_frames':durations[k]} for k in CLIPS},ensure_ascii=False)
 scene.frame_set(starts['Repos'])
 return starts,durations

def camera_lights(scene,objects,res,samples):
 # Fixed framing for the original and the final character.
 pts=[o.matrix_world@Vector(v) for o in objects for v in o.bound_box]
 lo=Vector((min(v[i] for v in pts) for i in range(3)));hi=Vector((max(v[i] for v in pts) for i in range(3)))
 w,h=hi.x-lo.x,hi.z-lo.z;center=Vector(((hi.x+lo.x)*.5,(hi.y+lo.y)*.5,.5*(hi.z+lo.z)))
 stage=bpy.data.collections.new('STUDIO · caméra et éclairage');scene.collection.children.link(stage)
 def to_stage(o):
  for c in list(o.users_collection):c.objects.unlink(o)
  stage.objects.link(o)
 def look(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
 bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,lo.z-.015));floor=bpy.context.object;floor.name='Cyclorama · ivoire chaud';to_stage(floor)
 fm=bpy.data.materials.new('Studio | crème');fm.use_nodes=True;n=principled(fm);n.inputs['Base Color'].default_value=(*hexcol('ede0c6'),1);n.inputs['Roughness'].default_value=.82;floor.data.materials.append(fm)
 # Véritable fond cyclorama, éclairé : pas d'horizon noir derrière les animaux.
 verts=[];faces=[];z0=lo.z-.014
 for i in range(25):
  t=math.pi/2*i/24;y=1.8+1.6*math.sin(t);z=z0+1.6*(1-math.cos(t))
  verts.extend([(-20,y,z),(20,y,z)])
 verts.extend([(-20,3.4,z0+8),(20,3.4,z0+8)])
 for i in range(25):faces.append((2*i,2*i+1,2*i+3,2*i+2))
 me=bpy.data.meshes.new('Cyclorama continu');me.from_pydata(verts,[],faces);me.update();me.materials.append(fm)
 cy=bpy.data.objects.new('Fond cyclorama',me);stage.objects.link(cy)
 for p in me.polygons:p.use_smooth=True
 bpy.ops.object.camera_add(location=(center.x+2.35,center.y-5.7,center.z+.32));cam=bpy.context.object;cam.name='CAM · portrait 3/4';to_stage(cam);look(cam,center+Vector((0,0,.02)))
 cam.data.type='ORTHO';cam.data.ortho_scale=max(h,w)*1.22;cam.data.lens=65;scene.camera=cam
 def light(name,pos,power,size,col,target):
  d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=col
  o=bpy.data.objects.new(name,d);stage.objects.link(o);o.location=pos;look(o,target);return o
 light('Key · grande softbox',(-3.2,-4,4.8),450,3.8,(1,.95,.89),center)
 light('Fill · ivoire doux',(3.5,-2.8,2.5),130,3.2,(.91,.96,1),center)
 light('Rim · duvet',(1.0,2.5,4.0),480,2.7,(1,.92,.82),center)
 light('Fond · éclairage dégradé',(0,.8,4.0),300,3.5,(1,.95,.88),(0,3.4,1.5))
 light('Catchlight · regard',(-.4,-3.3,1.9),36,1.25,(1,.97,.90),center+Vector((0,0,.15)))
 scene.world=bpy.data.worlds.new('Ambiance de studio');scene.world.use_nodes=True
 wn=scene.world.node_tree.nodes.get('Background');wn.inputs['Color'].default_value=(.24,.19,.15,1);wn.inputs['Strength'].default_value=.60
 scene.render.engine='CYCLES';scene.cycles.samples=samples;scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.018
 scene.cycles.max_bounces=6;scene.cycles.diffuse_bounces=3;scene.cycles.glossy_bounces=3;scene.cycles.transparent_max_bounces=4
 scene.render.resolution_x=res;scene.render.resolution_y=res;scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
 scene.view_settings.view_transform='AgX'
 try:scene.view_settings.look='AgX - Medium High Contrast'
 except:pass
 scene.view_settings.exposure=.0
 return stage

def write_pfm(path,pixels,w,h):
 with open(path,'wb') as f:
  f.write(f'PF\n{w} {h}\n-1.0\n'.encode());f.write(np.asarray(pixels,dtype='<f4').reshape(h,w,3).tobytes())
def read_pfm(path):
 with open(path,'rb') as f:
  assert f.readline().strip()==b'PF';w,h=map(int,f.readline().split());scale=float(f.readline());a=np.fromfile(f,'<f4' if scale<0 else '>f4').reshape(h,w,3)
 return w,h,a*np.fabs(scale)
def image_to_pfm(src,dst):
 img=bpy.data.images.load(str(src),check_existing=False);w,h=img.size
 arr=np.empty(w*h*4,np.float32);img.pixels.foreach_get(arr);write_pfm(dst,arr.reshape(h,w,4)[:,:,:3],w,h)
 bpy.data.images.remove(img)
def render(scene,p,oidn=None):
 if not oidn:
  scene.render.filepath=str(p.resolve());bpy.ops.render.render(write_still=True);return
 oidn=oidn.resolve();assert oidn.is_file(),oidn
 # Denoising feature passes plus raw HDR. OIDN receives linear values, before AgX.
 with tempfile.TemporaryDirectory(prefix='passes-',dir=p.parent) as tmp:
  d=pathlib.Path(tmp);vl=scene.view_layers[0];vl.cycles.denoising_store_passes=True
  scene.use_nodes=True;n=scene.node_tree.nodes;n.clear();ln=scene.node_tree.links
  rl=n.new('CompositorNodeRLayers');comp=n.new('CompositorNodeComposite');ln.new(rl.outputs['Image'],comp.inputs[0])
  fo=n.new('CompositorNodeOutputFile');fo.base_path=str(d);fo.format.file_format='OPEN_EXR';fo.format.color_mode='RGB';fo.format.color_depth='32'
  fo.file_slots.clear()
  for name,pass_name in [('color','Image'),('albedo','Denoising Albedo'),('normal','Denoising Normal')]:
   slot=fo.file_slots.new(name);fo.file_slots[-1].path=name+'-'
   ln.new(rl.outputs[pass_name],fo.inputs[name])
  raw=p.with_name(p.stem+'-raw.png');scene.render.filepath=str(raw.resolve())
  try:
   bpy.ops.render.render(write_still=True)
   for name in ['color','albedo','normal']:
    src=next(d.glob(name+'-*.exr'));image_to_pfm(src,d/(name+'.pfm'))
   subprocess.run([str(oidn),'--device','cpu','--hdr',str(d/'color.pfm'),'--alb',str(d/'albedo.pfm'),'--nrm',str(d/'normal.pfm'),'--threads','2','--quality','high','-o',str(d/'denoised.pfm')],check=True)
   w,h,arr=read_pfm(d/'denoised.pfm');img=bpy.data.images.new('Image débruitée (HDR linéaire)',width=w,height=h,alpha=False,float_buffer=True)
   img.pixels.foreach_set(np.concatenate([arr,np.ones((h,w,1),np.float32)],axis=2).astype(np.float32).reshape(-1));img.save_render(str(p.resolve()),scene=scene);bpy.data.images.remove(img)
   print('OIDN_HDR_AUX',p,flush=True)
  finally:
   scene.node_tree.nodes.clear();scene.use_nodes=False;vl.cycles.denoising_store_passes=False
 return

def coat_pigment(o,species):
 if species not in {'ours','lion','castor','faon'} or mesh_role(o)!='pelage':return
 def dark(c):
  c=np.asarray(c,dtype=float);w=smooth(.22,.49,(c[...,0]-c[...,1])/np.maximum(c[...,0],.02))
  return c*(1-w[...,None]*np.array([.20,.26,.33]))
 if o.data.color_attributes:
  me=freeze_data(o);ca=me.color_attributes.get('Color') or me.color_attributes[0]
  aa=np.empty(len(ca.data)*4,np.float32);ca.data.foreach_get('color',aa);aa=aa.reshape(-1,4);aa[:,:3]=np.clip(dark(aa[:,:3]),0,1);ca.data.foreach_set('color',aa.reshape(-1))
 else:
  if not o.data.materials:return
  me=freeze_data(o);m=me.materials[0].copy();me.materials[0]=m;n=principled(m)
  val=np.clip(dark(mat_color(o)),0,1);set_input(n,'Base Color',(*val,1));m.diffuse_color=(*val,1)

def studio_surface(o,species):
 role=mesh_role(o);name=namebase(o)
 for m in o.data.materials:
  if not m:continue
  n=principled(m)
  if not n:continue
  if role in {'pelage','plumage','peau'}:
   clear_input(m,n,'Normal')
   set_input(n,'Roughness',.76 if role!='peau' else .51)
   set_input(n,'Specular IOR Level',.25)
   set_input(n,'Subsurface Weight',.018 if role!='peau' else .055)
   set_input(n,'Sheen Weight',.18 if role!='peau' else .07);set_input(n,'Sheen Roughness',.65)
   if role=='peau' and not m.node_tree.nodes.get('Peau · pores fins'):
    tx=m.node_tree.nodes.new('ShaderNodeTexNoise');tx.name='Peau · pores fins';tx.inputs['Scale'].default_value=145;tx.inputs['Detail'].default_value=2.2
    bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.0014;bump.inputs['Strength'].default_value=.18
    m.node_tree.links.new(tx.outputs['Fac'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs['Normal'],n.inputs['Normal'])
  if name.startswith('Sclere'):
   set_input(n,'Base Color',(*hexcol('fff7e6'),1));set_input(n,'Roughness',.15);set_input(n,'Coat Weight',.30);set_input(n,'Coat Roughness',.09);set_input(n,'Subsurface Weight',.045)
  elif name.startswith('Iris'):
   set_input(n,'Roughness',.14);set_input(n,'Coat Weight',.35);set_input(n,'Coat Roughness',.09);set_input(n,'Specular IOR Level',.48)
  elif name.startswith('Pupille'):
   set_input(n,'Base Color',(*hexcol('100b09'),1));set_input(n,'Roughness',.105);set_input(n,'Coat Weight',.42);set_input(n,'Coat Roughness',.065)
  elif name.startswith(('Sourcil','Paupiere','Sourire','Moustache')):
   set_input(n,'Roughness',.66);set_input(n,'Specular IOR Level',.18)
   if name.startswith('Sourcil'):set_input(n,'Base Color',(*tuple(np.maximum(mat_color(o)*.70,.012)),1))
  if is_nose(o) or (role=='fini' and o.parent and o.parent.name=='Tete' and species in BIRDS and abs(o.location.x)<.06 and o.location.y<-.22):
   set_input(n,'Roughness',.34 if species not in BIRDS else .42);set_input(n,'Coat Weight',.18);set_input(n,'Coat Roughness',.24);set_input(n,'Subsurface Weight',.02)
   if not m.node_tree.nodes.get('Truffe · micrograin'):
    tex=m.node_tree.nodes.new('ShaderNodeTexNoise');tex.name='Truffe · micrograin';tex.inputs['Scale'].default_value=85;tex.inputs['Detail'].default_value=2.2;tex.inputs['Roughness'].default_value=.72
    bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.21;bump.inputs['Distance'].default_value=.004;m.node_tree.links.new(tex.outputs['Fac'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs['Normal'],n.inputs['Normal'])

def sculpt(o,species):
 if o.type!='MESH':return
 name=namebase(o)
 if name.startswith('Reflet'):
  # Les catchlights proviennent maintenant des softboxes. Objet conservé par prudence.
  o.hide_render=True;o.hide_set(True);return
 if name.startswith('Pupille'):
  o.scale.x*=.88;o.scale.z*=.88
 elif name.startswith('Iris'):
  o.scale.x*=1.025;o.scale.z*=1.025
 elif name.startswith('Sclere'):
  o.scale.x*=1.01;o.scale.y*=.95;o.location.y+=.004
 elif name.startswith('Sourcil'):
  o.location.y-=.008
 elif name=='Sourire':
  # rapproche le trait de la peau, sans changer l'animation du groupe Tete.
  o.location.y+=.002;o.scale.x*=1.22
 if is_nose(o):
  me=freeze_data(o)
  for v in me.vertices:
   x,y,z=v.co
   d=math.exp(-((abs(x)-.42)/.24)**2-((z+.14)/.31)**2)*smooth(.25,.84,-y)
   v.co.x=x*(.94+.10*z);v.co.y=y+.10*d
  me.update()
 elif is_muzzle(o) and species in SNOUTS:
  o.scale.x*=1.05
  me=freeze_data(o)
  for v in me.vertices:
   x,y,z=v.co;pad=math.exp(-((abs(x)-.46)/.37)**2-((z+.06)/.62)**2)*smooth(.2,.7,-y)
   v.co.y=y-.075*pad;v.co.x=x*(1+.025*pad)
  me.update()
 elif is_main_head(o) and species in MAMMALS and species!='blaireau':
  me=freeze_data(o)
  for v in me.vertices:
   x,y,z=v.co;jaw=smooth(.15,.95,-z);cheek=math.exp(-((abs(x)-.53)/.29)**2-((z+.20)/.37)**2)*smooth(.25,.75,-y)
   v.co.x=x*(1-.055*jaw);v.co.y=y-.055*cheek
  me.update()
 elif in_group(o,'Oreille') and species in {'ours','lapin','lion','souris','ecureuil','castor','faon'} and o.parent and o.parent.name.startswith('Oreille'):
  siblings=[x for x in o.parent.children if x.type=='MESH']
  main=max(siblings,key=lambda x:x.dimensions.length,default=o)
  if main==o and any(x!=o and x.location.y<o.location.y-.018 for x in siblings):
   me=freeze_data(o)
   for v in me.vertices:
    x,y,z=v.co;r=math.sqrt(x*x+z*z);v.co.y+=.46*math.exp(-(r/.57)**2)*smooth(.18,.86,-y)
   me.update()
  if main!=o and max(o.scale)>.04 and o.location.y<main.location.y-.02:
   me=freeze_data(o);o.location.y-=.004
   for v in me.vertices:
    x,y,z=v.co;r=math.sqrt(x*x+z*z);v.co.y+=.30*math.exp(-(r/.60)**2)*smooth(.2,.85,-y)
   me.update()
   m=o.data.materials[0].copy();o.data.materials[0]=m;n=principled(m)
   if species=='lapin':tone='dda9a3'
   elif species in {'ours','lion'}:tone='c98f64'
   else:tone='d8aa91'
   set_input(n,'Base Color',(*hexcol(tone),1));m.diffuse_color=(*hexcol(tone),1)
 elif species in {'ours','souris','cochon','loup','lion','blaireau','herisson','ecureuil'} and o.parent and o.parent.name=='Interieur' and abs(o.location.x)>.10 and o.location.z<.12 and o.location.y<-.20 and max(o.scale)<.06:
  o.location.y+=.115;o.location.z=.012;o.rotation_mode='XYZ';o.rotation_euler.x=math.pi/2
 elif is_foot(o) and species in MAMMALS and species not in {'faon','vache','mouton'}:
  me=freeze_data(o)
  for v in me.vertices:
   x,y,z=v.co;groove=math.exp(-((abs(x)-.31)/.085)**2)*smooth(.45,.85,-y)*math.exp(-((z-.1)/.70)**2)
   v.co.y+=.11*groove
  me.update()
 if is_main_head(o) or is_main_body(o) or is_nose(o) or is_muzzle(o) :
  mod=o.modifiers.new('Studio · surface lissée','SUBSURF');mod.levels=1;mod.render_levels=1;mod.show_only_control_edges=True
 smooth_mesh(o)

def sdf_union_mesh(parts, parent, step=.011, radius=.057):
 # The existing characters are parametrically sculpted ellipsoids. Reconstruct
 # their smooth union as a signed-distance surface instead of relying on the
 # topology of glTF UV seams. Marching tetrahedra on a bounded grid.
 inv=parent.matrix_world.inverted()
 mtx=[np.asarray(inv@o.matrix_world,dtype=np.float32) for o in parts]
 bounds=np.asarray([tuple(inv@o.matrix_world@Vector(v)) for o in parts for v in o.bound_box])
 lo=bounds.min(axis=0)-.055;hi=bounds.max(axis=0)+.055
 dims0=tuple(int(math.ceil((hi[i]-lo[i])/step))+1 for i in range(3))
 if math.prod(dims0)>1450000:step*=((math.prod(dims0)/1450000)**(1/3))*1.02
 axes=[np.linspace(lo[i],hi[i],int(math.ceil((hi[i]-lo[i])/step))+1,dtype=np.float32) for i in range(3)]
 dims=tuple(len(a) for a in axes);print('SDF_GRID',[o.name for o in parts],dims,flush=True);grid=np.stack(np.meshgrid(*axes,indexing='ij'),axis=-1).reshape(-1,3)
 field=None
 for i,M in enumerate(mtx):
  B=np.linalg.inv(M[:3,:3]);q=(grid-M[:3,3])@B.T
  sc=np.linalg.svd(M[:3,:3],compute_uv=False).min()
  d=(np.linalg.norm(q,axis=1)-1)*sc
  if i==0:
   d-=.008*np.exp(-((np.abs(q[:,0])-.50)/.29)**2-((q[:,2]+.20)/.32)**2)*smooth(.25,.75,-q[:,1])
  else:
   d-=.004*np.exp(-((np.abs(q[:,0])-.42)/.29)**2-((q[:,2]+.05)/.55)**2)*smooth(.25,.75,-q[:,1])
  if field is None:field=d.astype(np.float32)
  else:
   h=np.maximum(radius-np.abs(field-d),0)/radius
   field=(np.minimum(field,d)-.25*radius*h*h).astype(np.float32)
 values=field.reshape(dims)
 offsets=np.array([[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],dtype=np.int32)
 v0=values[:-1,:-1,:-1];mn=v0.copy();mx=v0.copy()
 for x,y,z in offsets[1:]:
  view=values[x:x+dims[0]-1,y:y+dims[1]-1,z:z+dims[2]-1]
  np.minimum(mn,view,out=mn);np.maximum(mx,view,out=mx)
 active=np.argwhere((mn<0)&(mx>=0));del mn,mx
 tets=((0,5,1,6),(0,1,2,6),(0,2,3,6),(0,3,7,6),(0,7,4,6),(0,4,5,6))
 verts=[];faces=[];cache={}
 for i,j,k in active:
  q=offsets+np.array((i,j,k));ids=np.ravel_multi_index(q.T,dims);d=field[ids]
  def edge(a,b):
   ia,ib=int(ids[a]),int(ids[b]);key=(min(ia,ib),max(ia,ib))
   old=cache.get(key)
   if old is not None:return old
   u=float(d[a]/(d[a]-d[b]));p=(grid[ia]+(grid[ib]-grid[ia])*u)
   cache[key]=len(verts);verts.append(tuple(p));return len(verts)-1
  for tet in tets:
   neg=[a for a in tet if d[a]<0];pos=[a for a in tet if d[a]>=0]
   if len(neg)==1:faces.append(tuple(edge(neg[0],x) for x in pos))
   elif len(pos)==1:faces.append(tuple(edge(pos[0],x) for x in reversed(neg)))
   elif len(neg)==2:
    a,b=neg;c,d_=pos;faces.append((edge(a,c),edge(a,d_),edge(b,d_),edge(b,c)))
 return verts,faces

def fuse_surfaces(parts,parent,collection,name,role='pelage',voxel=.0085,blend=.027):
 # Sculpt union in the articulated parent's local space. Original sources remain
 # hidden in the .blend; they can be recovered by artists. No action targets removed.
 deps=bpy.context.evaluated_depsgraph_get();inv=parent.matrix_world.inverted()
 samples=[];source_areas=[]
 for ob in parts:
  ev=ob.evaluated_get(deps);me=ev.to_mesh(preserve_all_data_layers=True,depsgraph=deps);M=inv@ev.matrix_world
  coords=[M@v.co for v in me.vertices]
  me.calc_loop_triangles();area=sum(((coords[t.vertices[1]]-coords[t.vertices[0]]).cross(coords[t.vertices[2]]-coords[t.vertices[0]])).length*.5 for t in me.loop_triangles);source_areas.append(area)
  col=np.repeat(mat_color(ob)[None,:],len(coords),axis=0)
  if me.color_attributes:
   ca=me.color_attributes.get('Color') or me.color_attributes[0]
   cc=np.empty(len(ca.data)*4,np.float32);ca.data.foreach_get('color',cc);cc=cc.reshape(-1,4)[:,:3]
   if ca.domain=='POINT':col=cc
   else:
    accum=np.zeros((len(coords),3));num=np.zeros(len(coords))
    ids=np.array([l.vertex_index for l in me.loops],dtype=np.int32);np.add.at(accum,ids,cc);np.add.at(num,ids,1)
    col=accum/np.maximum(num[:,None],1)
  kd=KDTree(len(coords))
  for i,v in enumerate(coords):kd.insert(v,i)
  kd.balance();samples.append((kd,col));ev.to_mesh_clear()
 # Explicit smooth signed-distance union: no open UV seam, no lost head volume.
 verts,faces=sdf_union_mesh(parts,parent,step=max(.010,voxel),radius=.055)
 mesh=bpy.data.meshes.new(name+' • union SDF');mesh.from_pydata(verts,[],faces);mesh.update()
 bm=bmesh.new();bm.from_mesh(mesh)
 bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00006)
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
 bm.to_mesh(mesh);bm.free();mesh.update()
 ob=bpy.data.objects.new(name,mesh);collection.objects.link(ob);ob.parent=parent
 bpy.context.view_layer.objects.active=ob;ob.select_set(True)
 smoothmod=ob.modifiers.new('Sculpture • jonction douce','SMOOTH');smoothmod.factor=.38;smoothmod.iterations=3
 bpy.ops.object.modifier_apply(modifier=smoothmod.name)
 area=sum(p.area for p in ob.data.polygons)
 print('FUSION_VOLUME',name,'source',source_areas,'union',area,flush=True)
 if not (.67*max(source_areas)<=area<=1.30*sum(source_areas)):
  print('FUSION_FALLBACK',name,'surfaces originales conservées',flush=True)
  bpy.data.objects.remove(ob,do_unlink=True);return None
 # Transfer the original skin/fur color at each vertex; softly blend only close seams.
 ca=ob.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT');colors=[]
 for v in ob.data.vertices:
  found=[(kd.find(v.co),c) for kd,c in samples]
  ds=np.array([q[0][2] for q in found]);weights=np.exp(-((ds-ds.min())/blend)**2);w=weights/weights.sum()
  color=sum((q[1][q[0][1]]*w[k] for k,q in enumerate(found)),np.zeros(3));colors.append((*np.clip(color,.002,1),1))
 ca.data.foreach_set('color',np.asarray(colors,np.float32).reshape(-1))
 mat=bpy.data.materials.new(role+'_sculpt_union');mat.use_nodes=True;n=principled(mat)
 attr=mat.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='Color';mat.node_tree.links.new(attr.outputs['Color'],n.inputs['Base Color'])
 set_input(n,'Roughness',.78);set_input(n,'Sheen Weight',.2);set_input(n,'Subsurface Weight',.025);ob.data.materials.append(mat)
 for p in ob.data.polygons:p.use_smooth=True
 for p in parts:p.hide_render=True;p.hide_set(True);p['Riko • Source originale']=name
 ob['Riko • Sources']=','.join(p.name for p in parts);ob['Riko • Aire union']=area;ob['Riko • Aire source principale']=max(source_areas)
 return ob

def fuse_face(orig,species,collection):
 if species not in {'ours','lapin','lion','loup','castor','ecureuil','faon','chouette'}:return []
 head=max((o for o in orig if is_main_head(o)),key=lambda o:o.dimensions.length,default=None)
 if not head:return []
 assert head.dimensions.length>.70 and mesh_role(head) in {'pelage','plumage','peau'},(head.name,head.dimensions)
 parts=[head]
 if species=='chouette':
  parts.extend([o for o in orig if o.parent==head.parent and .13<abs(o.location.x)<.24 and o.location.y<-.18 and max(o.scale)>.14 and mesh_role(o)=='plumage'])
 else:parts.extend(o for o in orig if is_muzzle(o) and o!=head)
 if len(parts)<2:return []
 # Muzzle and forehead remain anatomical volumes rather than separately attached spheres.
 obj=fuse_surfaces(parts,head.parent,collection,'Tête sculptée · museau intégré','plumage' if species=='chouette' else 'pelage',.0085,.030)
 return [obj] if obj else []

def paint_species_patterns(orig,species):
 # Paint the cow and badger's official black markings directly into the fur.
 # Keep every original patch available but avoid raised plastic decals.
 if species not in {'vache','blaireau'}:return 0
 count=0
 for target in [o for o in orig if is_main_head(o) or (species=='vache' and is_main_body(o))]:
  candidates=[]
  for p in orig:
   if p==target or p.parent!=target.parent or p.hide_render or mesh_role(p)!='pelage':continue
   if target.parent.name=='Interieur' and p.location.z<.23:continue # pattes et sabots jamais effacés
   c=mat_color(p);dim=p.dimensions
   if c.max()<.18 and .075<max(dim)<.48 and .05<min(dim)<.35:candidates.append(p)
  if not candidates:continue
  # Apply the surface subdivision before coloring to make the fur pattern smooth.
  dep=bpy.context.evaluated_depsgraph_get();ev=target.evaluated_get(dep)
  new=bpy.data.meshes.new_from_object(ev,preserve_all_data_layers=True,depsgraph=dep)
  target.data=new;target.modifiers.clear()
  nv=len(new.vertices);co=np.empty(nv*3,np.float32);new.vertices.foreach_get('co',co);co=co.reshape(-1,3)
  M=np.asarray(target.matrix_world,dtype=float);world=co@M[:3,:3].T+M[:3,3]
  base=np.repeat(mat_color(target)[None,:],nv,axis=0)
  if new.color_attributes:
   ca=new.color_attributes.get('Color') or new.color_attributes[0]
   cc=np.empty(len(ca.data)*4,np.float32);ca.data.foreach_get('color',cc);cc=cc.reshape(-1,4)[:,:3]
   if ca.domain=='POINT':base=cc
   else:
    accum=np.zeros((nv,3));num=np.zeros(nv);ids=np.array([l.vertex_index for l in new.loops],dtype=np.int32)
    np.add.at(accum,ids,cc);np.add.at(num,ids,1);base=accum/np.maximum(num[:,None],1)
   new.color_attributes.remove(ca)
  for patch in candidates:
   A=np.asarray(patch.matrix_world,dtype=float);q=(world-A[:3,3])@np.linalg.inv(A[:3,:3]).T
   mask=1-smooth(.83,1.12,np.linalg.norm(q,axis=1))
   if mask.max()<.30:continue
   base=base*(1-mask[:,None])+mat_color(patch)*mask[:,None]
   patch.hide_render=True;patch.hide_set(True);patch['Riko • Source originale']='Motif peint dans '+target.name;count+=1
  ca=new.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT');ca.data.foreach_set('color',np.column_stack([np.clip(base,.002,1),np.ones(nv)]).astype(np.float32).reshape(-1))
  m=bpy.data.materials.new('pelage_motifs_intégrés');m.use_nodes=True;n=principled(m)
  attr=m.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='Color';m.node_tree.links.new(attr.outputs['Color'],n.inputs['Base Color'])
  set_input(n,'Roughness',.79);set_input(n,'Sheen Weight',.2);set_input(n,'Subsurface Weight',.025)
  new.materials.clear();new.materials.append(m)
  for face in new.polygons:face.use_smooth=True
 return count

def fur_material():
 m=bpy.data.materials.new('Studio | duvet et pelage · couleur individuelle');m.use_nodes=True
 nd=m.node_tree.nodes;nd.clear();ln=m.node_tree.links
 out=nd.new('ShaderNodeOutputMaterial');h=nd.new('ShaderNodeBsdfHairPrincipled');h.parametrization='COLOR'
 attr=nd.new('ShaderNodeAttribute');attr.attribute_name='FurColor';attr.attribute_type='GEOMETRY'
 ln.new(attr.outputs['Color'],h.inputs['Color'])
 h.inputs['Roughness'].default_value=.45;h.inputs['Radial Roughness'].default_value=.54;h.inputs['Coat'].default_value=.025
 h.inputs['IOR'].default_value=1.46;h.inputs['Random Roughness'].default_value=.12
 ln.new(h.outputs[0],out.inputs['Surface']);return m

def sample_surface(o,n,rng,deps):
 eo=o.evaluated_get(deps);me=eo.to_mesh(preserve_all_data_layers=True,depsgraph=deps);me.calc_loop_triangles()
 try:
  nv=len(me.vertices);v=np.empty(nv*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)
  normals=np.empty(nv*3,np.float32);me.vertices.foreach_get('normal',normals);normals=normals.reshape(-1,3)
  M=np.array(eo.matrix_world,dtype=np.float64);vw=v@M[:3,:3].T+M[:3,3]
  nw=vectornorm(normals@np.linalg.inv(M[:3,:3]))
  tri=np.array([t.vertices[:] for t in me.loop_triangles],dtype=np.int32);loops=np.array([t.loops[:] for t in me.loop_triangles],dtype=np.int32)
  a,b,c=vw[tri[:,0]],vw[tri[:,1]],vw[tri[:,2]];area=np.linalg.norm(np.cross(b-a,c-a),axis=1)*.5
  total=float(area.sum())
  if not np.isfinite(total) or total<1e-6:return None
  count=min(max(20,int(total*n)),100000)
  chosen=rng.choice(len(tri),count,p=area/total);ind=tri[chosen];uv=rng.random((count,2));s=np.sqrt(uv[:,0]);weights=np.column_stack([1-s,s*(1-uv[:,1]),s*uv[:,1]])
  pos=(vw[ind]*weights[:,:,None]).sum(axis=1);norm=vectornorm((nw[ind]*weights[:,:,None]).sum(axis=1))
  cols=np.repeat(mat_color(o)[None,:],count,axis=0)
  if me.color_attributes:
   ca=me.color_attributes.get('Color') or me.color_attributes[0]
   colors=np.empty(len(ca.data)*4,np.float32);ca.data.foreach_get('color',colors);colors=colors.reshape(-1,4)[:,:3]
   ci=loops[chosen] if ca.domain=='CORNER' else ind
   cols=(colors[ci]*weights[:,:,None]).sum(axis=1)
  lp=(v[ind]*weights[:,:,None]).sum(axis=1)
  return pos,norm,cols,lp,total
 finally:eo.to_mesh_clear()

def groom_settings(o,species,density):
 role=mesh_role(o)
 if namebase(o).startswith('Sourcil') and species!='tortue':return (density*2.0,.006,.00032,False)
 if role not in {'pelage','plumage','peau'}:return None
 if role=='peau':return (density*.42,.0058,.00034,False) if species=='cochon' and (is_main_head(o) or is_main_body(o)) else None
 if species=='tortue':return None
 if species in BIRDS and is_foot(o):return None
 if species in {'faon','vache','mouton'} and is_foot(o):return None
 if in_group(o,'Piquants'):return None
 if in_group(o,'Oeil') and not o.name.startswith('Paupière sculptée'):return None
 if max(o.dimensions)<.09:return None
 if o.name.startswith('Paupière sculptée'):return (density*.85,.005,.00042,False)
 if is_mask_patch(o,species):return (density*.52,.010,.00057,False)
 if role=='plumage':
  if in_group(o,'Aile') or in_group(o,'Queue'):return (density*.42,.009,.00053,False)
  return (density*.84,.014 if species=='chouette' else .019,.00058,False)
 if is_mane(o,species):return (density*1.10,.063,.00082,True)
 if species=='ecureuil' and in_group(o,'Queue'):return (density*1.25,.048,.00072,True)
 if is_main_body(o):return (density,.037 if species in {'ours','lion','lapin'} else .024,.00068,False)
 if is_main_head(o):return (density,.029 if species in {'ours','lion','lapin'} else .019,.00057,False)
 if is_muzzle(o):return (density*.9,.0085,.00046,False)
 if in_group(o,'Oreille'):
  inner=o.parent and any(x.type=='MESH' and x!=o and x.dimensions.length>o.dimensions.length*1.1 and x.location.y>o.location.y+.02 for x in o.parent.children)
  return (density*.80,.0068 if inner else .017,.00048,False)
 if is_foot(o):return (density*.72,.016,.00060,False)
 if species=='mouton':return (density*.58,.026,.00065,False)
 return (density*.8,.023,.00062,False)

def groom(o,species,density,rng,material,collection,deps):
 cfg=groom_settings(o,species,density)
 if not cfg:return 0
 d,ln,radius,long=cfg;sample=sample_surface(o,d,rng,deps)
 if sample is None:return 0
 pos,n,colors,local,area=sample;k=len(pos)
 # Poils qui suivent les volumes : joues vers les côtés, tête vers le bas,
 # torse drapé vers les pattes, crinière et queue vers l'extérieur.
 head=bpy.data.objects.get('Tete');center=np.array(head.matrix_world.translation) if head else np.zeros(3)
 down=np.tile([0,0,-1.],(k,1))
 if in_group(o,'Tete'):
  rel=pos-center;down[:,0]=np.sign(rel[:,0])*(.28+np.minimum(.75,np.abs(rel[:,0])*1.5))
  if long:down[:,0]+=np.sign(rel[:,0])*.65;down[:,2]+=np.maximum(0,rel[:,2])*2
  down[:,1]=.19 if not long else .27
 elif in_group(o,'Queue'):down[:,1]=.35;down[:,0]=np.sign((pos-np.array(o.matrix_world.translation))[:,0])*.20
 t=down-(down*n).sum(axis=1)[:,None]*n
 bad=np.linalg.norm(t,axis=1)<.01;t[bad]=np.cross(n[bad],np.array([.7,.3,.2]));t=vectornorm(t)
 side=vectornorm(np.cross(n,t))
 length=ln*np.clip(rng.lognormal(0,.35,k),.47,1.7)
 if in_group(o,'Tete'):
  rel=pos-center
  for en in ('OeilG','OeilD'):
   eye=bpy.data.objects.get(en)
   if eye and is_main_head(o):
    ep=np.array(eye.matrix_world.translation);q=pos-ep
    dist=np.sqrt((q[:,0]/.147)**2+(q[:,2]/.155)**2)
    front=smooth(-.03,.095,ep[1]-pos[:,1])
    length*=1-.83*(1-smooth(.70,1.22,dist))*front
  if is_muzzle(o):
   length*=.48+.52*smooth(.018,.11,np.abs(rel[:,0]))
 if is_main_head(o):
  rel=pos-center;length*=.85+.22*smooth(.2,.45,np.abs(rel[:,0]))
  if o.name.startswith('Tête sculptée') and species!='chouette':
   muzzle=np.exp(-((rel[:,0]/.19)**2+((rel[:,2]+.12)/.15)**2))*smooth(.24,.39,-rel[:,1])
   length*=1-.62*muzzle
 # Light root variation, no color changes of animal identity.
 variation=np.clip(rng.normal(.91,.17,k),.53,1.25)
 colors=np.clip(colors*variation[:,None],.003,.98)
 # Additive slightly lighter tips are handled by the hair BSDF, avoid bright plastic.
 nsteps=6;u=np.linspace(0,1,nsteps)[None,:,None];L=length[:,None,None]
 phase=rng.random(k)*math.tau
 along=(.92 if long else .83)*u**1.15
 up=(.65 if long else .59)*u-(.27 if long else .21)*u*u
 wiggle=(.11 if long else .08)*np.sin(phase[:,None,None]+u*5.2)*u*u
 if species=='mouton' and not in_group(o,'Tete'):
  along=.45*u+.20*np.sin(phase[:,None,None]+u*math.tau*1.25)*u
  up=.74*u-.28*u*u+.12*np.cos(phase[:,None,None]+u*math.tau*1.25)*u
  wiggle=.34*np.sin(phase[:,None,None]+u*math.tau*1.25)*u
 points=pos[:,None,:]+L*(along*t[:,None,:]+up*n[:,None,:]+wiggle*side[:,None,:])
 # Keep root just inside the surface. Point radius taper (physical units).
 points[:,0,:]-=.0003*n
 taper=np.array([.80,1.,.90,.69,.36,.065],np.float32)
 radii=(radius*np.clip(rng.normal(1,.18,k),.52,1.46))[:,None]*taper[None,:]
 data=bpy.data.hair_curves.new('Groom · '+o.name);data.add_curves([nsteps]*k)
 data.position_data.foreach_set('vector',points.astype(np.float32).reshape(-1))
 ra=data.attributes.new('radius','FLOAT','POINT');ra.data.foreach_set('value',radii.astype(np.float32).reshape(-1))
 ca=data.attributes.new('FurColor','FLOAT_COLOR','CURVE');ca.data.foreach_set('color',np.column_stack([colors,np.ones(k)]).astype(np.float32).reshape(-1))
 data.materials.append(material)
 hair=bpy.data.objects.new('Duvet · '+o.name,data);collection.objects.link(hair)
 # Les points sont calculés dans la pose de repos mondiale. Parent inverse permet
 # ensuite au groom de suivre exactement le maillage, même lors d'un saut/blink.
 hair.parent=o;hair.matrix_parent_inverse=o.matrix_world.inverted();hair.matrix_basis=Matrix.Identity(4)
 hair['racines']=k;hair['support']=o.name
 return k

def curve_poly(name,points,radius,color,parent,collection):
 data=bpy.data.curves.new(name,'CURVE');data.dimensions='3D';data.resolution_u=10;data.bevel_depth=radius;data.bevel_resolution=3
 spline=data.splines.new('BEZIER');spline.bezier_points.add(len(points)-1)
 for b,p in zip(spline.bezier_points,points):b.co=p;b.handle_left_type='AUTO';b.handle_right_type='AUTO'
 mat=bpy.data.materials.new(name+' • matière');mat.use_nodes=True;n=principled(mat);set_input(n,'Base Color',(*color,1));set_input(n,'Roughness',.64);data.materials.append(mat)
 obj=bpy.data.objects.new(name,data);collection.objects.link(obj)
 if parent:obj.parent=parent
 return obj

def facial_details(species,collection):
 head=bpy.data.objects.get('Tete');nose=find_mesh(head,lambda o:is_nose(o)) if head else None
 if nose and species in SNOUTS and species!='herisson':
  x,y,z=nose.location
  # Petit sillon inférieur qui relie truffe et sourire, pas une moustache dessinée.
  col=tuple(np.maximum(mat_color(nose)*.85,.012))
  curve_poly('Philtrum · sillon naturel',[(x,y-.012,z-.026),(x,y+.004,z-.046),(x,y+.019,z-.071)],.0026,col,head,collection)
 # Sculpted sockets and eyelid skin sit on the sclera, with a precise lash edge.
 for nm in ['OeilG','OeilD']:
  eye=bpy.data.objects.get(nm)
  if not eye:continue
  scl=find_mesh(eye,lambda o:namebase(o).startswith('Sclere'))
  if not scl:continue
  rx,sy,rz=scl.scale.x,scl.scale.y,scl.scale.z
  sx=-1 if nm.endswith('G') else 1
  # Tangence anatomique, sans modifier aucune clé des clignements.
  eye.rotation_mode='QUATERNION'
  eye.rotation_quaternion=Quaternion((0,0,1),sx*.18)@eye.rotation_quaternion
  for child in eye.children:
   if namebase(child).startswith(('Iris','Pupille')):child.location.x-=sx*.010
   if namebase(child).startswith('Paupiere'):child.hide_render=True;child.hide_set(True)
  colors={'urs':'a8754b','ours':'985d33','lion':'ec9a24','lapin':'cdbba4','chouette':'e9d8bd','cochon':'ff8fb5','souris':'a98bff','poussin':'ffd426','poule':'ff7a45','canard':'2fc6dc','loup':'5b7bff','tortue':'5fe07a','faon':'cc8148','herisson':'f8e2b8','vache':'e9e1d3','mouton':'5a4a7a','ecureuil':'92939b','castor':'7d4b2a','blaireau':'2e2e3c'}
  base=np.array(hexcol(colors.get(species,'c1a17f')))
  verts=[];faces=[];cols=[];edge=[];steps=64;rings=5
  for i in range(steps):
   ang=math.tau*i/steps;cx=math.cos(ang);sz=math.sin(ang);z_open=.81 if sz>=0 else .78
   xi=rx*.94*cx;zi=rz*z_open*sz+rz*.04*sx*cx
   inside=max(.01,1-(xi/rx)**2-(zi/rz)**2)
   yi=scl.location.y-sy*math.sqrt(inside)-.003
   edge.append((xi,yi-.002,zi))
   for j in range(rings):
    u=j/(rings-1);xx=(1-u)*xi+u*rx*1.14*cx;zz=(1-u)*zi+u*rz*1.14*sz
    yy=(1-u)*yi+u*(scl.location.y+.020)-.012*math.sin(math.pi*u)
    verts.append((xx,yy,zz));t=.72+.35*smooth(0,.8,u);cv=np.clip(base*t,.005,1);cols.append((*cv,1))
  for i in range(steps):
   ni=(i+1)%steps
   for j in range(rings-1):faces.append((i*rings+j,ni*rings+j,ni*rings+j+1,i*rings+j+1))
  me=bpy.data.meshes.new('Orbites sculptées '+nm);me.from_pydata(verts,[],faces);me.update()
  mat=bpy.data.materials.new(('plumage' if species in BIRDS else 'pelage')+'_paupiere_'+nm);mat.use_nodes=True;n=principled(mat)
  set_input(n,'Base Color',(*base,1));set_input(n,'Roughness',.76);set_input(n,'Subsurface Weight',.035)
  ca=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT');ca.data.foreach_set('color',np.asarray(cols,np.float32).reshape(-1))
  attr=mat.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='Color';mat.node_tree.links.new(attr.outputs['Color'],n.inputs['Base Color']);me.materials.append(mat)
  ob=bpy.data.objects.new('Paupière sculptée '+nm,me);collection.objects.link(ob);ob.parent=eye
  for face in me.polygons:face.use_smooth=True
  mod=ob.modifiers.new('Épaisseur souple','SOLIDIFY');mod.thickness=.003;mod.offset=-1
  mod=ob.modifiers.new('Lissage des paupières','SUBSURF');mod.levels=1;mod.render_levels=1
  # Upper lash ring with soft dark colors, thin and anatomically anchored.
  dark=tuple(base*.32+.008)
  curve_poly('Racine ciliaire · '+nm,edge[:steps//2+1],.0042,dark,eye,collection)
  curve_poly('Rebord inférieur · '+nm,edge[steps//2:]+edge[:1],.0023,tuple(base*.65+.01),eye,collection)

def feather_material():
 m=bpy.data.materials.new('Studio | plume lamellaire');m.use_nodes=True;n=principled(m)
 attr=m.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='FeatherColor';m.node_tree.links.new(attr.outputs['Color'],n.inputs['Base Color'])
 set_input(n,'Roughness',.76);set_input(n,'Sheen Weight',.20);set_input(n,'Sheen Roughness',.60);set_input(n,'Subsurface Weight',.035)
 tex=m.node_tree.nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=125;tex.inputs['Detail'].default_value=2
 bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.0015;bump.inputs['Strength'].default_value=.18;m.node_tree.links.new(tex.outputs['Fac'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs['Normal'],n.inputs['Normal'])
 return m

def feathers(o,species,collection,material,rng,chest=False):
 # Lamelles sculptees, orientées selon la vraie surface de l'aile ou du torse.
 M=np.array(o.matrix_world);A=M[:3,:3];B=np.linalg.inv(A)
 verts=[];faces=[];colors=[]
 if chest:
  rows=7;columns=7;xs=np.linspace(-.54,.54,columns);zs=np.linspace(.52,-.65,rows)
  base=np.array(hexcol('d5c2a8' if species=='chouette' else 'fff0b0'))
 else:
  rows=5;columns=5;xs=np.linspace(-.78,.78,columns);zs=np.linspace(.65,-.65,rows);base=mat_color(o)
 for row,z in enumerate(zs):
  for col,x in enumerate(xs):
   x+=.06*((row%2)-.5)
   if x*x+z*z>.91:continue
   y=-math.sqrt(max(.05,1-x*x-z*z));q=np.array([x,y,z]);root=A@q+M[:3,3]
   n=vectornorm(q[None,:]@B)[0]
   down=np.array([0.,.20,-1.]);t=vectornorm((down-n*np.dot(down,n))[None,:])[0];side=vectornorm(np.cross(n,t)[None,:])[0]
   l=(.105 if chest else .19)*(1+rng.uniform(-.13,.14))*(1+.14*row/rows)
   w=(.063 if chest else .070)*(1+rng.uniform(-.10,.12))
   # 5 longitudinal sections, 5 points across; relief central arrondi.
   start=len(verts);shade=base*(.87+.20*rng.random())
   for j in range(7):
    u=j/6;ww=w*(.12+.87*math.sin(math.pi*u)**.65)*(1-.13*u)
    for k in range(5):
     v=(k/4*2-1);ridge=.009*math.sin(math.pi*u)*(1-v*v)
     p=root+t*l*u+side*ww*.5*v+n*(.011+ridge-.006*u*u)
     verts.append(p);cv=np.clip(shade*(.91+.13*(1-v*v)+.06*u),.005,.98);colors.append((*cv,1))
   for j in range(6):
    for k in range(4):
     a=start+j*5+k;faces.append((a,a+1,a+6,a+5))
 me=bpy.data.meshes.new('Plumage sculpté · '+o.name);me.from_pydata(verts,[],faces);me.update()
 c=me.color_attributes.new(name='FeatherColor',type='FLOAT_COLOR',domain='POINT');c.data.foreach_set('color',np.asarray(colors,np.float32).reshape(-1))
 me.materials.append(material)
 obj=bpy.data.objects.new('Plumes superposées · '+o.name,me);collection.objects.link(obj)
 obj.parent=o;obj.matrix_parent_inverse=o.matrix_world.inverted();obj.matrix_basis=Matrix.Identity(4)
 for p in me.polygons:p.use_smooth=True
 mod=obj.modifiers.new('Épaisseur des plumes','SOLIDIFY');mod.thickness=.0018;mod.offset=-.5
 mod=obj.modifiers.new('Courbure des plumes','SUBSURF');mod.levels=1;mod.render_levels=1
 return len(verts)//35

def bird_toes(orig,species,collection):
 if species not in {'chouette','poule'}:return 0
 n=0
 for foot in [o for o in orig if is_foot(o)]:
  if abs(foot.location.x)>.27:continue
  for i in [-1,0,1]:
   bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8)
   o=bpy.context.object;o.name='Doigt arrondi · '+foot.name+' '+str(i+1)
   for c in list(o.users_collection):c.objects.unlink(o)
   collection.objects.link(o);o.parent=foot.parent;o.location=(foot.location.x+i*foot.scale.x*.53,foot.location.y-foot.scale.y*.76,foot.location.z*.80)
   o.scale=(foot.scale.x*.29,foot.scale.y*.52,foot.scale.z*.85)
   m=foot.data.materials[0].copy();m.name='Peau de doigt · '+species;nn=principled(m);set_input(nn,'Roughness',.52);set_input(nn,'Specular IOR Level',.26);o.data.materials.append(m)
   for f in o.data.polygons:f.use_smooth=True
   n+=1
 return n

def quills(species,collection,rng):
 if species!='herisson':return 0
 count=0
 for nm in ['Piquants','PiquantsTete']:
  group=bpy.data.objects.get(nm)
  if not group:continue
  sources=[o for o in group.children if o.type=='MESH']
  for ob in sources:
   v=ob.location.copy();normal=v.normalized()
   if v.length<1e-4:continue
   tangent=normal.cross(Vector((0,0,1)))
   if tangent.length<.05:tangent=normal.cross(Vector((1,0,0)))
   tangent.normalize();side=normal.cross(tangent).normalized()
   for k in range(3):
    ang=rng.random()*math.tau;delta=(tangent*math.cos(ang)+side*math.sin(ang))*rng.uniform(.035,.075)
    loc=v+delta;new=ob.copy();new.data=ob.data;collection.objects.link(new);new.name='Piquant fin · '+ob.name+' '+str(k+1);new.parent=group;new.location=loc
    new.scale=ob.scale*rng.uniform(.39,.66);new.rotation_mode='QUATERNION'
    new.rotation_quaternion=(v.normalized().rotation_difference(loc.normalized())@ob.rotation_quaternion)
    # Smoother smaller quills add layered detail behind the original broad silhouette.
    count+=1
 return count

def main():
 global ROOT
 a=args();species=a.input.stem.lower();assert species in ANIMAUX,species
 a.output.mkdir(parents=True,exist_ok=True)
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(a.input.resolve()),import_pack_images=True)
 scene=bpy.context.scene
 ROOT=next(o for o in bpy.data.objects if o.parent is None and o.type=='EMPTY')
 orig=[o for o in bpy.data.objects if o.type=='MESH'];fp=actions_fingerprint()
 starts,durations=arranger_clips(scene,ROOT);pose=starts[a.pose]+int(durations[a.pose]*a.fraction)
 camera_lights(scene,orig,a.res,a.samples);bpy.context.view_layer.update()
 if a.before and not a.no_render:
  scene.frame_set(pose);render(scene,a.output/(species+'-avant.png'),a.oidn);scene.frame_set(starts['Repos'])
 collection=bpy.data.collections.new('CINÉMA · détails et groom');scene.collection.children.link(collection)
 for o in orig:coat_pigment(o,species);studio_surface(o,species);sculpt(o,species)
 bpy.context.view_layer.update()
 motifs=paint_species_patterns(orig,species)
 fused=[] if a.sans_sdf else fuse_face(orig,species,collection)
 facial_details(species,collection)
 rng=np.random.default_rng(int.from_bytes(hashlib.sha256(species.encode()).digest()[:8],'little'))
 # Retire les cinq pastilles du plastron de chouette : remplacées par de vraies lamelles.
 if species=='chouette':
  for o in orig:
   if o.parent and o.parent.name=='Interieur' and .30<o.location.z<.55 and o.location.y<-.35 and max(o.scale)<.07:
    o.hide_render=True;o.hide_set(True)
 dep=bpy.context.evaluated_depsgraph_get();fmat=fur_material();count=0
 for o in orig+fused+[o for o in collection.objects if o.type=='MESH' and o.name.startswith('Paupière sculptée')]:
  if o.hide_render:continue
  count+=groom(o,species,a.density,rng,fmat,collection,dep)
  if mesh_role(o) in {'pelage','plumage'}:print('GROOM',o.name,'TOTAL',count,flush=True)
 plumage=0;quill_count=quills(species,collection,rng);toes=bird_toes(orig,species,collection)
 if species in BIRDS:
  fm=feather_material()
  for nm in ('AileG','AileD'):
   wing=bpy.data.objects.get(nm)
   if wing:
    m=max((o for o in wing.children if o.type=='MESH' and not o.hide_render),key=lambda o:o.dimensions.length,default=None)
    if m:plumage+=feathers(m,species,collection,fm,rng)
  if species=='chouette':
   body=next((o for o in orig if is_main_body(o)),None)
   if body:plumage+=feathers(body,species,collection,fm,rng,chest=True)
 ROOT['sculptures_sdf']=len(fused);ROOT['motifs_repeints']=motifs;ROOT['doigts_sculptés']=toes;ROOT['groom_racines']=count;ROOT['plumes_lamellaires']=plumage;ROOT['piquants_fins']=quill_count;ROOT['studio']='L’école de Riko · Cinéma'
 fp2=actions_fingerprint();assert fp==fp2,(fp,fp2)
 scene['Riko • Animations']='Les dix clips GLB intacts, marqueurs sur la timeline NLA.'
 scene['Riko • Studio']='Ouvrir en Cycles; poils natifs Hair Curves et plumes mesh, export GLB mobile distinct.'
 scene['Riko • Test actions']=json.dumps(fp)
 scene.frame_set(pose)
 # Ouvrir directement sur la vue caméra propre, avec la bonne animation.
 for screen in bpy.data.screens:
  for area_ in screen.areas:
   if area_.type=='VIEW_3D':area_.spaces.active.region_3d.view_perspective='CAMERA'
 bpy.ops.object.select_all(action='DESELECT')
 bpy.context.view_layer.objects.active=ROOT;ROOT.select_set(True)
 bpy.ops.file.pack_all()
 if not a.no_save:
  bpy.context.preferences.filepaths.save_version=0
  bpy.ops.wm.save_as_mainfile(filepath=str((a.output/(species+'-cinema.blend')).resolve()),compress=True)
 if not a.no_render:render(scene,a.output/(species+'-cinema.png'),a.oidn)
 report={'animal':species,'poils':count,'plumes':plumage,'piquants_fins':quill_count,'sculptures_sdf':len(fused),'motifs_repeints':motifs,'doigts_sculptés':toes,'animations':list(CLIPS),'pistes':fp,'pose':a.pose,'frame':pose,'input':str(a.input),'density':a.density,'sha256_glb':hashlib.sha256(a.input.read_bytes()).hexdigest(),'denoising':'OIDN HDR + albedo + normales' if a.oidn else 'aucun'}
 (a.output/(species+'-verification.json')).write_text(json.dumps(report,indent=2,ensure_ascii=False))
 print('RIKO_STUDIO_RESULT',json.dumps(report,ensure_ascii=False),flush=True)
if __name__=='__main__':main()
