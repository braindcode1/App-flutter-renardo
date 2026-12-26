"""Studio de rendu Riko : importe le GLB animé sans toucher à son squelette.

Usage :
  blender -b --factory-startup --python tool/serie/studio_cinema.py -- eleve.glb studio.blend --portrait portrait.png

Le shader cinéma (SSS, micro-bump, sheen) ne fait PAS partie du GLB mobile.
Tous les clips importés restent disponibles dans le fichier .blend.
"""
import argparse
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

def setp(shader, key, value):
    if key in shader.inputs:
        shader.inputs[key].default_value = value

def microrelief(material, shader, stretch, scale, strength, distance):
    nodes=material.node_tree.nodes; links=material.node_tree.links
    uv=nodes.new('ShaderNodeTexCoord'); uv.label='Coordonnées du modèle'
    mapping=nodes.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY'
    mapping.inputs[1].default_value=stretch;links.new(uv.outputs['Generated'],mapping.inputs[0])
    noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=scale
    noise.inputs['Detail'].default_value=2.2;noise.inputs['Roughness'].default_value=.60
    links.new(mapping.outputs[0],noise.inputs['Vector'])
    bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=strength
    bump.inputs['Distance'].default_value=distance
    links.new(noise.outputs['Fac'],bump.inputs['Height'])
    # Conserve une normal map importée et ajoute le détail par-dessus.
    if shader.inputs['Normal'].is_linked:
        links.new(shader.inputs['Normal'].links[0].from_socket,bump.inputs['Normal'])
    links.new(bump.outputs['Normal'],shader.inputs['Normal'])

def materials():
    for m in bpy.data.materials:
        if not m.use_nodes:continue
        shader=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if shader is None:continue
        name=m.name.split('.')[0]
        if name in ('Peau','Paupiere','MainCinqDoigts','Levres'):
            setp(shader,'Subsurface Weight',.105 if name=='Peau' else .055)
            setp(shader,'Subsurface Radius',(.95,.33,.16))
            setp(shader,'Subsurface Scale',.025)
            setp(shader,'Specular IOR Level',.34)
            setp(shader,'Roughness',.57 if name=='Peau' else .49)
            if name=='Peau':microrelief(m,shader,(1,1,1),145,.10,.0006)
        elif name=='Cheveux':
            setp(shader,'Roughness',.55);setp(shader,'Anisotropic IOR Level',.24);setp(shader,'Specular IOR Level',.26)
            setp(shader,'Coat Weight',.025);setp(shader,'Coat Roughness',.55)
            microrelief(m,shader,(2.9,.75,2.6),85,.45,.0014)
        elif name=='Oeil':
            setp(shader,'Roughness',.34);setp(shader,'Coat Weight',.035);setp(shader,'Coat Roughness',.35)
        elif name=='Reflet':
            # Les éclairages créent aussi des reflets physiques ; on évite l'effet LED.
            setp(shader,'Emission Strength',.08)
        elif name in ('Tissu','Material_0'):
            setp(shader,'Roughness',.86);setp(shader,'Sheen Weight',.22)
            setp(shader,'Sheen Roughness',.72)
    return len(bpy.data.materials)

def action_pose(name, fraction):
    for obj in bpy.context.scene.objects:
        for target in [obj, obj.data.shape_keys if obj.type=='MESH' else None]:
            if target is None or target.animation_data is None:continue
            ad=target.animation_data
            for track in ad.nla_tracks:track.mute=True
            action=next((a for a in bpy.data.actions if a.name.startswith(name+'_') and
              (obj.name in a.name or (obj.type=='ARMATURE' and a.name.endswith('_Armature')))),None)
            if action is not None:
                ad.action=action
                # glTF importer uses a single action slot per object/shape key.
                if hasattr(ad,'action_slot') and len(action.slots):
                    try: ad.action_slot=action.slots[0]
                    except (TypeError,RuntimeError):pass
    durations=[a.frame_range[1] for a in bpy.data.actions if a.name.startswith(name+'_')]
    bpy.context.scene.frame_set(round(max(durations,default=30)*fraction))
    bpy.context.view_layer.update()

def coiffe_sous_couches(head, armature):
    """Comble les petits jours du sommet par une sous-couche colorée.
    Seules les faces très hautes du crâne déjà couvertes sont utilisées.
    Le reste du front, les oreilles et les visages restent inchangés.
    Le maillage suit le véritable os Head dans la scène cinéma.
    """
    skin=next((i for i,m in enumerate(head.data.materials) if m.name.split('.')[0]=='Peau'),None)
    hair=next((i for i,m in enumerate(head.data.materials) if m.name.split('.')[0]=='Cheveux'),None)
    if skin is None or hair is None:return
    ev=head.evaluated_get(bpy.context.evaluated_depsgraph_get());data=ev.to_mesh()
    try:
        pol=[p for p in data.polygons if p.material_index==skin]
        if not pol:return
        coords={i:ev.matrix_world@data.vertices[i].co for p in pol for i in p.vertices}
        top=max(v.z for v in coords.values());bottom=min(v.z for v in coords.values())
        faces=[p for p in pol if all(coords[i].z>top-(top-bottom)*.16 for i in p.vertices)]
        if not faces:return
        ids=sorted({i for p in faces for i in p.vertices});idx={i:j for j,i in enumerate(ids)}
        verts=[coords[i]+Vector((0,0,.013)) for i in ids]
        mesh=bpy.data.meshes.new('Riko - sous-couche du cuir chevelu')
        mesh.from_pydata(verts,[],[[idx[i] for i in p.vertices] for p in faces]);mesh.update()
        cap=bpy.data.objects.new('Sous-couche coiffure cinéma',mesh);bpy.context.scene.collection.objects.link(cap)
        mat=head.data.materials[hair];mesh.materials.append(mat)
        colours=data.color_attributes.get('Color')
        if colours and colours.domain=='CORNER':
            sample=[colours.data[i].color for p in data.polygons if p.material_index==hair for i in p.loop_indices[::3]]
            average=tuple(sum(c[k] for c in sample)/len(sample) for k in range(4)) if sample else (.22,.12,.08,1)
            col=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
            for d in col.data:d.color=average
        for p in mesh.polygons:p.use_smooth=True
        bone=next((b.name for b in armature.data.bones if b.name.endswith(':Head')),None)
        if bone:
            transform=cap.matrix_world.copy();cap.parent=armature;cap.parent_type='BONE';cap.parent_bone=bone
            bpy.context.view_layer.update();cap.matrix_world=transform
    finally:
        ev.to_mesh_clear()

