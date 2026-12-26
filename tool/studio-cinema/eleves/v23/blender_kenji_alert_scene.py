"""Cinematic neutral/animated render of the real GLB, no simulated concept image."""
import bpy,sys,math,json,struct,bisect
import numpy as np
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]; glb,out=args[:2]; pose=args[2] if len(args)>2 else 'Idle_11'; frame=int(args[3]) if len(args)>3 else 18; angle=float(args[4]) if len(args)>4 else 20.
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=glb)
scene=bpy.context.scene
arm=next(o for o in scene.objects if o.type=='ARMATURE')
for ob in scene.objects:
 data=ob if ob.type=='ARMATURE' else ob.data.shape_keys if ob.type=='MESH' and ob.data.shape_keys else None
 if data is None:continue
 if data.animation_data is None:data.animation_data_create()
 ad=data.animation_data
 for track in ad.nla_tracks:track.mute=True
 key=ob.name if ob.type=='ARMATURE' else ob.name
 possibilities=[a for a in bpy.data.actions if a.name.startswith(pose+'_') and (a.name.endswith('_'+key) or (key.startswith('Tete') and '_Tete' in a.name) or (key.startswith('Paupieres') and '_Paupieres' in a.name) or (key.startswith('Bouche') and '_Bouche' in a.name))]
 if possibilities:
  ad.action=possibilities[0]
scene.frame_set(frame)
# Read the actual GLB morph animation samples rather than relying on
# Blender's imported action-slot default. This also documents exact pose.
raw=open(glb,'rb').read();length=struct.unpack_from('<I',raw,12)[0];doc=json.loads(raw[20:20+length]);BIN=raw[28+length:]
clip=next((x for x in doc['animations'] if x['name']==pose),None)
def scalar(i):
 a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',4)
 return [struct.unpack_from('<f',BIN,o+j*st)[0] for j in range(a['count'])]
if clip:
 now=frame/scene.render.fps
 for chan in clip['channels']:
  if chan['target']['path']!='weights':continue
  name=doc['nodes'][chan['target']['node']]['name'];sm=clip['samplers'][chan['sampler']];times=scalar(sm['input']);values=scalar(sm['output']);N=len(values)//len(times)
  hi=min(len(times)-1,max(0,bisect.bisect_right(times,now)));lo=max(0,hi-1)
  t=0. if hi==lo or sm.get('interpolation')=='STEP' else min(1,max(0,(now-times[lo])/max(times[hi]-times[lo],1e-8)))
  weights=[values[lo*N+k]*(1-t)+values[hi*N+k]*t for k in range(N)]
  if sm.get('interpolation')=='STEP' and now>=times[hi]:weights=values[hi*N:(hi+1)*N]
  for ob in scene.objects:
   if ob.type=='MESH' and ob.name.startswith(name) and ob.data.shape_keys:
    sk=ob.data.shape_keys
    if sk.animation_data:
     for tr in sk.animation_data.nla_tracks:tr.mute=True
     sk.animation_data.action=None
    for k,val in zip(list(sk.key_blocks)[1:],weights):
     k.slider_min=min(k.slider_min,val);k.slider_max=max(k.slider_max,val);k.value=val
    print('GLB MORPH',name,[round(v,5) for v in weights],flush=True)
# Native Blender-only Kenji portrait control. The original source GLB and
# 151 opt-in clip are untouched on disk. A small additive orbital opening
# is coordinated across actual eyes, eye socket skin and both eyelids.
# User can adjust scene custom property Portrait_Alert_Strength (0..1).
from mathutils import Matrix
head=next(o for o in scene.objects if o.type=='MESH' and o.name.startswith('Tete'))
lid=next(o for o in scene.objects if o.type=='MESH' and o.name.startswith('Paupieres'))
def material_vertex_mask(obj,names):
 mesh=obj.data;mat=[i for i,m in enumerate(mesh.materials) if m and any(m.name.startswith(x) for x in names)];ids=np.empty(len(mesh.polygons),dtype=np.int32);counts=np.empty_like(ids);mesh.polygons.foreach_get('material_index',ids);mesh.polygons.foreach_get('loop_total',counts);loops=np.empty(len(mesh.loops),dtype=np.int32);mesh.loops.foreach_get('vertex_index',loops);mask=np.zeros(len(mesh.vertices),bool);mask[np.unique(loops[np.repeat(np.isin(ids,mat),counts)])]=True;return mask
def coords(obj):
 a=np.empty(len(obj.data.vertices)*3,dtype=np.float32);obj.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
base=coords(head);eye_mask=material_vertex_mask(head,('Oeil',));E=base[eye_mask];middle=(E[:,0].min()+E[:,0].max())*.5;centers=[]
for sg in (-1,1):
 X=E[(E[:,0]-middle)*sg>0];centers.append(((X.min(axis=0)+X.max(axis=0))*.5,(X.max(axis=0)-X.min(axis=0))*.5))
