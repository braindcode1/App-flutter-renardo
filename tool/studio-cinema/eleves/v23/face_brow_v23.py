"""V23: soft upper orbital arc and slight lift of the lid. Keep eye morph
topology and every animation sample. The decimated brow is reconstructed
separately by brow_rebuild_v23.py, rather than assuming original rings.
"""
import sys,ast
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from sculpt_groom_integrated_cinema_v17_family import GLB,author,asset,normalize
from skin_material_v18 import g2

def sculpt(v,kind,C):
 p=author(v).copy();x,y,z=p.T;sg=np.where(x<0,-1.,1.);ex=x-sg*.075;ez=z-.868
 panel=np.clip((-y-.10)/.085,0,1);region=np.ones(len(p)) if kind in ('Oeil','Paupiere','Reflet') else g2(x,z,sg*.075,.868,.068,.063)*panel
 # A fuller upper orbital arc, slightly lifted lid (not sleepy).
 upper=g2(ex,ez,0,.035,.044,.017)
 p[:,2]+=region*.0011*upper
 p[:,1]-=region*.0009*upper
 if kind=='Peau':
  brow=panel*g2(x,z,sg*.077,.932,.056,.021)
  p[:,1]-=brow*(.0013 if C.get('lunettes') else .0024)
 return asset(p)
def nwarp(v,n,kind,C):
 eps=2e-5;J=np.stack([(sculpt(v+np.eye(3)[i]*eps,kind,C)-sculpt(v-np.eye(3)[i]*eps,kind,C))/(2*eps) for i in range(3)],axis=-1)
 return normalize(np.linalg.solve(J.transpose(0,2,1),n[:,:,None])[:,:,0])

def brow_groups(a,pr,pos):
 support=np.zeros(len(pos),bool)
 for t in pr.get('targets',[])[:2]:support|=np.any(a.arr(t['POSITION'])!=0,axis=1)
 tri=a.arr(pr['indices']).reshape(-1,3);r=tri.ravel();c=tri[:,[1,2,0]].ravel();_,labels=connected_components(coo_matrix((np.ones(len(r)),(r,c)),shape=(len(pos),)*2).tocsr(),directed=False)
 groups=[]
 for l in np.unique(labels[support]):
  idx=np.flatnonzero(labels==l)
  # The source tube is 14 rings of 8 vertices. Refuse ambiguous shapes.
  if len(idx)==112:groups.append(idx)
 return groups

def brow_deform(v,groups,C):
 p=author(v).copy()
 for idx in groups:
  rings=p[idx].reshape(-1,8,3);cent=rings.mean(axis=1,keepdims=True);r=rings-cent;u=np.arange(len(rings))/(len(rings)-1);t=np.sin(np.pi*u)**.65
  r[:,:,1]*=1+.38*t[:,None];r[:,:,2]*=1+.20*t[:,None]
  center=cent.copy();center[:,0,1]-=.0008*t;center[:,0,2]+=.0013*t+.0005*u
  p[idx]=(center+r).reshape(-1,3)
 return asset(p)
def normal_recalc(a,pr,p,n,mask):
 t=a.arr(pr['indices']).reshape(-1,3);f=normalize(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]));q=np.zeros_like(p)
 for j in range(3):np.add.at(q,t[:,j],f)
 q=normalize(q);flip=np.sum(q*n,axis=1)<0;q[flip]*=-1
 out=n.copy();out[mask]=normalize(.65*q[mask]+.35*n[mask]);return out

def process(inp,out,C):
 a=GLB(inp);g=a.g
 for m in g['meshes']:
  if m['name'] not in ('Tete','Paupieres'):continue
  for pr in m['primitives']:
   kind=g['materials'][pr['material']]['name'];attrs=pr['attributes']
   if kind not in ('Peau','Oeil','Paupiere','Reflet'):continue
   v=a.arr(attrs['POSITION']);nor=normalize(a.arr(attrs['NORMAL']).astype(float)/127.)
   if kind=='Cheveux':
    groups=brow_groups(a,pr,v)
    if len(groups)!=2:print(C['id'],'unexpected brow groups',[len(x) for x in groups],flush=True);continue
    mask=np.zeros(len(v),bool);mask[np.concatenate(groups)]=True
    f=lambda p:brow_deform(p,groups,C);nf=lambda p,n:normal_recalc(a,pr,f(p),n,mask)
   else:
    f=lambda p:sculpt(p,kind,C);nf=lambda p,n:nwarp(p,n,kind,C)
   new=f(v);newn=nf(v,nor)
   if kind=='Cheveux':new[~mask]=v[~mask];newn[~mask]=nor[~mask]
   for t in pr.get('targets',[]):
    i=t['POSITION'];old=a.arr(i);end=v+old;d=f(end)-new;d[~np.any(old!=0,axis=1)]=0;d[np.linalg.norm(d,axis=1)<1e-8]=0;t['POSITION']=a.acc(d,g['accessors'][i],position=True,sparse=True)
    if 'NORMAL' in t:
     i=t['NORMAL'];oldn=a.arr(i);dn=nf(end,normalize(nor+oldn))-newn;dn[~np.any(old!=0,axis=1)&~np.any(oldn!=0,axis=1)]=0;dn[np.linalg.norm(dn,axis=1)<1e-6]=0;t['NORMAL']=a.acc(dn,g['accessors'][i],sparse=True)
   i=attrs['POSITION'];attrs['POSITION']=a.acc(new,g['accessors'][i],position=True)
   i=attrs['NORMAL'];attrs['NORMAL']=a.acc(np.rint(newn.clip(-1,1)*127),g['accessors'][i]);
   if kind=='Cheveux':
    i=attrs['COLOR_0'];co=a.arr(i)
    for grp in groups:
     grad=np.tile(np.array([1.035,1.02,.985,.965,.975,1.005,1.025,1.035]),len(grp)//8)
     co[grp,:3]=np.rint(co[grp,:3]*grad[:,None]).clip(0,255).astype('u1')
    attrs['COLOR_0']=a.acc(co,g['accessors'][i]);print(C['id'],'brows changed original IDs',len(groups)*112,flush=True)
 a.save(out);print(C['id'],Path(out).stat().st_size,flush=True)
if __name__=='__main__':
 src,inp,out=sys.argv[1:4];ids=sys.argv[4:]
 for n in ast.parse(Path(src).read_text()).body:
  if isinstance(n,ast.Assign) and any(isinstance(x,ast.Name) and x.id=='ENFANTS' for x in n.targets):
   ns={};exec(compile(ast.Module(body=[n],type_ignores=[]),str(src),'exec'),ns);children=ns['ENFANTS'];break
 for C in children:
  if not ids or C['id'] in ids:
   s=Path(inp)/(C['id']+'.glb')
   if s.exists():process(s,Path(out)/s.name,C)
