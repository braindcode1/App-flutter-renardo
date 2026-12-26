"""Studio Blender réel pour rendre les GLB Miamonde avec SSS cinéma.
Le GLB portable contient PBR/clearcoat/sheen; le vrai SSS et le microrelief
procédural sont ajoutés uniquement à ce fichier .blend, pas revendiqués en GLB.
blender -b --python studio_miamonde_hd.py -- SORTIE fichier.glb:clip[:scale] ...
"""
import bpy,sys,math,os,numpy as np
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];dest=Path(args[0]);dest.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);scene=bpy.context.scene

def cinematic_material(m):
    if not m.use_nodes:return
    nodes=m.node_tree.nodes;links=m.node_tree.links;bs=next((x for x in nodes if x.type=='BSDF_PRINCIPLED'),None)
    if bs is None:return
    name=m.name.lower();ss=0.;scale=.016;noise_scale=140;strength=.06;dist=.002;sheen=0.
    if any(x in name for x in ('fruit_cire','peau_fruit','paupieres')):ss=.10;scale=.025;noise_scale=160;strength=.12;dist=.0018
    elif 'feuille' in name:ss=.065;scale=.009;noise_scale=110;strength=.11;dist=.0015
    elif any(x in name for x in ('tissu','coton')):sheen=.34;noise_scale=260;strength=.14;dist=.0013
    elif any(x in name for x in ('cuir','semelle','botte')):noise_scale=155;strength=.10;dist=.0017
    elif any(x in name for x in ('nuage','duvet')):ss=.12;scale=.058;sheen=.22;noise_scale=35;strength=.12;dist=.004
    else:return
    if 'Subsurface Weight' in bs.inputs:
        bs.inputs['Subsurface Weight'].default_value=ss;bs.inputs['Subsurface Scale'].default_value=scale;bs.inputs['Subsurface Radius'].default_value=(.85,.45,.28)
    if sheen and 'Sheen Weight' in bs.inputs:bs.inputs['Sheen Weight'].default_value=sheen;bs.inputs['Sheen Roughness'].default_value=.72 if 'tissu' in name else .83
    noise=nodes.new('ShaderNodeTexNoise');noise.name='Microrelief cinéma';noise.inputs['Scale'].default_value=noise_scale;noise.inputs['Detail'].default_value=3.0;noise.inputs['Roughness'].default_value=.65
    coord=nodes.new('ShaderNodeTexCoord');links.new(coord.outputs['Generated'],noise.inputs['Vector']);b=nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=strength;b.inputs['Distance'].default_value=dist;links.new(noise.outputs['Fac'],b.inputs['Height'])
    if bs.inputs['Normal'].is_linked:
        old=bs.inputs['Normal'].links[0];sock=old.from_socket;links.remove(old);links.new(sock,b.inputs['Normal'])
    links.new(b.outputs['Normal'],bs.inputs['Normal'])

def akt(owner,nom):
    ad=getattr(owner,'animation_data',None)
    if not ad:return
    tr=[x for x in ad.nla_tracks if x.name==nom or x.name.startswith(nom+'.') or x.name.startswith(nom+'/')]
    if not tr:tr=[x for x in ad.nla_tracks if nom in x.name][:1]
    if tr:
        ad.action=None
        for x in ad.nla_tracks:x.mute=x not in tr
    else:
        for x in ad.nla_tracks:x.mute=True

actors=[]
for i,s in enumerate(args[1:]):
    parts=s.split(':');path=parts[0];clip=parts[1] if len(parts)>1 else 'Repos';factor=float(parts[2]) if len(parts)>2 else 1
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=path);obs={o for o in set(bpy.data.objects)-before if not o.name.startswith('Icosphere')};roots=[o for o in obs if o.parent is None]
    group=bpy.data.objects.new(Path(path).stem+'_Studio',None);scene.collection.objects.link(group)
    for o in roots:o.parent=group
    group.scale=(factor,)*3
    for o in obs:
        akt(o,clip)
        if o.type=='MESH' and o.data.shape_keys:akt(o.data.shape_keys,clip)
    actors.append((group,obs))
for m in bpy.data.materials:cinematic_material(m)
# Studio neutral setting, not fake painted character art.
scene.render.fps=24;scene.frame_set(9);bpy.context.view_layer.update();dep=bpy.context.evaluated_depsgraph_get()
widths=[];heights=[]
for group,obs in actors:
    # Les boîtes de meshes skinnés quantifiés sont parfois artificiellement grandes
    # dans Blender. Lire les sommets réellement évalués par l'armature et les morphs.
    lo=np.full(3,np.inf);hi=np.full(3,-np.inf)
    for o in obs:
        if o.type!='MESH' or o.hide_render or not o.visible_get() or o.name.startswith('Icosphere'):continue
        oe=o.evaluated_get(dep);mesh=oe.to_mesh();a=np.zeros(len(mesh.vertices)*3,dtype=np.float32);mesh.vertices.foreach_get('co',a);a=a.reshape(-1,3)
        if len(a):
            mat=np.array(oe.matrix_world);a=a@mat[:3,:3].T+mat[:3,3];lo=np.minimum(lo,a.min(0));hi=np.maximum(hi,a.max(0))
        oe.to_mesh_clear()
    minz,maxz,minx,maxx=lo[2],hi[2],lo[0],hi[0]
    print('Studio bounds',group.name,lo,hi,flush=True)
    group.location.z=.004-minz;widths.append(maxx-minx);heights.append(maxz-minz)
space=.20;total=sum(widths)+space*(len(widths)-1);x=-total/2
for (group,_),w in zip(actors,widths):group.location.x=x+w*.5;x+=w+space
bpy.context.view_layer.update()
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0));floor=bpy.context.object;floor.name='Cyclorama';m=bpy.data.materials.new('Studio | crème doux');m.diffuse_color=(.68,.54,.39,1);floor.data.materials.append(m)

def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name,pos,target,power,size,rgb):
    d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=rgb;o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=pos;aim(o,target)
H=max(heights);area('Key | softbox miel',(-2.2,-2.8,3.8),(0,0,H*.55),390,3.2,(1,.87,.72));area('Fill | soie',(2.8,-1.7,2.4),(0,0,H*.50),140,2.6,(.83,.91,1));area('Rim | chaude',(.4,2.6,3.2),(0,0,H*.6),300,2.4,(1,.80,.52))
scene.world=bpy.data.worlds.new('World studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.75,.65,.56,1);scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.32
bpy.ops.object.camera_add(location=(0,-6,H*.94));camera=bpy.context.object;aim(camera,(0,0,H*.53));camera.data.type='ORTHO';camera.data.ortho_scale=max(total*1.15,H*2.15);scene.camera=camera
scene.render.engine='CYCLES';scene.cycles.samples=int(os.getenv('MIAMONDE_STUDIO_SAMPLES','48'));scene.cycles.use_denoising=False;scene.render.resolution_x=int(os.getenv('MIAMONDE_STUDIO_WIDTH','1600'));scene.render.resolution_y=scene.render.resolution_x//2;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.filepath=str(dest.with_suffix('.png'));scene.view_settings.view_transform='AgX';scene.view_settings.exposure=.20
scene.render.threads_mode='FIXED';scene.render.threads=int(os.getenv('MIAMONDE_STUDIO_THREADS','3'))
bpy.ops.wm.save_as_mainfile(filepath=str(dest.with_suffix('.blend')),compress=True);bpy.ops.render.render(write_still=True)
