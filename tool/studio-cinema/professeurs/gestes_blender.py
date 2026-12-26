"""Banque Blender autonome de gestes issus des vrais nœuds du rig Riko ; aucun personnage ou texture recopié."""
from pathlib import Path
import bpy,sys,json
src,out=map(lambda p:Path(p).resolve(),sys.argv[sys.argv.index('--')+1:]);bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(src),import_pack_images=True);arm=next(x for x in bpy.context.scene.objects if x.type=='ARMATURE')
keep={}
for tr in arm.animation_data.nla_tracks:
 if not tr.name.startswith('Classe_'):continue
 a=tr.strips[0].action;a.name=tr.name;a.use_fake_user=True;a.asset_mark();a.asset_data.tags.new('Riko');a.asset_data.tags.new('Classe');a.asset_data.description='Chorégraphie squelettique de classe : mains et doigts, appuis conservés. Compatible avec les 25 professeurs cinéma de Riko.';keep[tr.name]=a
assert len(keep)==12
bpy.data.libraries.write(str(out),set(keep.values()),fake_user=True,compress=True);print('RIKO_12_ACTIONS_BLEND',len(keep),out,flush=True)