def point(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()

def area(name, location, energy, size, colour, target):
    data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.shape='DISK';data.size=size;data.color=colour
    obj=bpy.data.objects.new(name,data);bpy.context.scene.collection.objects.link(obj)
    obj.location=location;point(obj,target);return obj

def studio(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(Path(args.glb).resolve()))
    scene=bpy.context.scene
    action_count=len(bpy.data.actions);armatures=[o for o in scene.objects if o.type=='ARMATURE']
    assert armatures and action_count, 'GLB sans squelette ou animation'
    for o in scene.objects:
        if o.name.startswith('Icosphere') and o.type=='MESH':o.hide_render=True
    count=materials()
    action_pose(args.action,args.fraction)
    head=next((o for o in scene.objects if o.type=='MESH' and o.name.startswith('Tete')),None)
    assert head is not None,'Maillage Tete introuvable'
    if args.coiffe:coiffe_sous_couches(head,armatures[0])
    evaluated=head.evaluated_get(bpy.context.evaluated_depsgraph_get())
    corners=[evaluated.matrix_world @ Vector(v) for v in evaluated.bound_box]
    lo=Vector(tuple(min(v[i] for v in corners) for i in range(3)))
    hi=Vector(tuple(max(v[i] for v in corners) for i in range(3)))
    center=(lo+hi)*.5;size=hi-lo
    target=center.copy();target.z-=size.z*.14
    # Le personnage regarde vers -Y dans Blender après import glTF.
    camera_data=bpy.data.cameras.new('Portrait cinéma');camera_data.type='ORTHO'
    camera_data.ortho_scale=max(size.z*1.52,size.x*1.25)
    camera=bpy.data.objects.new('Portrait cinéma',camera_data);scene.collection.objects.link(camera)
    camera.location=target+Vector((.76,-2.3,.04));point(camera,target);scene.camera=camera
    area('Key • boîte douce',target+Vector((1.5,-1.8,1.8)),140,1.8,(1,.93,.84),target)
    area('Fill • visage',target+Vector((-1.4,-1.3,.65)),165,2.0,(.88,.94,1),target)
    area('Rim • coiffure',target+Vector((.65,1.1,1.35)),90,1.8,(1,.85,.67),target)
    world=bpy.data.worlds.new('Studio crème');world.use_nodes=True
    world.node_tree.nodes['Background'].inputs['Color'].default_value=(.37,.30,.23,1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value=.74;scene.world=world
    nodes=world.node_tree.nodes;links=world.node_tree.links
    bg=nodes.new('ShaderNodeBackground');bg.inputs['Color'].default_value=(.85,.67,.47,1);bg.inputs['Strength'].default_value=.8
    ray=nodes.new('ShaderNodeLightPath');mix=nodes.new('ShaderNodeMixShader');links.new(ray.outputs['Is Camera Ray'],mix.inputs[0]);links.new(nodes['Background'].outputs[0],mix.inputs[1]);links.new(bg.outputs[0],mix.inputs[2]);links.new(mix.outputs[0],nodes['World Output'].inputs['Surface'])
    scene.render.engine='CYCLES';scene.cycles.samples=args.samples;scene.cycles.use_denoising=not args.no_denoise
    scene.render.resolution_x=args.size;scene.render.resolution_y=args.size;scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX';scene.view_settings.exposure=.35;scene.render.film_transparent=False
    scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB'
    scene.render.threads_mode='FIXED';scene.render.threads=args.threads
    # Le fichier s'ouvre dans la caméra, avec toutes les animations importées.
    for a in bpy.data.actions:a.use_fake_user=True
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(args.blend).resolve()),compress=True)
    if args.portrait:
        scene.render.filepath=str(Path(args.portrait).resolve());bpy.ops.render.render(write_still=True)
    print(f'RIKO_STUDIO armatures={len(armatures)} actions={action_count} materials={count}')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('glb');p.add_argument('blend');p.add_argument('--portrait')
    p.add_argument('--action',default='Idle_11');p.add_argument('--fraction',type=float,default=.16)
    p.add_argument('--samples',type=int,default=32);p.add_argument('--size',type=int,default=720)
    p.add_argument('--threads',type=int,default=4);p.add_argument('--no-denoise',action='store_true');p.add_argument('--coiffe',action='store_true',help='Sous-couche de coiffure (optionnel, vérifier chaque élève)')
    studio(p.parse_args(sys.argv[sys.argv.index('--')+1:]))
