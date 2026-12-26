"""QA native : vérifie les valeurs calculées des shaders réellement lus par les deux iris."""
import bpy,numpy as np
def verifier():
 o=bpy.data.objects.get('CTRL • Regard du professeur');assert o
 mats=[m for m in bpy.data.materials if 'Cornée et iris' in m.name and m.use_nodes];assert len(mats)==2
 look=[a for a in bpy.data.actions if a.name.startswith('Regard • ')];assert len(look)==6 and all(a.asset_data for a in look)
 sc=bpy.context.scene
 def lire():
  dg=bpy.context.evaluated_depsgraph_get();v=[]
  for m in sorted(mats,key=lambda i:i.name):
   t=m.node_tree.evaluated_get(dg);n=next(n for n in t.nodes if n.type=='COMBXYZ' and n.label=='Amplitude optique / direction');v.append([n.inputs[0].default_value,n.inputs[1].default_value]);assert all(f.is_valid for f in m.node_tree.animation_data.drivers)
  return np.array(v)
 def set_(x,y,z):
  a=o.animation_data;a.action=None
  for k,v in zip(('Horizontal','Vertical','VisionProche'),(x,y,z)):o[k]=v
  o.update_tag();bpy.context.view_layer.update()
 set_(.70,.35,.40);a=lire();assert np.max(np.abs(a[:,1]+.084*.35))<1e-4,a;assert np.max(np.abs(np.sort(a[:,0])-np.array([-.101*.70-.022*.40,-.101*.70+.022*.40])))<1e-4,a
 hits=[]
 for ac in look:
  o.animation_data.action=ac;lo,hi=ac.frame_range;p=[]
  for fr in np.linspace(lo,hi,7).astype(int):
   sc.frame_set(int(fr));bpy.context.view_layer.update();p.append(lire())
  amp=max(float(np.max(np.abs(i-p[0]))) for i in p);assert amp>.009,(ac.name,amp);hits.append(ac.name)
 set_(0,0,0);return {'actions_regard_evaluees':len(hits),'iris_pilotes_independants':len(mats),'projection_horizontale':a[:,0].tolist(),'projection_verticale':a[:,1].tolist()}