scene['Portrait_Alert_Strength']=.85;scene.id_properties_ui('Portrait_Alert_Strength').update(min=0.,max=1.,description='Portrait studio Kenji: ouverture douce coordonnée des yeux, paupières et orbites; s’annule au clignement.');blinkkeys=lid.data.shape_keys
for obj in (head,lid):
 src=coords(obj);dst=src.copy();skin=material_vertex_mask(obj,('Peau',)) if obj==head else np.zeros(len(src),bool);eye=material_vertex_mask(obj,('Oeil','Reflet')) if obj==head else np.zeros(len(src),bool);lidmask=material_vertex_mask(obj,('Paupiere','Reflet')) if obj==lid else np.zeros(len(src),bool)
 for center,radius in centers:
  M=obj.matrix_world.inverted()@head.matrix_world;cc=np.array(tuple(M@Vector(center)));r=np.maximum(radius,1e-6);dx=src[:,0]-cc[0];dy=src[:,1]-cc[1];dz=src[:,2]-cc[2];near=np.exp(-(dx/(r[0]*1.65))**2-(dz/(r[2]*1.9))**2-(dy/(r[0]*1.8))**2);mask=skin*near;close=(np.abs(dx)<r[0]*1.65)&(np.abs(dz)<r[2]*1.9);mask=np.maximum(mask,(eye|lidmask)*close)
  dst[:,2]+=dz*.24*mask
 key=obj.shape_key_add(name='Portrait_Alert',from_mix=False);changed=np.flatnonzero(np.linalg.norm(dst-src,axis=1)>1e-8);print('ALERT_GEOMETRY_DELTA',obj.name,len(changed),float(np.max(np.linalg.norm(dst-src,axis=1))),flush=True)
 for ii in changed:key.data[int(ii)].co=tuple(dst[ii])
 print('ALERT_KEY_DELTA',obj.name,max((key.data[int(ii)].co-obj.data.shape_keys.key_blocks['Basis'].data[int(ii)].co).length for ii in changed),flush=True);key.slider_min=0.;key.slider_max=1.;curve=key.driver_add('value');driver=curve.driver;driver.type='SCRIPTED';var=driver.variables.new();var.name='strength';var.type='SINGLE_PROP';var.targets[0].id_type='SCENE';var.targets[0].id=scene;var.targets[0].data_path='["Portrait_Alert_Strength"]';
 for varname,keyname in (('blink','clignement'),('clin_g','clin_g'),('clin_d','clin_d')):
  var=driver.variables.new();var.name=varname;var.type='SINGLE_PROP';var.targets[0].id_type='KEY';var.targets[0].id=blinkkeys;var.targets[0].data_path=f'key_blocks["{keyname}"].value'
 driver.expression='strength*(1-min(1,max(0,blink,clin_g,clin_d)))'
bpy.context.view_layer.update();print('NATIVE_ALERT_STRENGTH',scene['Portrait_Alert_Strength'],flush=True)
# Physically plausible light response for the still. This is a separate
# offline studio shader pass, not falsely advertised as the mobile renderer.
for m in bpy.data.materials:
 if not m.use_nodes:continue
 bs=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not bs:continue
 n=m.name
 if n.startswith('Peau') or n.startswith('MainCinqDoigts'):
  if not bs.inputs['Roughness'].is_linked:bs.inputs['Roughness'].default_value=.58
  if bs.inputs.get('Subsurface Weight'):bs.inputs['Subsurface Weight'].default_value=.18
  if bs.inputs.get('Subsurface Radius'):bs.inputs['Subsurface Radius'].default_value=(1.0,.43,.24)
  if bs.inputs.get('Subsurface Scale'):bs.inputs['Subsurface Scale'].default_value=.010
  if bs.inputs.get('Specular IOR Level'):bs.inputs['Specular IOR Level'].default_value=.25
  if bs.inputs.get('Subsurface IOR'):bs.inputs['Subsurface IOR'].default_value=1.40
  if bs.inputs.get('Subsurface Anisotropy'):bs.inputs['Subsurface Anisotropy'].default_value=.72
  if bs.inputs.get('IOR'):bs.inputs['IOR'].default_value=1.42
  if bs.inputs.get('Coat Weight'):bs.inputs['Coat Weight'].default_value=.025
  if bs.inputs.get('Coat Roughness'):bs.inputs['Coat Roughness'].default_value=.40
  if 'RANDOM_WALK_SKIN' in [x.identifier for x in bs.bl_rna.properties['subsurface_method'].enum_items]:bs.subsurface_method='RANDOM_WALK_SKIN'
 elif n.startswith('Cheveux'):
  bs.inputs['Roughness'].default_value=.55
  if bs.inputs.get('Specular IOR Level'):bs.inputs['Specular IOR Level'].default_value=.20
  if bs.inputs.get('Sheen Weight'):bs.inputs['Sheen Weight'].default_value=.06
  if bs.inputs.get('Anisotropic'):bs.inputs['Anisotropic'].default_value=.22
  if bs.inputs.get('Anisotropic Rotation'):bs.inputs['Anisotropic Rotation'].default_value=.25
 elif n.startswith('Oeil'):
  bs.inputs['Roughness'].default_value=.18
 elif n.startswith('Tissu') or n.startswith('Material_0'):
  bs.inputs['Roughness'].default_value=.88
  if bs.inputs.get('Sheen Weight'):bs.inputs['Sheen Weight'].default_value=.20
 elif n.startswith('Levres'):
  bs.inputs['Roughness'].default_value=.52
