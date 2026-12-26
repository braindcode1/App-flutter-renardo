"""Additional full-family proof for eye contact, speech endpoints and lip winding."""
import sys,ast
from pathlib import Path
import numpy as np
from sculpt_groom_integrated_cinema_v17_family import GLB,author,normalize
from skin_material_v18 import params,warp
src,orig,v17,final=sys.argv[1:5]
for n in ast.parse(Path(src).read_text()).body:
 if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='ENFANTS' for t in n.targets):
  ns={};exec(compile(ast.Module(body=[n],type_ignores=[]),str(src),'exec'),ns);children=ns['ENFANTS'];break

def primitive(a,mesh,mat):return next(p for m in a.g['meshes'] if m['name']==mesh for p in m['primitives'] if a.g['materials'][p['material']]['name']==mat)
for C in children:
 f=C['id']+'.glb';A=GLB(Path(orig)/f);B=GLB(Path(v17)/f);F=GLB(Path(final)/f)
 t=next(m for m in B.g['meshes'] if m['name']=='Tete');glasses=any(B.g['materials'][p['material']]['name']=='Lunettes' for p in t['primitives']) or any(m.get('name','').startswith('acc_yeux_') for m in B.g['meshes']);q=params(C,glasses)
 max_open=0.;idle=[]
 for name in ('Bouche','Levres'):
  old=primitive(B,'Bouche',name);new=primitive(F,'Bouche',name);v=B.arr(old['attributes']['POSITION']);nv=F.arr(new['attributes']['POSITION']);dd=[F.arr(x['POSITION']) for x in new['targets']]
  for i,t in enumerate(old['targets'][:4]):
   expected=warp(v+B.arr(t['POSITION']),name,q);actual=nv+dd[i];err=float(np.max(abs(expected-actual)));max_open=max(max_open,err);assert err<3e-7,(C['id'],name,i,err)
  if name=='Levres':
   n=F.arr(new['attributes']['NORMAL']).astype(float)/127.;tri=F.arr(new['indices']).reshape(-1,3);dot=np.sum(normalize(np.cross(nv[tri[:,1]]-nv[tri[:,0]],nv[tri[:,2]]-nv[tri[:,0]]))*n[tri].mean(axis=1),axis=1);upper=np.all(tri<140,axis=1);assert np.median(dot[upper])>.6
   v=author(nv);ds=np.array([author(nv+d)-v for d in dd]);
   for cl in F.g['animations']:
    if not cl['name'].lower().startswith('idle'):continue
    for c in cl['channels']:
     if c['target']['path']!='weights' or F.g['nodes'][c['target']['node']]['name']!='Bouche':continue
     w=F.arr(cl['samplers'][c['sampler']]['output']).reshape(-1,6);z=v[None]+np.einsum('wt,tvd->wvd',w,ds);gap=z[:,:28,2]-z[:,140:168,2];idle.append(max(0,gap[:,3:25].max())*1000)
 old=primitive(A,'Paupieres','Paupiere');new=primitive(F,'Paupieres','Paupiere');co=A.arr(old['attributes']['COLOR_0']);cuts=np.r_[0,np.flatnonzero(np.any(co[1:]!=co[:-1],axis=1))+1,len(co)];runs=list(zip(cuts[:-1],cuts[1:]));up=[r for i,r in enumerate(runs) if r[1]-r[0]==198 and i+2<len(runs) and runs[i+1][1]-runs[i+1][0]==176];assert len(up)==2
 v=author(F.arr(new['attributes']['POSITION'])+F.arr(new['targets'][0]['POSITION']));seams=[]
 for i,(l,r) in enumerate(up):
  upper=v[r-22:r];lower=v[len(co)+i*198+176:len(co)+(i+1)*198];seams.append(float(np.max(np.linalg.norm(upper-lower,axis=1))*1000))
 assert max(seams)<.7
 print(C['id'],'speech_max_error_m',max_open,'idle_gap_mm',round(max(idle,default=0),3),'blink_max_mm',round(max(seams),3),'upper_winding_dot',round(float(np.median(dot[np.all(tri<140,axis=1)])),3),flush=True)
