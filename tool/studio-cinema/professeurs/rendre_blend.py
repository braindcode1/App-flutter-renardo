"""Rendu/relecture d'une scène native dans un processus propre (mémoire réduite).
blender -b professeur.blend -t 1 -P rendre_blend.py -- dossier face,3q,profil 480 32 [neutre|parole|bonjour|sourire|clin|clignement|rond]
"""
import sys,bpy,math,numpy as np
from pathlib import Path
from mathutils import Vector
out,rawviews,sz,samp,*posearg=sys.argv[sys.argv.index('--')+1:];poseName=posearg[0] if posearg else 'neutre';sc=bpy.context.scene;out=Path(out).resolve();out.mkdir(parents=True,exist_ok=True);name=sc['Riko_Professeur'];cam=sc.camera;cy=bpy.data.objects['Studio • cyclorama'];arm=next(o for o in bpy.data.objects if o.type=='ARMATURE');keys=[o.data.shape_keys for o in bpy.data.objects if o.type=='MESH' and o.data.shape_keys];
def pose(p):
 clip=next((t.name for t in arm.animation_data.nla_tracks if 'Talk' in t.name),'Idle_11') if p=='parole' else 'Wave_One_Hand' if p=='bonjour' else 'Idle_11'
 for d in [arm,*keys]:
  ad=d.animation_data
  if ad is None:continue
  track=next(t for t in ad.nla_tracks if t.name==clip)
  for t in ad.nla_tracks:t.mute=True
  ad.action=track.strips[0].action if d==arm or p in ['bonjour','parole'] else None
 sc.frame_set(9 if p!='bonjour' else 17)
 if p not in ['bonjour','parole']:
  W={'neutre':{},'sourire':{'sourire':.93,'joues':.2,'hausse':.23},'clin':{'hautD':1.,'apparaitre':1.,'sourire':.55},'clignement':{'hautG':1,'hautD':1,'apparaitre':1},'rond':{'rond':1,'ouvert':.19,'apparaitre':1},'parler':{'ouvert':.88,'apparaitre':1,'langue':.25,'hausse':.21},'triste':{'triste':.85,'peine':.77}}[p]
  for k in keys:
   for bl in k.key_blocks[1:]:bl.value=W.get(bl.name,0)
 bpy.context.view_layer.update()
pose(poseName);sc.render.threads_mode='FIXED';sc.render.threads=1;sc.render.use_persistent_data=False;sc.cycles.use_auto_tile=True;sc.cycles.tile_size=128;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_min_samples=min(8,int(samp));sc.cycles.adaptive_threshold=.035;sc.cycles.samples=int(samp);sc.cycles.max_bounces=4;sc.cycles.transparent_max_bounces=2;sc.render.resolution_x=int(sz);sc.render.resolution_y=int(int(sz)*1.1);sc.render.resolution_percentage=100
for v in rawviews.split(','):
 a={'face':0,'3q':23,'trois-quarts':23,'profil':77,'profil-droit':-77,'plein-pied':10,'detail':11,'contre-plongee':27,'sommet':24}[v];r=math.radians(a);p=arm.matrix_world@arm.pose.bones['mixamorig:Head'].head;target=Vector((p.x,p.y-.048,.910 if v!='plein-pied' else .652));cy.rotation_euler.z=r;d=1.94 if v!='plein-pied' else 3.18
 if v not in ('plein-pied','detail') and name=='carotte':target.z+=.054;d+=.22
 if v=='detail':target.z=.910;d=1.25
 if v=='contre-plongee':target.z=1.02;d=1.58
 if v=='sommet':target.z=1.05;d=1.64
 cam.location=target+Vector((d*math.sin(r),-d*math.cos(r),-.53 if v=='contre-plongee' else .61 if v=='sommet' else .095 if v!='plein-pied' else .045));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath=str(out/(name+'-'+poseName+'-'+v+'.png'));bpy.ops.render.render(write_still=True);print('RIKO_PROF_RENDER_OK',name,poseName,v,sc.get('Riko_Prof_Fibres',0),flush=True)
