"""Cinematic neutral/animated render of the real GLB, no simulated concept image."""
import bpy,sys,math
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
# Portrait-only auto-gaze toward the actual camera azimuth; preserve the
# animation clips and all other shape keys. Character's left is asset +X.
for ob in scene.objects:
 if ob.type=='MESH' and ob.name.startswith('Tete') and ob.data.shape_keys:
  sk=ob.data.shape_keys; vals={k.name:k.value for k in sk.key_blocks}
  if sk.animation_data:sk.animation_data.action=None
  for k,v in vals.items():sk.key_blocks[k].value=v
  if sk.key_blocks.get('regard_g') and sk.key_blocks.get('regard_d'):
   sk.key_blocks['regard_g'].value=max(0,min(1,angle/25))
   sk.key_blocks['regard_d'].value=max(0,min(1,-angle/25))
# Physically plausible light response for the still. This is a separate
# offline studio shader pass, not falsely advertised as the mobile renderer.
for m in bpy.data.materials:
 if not m.use_nodes:continue
 bs=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not bs:continue
 n=m.name
 if n.startswith('Peau') or n.startswith('MainCinqDoigts'):
  bs.inputs['Roughness'].default_value=.48
  if bs.inputs.get('Subsurface Weight'):bs.inputs['Subsurface Weight'].default_value=.10
  if bs.inputs.get('Subsurface Radius'):bs.inputs['Subsurface Radius'].default_value=(1.0,.48,.28)
  if bs.inputs.get('Subsurface Scale'):bs.inputs['Subsurface Scale'].default_value=.015
  if bs.inputs.get('Specular IOR Level'):bs.inputs['Specular IOR Level'].default_value=.28
 elif n.startswith('Cheveux'):
  bs.inputs['Roughness'].default_value=.55
  if bs.inputs.get('Specular IOR Level'):bs.inputs['Specular IOR Level'].default_value=.24
  if bs.inputs.get('Sheen Weight'):bs.inputs['Sheen Weight'].default_value=.15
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
cx=(xmin+xmax)/2;cz=(zmin+zmax)/2-.065
target=Vector((cx,-.065,cz));ang=math.radians(angle)
def aim(ob,at):ob.rotation_euler=(at-ob.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(cx+math.sin(ang)*1.6,-math.cos(ang)*1.6,cz+.08));camera=bpy.context.object;aim(camera,target);camera.data.type='ORTHO';camera.data.ortho_scale=max(.68,(zmax-zmin)*1.43,(xmax-xmin)*1.29);scene.camera=camera
def area(name,loc,at,energy,size,color):
 data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.shape='DISK';data.size=size;data.color=color;ob=bpy.data.objects.new(name,data);scene.collection.objects.link(ob);ob.location=loc;aim(ob,Vector(at));return ob
area('Key | softbox',(-1.0,-1.6,1.85),target,125,1.20,(1,.86,.71))
area('Fill | soft', (1.2,-1.0,1.35),target,68,1.4,(.79,.88,1))
area('Rim | warm',(0.55,.65,1.8),target,80,.8,(1,.83,.62))
scene.world.use_nodes=True;bg=scene.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.24,.17,.10,1);bg.inputs[1].default_value=.35
# Beige backdrop through transparent compositor: neutral warm studio canvas.
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False;scene.render.film_transparent=True
scene.render.resolution_x=560;scene.render.resolution_y=560;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=out
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.render.threads_mode='FIXED';scene.render.threads=4
print('POSE',pose,frame,'ACTIONS',len(bpy.data.actions),'CAM',camera.data.ortho_scale,'OUTPUT',out,flush=True)
bpy.ops.render.render(write_still=True)
