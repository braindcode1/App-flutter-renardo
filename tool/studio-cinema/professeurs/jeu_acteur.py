"""Bibliothèque d'acting opt-in pour Blender. Les six actions de regard ne remplacent aucun des 18 clips corporels GLB."""
import bpy
from mathutils import Vector
PRESETS={
 'Écouter un élève':[(1,0.,0.,.1),(12,-.12,-.035,.13),(28,-.12,-.035,.13),(32,-.22,.025,.13),(57,-.19,.01,.13),(69,0,0,.1)],
 'Lire une phrase':[(1,-.28,-.14,.36),(10,-.27,-.14,.36),(15,-.035,-.15,.36),(23,.19,-.15,.36),(28,.34,-.15,.36),(31,-.27,-.22,.38),(46,.12,-.22,.38),(62,.28,-.21,.38),(77,0,.02,.08)],
 'Montrer au tableau':[(1,0,0,0),(13,0,0,0),(17,.40,.25,-.01),(29,.43,.22,0),(48,.36,.25,0),(54,-.055,0,.08),(74,0,0,.10)],
 'Chercher un mot':[(1,0,0,.04),(16,-.02,0,.04),(21,-.19,.29,0),(41,-.16,.27,0),(47,.10,.26,0),(57,.12,.24,0),(67,0,-.045,.04),(82,0,0,.04)],
 'Donner la parole':[(1,.26,.02,.08),(18,.27,.005,.08),(22,-.29,-.045,.12),(52,-.30,-.04,.12),(61,0,0,.06),(73,0,0,.06)],
 'Vérifier une copie':[(1,0,.01,0),(10,.03,-.21,.45),(24,-.13,-.25,.48),(38,.055,-.25,.48),(47,.17,-.22,.41),(61,0,.025,.06)]}

