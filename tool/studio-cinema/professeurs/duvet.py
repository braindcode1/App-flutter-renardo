"""Duvet éditable Blender : chaque point est reprojeté sur le triangle animé par trois indices et un déport normal.
Aucun nuage statique : le sourire, le front, les os d’oreilles et les mouvements de la tête suivent via échantillonnage barycentrique.
"""
import numpy as np,bpy,zlib,os
from mathutils import Vector
AN={'ours','souris','chat','castor','marmotte','loup','blaireau','raton','herisson','faon','mouton','ecureuil'}
def un(a):return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-8)
def shader():
 m=bpy.data.materials.new('GROOM • Fibres originales / couleur à la racine');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();out=nt.nodes.new('ShaderNodeOutputMaterial');hair=nt.nodes.new('ShaderNodeBsdfHairPrincipled');hair.parametrization='COLOR';hair.inputs['Roughness'].default_value=.49;hair.inputs['Radial Roughness'].default_value=.62;hair.inputs['Random Roughness'].default_value=.075;hair.inputs['Coat'].default_value=.018;hair.inputs['IOR'].default_value=1.46;att=nt.nodes.new('ShaderNodeAttribute');att.attribute_name='TeinteRacine';nt.links.new(att.outputs['Color'],hair.inputs['Color']);nt.links.new(hair.outputs[0],out.inputs['Surface']);return m
def hair_bind(ob,mat):
 ng=bpy.data.node_groups.new('Suivre triangles animés • '+ob.name,'GeometryNodeTree');ng.interface.new_socket(name='Geometry',in_out='INPUT',socket_type='NodeSocketGeometry');ng.interface.new_socket(name='Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry');n=ng.nodes;l=ng.links
 inp=n.new('NodeGroupInput');inp.location=(-830,420);obj=n.new('GeometryNodeObjectInfo');obj.transform_space='RELATIVE';obj.inputs['Object'].default_value=ob;obj.inputs['As Instance'].default_value=False;obj.location=(-850,170);pos=n.new('GeometryNodeInputPosition');pos.location=(-850,25)
 def attr(name,typ):
  a=n.new('GeometryNodeInputNamedAttribute');a.data_type=typ;a.inputs['Name'].default_value=name;return a.outputs['Attribute']
 def vec(op,a,b=None):
  nd=n.new('ShaderNodeVectorMath');nd.operation=op;l.new(a,nd.inputs[0]);
  if b is not None:l.new(b,nd.inputs['Scale'] if op=='SCALE' else nd.inputs[1]);
  return nd.outputs['Vector']
 pp=[]
 for i in range(3):
  nd=n.new('GeometryNodeSampleIndex');nd.data_type='FLOAT_VECTOR';nd.domain='POINT';nd.clamp=False;l.new(obj.outputs['Geometry'],nd.inputs['Geometry']);l.new(pos.outputs['Position'],nd.inputs['Value']);l.new(attr('Triangle'+str(i),'INT'),nd.inputs['Index']);pp.append(nd.outputs['Value'])
 wa=n.new('ShaderNodeSeparateXYZ');l.new(attr('AncrageBarycentrique','FLOAT_VECTOR'),wa.inputs[0]);point=vec('ADD',vec('ADD',vec('SCALE',pp[0],wa.outputs[0]),vec('SCALE',pp[1],wa.outputs[1])),vec('SCALE',pp[2],wa.outputs[2]));normal=vec('NORMALIZE',vec('CROSS_PRODUCT',vec('SUBTRACT',pp[1],pp[0]),vec('SUBTRACT',pp[2],pp[0])));surface=vec('ADD',point,vec('SCALE',normal,attr('EcartNormal','FLOAT')));setp=n.new('GeometryNodeSetPosition');l.new(inp.outputs['Geometry'],setp.inputs['Geometry']);l.new(surface,setp.inputs['Position']);sm=n.new('GeometryNodeSetMaterial');sm.inputs['Material'].default_value=mat;l.new(setp.outputs['Geometry'],sm.inputs['Geometry']);out=n.new('NodeGroupOutput');l.new(sm.outputs['Geometry'],out.inputs['Geometry']);return ng

