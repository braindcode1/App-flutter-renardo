"""Portrait de jeu d’acteur directement dans la scène native, avec un geste NLA réel et les morphs et regards originaux. Ne réécrit pas le .blend.
blender -b professeur.blend -t 1 --python-exit-code 30 -P portrait_acteur.py -- sortie [ecouter|inviter|bravo|expliquer] [largeur] [echantillons]
"""
import bpy,sys,math,json,numpy as np
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
args=sys.argv[sys.argv.index('--')+1:];dest=Path(args[0]).resolve();tag=args[1];width=int(args[2]) if len(args)>2 else 600;sample=int(args[3]) if len(args)>3 else 36
poses={
 'ecouter':('Classe_Ecouter_une_question',.58,{'sourire':.38,'joues':.13,'hausse':.49,'hautG':.10,'hautD':.06},.33,.06,21,'J’écoute ta question.'),
 'inviter':('Classe_Inviter_a_prendre_la_parole',.58,{'sourire':.71,'joues':.12,'ouvert':.19,'apparaitre':.30,'etire':.055,'hausse':.31,'hautG':.075,'hautD':.040},-.24,-.03,-19,'À toi de proposer une réponse !'),
 'bravo':('Classe_Feliciter_du_pouce',.61,{'sourire':.79,'joues':.23,'ouvert':.065,'apparaitre':.58,'hautD':.73,'hautG':.06,'hausse':.34},.19,-.05,16,'Bravo, tu as trouvé !'),
 'expliquer':('Classe_Montrer_une_dimension',.58,{'sourire':.44,'ouvert':.37,'rond':.10,'apparaitre':.52,'hausse':.21,'joues':.085},.15,-.09,-13,'Regardez la distance entre mes mains.')}
clip,phase,weights,hori,vert,theta,line=poses[tag];sc=bpy.context.scene;cam=sc.camera;dest.mkdir(parents=True,exist_ok=True);name=sc['Riko_Professeur'];arm=next(o for o in bpy.data.objects if o.type=='ARMATURE')
keys=[o.data.shape_keys for o in bpy.data.objects if o.type=='MESH' and o.data.shape_keys]
for data in [arm,*keys]:
 ad=data.animation_data
 if ad is None:continue
 for t in ad.nla_tracks:t.mute=True
 if data!=arm:ad.action=None;continue
 tr=next(t for t in ad.nla_tracks if t.name==clip);act=tr.strips[0].action;ad.action=act;st,en=act.frame_range;rframe=round(st+(en-st)*phase)
sc.frame_set(rframe)
for shape in keys:
 for k in shape.key_blocks[1:]:k.value=weights.get(k.name,0)
ctrl=next(o for o in bpy.data.objects if o.name.startswith('CTRL • Regard'));ctrl['Horizontal']=hori;ctrl['Vertical']=vert;ctrl['VisionProche']=.055;ctrl.update_tag();bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();armE=arm.evaluated_get(dg);sc.render.engine='CYCLES';sc.cycles.samples=sample;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_min_samples=9;sc.cycles.adaptive_threshold=.026;sc.render.threads_mode='FIXED';sc.render.threads=1;sc.cycles.use_auto_tile=True;sc.cycles.tile_size=128;sc.render.use_persistent_data=False;sc.render.resolution_x=width;sc.render.resolution_y=int(width*1.12);sc.render.resolution_percentage=100
head=armE.matrix_world@armE.pose.bones['mixamorig:Head'].head
pts=[]
for o in bpy.data.objects:
 if o.type!='MESH' or o.data.name not in ['visage','Accessoires','Mesh_0']:continue
 e=o.evaluated_get(dg);data=e.data;v=np.empty((len(data.vertices),3),'f4');data.vertices.foreach_get('co',v.ravel());M=np.array(e.matrix_world);v=v@M[:3,:3].T+M[:3,3];v=v[v[:,2]>.69];ss=v[::max(1,len(v)//1800)]
 if len(ss):pts.extend(Vector(x) for x in ss)
for bone in armE.pose.bones:
 if not any(t in bone.name for t in ['Hand','ForeArm','Shoulder']):continue
 q=armE.matrix_world@bone.head
 if q.z>.59 or any(t in bone.name for t in ['Hand','ForeArm']):pts.extend([q+Vector((-.011,0,.012)),q+Vector((.011,0,-.013))])
pts+=[Vector((head.x-.16,head.y,.40)),Vector((head.x+.16,head.y,.40))];az=math.radians(theta);direction=Vector((math.sin(az),-math.cos(az),.086)).normalized();center=Vector((head.x,head.y-.052,.83));d=2.55;cam.data.lens=72;cyclo=bpy.data.objects['Studio • cyclorama'];cyclo.rotation_euler.z=az
for _ in range(6):
 cam.location=center+direction*d;rot=(center-cam.location).to_track_quat('-Z','Y');cam.rotation_euler=rot.to_euler();bpy.context.view_layer.update();c=np.array([list(world_to_camera_view(sc,cam,p))[:2] for p in pts]);lo=c.min(0);hi=c.max(0);mid=(lo+hi)/2;coverage=np.maximum(hi-lo,.02);sx=d*cam.data.sensor_width/cam.data.lens;sy=sx*sc.render.resolution_y/sc.render.resolution_x;center+=rot@Vector((float(mid[0]-.5)*sx,float(mid[1]-.518)*sy,0));d=float(np.clip(d*(max(coverage[0]/.79,coverage[1]/.79)**.80),1.72,3.8))
cam.location=center+direction*d;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();bpy.context.view_layer.update();c=np.array([list(world_to_camera_view(sc,cam,p))[:2] for p in pts]);dst=dest/(name+'-'+tag+'.png');sc.render.filepath=str(dst);bpy.ops.render.render(write_still=True)
doc={'id':name,'plan':tag,'clip_gltf':clip,'frame_blender':rframe,'plage_clip':[float(st),float(en)],'morphs':weights,'regard':[hori,vert],'texte_replique':line,'source':Path(bpy.data.filepath).name,'cadrage_normalise':{'min':c.min(0).tolist(),'max':c.max(0).tolist()},'moteur':'Blender Cycles'};dst.with_suffix('.json').write_text(json.dumps(doc,ensure_ascii=False,indent=2));print('PLATEAU_ACTING_OK',name,clip,rframe,dst,flush=True)
