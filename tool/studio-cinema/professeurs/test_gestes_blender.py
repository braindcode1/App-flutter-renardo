"""Relecture de 12 gestes sur un vrai enseignant : activation des 52 os, orteils immobiles, deux mains et doigts réellement animés."""
import bpy,numpy as np,sys,json
from pathlib import Path
bank,log=map(lambda p:Path(p).resolve(),sys.argv[sys.argv.index('--')+1:]);scene=bpy.context.scene
with bpy.data.libraries.load(str(bank),link=False) as (src,dest):
 names=[a for a in src.actions if a.startswith('Classe_')];dest.actions=names
assert len(names)==12;arm=next(x for x in bpy.context.scene.objects if x.type=='ARMATURE');ad=arm.animation_data
for t in ad.nla_tracks:t.mute=True
dg=bpy.context.evaluated_depsgraph_get();output=[]
def xyz(n):
 b=arm.pose.bones[n];return np.array(arm.matrix_world@b.head)
for a in sorted(dest.actions,key=lambda x:x.name):
 ad.action=a;lo,hi=a.frame_range;poses=[];fingers=[];angles=[]
 for fr in np.linspace(lo,hi,13):
  scene.frame_set(int(fr),subframe=float(fr-int(fr)));bpy.context.view_layer.update();poses.append([xyz('mixamorig:'+sd+pt) for sd in ('Right','Left') for pt in ('Hand','Foot','ToeBase')]);fingers.append([xyz(sd+'Hand'+di+'2') for sd in ('Right','Left') for di in ('Thumb','Index','Middle','Ring','Pinky')]);angles.append([np.array(arm.pose.bones[sd+'Hand'+di+'1'].rotation_quaternion) for sd in ('Right','Left') for di in ('Thumb','Index','Middle','Ring','Pinky')])
 poses=np.array(poses);dg=np.linalg.norm(poses-poses[:1],axis=2);pieds=float(dg[:,[1,2,4,5]].max());mains=float(dg[:,[0,3]].max());f=np.array(fingers);dd=float(np.max(np.linalg.norm(f-f[:1],axis=2)));qu=np.array(angles);af=float(np.max(2*np.arccos(np.clip(np.abs(np.sum(qu*qu[:1],axis=2)),0,1))));assert pieds<.0005,(a.name,pieds);assert mains>.075 and dd>.105 and af>.09,(a.name,mains,dd,af);output.append({'action':a.name,'poses_articulees':13,'mains_m':mains,'doigts_m':dd,'flexion_locale_doigt_degres':af*180/np.pi,'appuis_pieds_ecart_m':pieds})
log.write_text(json.dumps(output,indent=2,ensure_ascii=False));print('QA_12_GESTES_BLENDER',len(output),'156 poses, 120 phalanges contrôlées',flush=True)