def ajouter():
 sc=bpy.context.scene;c=bpy.data.collections.new('ACTING • Contrôle du regard et gestes de lecture');sc.collection.children.link(c);o=bpy.data.objects.new('CTRL • Regard du professeur',None);c.objects.link(o);o.empty_display_type='CIRCLE';o.empty_display_size=.060;o.location=(0,.35,1.34);o.hide_render=True
 for k,low,hi,desc in [('Horizontal',-1,1,'Direction latérale, amplitude modérée pour préserver le jeu naturel.'),('Vertical',-1,1,'Direction verticale du regard.'),('VisionProche',0,1,'Convergence légère lors des gestes de lecture.')]:
  o[k]=0.;o.id_properties_ui(k).update(min=low,max=hi,soft_min=low,soft_max=hi,description=desc)
 # Share the same embedded iris image, but give each eye its independent vergence coefficient.
 acc=next((x for x in bpy.data.objects if x.type=='MESH' and x.data.name=='Accessoires'),None)
 if acc is None:acc=next((x for x in bpy.data.objects if x.type=='MESH' and x.data.name=='Mesh_0'),None)
 if not acc:return
 mats=acc.data.materials;orig=next((i for i,m in enumerate(mats) if 'Cornée et iris' in m.name),None)
 if orig is None:return
 old=mats[orig];left=old.copy();left.name=old.name+' • côté gauche';mats.append(left);ind=len(mats)-1
 for p in acc.data.polygons:
  if p.material_index==orig and p.center.x>0:p.material_index=ind
 for m,side in [(old,-1),(left,1)]:
  nt=m.node_tree;P=next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED');tex=P.inputs['Base Color'].links[0].from_node
  if tex.type!='TEX_IMAGE':
   tex=next(q for q in nt.nodes if q.type=='TEX_IMAGE' and q.image and 'Iris' in q.image.name)
  last=tex.inputs['Vector'].links[0].from_socket if tex.inputs['Vector'].links else None
  if not last:
   t=nt.nodes.new('ShaderNodeTexCoord');last=t.outputs['UV']
  add=nt.nodes.new('ShaderNodeVectorMath');add.operation='ADD';add.label='Placement du regard éditable';com=nt.nodes.new('ShaderNodeCombineXYZ');com.label='Amplitude optique / direction';nt.links.new(last,add.inputs[0]);nt.links.new(com.outputs[0],add.inputs[1]);nt.links.new(add.outputs['Vector'],tex.inputs['Vector']);
  for i,key,factor in [(0,'Horizontal',-.101),(1,'Vertical',-.084)]:
   fc=com.inputs[i].driver_add('default_value');dr=fc.driver;dr.type='SCRIPTED';v=dr.variables.new();v.name='g';v.targets[0].id=o;v.targets[0].data_path='["'+key+'"]';dr.expression=f'g*{factor}'
   if i==0:
    w=dr.variables.new();w.name='v';w.targets[0].id=o;w.targets[0].data_path='["VisionProche"]';dr.expression+=f'+v*{side*.022}'
 # Only new action datablocks. They are marked assets but not assigned at file-open, to keep rest gaze and the historical NLA intact.
 o.animation_data_create()
 for name,keys in PRESETS.items():
  ac=bpy.data.actions.new('Regard • '+name);ac.use_fake_user=True;ac.id_root='OBJECT';ac.asset_mark();ac.asset_data.description='Acting original pour le contrôleur du regard des professeurs Riko ; combinable avec les 18 gestes corporels.';ac.asset_data.tags.new('Riko');ac.asset_data.tags.new('Regard');
  for n,key in enumerate(['Horizontal','Vertical','VisionProche']):
   fc=ac.fcurves.new(data_path='["'+key+'"]',index=0,action_group='Direction du regard');fc.keyframe_points.add(len(keys));fc.keyframe_points.foreach_set('co',[v for rec in keys for v in (float(rec[0]),float(rec[n+1]))]);
   for kp in fc.keyframe_points:kp.interpolation='BEZIER';kp.handle_left_type='AUTO_CLAMPED';kp.handle_right_type='AUTO_CLAMPED'
   fc.update()
 sc['Riko_Jeu_De_Regard']=len(PRESETS);o['Mode_Emploi']='Choisir une des 6 actions Regard dans le Dope Sheet / Action Editor. Les trois propriétés restent indépendantes du corps et des expressions.'
 # A real miniature knit under the printed role. Preserve imported albedo, UV, text, normal atlas and silhouette.
 for m in bpy.data.materials:
  if m.name!='Material_0' and 'Capuche en jersey' not in m.name:continue
  nt=m.node_tree;P=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');old=P.inputs['Normal'].links[0].from_socket if P.inputs['Normal'].links else None;t=nt.nodes.new('ShaderNodeTexCoord');mapping=nt.nodes.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY';mapping.inputs[1].default_value=(184.,126.,155.);nt.links.new(t.outputs['Generated'],mapping.inputs[0]);noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.6;noise.inputs['Detail'].default_value=1.8;nt.links.new(mapping.outputs[0],noise.inputs['Vector']);w=nt.nodes.new('ShaderNodeTexWave');w.wave_type='BANDS';w.bands_direction='X';w.inputs['Scale'].default_value=2.;w.inputs['Distortion'].default_value=1.45;nt.links.new(mapping.outputs[0],w.inputs['Vector']);mix=nt.nodes.new('ShaderNodeMath');mix.operation='MULTIPLY';nt.links.new(noise.outputs['Fac'],mix.inputs[0]);nt.links.new(w.outputs['Fac'],mix.inputs[1]);bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.21;bump.inputs['Distance'].default_value=.00025;nt.links.new(mix.outputs[0],bump.inputs['Height']);
  if old:nt.links.new(old,bump.inputs['Normal'])
  nt.links.new(bump.outputs['Normal'],P.inputs['Normal']);bump.label='Tricot fin sur texture du rôle historique'
