"""Import/export studio Blender : caméra, poses et éclairage fixes, retouche matérielle seulement sur scène native.
blender -b -t 2 -P studio.py -- source.glb sortie --views face,3q,profil --size 540 --samples 24 [--native --save]
"""
import argparse,sys,math,os
from pathlib import Path
import bpy,numpy as np
from mathutils import Vector
ap=argparse.ArgumentParser();ap.add_argument('glb',type=Path);ap.add_argument('out',type=Path);ap.add_argument('--views',default='3q');ap.add_argument('--size',type=int,default=540);ap.add_argument('--samples',type=int,default=24);ap.add_argument('--native',action='store_true');ap.add_argument('--save',action='store_true');ap.add_argument('--blenddir',type=Path);ap.add_argument('--nofur',action='store_true');ap.add_argument('--pose',default='neutre');ap.add_argument('--verify',action='store_true');args=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);name=args.glb.stem;out=args.out.resolve();out.mkdir(parents=True,exist_ok=True)
_entree_temporaire=None
if not args.glb.is_file():
 import importlib.util,atexit
 ss=Path(__file__).with_name('entree_archivee.py');sp=importlib.util.spec_from_file_location('riko_entree_archivee',ss);arc=importlib.util.module_from_spec(sp);sp.loader.exec_module(arc);args.glb,_entree_temporaire=arc.resoudre(args.glb);atexit.register(_entree_temporaire.cleanup)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(args.glb.resolve()));arm=next(o for o in bpy.data.objects if o.type=='ARMATURE');sc=bpy.context.scene
# Blender uses auxiliary mesh(es) for bone custom-shapes. Never include these in renders.
for o in bpy.data.objects:
 if o.name.startswith('Icosphere') and o.type=='MESH':o.hide_render=True
for a in bpy.data.actions:a.use_fake_user=True
rigActions=arm.animation_data;keys=[o.data.shape_keys for o in bpy.data.objects if o.type=='MESH' and o.data.shape_keys];orig_track_names=[t.name for t in rigActions.nla_tracks]
def pose(poseName):
 clip={'bonjour':'Wave_One_Hand','parole':'Talk_1','neutre':'Idle_11','sourire':'Idle_11','clignement':'Idle_11','clin':'Idle_11','rond':'Idle_11','parler':'Idle_11','triste':'Idle_11'}.get(poseName,poseName)
 if clip=='Talk_1':clip=next((x for x in orig_track_names if 'Talk' in x), 'Idle_11')
 for data in [arm,*keys]:
  ad=data.animation_data
  if ad is None:continue
  track=next((t for t in ad.nla_tracks if t.name==clip),None)
  for t in ad.nla_tracks:t.mute=True
  if track and len(track.strips):
   ac=track.strips[0].action;ad.action=ac
  # For self-selected calibration expressions, mute only facial actions, never body joints.
  if data!=arm and poseName in ['sourire','clignement','clin','rond','parler','triste','neutre']:ad.action=None
 sc.render.fps=24;sc.frame_set(9 if poseName!='bonjour' else 17)
 if poseName in ['sourire','clignement','clin','rond','parler','triste','neutre']:
  W={'sourire':{'sourire':.93,'joues':.22,'hausse':.25},'clignement':{'hautG':1,'hautD':1,'apparaitre':1},'clin':{'hautD':1.,'apparaitre':1.,'sourire':.55},'parler':{'ouvert':.86,'apparaitre':1.,'langue':.25,'hausse':.25},'rond':{'rond':1,'apparaitre':1.,'ouvert':.15},'triste':{'triste':.8,'peine':.7},'neutre':{}}[poseName]
  for k in keys:
   for bl in k.key_blocks[1:]:bl.value=W.get(bl.name,0.)
 bpy.context.view_layer.update()
pose(args.pose)
# Common camera and light for the portable GLB reference and all before/after proofs.
collection=bpy.data.collections.new('STUDIO • cyclorama, boîtes à lumière, caméra');sc.collection.children.link(collection)
def ob(n,d):o=bpy.data.objects.new(n,d);collection.objects.link(o);return o
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(n,pos,power,sz,color):
 d=bpy.data.lights.new(n,'AREA');d.shape='DISK';d.energy=power;d.size=sz;d.color=color;o=ob(n,d);o.location=pos;aim(o,(0,0,.92));return o
