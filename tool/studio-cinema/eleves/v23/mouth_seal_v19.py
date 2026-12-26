"""V19: contact-seal lip geometry, not an animation rewrite.
Low additive phoneme/laugh weights remain in contact at idle; full expressive
open endpoints and all sample tracks are exactly unchanged. No added vertices.
"""
import sys,ast
from pathlib import Path
import numpy as np
from sculpt_groom_integrated_cinema_v17_family import GLB,author,asset,normalize,rgb,lin

def lip_closed(v,C):
 p=author(v).copy();t=np.arange(28)/27.;gate=np.sin(np.pi*t)**.75
 # Two gently overlapping inner bands avoid a black split when several
 # tiny visemes are added to idle. The lower lip receives a soft bulge.
 # 3.8 mm local overlap fades out at both commissures; full speech targets
 # don't use this rest contact corrective.
 fullness=1.1 if C['id']=='awa' else 1.
 center=.0039*gate*(.92+.08*np.cos(2*np.pi*t))
 # Slight asymmetry and cupid's bow; not a ruler-straight horizontal cut.
 wave=.0010*gate*(.50*np.cos(5*np.pi*(t-.5))+.17*np.sin(3*np.pi*t))
 for half in (0,1):
  side=-1 if half==0 else 1
  # Original first and sixth rows are inner upper and lower boundaries.
  for r in range(5):
   idx=slice(140*half+28*r,140*half+28*(r+1))
   p[idx,2]+=side*center*np.array([.50,.21,.03,0.,0.])[r]+wave*np.array([1.,.60,.25,.06,0.])[r]
   # Front is -author Y. Lower lip's gentle convex vermilion extends
   # forward 1.8 mm, leaving the skin-attached outer band untouched.
   if half==1:
    p[idx,1]-=fullness*.0019*gate*np.array([.85,1.,.72,.24,0])[r]
    p[idx,2]-=fullness*.0010*gate*np.array([0.,.26,.78,.45,0])[r]
   else:p[idx,1]-=.00055*gate*np.array([.50,1.,.60,.1,0])[r]
 return asset(p)
def mouth_closed(v,C):
 p=author(v).copy();t=np.arange(28)/27.;gate=np.sin(np.pi*t)**.75
 # Recess inner cavity behind physical lip contact, not a foreground
 # flat black sticker. The open cavity, teeth and tongue remain original.
 p[:140,1]+=np.tile(.004*gate,5)
 return asset(p)
def recalc(a,pr,pos,oldn):
 t=a.arr(pr['indices']).reshape(-1,3);v=pos[t];face=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);n=np.zeros_like(pos)
 for i in range(3):np.add.at(n,t[:,i],face)
 valid=np.linalg.norm(n,axis=1)>1e-10;n[valid]=normalize(n[valid]);n[~valid]=oldn[~valid]
 sign=np.sum(n*oldn,axis=1)<0;n[sign]*=-1
 return normalize(.45*n+.55*oldn)
def process(inp,out,C):
 a=GLB(inp);g=a.g;m=next(m for m in g['meshes'] if m['name']=='Bouche')
 for pr in m['primitives']:
  kind=g['materials'][pr['material']]['name'];attrs=pr['attributes'];pos=a.arr(attrs['POSITION']);nor=normalize(a.arr(attrs['NORMAL']).astype(float)/127.)
  f=lip_closed if kind=='Levres' else mouth_closed;new=f(pos,C);newn=recalc(a,pr,new,nor) if kind=='Levres' else nor
  for ti,t in enumerate(pr['targets']):
   i=t['POSITION'];end=pos+a.arr(i);end=f(end,C) if ti>=4 else end
   d=end-new;d[np.linalg.norm(d,axis=1)<1e-8]=0;t['POSITION']=a.acc(d,g['accessors'][i],position=True,sparse=True)
   if 'NORMAL' in t:
    i=t['NORMAL'];n=normalize(nor+a.arr(i));en=recalc(a,pr,end,n) if kind=='Levres' and ti>=4 else n
    nd=en-newn;nd[np.linalg.norm(nd,axis=1)<1e-6]=0;t['NORMAL']=a.acc(nd,g['accessors'][i],sparse=True)
  i=attrs['POSITION'];attrs['POSITION']=a.acc(new,g['accessors'][i],position=True)
  i=attrs['NORMAL'];attrs['NORMAL']=a.acc(np.rint(newn.clip(-1,1)*127),g['accessors'][i])
  if kind=='Bouche':
   i=attrs['COLOR_0'];co=a.arr(i);tone=lin(rgb(C['peau']))*np.array([.26,.095,.075])*255
   co[:140,:3]=np.rint(.48*co[:140,:3]+.52*tone).clip(0,255).astype('u1');attrs['COLOR_0']=a.acc(co,g['accessors'][i])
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