# Camera 20 degree perspective; frame from face/pupil bbox, not a crop of image.
bpy.context.view_layer.update()
head=next(o for o in scene.objects if o.type=='MESH' and o.name.startswith('Tete'))
points=[head.matrix_world@Vector(c) for c in head.bound_box];xmin=min(p.x for p in points);xmax=max(p.x for p in points);zmin=min(p.z for p in points);zmax=max(p.z for p in points)
cx=(xmin+xmax)/2;cz=(zmin+zmax)/2-.065;scale=max(.68,(zmax-zmin)*1.43,(xmax-xmin)*1.29)
# Actual evaluated eyes (not fixed assumed height). Camera aims horizontally
# at their midpoint; vertical lens shift frames the chest, not a tilted view.
eyes=[]
for ob in scene.objects:
 if ob.type!='MESH' or not ob.name.startswith('Tete'):continue
 matids=[i for i,m in enumerate(ob.data.materials) if m and m.name.startswith('Oeil')]
 if not matids:continue
 dg=bpy.context.evaluated_depsgraph_get();ev=ob.evaluated_get(dg);mesh=ev.to_mesh();polys=len(mesh.polygons)
 ids=np.empty(polys,dtype=np.int32);counts=np.empty(polys,dtype=np.int32);mesh.polygons.foreach_get('material_index',ids);mesh.polygons.foreach_get('loop_total',counts)
 mask=np.repeat(np.isin(ids,matids),counts);loops=np.empty(len(mesh.loops),dtype=np.int32);mesh.loops.foreach_get('vertex_index',loops);ix=np.unique(loops[mask]);coords=np.empty(len(mesh.vertices)*3,dtype=np.float32);mesh.vertices.foreach_get('co',coords);coords=coords.reshape(-1,3)[ix]
 for p in coords:eyes.append(ev.matrix_world@Vector(p))
 ev.to_mesh_clear()
if eyes:
 eye=Vector((np.mean([p.x for p in eyes]),np.mean([p.y for p in eyes]),np.mean([p.z for p in eyes])))
else:eye=Vector((cx,-.065,cz+.075))
target=Vector((eye.x,eye.y,eye.z));ang=math.radians(angle)
def aim(ob,at):ob.rotation_euler=(at-ob.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(eye.x+math.sin(ang)*1.6,eye.y-math.cos(ang)*1.6,eye.z));camera=bpy.context.object;aim(camera,target);camera.data.type='ORTHO';camera.data.ortho_scale=scale;camera.data.shift_y=(cz-eye.z)/scale;scene.camera=camera
print('EYE_LEVEL_WORLD',tuple(eye),'CAMERA_Z',camera.location.z,'SHIFT_Y',camera.data.shift_y,flush=True)
# Light target remains chest/portrait center, not the lens shift.
target=Vector((cx,-.065,cz))
def area(name,loc,at,energy,size,color):
 data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.shape='DISK';data.size=size;data.color=color;ob=bpy.data.objects.new(name,data);scene.collection.objects.link(ob);ob.location=loc;aim(ob,Vector(at));return ob
area('Key | softbox',(-1.0,-1.6,1.85),target,110,1.25,(1,.86,.71))
area('Fill | soft', (1.2,-1.0,1.35),target,68,1.4,(.79,.88,1))
area('Rim | warm',(0.55,.65,1.8),target,62,.95,(1,.83,.62))
area('Front fill | bounce',(0,-2.2,1.1),target,30,2.1,(1,.92,.84))
scene.world.use_nodes=True;bg=scene.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.24,.17,.10,1);bg.inputs[1].default_value=.35
# Beige backdrop through transparent compositor: neutral warm studio canvas.
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False;scene.render.film_transparent=True
scene.render.resolution_x=520;scene.render.resolution_y=520;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=out
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=.02
scene.render.threads_mode='FIXED';scene.render.threads=2
print('POSE',pose,frame,'ACTIONS',len(bpy.data.actions),'CAM',camera.data.ortho_scale,'OUTPUT',out,flush=True)
bpy.ops.render.render(write_still=True)
if len(args)>5:
 bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=args[5],compress=True)