area('Touche • octobox ivoire',(-1.85,-2.36,2.95),166,1.56,(1,.88,.72));area('Remplissage • soie',(1.95,-2.4,1.65),48,2.2,(.80,.89,1));area('Contre • contour',(1.05,1.2,2.38),175,1.15,(1,.79,.55));area('Rebond • joues',(-.4,-2.15,.42),14,1.6,(1,.89,.73));area('Ciel • lignes optiques',(-.6,.8,2.8),52,1.65,(.88,.94,1));area('Éclat • petite carte blanche',(-.59,-1.49,1.72),5.5,.20,(1,.96,.89))
world=bpy.data.worlds.new('Studio • lumière chaude');world.use_nodes=True;wn=world.node_tree.nodes.get('Background');wn.inputs['Color'].default_value=(.24,.20,.17,1);wn.inputs['Strength'].default_value=.22;sc.world=world
# Light matte backdrop gives a smooth, physical gradient with no horizon behind faces.
mat=bpy.data.materials.new('Studio • papier biscuit');mat.use_nodes=True;bs=mat.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=(.59,.43,.305,1);bs.inputs['Roughness'].default_value=.98;prof=[(-6,-.035),(.85,-.035)]+[(.85+1.35*math.sin(t),-.035+1.35*(1-math.cos(t))) for t in np.linspace(0,math.pi/2,36)[1:]]+[(2.20,7.)];me=bpy.data.meshes.new('Cyclorama sans horizon');me.from_pydata([(x,y,z) for y,z in prof for x in (-7,7)],[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]);me.update();cy=ob('Studio • cyclorama',me);cy.data.materials.append(mat)
for p in me.polygons:p.use_smooth=True
cam=ob('Caméra • portrait 78 mm',bpy.data.cameras.new('Portrait',));cam.data.lens=78;sc.camera=cam
sc.render.engine='CYCLES';sc.cycles.samples=args.samples;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_min_samples=min(8,args.samples);sc.cycles.adaptive_threshold=.03;sc.cycles.use_denoising=False;sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=3;sc.cycles.transparent_max_bounces=2;sc.render.use_persistent_data=False;sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('RIKO_RENDER_THREADS','1'));sc.render.resolution_x=args.size;sc.render.resolution_y=int(args.size*1.10);sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.view_settings.view_transform='AgX';sc.view_settings.exposure=-.08
try:sc.view_settings.look='AgX - Medium High Contrast'
except:pass
if args.native:
 for mat in bpy.data.materials:
  if not mat.use_nodes:continue
  p=next((q for q in mat.node_tree.nodes if q.type=='BSDF_PRINCIPLED'),None)
  if p is None:continue
  if 'Peau organique' in mat.name or 'Rebords' in mat.name or 'Cartilage' in mat.name or 'Nez satiné' in mat.name:
   p.subsurface_method='RANDOM_WALK';p.inputs['Subsurface Weight'].default_value=.135 if 'Peau' in mat.name else .095;p.inputs['Subsurface Radius'].default_value=(1,.46,.25);p.inputs['Subsurface Scale'].default_value=.0035
  if 'Material_0'==mat.name or 'Capuche en jersey' in mat.name or ('Parementure' in mat.name and 'Champi' not in mat.name) or 'Jersey intérieur assorti' in mat.name:p.inputs['Sheen Weight'].default_value=.24;p.inputs['Sheen Roughness'].default_value=.77
  if 'Fourrure' in mat.name or 'Mèches' in mat.name or 'Sourcils' in mat.name:p.inputs['Sheen Weight'].default_value=.23;p.inputs['Sheen Roughness'].default_value=.7
  if 'Cornée' in mat.name:p.inputs['IOR'].default_value=1.376;p.inputs['Coat Roughness'].default_value=.13
 import importlib.util
 actor=Path(__file__).with_name('jeu_acteur.py')
 if actor.exists():
  sp=importlib.util.spec_from_file_location('riko_prof_acting',actor);aa=importlib.util.module_from_spec(sp);sp.loader.exec_module(aa);aa.ajouter()
 if not args.nofur:
  import importlib.util
  ss=Path(__file__).with_name('duvet.py')
  if ss.exists():
   spec=importlib.util.spec_from_file_location('riko_prof_duvet',ss);mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);mod.ajouter(args.glb,name)
sc['Riko_Studio_Mode']='CINÉMA NATIF' if args.native else 'GLB portable • éclairage de preuve';sc['Riko_Professeur']=name;sc['Riko_Licence']='Personnages originaux L’École de Riko';sc['Riko_Animations_GLTF']=len(set(orig_track_names));sc['Riko_Cibles_Faciales']=sum(len(k.key_blocks)-1 for k in keys)
def camera(mode):
 a={'face':0,'3q':23,'trois-quarts':23,'profil':77,'profil-droit':-77,'plein-pied':10,'detail':11}.get(mode,23);r=math.radians(a);hbone=arm.matrix_world@arm.pose.bones['mixamorig:Head'].head;target=Vector((hbone.x,hbone.y-.048,.910 if mode!='plein-pied' else .652));cy.rotation_euler.z=r;d=1.94 if mode!='plein-pied' else 3.18
 if mode not in ('plein-pied','detail') and name=='carotte':target.z+=.054;d+=.22
 if mode=='detail':target.z=.910;d=1.25
 cam.location=target+Vector((d*math.sin(r),-d*math.cos(r),.095 if mode!='plein-pied' else .045));aim(cam,target)
camera('3q');sc.frame_end=64
if args.save:
 dest=(args.blenddir or out).resolve();dest.mkdir(parents=True,exist_ok=True);bpy.context.preferences.filepaths.save_version=0;bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(dest/(name+'.blend')),compress=True)
for view in args.views.split(','):
 if view in ('','none'):continue
 camera(view);sc.render.filepath=str(out/(name+'-'+args.pose+'-'+view+'.png'));bpy.ops.render.render(write_still=True);print('RIKO_PROF_RENDER_OK',name,view,args.pose,flush=True)
print('RIKO_PROF_SCENE_OK',name,len(keys),sc['Riko_Cibles_Faciales'],len(orig_track_names),len(bpy.data.actions),flush=True)
