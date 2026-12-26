"""Ouvre une scène cinéma déjà enregistrée. Compare les racines réellement évaluées aux triangles de peau sous deux clips et trois morphs."""
import bpy,numpy as np,sys,json
from pathlib import Path
sc=bpy.context.scene;arm=next(o for o in bpy.data.objects if o.type=='ARMATURE');keys=[o.data.shape_keys for o in bpy.data.objects if o.type=='MESH' and o.data.shape_keys];assert sum(len(k.key_blocks)-1 for k in keys)==32;tracks=arm.animation_data.nla_tracks;names=[t.name for t in tracks];assert len(set(names)) in (18,30) and sum(x.startswith('Classe_') for x in set(names))==len(set(names))-18;assert len(arm.data.bones)>=52
images=[im for im in bpy.data.images if im.source=='FILE'];assert all(im.packed_file for im in images),[(im.name,im.filepath) for im in images if not im.packed_file];grooms=[o for o in bpy.data.objects if o.type=='CURVES' and 'Riko_Fibres' in o];N=sum(o['Riko_Fibres'] for o in grooms);assert N==sc.get('Riko_Prof_Fibres',0)
def set_(clip,frame,expr):
 for obj in [arm,*keys]:
  ad=obj.animation_data
  if ad is None:continue
  for t in ad.nla_tracks:t.mute=True
  ad.action=next(t.strips[0].action for t in ad.nla_tracks if t.name==clip) if obj==arm or expr is None else None
 sc.frame_set(frame)
 if expr is not None:
  for k in keys:
   for bl in k.key_blocks[1:]:bl.value=expr.get(bl.name,0.)
 bpy.context.view_layer.update()
def positions(o):
 a=np.empty((len(o.data.vertices),3),'f4');o.data.vertices.foreach_get('co',a.ravel());return a
last={};seen={};errs=[];dist=[];dg=bpy.context.evaluated_depsgraph_get()
for pose,clip,frame,ex in [('neutre','Idle_11',9,{}),('sourire','Idle_11',9,{'sourire':.93,'joues':.5,'hausse':.23}),('clignement','Idle_11',9,{'hautG':1,'hautD':1,'apparaitre':1}),('parole',next((n for n in names if 'Talk' in n),'Idle_11'),17,None),('geste','Wave_One_Hand',17,None)]:
 set_(clip,frame,ex);notes=[]
 for o in grooms:
  sg=bpy.data.objects[o['Riko_Surface_Suivie']];P=positions(sg.evaluated_get(dg));q=o.evaluated_get(dg);orig=o.data;cur=q.data;assert len(orig.points)==4*o['Riko_Fibres']==len(cur.points);idx=np.linspace(0,len(orig.points)-1,97).astype(int);act=np.empty((len(cur.points),3),'f4');cur.attributes['position'].data.foreach_get('vector',act.ravel());A=orig.attributes;I=np.array([[A['Triangle'+str(j)].data[i].value for j in range(3)] for i in idx]);W=np.array([A['AncrageBarycentrique'].data[i].vector[:] for i in idx]);H=np.array([A['EcartNormal'].data[i].value for i in idx]);v=P[I];n=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);n/=np.maximum(1e-10,np.linalg.norm(n,axis=1,keepdims=True));pred=np.sum(v*W[:,:,None],axis=1)+n*H[:,None];err=np.max(np.linalg.norm(act[idx]-pred,axis=1));assert err<.010,(o.name,pose,err);errs.append(float(err))
  if o.name not in last:last[o.name]=act[idx].copy()
  else:dist.append(float(np.max(np.linalg.norm(act[idx]-last[o.name],axis=1))))
 for o in bpy.data.objects:
  if o.type=='MESH' and o.data.name in ['visage','paupieres','langue','front','interieur']:
   p=positions(o.evaluated_get(dg));assert np.isfinite(p).all();sig=(o.data.name,pose);seen[sig]=p
for obj,p1,p2 in [('visage','neutre','sourire'),('paupieres','neutre','clignement'),('visage','neutre','geste'),('interieur','neutre','parole')]:
 diff=np.max(np.linalg.norm(seen[obj,p1]-seen[obj,p2],axis=1));assert diff>.01,(obj,p1,p2,diff)
if N:assert max(dist)>.07
gestes_classe=[]
if len(names)==30:
 for o in grooms:o.hide_viewport=True # La fourrure est déjà validée sur cinq rig/visages au-dessus ; elle ne change pas la géométrie des os.
 def hd(n):return np.array(arm.matrix_world@arm.pose.bones[n].head)
 for o in [arm,*keys]:
  ad=o.animation_data
  if ad is not None:
   for tr in ad.nla_tracks:tr.mute=True
   ad.action=None
 for tr in tracks:
  if not tr.name.startswith('Classe_'):continue
  action=tr.strips[0].action;arm.animation_data.action=action;lo,hi=action.frame_range;res=[];fle=[]
  for fr in np.linspace(lo,hi,7):
   sc.frame_set(int(fr),subframe=float(fr-int(fr)));bpy.context.view_layer.update();res.append([hd('mixamorig:'+sd+pt) for sd in ('Right','Left') for pt in ('Hand','Foot','ToeBase')]);fle.append([np.array(arm.pose.bones[sd+'Hand'+di+'1'].rotation_quaternion) for sd in ('Right','Left') for di in ('Thumb','Index','Middle','Ring','Pinky')]);
  vv=np.array(res);vv=np.linalg.norm(vv-vv[0],axis=2);ww=np.array(fle);delta=float(np.max(2*np.arccos(np.clip(np.abs(np.sum(ww*ww[0],axis=2)),0,1))));pieds=float(np.max(vv[:,[1,2,4,5]]));mains=float(np.max(vv[:,[0,3]]));assert pieds<.0005 and mains>.07 and delta>.075,(tr.name,pieds,mains,delta);gestes_classe.append({'clip':tr.name,'poses':7,'mains_m':mains,'glissement_pieds_m':pieds,'flexion_max_deg':float(delta*180/np.pi)})
 assert len(gestes_classe)==12
 for o in grooms:o.hide_viewport=False
r={'id':sc['Riko_Professeur'],'fichier':Path(bpy.data.filepath).name,'gestes_classe_evalues':gestes_classe,'clips_nla':len(names),'actions_GLTF_importees':len(bpy.data.actions)-int(sc.get('Riko_Jeu_De_Regard',0)),'actions_regard_facultatives':int(sc.get('Riko_Jeu_De_Regard',0)),'actions_totales':len(bpy.data.actions),'morphs':32,'poses_evaluees':5,'textures_empaquetees':len(images),'fibres_editables':N,'points_par_fibre':4 if N else 0,'echantillons_ancrage':97*len(grooms)*5,'erreur_max_locale_cm':float(max(errs)) if errs else 0.,'deplacement_max_mesure_cm':float(max(dist)) if dist else 0.};import importlib.util;sp=importlib.util.spec_from_file_location('riko_check_regard',Path(__file__).with_name('test_regard.py'));rg=importlib.util.module_from_spec(sp);sp.loader.exec_module(rg);r.update(rg.verifier());print('RIKO_PROF_BLEND_VALIDATED',json.dumps(r,ensure_ascii=False),flush=True)
if '--' in sys.argv:
 f=Path(sys.argv[sys.argv.index('--')+1]);f.write_text(json.dumps(r,ensure_ascii=False,indent=2))
