"""Blender close-up of actual hoodie/sweatshirt mesh and PBR textures."""
import bpy,sys,math
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
glb,out=args[:2];pose=args[2] if len(args)>2 else 'Idle_11';frame=int(args[3]) if len(args)>3 else 18;angle=float(args[4]) if len(args)>4 else 20.
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=glb);scene=bpy.context.scene
arm=next(o for o in scene.objects if o.type=='ARMATURE')
for ob in scene.objects:
    data=ob if ob.type=='ARMATURE' else ob.data.shape_keys if ob.type=='MESH' and ob.data.shape_keys else None
    if data is None:continue
    if data.animation_data is None:data.animation_data_create()
    ad=data.animation_data
    for t in ad.nla_tracks:t.mute=True
    ad.action=None
    key=ob.name
    choices=[a for a in bpy.data.actions if a.name.startswith(pose+'_') and (a.name.endswith('_'+key) or (key.startswith('Tete') and '_Tete' in a.name) or (key.startswith('Paupieres') and '_Paupieres' in a.name) or (key.startswith('Bouche') and '_Bouche' in a.name))]
    if choices:ad.action=choices[0]
scene.frame_set(frame);bpy.context.view_layer.update()
sp=next(b for b in arm.pose.bones if b.name.endswith('Spine2'));sp2=arm.matrix_world@sp.head
target=Vector((sp2.x,sp2.y-.10,sp2.z-.035));ang=math.radians(angle)
def aim(o,at):o.rotation_euler=(at-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=target+Vector((math.sin(ang)*1.3,-math.cos(ang)*1.3,.14)));cam=bpy.context.object;aim(cam,target);cam.data.type='ORTHO';cam.data.ortho_scale=.62;scene.camera=cam
for name,off,pow,size,color in [('key',(-.75,-1.1,.85),40,.8,(1,.88,.79)),('fill',(.8,-.6,.4),22,1,(.82,.91,1)),('rim',(.4,.55,.7),35,.65,(1,.9,.8))]:
    d=bpy.data.lights.new(name,'AREA');d.energy=pow;d.shape='DISK';d.size=size;d.color=color
    o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=target+Vector(off);aim(o,target)
scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.19,.15,1);scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.45
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.render.film_transparent=True
scene.render.resolution_x=560;scene.render.resolution_y=560;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=out
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.25;scene.render.threads_mode='FIXED';scene.render.threads=2
print('POSE',pose,frame,'TARGET',list(target),'ACTIONS',len(bpy.data.actions),flush=True)
bpy.ops.render.render(write_still=True)
