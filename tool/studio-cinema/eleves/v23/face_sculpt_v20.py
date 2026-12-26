"""Original sculpt pass: continuous nose, lower less globular eyes and soft upper lids.
Coordinates are author-space metres. Same analytic transform on each morph
endpoint, then inverse-transpose normals. No vertex or clip changes.
"""
import sys,ast
from pathlib import Path
import numpy as np
from sculpt_groom_integrated_cinema_v17_family import GLB,author,asset,normalize,rgb,lin
from skin_material_v18 import g2

def sculpt(v,kind,C):
 q=v.copy();x,y,z=v.T;sg=np.where(x<0,-1.,1.);ex=x-sg*.075;ez=z-.868
 panel=np.clip((-y-.10)/.085,0,1);glasses=C.get('lunettes',False)
 eyes=np.ones(len(v)) if kind in ('Oeil','Paupiere','Reflet') else g2(x,z,sg*.075,.868,.067,.060)*panel
 if kind in ('Peau','Oeil','Paupiere','Reflet'):
  # Longer canthus-to-canthus section, gently compressed ocular globe and
  # more eye socket definition. Shape key correspondence stays exact.
  am=C.get('amande',0.);q[:,0]+=eyes*.023*ex
  q[:,2]+=eyes*((-.105+.018*am)*ez+.018*sg*ex)
  q[:,1]+=eyes*.0019*(1-np.clip(abs(ex)/.060,0,1))
  # Upper-lid rim volume is a gentle local field, also applied on all
  # closing endpoints; no detached sculpted strip or extra hard eyeliner.
  upper=g2(ex,ez,0,.033,.047,.015)
  q[:,1]-=eyes*.0015*upper
  q[:,2]-=eyes*.0016*upper
 if kind=='Peau':
  # Continuous bridge starts between brow / inner canthi, transitions
  # to a round tip. A second paired field gives soft alar wings, with a
  # shallow natural indentation instead of dark painted nostril dots.
  nose_width=C.get('nez',(1.,.6))[0]
  bridge=g2(x,z,0,.857,.016+.004*nose_width,.045)
  tip=g2(x,z,0,.813,.023+.003*nose_width,.020)
  wing=g2(x,z,sg*.021*nose_width,.805,.014,.014)
  nostril=g2(x,z,sg*.010*nose_width,.797,.0085,.008)
  safety=.45 if glasses else 1.
  q[:,1]-=panel*safety*(.0080*bridge+.0060*tip+.0040*wing-.0020*nostril)
  q[:,2]-=panel*.0034*tip
  q[:,0]+=panel*sg*.0020*wing
  q[:,2]-=panel*.0007*wing
  # A soft nasolabial plane: bridge is readable without over-carving.
  q[:,1]+=panel*.0012*g2(x,z,sg*.034,.820,.012,.021)
 return q

def warp(v,kind,C):return asset(sculpt(author(v),kind,C))
def nwarp(v,n,kind,C):
 eps=2e-5;J=np.stack([(warp(v+np.eye(3)[i]*eps,kind,C)-warp(v-np.eye(3)[i]*eps,kind,C))/(2*eps) for i in range(3)],axis=-1)
 return normalize(np.linalg.solve(J.transpose(0,2,1),n[:,:,None])[:,:,0])

def process(inp,out,C):
 a=GLB(inp);g=a.g
 for m in g['meshes']:
  if m['name'] not in ('Tete','Paupieres'):continue
  for pr in m['primitives']:
   mat=g['materials'][pr['material']];kind=mat['name'];attrs=pr['attributes']
   if kind not in ('Peau','Oeil','Paupiere','Reflet'):continue
   v=a.arr(attrs['POSITION']);nor=normalize(a.arr(attrs['NORMAL']).astype(float)/127.);p=warp(v,kind,C);n=nwarp(v,nor,kind,C)
   for t in pr.get('targets',[]):
    idx=t['POSITION'];old=a.arr(idx);endpoint=v+old;d=warp(endpoint,kind,C)-p;d[~np.any(old!=0,axis=1)]=0;d[np.linalg.norm(d,axis=1)<1e-8]=0;t['POSITION']=a.acc(d,g['accessors'][idx],position=True,sparse=True)
    if 'NORMAL' in t:
     idx=t['NORMAL'];oldn=a.arr(idx);dn=nwarp(endpoint,normalize(nor+oldn),kind,C)-n;dn[~np.any(old!=0,axis=1)&~np.any(oldn!=0,axis=1)]=0;dn[np.linalg.norm(dn,axis=1)<1e-6]=0;t['NORMAL']=a.acc(dn,g['accessors'][idx],sparse=True)
   i=attrs['POSITION'];attrs['POSITION']=a.acc(p,g['accessors'][i],position=True)
   i=attrs['NORMAL'];attrs['NORMAL']=a.acc(np.rint(n.clip(-1,1)*127),g['accessors'][i])
   if kind=='Oeil' and 'TEXCOORD_0' in attrs:
    i=attrs['TEXCOORD_0'];uv=a.arr(i);uv=.5+(uv-.5)*.945;attrs['TEXCOORD_0']=a.acc(uv,g['accessors'][i]);
   if kind=='Peau':
    i=attrs['COLOR_0'];co=a.arr(i);skin=author(v);xx,yy,zz=skin.T;front=np.clip((-yy-.10)/.08,0,1);warm=front*(g2(xx,zz,0,.812,.025,.02)*.22+g2(xx,zz,np.sign(xx)*.102,.792,.064,.043)*.16)
    orig=co[:,:3].astype(float)/255.;base=lin(rgb(C['peau']))*np.array([1.04,.84,.74]);co[:,:3]=np.rint((orig*(1-warm[:,None])+base*warm[:,None]).clip(0,1)*255).astype('u1');attrs['COLOR_0']=a.acc(co,g['accessors'][i])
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
