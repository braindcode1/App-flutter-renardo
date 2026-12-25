"""Render a genuine hand close-up from GLB, same pose/camera/light for A/B."""
import bpy,sys,math
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
glb,out=args[:2];pose=args[2] if len(args)>2 else 'REST';frame=int(args[3]) if len(args)>3 else 18;side=args[4] if len(args)>4 else 'Left'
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
    ad.action=None
    key=ob.name
    if pose!='REST':
        possibilities=[a for a in bpy.data.actions if a.name.startswith(pose+'_') and (a.name.endswith('_'+key) or (key.startswith('Tete') and '_Tete' in a.name) or (key.startswith('Paupieres') and '_Paupieres' in a.name) or (key.startswith('Bouche') and '_Bouche' in a.name))]
        if possibilities:ad.action=possibilities[0]
if pose=='REST':
    for pb in arm.pose.bones:pb.matrix_basis.identity()
scene.frame_set(frame)
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
bone=next((x for x in arm.pose.bones if x.name.endswith(side+'Hand')),None)
if bone is None:raise ValueError('Main inconnue')
wrist=arm.matrix_world@bone.head
points=[]
for ob in scene.objects:
    if ob.type!='MESH':continue
    ob_e=ob.evaluated_get(deps);me=ob_e.to_mesh()
    mats=[m.name if m else '' for m in me.materials]
    ids=set()
    for p in me.polygons:
        if p.material_index<len(mats) and mats[p.material_index].startswith(('MainCinqDoigts','OnglesNaturelsStudio')):
            ids.update(p.vertices)
    v=[ob_e.matrix_world@me.vertices[i].co for i in ids]
    points.extend(p for p in v if (p-wrist).length<.45)
    ob_e.to_mesh_clear()
if len(points)<100:raise ValueError('Échantillon de main introuvable')
xmin=Vector([min(p[k] for p in points) for k in range(3)])
xmax=Vector([max(p[k] for p in points) for k in range(3)])
target=(xmin+xmax)/2
# Rest model's dorsum points toward the upper/front quadrant.
# Let the camera follow the actual forearm direction instead of using a crop.
middle=next((b for b in arm.pose.bones if b.name.endswith(side+'HandMiddle1')),None)
pinky=next((b for b in arm.pose.bones if b.name.endswith(side+'HandPinky1')),None)
index=next((b for b in arm.pose.bones if b.name.endswith(side+'HandIndex1')),None)
forward=(arm.matrix_world@middle.head-wrist).normalized()
cross=(arm.matrix_world@index.head-arm.matrix_world@pinky.head).normalized()
normal=forward.cross(cross).normalized()
# Orient the dorsal normal toward the original world upper/front direction.
if normal.dot(Vector((0,-1,.3)))<0:normal=-normal
camera_dir=(normal*.92-forward*.22+Vector((0,-.12,.18))).normalized()
def aim(obj,at):obj.rotation_euler=(at-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=target+camera_dir*1.1);cam=bpy.context.object;aim(cam,target);cam.data.type='ORTHO';cam.data.ortho_scale=max(.28,(xmax-xmin).length*1.18);scene.camera=cam
for name,offset,energy,size,color in [
 ('Key',camera_dir*.7+Vector((-.5,-.4,.8)),16,.7,(1,.9,.82)),
 ('Fill',camera_dir*.55+Vector((.45,.2,.3)),8,.8,(.82,.91,1)),
 ('Rim',-camera_dir*.5+Vector((.25,0,.7)),12,.65,(1,.88,.72))]:
    data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.shape='DISK';data.size=size;data.color=color
    obj=bpy.data.objects.new(name,data);scene.collection.objects.link(obj);obj.location=target+offset;aim(obj,target)
scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.19,.15,1);scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.45
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.render.film_transparent=True
scene.render.resolution_x=560;scene.render.resolution_y=560;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=out
scene.view_settings.view_transform='AgX';scene.view_settings.exposure=-.25;scene.view_settings.look='AgX - Medium High Contrast';scene.render.threads_mode='FIXED';scene.render.threads=2
print('POSE',pose,frame,'MAIN',side,'BOITE',list(xmin),list(xmax),'DIRECTION',list(camera_dir),'ACTIONS',len(bpy.data.actions),flush=True)
bpy.ops.render.render(write_still=True)