def ajouter(glb,id):
 if id not in AN:return
 rng=np.random.default_rng(zlib.crc32(id.encode())+1958);sc=bpy.context.scene;c=bpy.data.collections.new('GROOM • Duvet et poils de garde éditables');sc.collection.children.link(c);mat=shader();total=0;film20=any(im.name.startswith('Truffe • dessin des îlots') for im in bpy.data.images)
 if film20:
  hair=next(n for n in mat.node_tree.nodes if n.type=='BSDF_HAIR_PRINCIPLED');hair.inputs['Roughness'].default_value=.57;hair.inputs['Radial Roughness'].default_value=.67;hair.inputs['Coat'].default_value=.008
 # Materials matched by prefix, not slot index. GLB importer may split crease vertices, hence sampling actual Blender topology.
 for target,classes,basecount,part in [('visage',['Fourrure courte'],59000,'Pelage du visage'),('Accessoires',['Cartilage doux','Mèches de fourrure sculptées'],14500,'Oreilles et mèches'),('Accessoires',['Mèches de fourrure sculptées'],13000,'Mèches peignées'),('front',['Sourcils velours'],2200,'Sourcils')]+([('Accessoires',['toison crêpée'],24500,'Crêpage de la toison')] if id=='mouton' and any('toison crêpée' in m.name for m in bpy.data.materials) else [])+([('paupieres',['Rebords paupières'],4500,'Duvet des paupières')] if film20 else []):
  obj=next((o for o in bpy.data.objects if o.type=='MESH' and o.data.name==target),None)
  if obj is None and target=='Accessoires':obj=next((o for o in bpy.data.objects if o.type=='MESH' and o.data.name=='Mesh_0'),None)
  if not obj:continue
  mesh=obj.data;mesh.calc_loop_triangles();P=np.empty((len(mesh.vertices),3),np.float32);mesh.vertices.foreach_get('co',P.ravel());N=np.empty_like(P);mesh.vertices.foreach_get('normal',N.ravel());T=np.array([p.vertices[:] for p in mesh.loop_triangles]);L=np.array([p.loops[:] for p in mesh.loop_triangles]);M=np.array([p.material_index for p in mesh.loop_triangles]);mnames=[m.name for m in mesh.materials];valid=np.array([any(x in mnames[k] for x in classes) for k in M]);ar=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);area=np.linalg.norm(ar,axis=1)*.5;C=P[T].mean(1);# Imported local centimeters, Blender (X lateral,-Y front,Z up).
  wx=C[:,0]/100;wy=C[:,2]/100;wz=-C[:,1]/100;bx=(wx-.00746)/.6+.0105;by=(wy-.6)/.6;bz=wz/.6
  if part=='Pelage du visage':
   # Keep iris, lips, nostrils, eyelid rim and glass-frame contacts clean. The muzzle/cheeks still have a real short nap.
   eye=((np.abs(bx)-.175)/.119)**2+((by-.537)/.096)**2<1.10;nose=(bx/.074)**2+((by-.432)/.046)**2<1.24;smile=.332+.047*np.minimum(1,np.abs(bx)/.149)**2;mouth=(np.abs(bx)<.156)&(np.abs(by-smile)<.024);valid &= ~((eye|nose|mouth)&(bz>.155))
  if part=='Oreilles et mèches':
   # Whisker shafts also share cartilage material; do not grow hairs on them. Inner pinna gets only fine down.
   valid&=(by>.625)&~((np.abs(bx)<.27)&(by>.77))
  if part=='Mèches peignées':valid&=(by>.77)&(np.abs(bx)<.28)
  if part=='Duvet des paupières':
   uv=mesh.uv_layers[0];vt=np.empty((len(uv.data),2),'f4');uv.data.foreach_get('uv',vt.ravel());outward=1.-vt[L,1].mean(1);valid&=(outward>.34)&(outward<.91)
  valid&=(area>1e-6);prob=area*valid
  if prob.sum()<=0:continue
  density=float(os.environ.get('RIKO_PROF_DENSITE','1.85'));K=int(basecount*density*(.81 if id=='mouton' else 1));ix=rng.choice(len(T),K,p=prob/prob.sum());I=T[ix];a=rng.random(K);h=rng.random(K);s=np.sqrt(a);B=np.stack([1-s,s*(1-h),s*h],1);p=np.sum(P[I]*B[:,:,None],axis=1);nr=un(np.sum(N[I]*B[:,:,None],axis=1));faceN=un(ar[ix]);bad=(nr*faceN).sum(1)<0;nr[bad]*=-1
  wx=p[:,0]/100;wy=p[:,2]/100;wz=-p[:,1]/100;xf=(wx-.00746)/.60+.0105;yf=(wy-.60)/.60;zf=wz/.60
  # Groom direction sweeps the muzzle outwards, lays the bridge downwards, turns with the ear and skull.
  flow=np.stack([np.tanh(xf/.12)*(.54+.32*np.exp(-((yf-.39)/.14)**2)),.24+.32*np.clip(.68-yf,0,1),-.80+.31*np.clip((yf-.68)/.25,0,1)],1)
  if part=='Oreilles et mèches':flow=np.stack([.65*np.sign(xf),.36+0*xf,-.34+1.12*(yf-.68)],1)
  if part=='Mèches peignées':
   fl=-1 if id in ['souris','blaireau','marmotte'] else 1;flow=np.stack([fl*(.52+.22*np.cos(xf*7)),.51+.16*np.sin(xf*8),.22-.68*np.clip((fl*xf+.11)/.34,0,1)],1)
  if part=='Crêpage de la toison':flow=np.stack([.51*np.sin(xf*7+.3),.31+.25*np.sin(yf*5),-.66+.15*np.cos(xf*10)],1)
  if part=='Duvet des paupières':flow=np.stack([.21*np.sign(xf),.13+0*xf,np.where(yf>.538,.51,-.47)],1)
  if part=='Sourcils':flow=np.stack([np.sign(xf),-.08+0*xf,.13-.25*np.abs(xf)],1)
  flow=un(flow-nr*np.sum(flow*nr,1)[:,None]);null=np.linalg.norm(flow,axis=1)<.25;flow[null]=un(np.cross(nr[null],np.tile([1.,0.,0.],(null.sum(),1))));tang=un(np.cross(nr,flow));jitter=np.clip(rng.normal(0,.15,K),-.4,.4);flow=un(flow+tang*jitter[:,None]);guard=rng.random(K)<(.072 if part=='Pelage du visage' else .047)
  length=rng.uniform(.31,.67,K) if part=='Pelage du visage' else rng.uniform(.22,.62,K) if part=='Oreilles et mèches' else rng.uniform(.36,.78,K) if part=='Mèches peignées' else rng.uniform(.16,.33,K)
  if part=='Crêpage de la toison':length=rng.uniform(.28,.65,K)
  if part=='Pelage du visage':
   length*=1-.44*np.exp(-((xf/.21)**2+((yf-.4)/.105)**2))*np.clip((zf-.1)/.2,0,1);length*=1+.30*np.clip(np.abs(xf)/.46,0,1)
  if film20 and part=='Pelage du visage':
   zones=np.clip((np.abs(xf)-.15)/.23,0,1)*np.clip((.66-yf)/.25,0,1);length*=1.11+.30*zones
  if part=='Duvet des paupières':length=rng.uniform(.09,.19,K)
  length*=np.where(guard,rng.uniform(1.38,1.96,K),1.)*1.37
  rootlift=rng.uniform(.31,.60,K) if film20 and part=='Pelage du visage' else rng.uniform(.27,.53,K);sidebend=rng.normal(0,.075,K);ts=np.array([0.,.29,.64,1.]);pts=p[:,None]+length[:,None,None]*(flow[:,None]*(ts[None,:,None]*.91)+nr[:,None]*(np.sin(ts[None,:,None]*1.47)*rootlift[:,None,None]) +tang[:,None]*ts[None,:,None]**2*sidebend[:,None,None]);pts-=nr[:,None]*.008
  if film20 and part=='Pelage du visage':
   clump=np.sin(18*xf+9*yf+2.7*np.sin(yf*11))*rng.uniform(.04,.12,K);pts+=tang[:,None]*length[:,None,None]*clump[:,None,None]*ts[None,:,None]**1.4
  if part=='Crêpage de la toison':
   phase=rng.uniform(-np.pi,np.pi,K);amp=length*rng.uniform(.09,.18,K);pts+=tang[:,None]*amp[:,None,None]*(np.sin(2.4*np.pi*ts[None,:]+phase[:,None])-np.sin(phase[:,None]))[:,:,None]*ts[None,:,None]
  # Express every real point in triangle barycentric coords + its local signed normal distance; stable under facial/rig deformation.
  e1=P[I[:,1]]-P[I[:,0]];e2=P[I[:,2]]-P[I[:,0]];rel=pts-P[I[:,0]][:,None];d00=(e1*e1).sum(1);d01=(e1*e2).sum(1);d11=(e2*e2).sum(1);d20=(rel*e1[:,None]).sum(2);d21=(rel*e2[:,None]).sum(2);den=np.maximum(d00*d11-d01**2,1e-12);w1=(d11[:,None]*d20-d01[:,None]*d21)/den[:,None];w2=(d00[:,None]*d21-d01[:,None]*d20)/den[:,None];bary=np.stack([1-w1-w2,w1,w2],-1);hh=(rel*faceN[:,None]).sum(2)
  # Sample artist-authored coat colours as linear values, never flat brown/white across all species.
  att=next(iter(mesh.color_attributes),None)
  if att:
   cv=np.empty((len(att.data),4),np.float32);att.data.foreach_get('color',cv.ravel());q=cv[I if att.domain=='POINT' else L[ix],:3];col=(q*B[:,:,None]).sum(1)
  else:col=np.tile([.29,.19,.11],(K,1))
  cvar=np.clip(rng.lognormal(-.008,.09,K),.73,1.32);col=np.clip(col*cvar[:,None],.003,1.);colors=np.clip(col[:,None]*(.82+.24*ts)[None,:,None],0,1);colors=np.concatenate([colors,np.ones((K,4,1))],axis=2).astype('f4');r0=rng.uniform(.013,.023,K) if part=='Pelage du visage' else rng.uniform(.011,.019,K);r0*=1.28 if film20 and part=='Pelage du visage' else .58 if part=='Duvet des paupières' else 1.;rad=r0[:,None]*np.array([.74,1.,.68,.052])[None,:];curve=bpy.data.hair_curves.new(part);curve.add_curves([4]*K);curve.attributes['position'].data.foreach_set('vector',pts.astype('f4').ravel());curve.attributes.new('radius','FLOAT','POINT').data.foreach_set('value',rad.astype('f4').ravel());curve.color_attributes.new(name='TeinteRacine',type='BYTE_COLOR',domain='POINT').data.foreach_set('color',colors.ravel())
  for v in range(3):curve.attributes.new('Triangle'+str(v),'INT','POINT').data.foreach_set('value',np.repeat(I[:,v],4).astype('i4'))
  curve.attributes.new('AncrageBarycentrique','FLOAT_VECTOR','POINT').data.foreach_set('vector',bary.astype('f4').ravel());curve.attributes.new('EcartNormal','FLOAT','POINT').data.foreach_set('value',hh.astype('f4').ravel());curve.materials.append(mat);co=bpy.data.objects.new(part,curve);c.objects.link(co);co.parent=obj.parent;co.matrix_parent_inverse=obj.matrix_parent_inverse.copy();co.matrix_basis=obj.matrix_basis.copy();mod=co.modifiers.new('Racines attachées au visage animé','NODES');mod.node_group=hair_bind(obj,mat);co['Riko_Fibres']=K;co['Riko_Surface_Suivie']=obj.name;co['Riko_Points_Par_Fibre']=4;total+=K;print('RIKO_PROF_GROOM',id,part,K,'fibres',flush=True)
 sc['Riko_Prof_Fibres']=total;sc['Riko_Prof_Groom']='Hair Curves natifs / triangles et déport normal après skin et shape keys';print('RIKO_PROF_GROOM_TOTAL',id,total,flush=True)
