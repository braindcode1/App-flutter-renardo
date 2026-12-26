"""Non-destructive, animation-compatible detail pass for Riko's exported pupils.
Usage: python sculpt_groom.py SOURCE_FAMILY.py input-dir output-dir [IDs...]
No Blender dependency. Original rig, skin inverse bind matrices, animation
samplers, clip names, texture images and mesh ordering stay intact.
Only head positions, their normals, colors and morph positions are written;
groom fibers are appended to the existing hair primitive with skin/morph
counts matching. Original vertices (including brows) are not renumbered.
"""
import ast,copy,json,struct,sys,os
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

DT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def normalize(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-10)
def rgb(h): return np.array([int(h[i:i+2],16)/255 for i in (1,3,5)])
def lin(c): return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): return np.where(c<=.0031308,12.92*c,1.055*np.maximum(c,0)**(1/2.4)-.055)
def read(p):
 b=Path(p).read_bytes(); n=struct.unpack_from('<I',b,12)[0]; return json.loads(b[20:20+n]),bytearray(b[28+n:])
class GLB:
 def __init__(self,path):self.g,self.bin=read(path)
 def view(self,k,ct,n,count,off=0):
  a=self.g['bufferViews'][k]; dt=np.dtype(DT[ct]); return np.ndarray((count,n),dt,self.bin,a.get('byteOffset',0)+off,strides=(a.get('byteStride',dt.itemsize*n),dt.itemsize)).copy()
 def arr(self,i):
  a=self.g['accessors'][i]; n=NC[a['type']]; ct=a['componentType']; x=self.view(a['bufferView'],ct,n,a['count'],a.get('byteOffset',0)) if 'bufferView' in a else np.zeros((a['count'],n),DT[ct])
  if 'sparse' in a:
   s=a['sparse']; k=s['indices'];v=s['values']; ix=self.view(k['bufferView'],k['componentType'],1,s['count'],k.get('byteOffset',0)).ravel(); x[ix]=self.view(v['bufferView'],ct,n,s['count'],v.get('byteOffset',0))
  return x
 def buf(self,x,target=None):
  while len(self.bin)%4:self.bin.append(0)
  v={'buffer':0,'byteOffset':len(self.bin),'byteLength':x.nbytes}
  if target:v['target']=target
  self.bin.extend(x.tobytes());self.g['bufferViews'].append(v);return len(self.g['bufferViews'])-1
 def acc(self,x,template,position=False,index=False,sparse=False):
  o=copy.deepcopy(template); x=np.ascontiguousarray(x,dtype=DT[o['componentType']])
  for k in ('sparse','bufferView','byteOffset','min','max'):o.pop(k,None)
  o['count']=len(x)
  if sparse:
   ix=np.where(np.any(x!=0,axis=1))[0]
   if len(ix):
    ct=5123 if len(x)<65536 else 5125; o['sparse']={'count':len(ix),'indices':{'bufferView':self.buf(ix.astype(DT[ct])),'componentType':ct},'values':{'bufferView':self.buf(x[ix])}}
  else:
   if not index and x.ndim==2 and x.shape[1]==3 and x.dtype.itemsize==1:
    o['bufferView']=self.buf(np.pad(x,((0,0),(0,1))),34962)
    self.g['bufferViews'][o['bufferView']]['byteStride']=4
   else:o['bufferView']=self.buf(x,34963 if index else 34962)
  if position or index:o.update(min=x.min(axis=0).tolist(),max=x.max(axis=0).tolist())
  self.g['accessors'].append(o);return len(self.g['accessors'])-1
 def save(self,p):
  while len(self.bin)%4:self.bin.append(0)
  self.g['buffers'][0]['byteLength']=len(self.bin); js=json.dumps(self.g,separators=(',',':'),ensure_ascii=False).encode();js+=b' '*(-len(js)%4)
  Path(p).write_bytes(struct.pack('<III',0x46546c67,2,28+len(js)+len(self.bin))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(self.bin),0x4e4942)+self.bin)
# Invert the author's source coordinates. Keep the author's exact head scale.
PIV=np.array([0,-.045,.69]); TK=.87; DJ=.075
def author(v):
 p=np.c_[v[:,0]*.6+.0075,-v[:,2]*.6,v[:,1]*.6+.6];return PIV+(p-PIV-[0,0,DJ])/TK
def asset(v):
 p=PIV+(v-PIV)*TK+[0,0,DJ];return np.c_[(p[:,0]-.0075)/.6,(p[:,2]-.6)/.6,-p[:,1]/.6]
def g2(x,z,cx,cz,rx,rz):return np.exp(-((x-cx)/rx)**2-((z-cz)/rz)**2)
def sculpt(p,kind,am):
 q=p.copy();x,y,z=p.T;sg=np.where(x<0,-1.,1.);ex=x-sg*.075;ez=z-.868
 # De-inflate horizontal eyelids. Same transform on lids, eye and blink
 # targets, preserving eye closure. Slightly lifted outer canthus.
 E=np.ones(len(p)) if kind in ('Oeil','Paupiere','Reflet') else g2(x,z,sg*.075,.868,.066,.059)*np.clip((-y-.09)/.09,0,1)
 if kind not in ('Cheveux','Accessoires','Lunettes','Bouche','Levres'):
  q[:,0]+=E*(.042*ex+sg*.0018)
  q[:,2]+=E*((-.12+.025*am)*ez+.065*sg*ex-.0012)
  q[:,1]+=E*.0032*(1-np.clip(abs(ex)/.053,0,1))
 if kind in ('Peau','Levres','Bouche'):
  front=np.clip((-y-.075)/.07,0,1)
  # Cheekbone, jaw taper, chin and nasolabial plane. Shape not texture.
  q[:,0]+=front*(-.095*x*g2(x,z,0,.756,.16,.09)+.031*x*g2(x,z,0,.817,.15,.035))
  q[:,1]-=front*(.0038 if CURRENT.get('lunettes') else .0095)*g2(x,z,sg*.092,.792,.064,.043)
  # integrated nasal bridge, less spherical tip, soften abrupt nostril
  q[:,1]-=front*((.0018 if CURRENT.get('lunettes') else .0033)*g2(x,z,0,.816,.026,.021)+.0027*g2(x,z,0,.856,.017,.041))
  q[:,0]+=front*.13*x*g2(x,z,0,.816,.030,.024)
  q[:,2]+=front*.0022*g2(x,z,0,.816,.026,.019)
  q[:,1]-=front*.0016*g2(x,z,sg*.020,.811,.012,.014)
  q[:,1]-=front*.003*g2(x,z,0,.754,.054,.027)
 if kind in ('Peau','Levres','Bouche'):
  m=g2(x,z,0,.761,.072,.036)*np.clip((-y-.10)/.08,0,1)
  q[:,2]-=m*.0075*np.clip((x/.06)**2,0,1)
  q[:,0]+=m*.035*x
  q[:,2]+=m*.0008*x/.055
 if kind in ('Levres','Bouche'):
  # Taper corner geometry and reduce mouth sticker depth. Transform every
  # phoneme with this same field, preserving relative speech expression.
  q[:,1]-=.00055
  q[:,2]+=.0004*(1-np.clip(abs(x)/.058,0,1))
 if kind=='Cheveux':
  # Only brow region. Hair is higher or farther behind; do not deform it.
  brow=g2(x,z,sg*.075,.953,.063,.021)*np.clip((-y-.14)/.07,0,1)
  q[:,2]-=brow*.008
  q[:,1]+=brow*.001
 return q
def warp(v,kind,am):return asset(sculpt(author(v),kind,am))
def normals(v,n,kind,am):
 eps=2e-5;J=np.stack([(warp(v+np.eye(3)[i]*eps,kind,am)-warp(v-np.eye(3)[i]*eps,kind,am))/(2*eps) for i in range(3)],axis=-1)
 return normalize(np.linalg.solve(J.transpose(0,2,1),n[:,:,None])[:,:,0])
# Native source hairstyles are reconstructed as aligned individual filaments.
# The shared longitudinal frame keeps relief from cutting across wavy locks.
CE=np.array([0,-.028,.905]); GRO=[]; CURVES=[]; CURRENT={}; PUFF_SURF=None; LOD=os.environ.get('RIKO_LOD','studio'); STYLE=os.environ.get('RIKO_STYLE','v12')
def hair_fiber(L,radius,col,N=5):
 L=np.asarray(L);d=normalize(np.gradient(L,axis=0));ref=normalize(L-CE);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d)); ph=np.arange(N)*2*np.pi/N;nn=c[:,None,:]*np.cos(ph)[None,:,None]+o[:,None,:]*np.sin(ph)[None,:,None]
 v=L[:,None,:]+radius[:,None,None]*nn;t=[]
 for i in range(len(L)-1):
  for j in range(N):a=i*N+j;b=i*N+(j+1)%N;cc=(i+1)*N+j;dd=(i+1)*N+(j+1)%N;t.extend([(a,cc,dd),(a,dd,b)])
 v=v.reshape(-1,3);nn=nn.reshape(-1,3);t=np.array(t,dtype=np.int64)
 if ((np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])*nn[t[:,0]]).sum()<0):t=t[:,::-1]
 GRO.append((v,nn,t,np.broadcast_to(col,(len(v),3)).copy()))
def fiber(L, c, o, w, h, color, N=7):
    n=len(L);theta=np.arange(N)*2*np.pi/N
    w=np.broadcast_to(w,(n,));h=np.broadcast_to(h,(n,))
    nn=c[:,None,:]*np.cos(theta)[None,:,None]+o[:,None,:]*np.sin(theta)[None,:,None]
    V=L[:,None,:]+c[:,None,:]*(np.cos(theta)[None,:]*w[:,None])[:,:,None]+o[:,None,:]*(np.sin(theta)[None,:]*h[:,None])[:,:,None]
    v=V.reshape(-1,3);T=[]
    for i in range(n-1):
      for j in range(N):a=i*N+j;b=i*N+(j+1)%N;cc=(i+1)*N+j;dd=(i+1)*N+(j+1)%N;T.extend([(a,cc,dd),(a,dd,b)])
    for j in range(1,N-1):T.extend([(0,j+1,j),((n-1)*N,(n-1)*N+j,(n-1)*N+j+1)])
    t=np.array(T,dtype=np.int64);face=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if np.sum(face*(v[t[:,0]]-np.repeat(L,N,axis=0)[t[:,0]]))<0:t=t[:,::-1];face=-face
    no=np.zeros_like(v)
    for i in range(3):np.add.at(no,t[:,i],face)
    co=np.broadcast_to(color,(len(v),3)).copy()
    GRO.append((v,normalize(no),t,co))
    CURVES.append({'points':L.tolist(),'radius':np.sqrt(w*h).tolist(),'color':np.asarray(color).tolist()})
def meche(L,larg,ep,ton,N=8):
    # A primary continuous lock is the dense support volume. Secondary
    # fine elliptical strands are partially embedded into its surface,
    # overlapping laterally to read as bundled hairs, not black outlines.
    L=np.asarray(L);larg=np.broadcast_to(larg,(len(L),));ep=np.broadcast_to(ep,(len(L),));ton=np.broadcast_to(ton,(len(L),))
    step=2 if len(L)>28 else 1;ix=np.unique(np.r_[np.arange(0,len(L),step),len(L)-1]); L=L[ix].copy();larg=larg[ix];ep=ep[ix];ton=ton[ix]
    root_t=np.linspace(0,1,len(L));L-=normalize(L-CE)*(.010*np.maximum(0,1-root_t/.19)**2)[:,None]
    d=normalize(np.gradient(L,axis=0));ref=L-CE;ref[:,2]*=.6;ref=normalize(ref);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d));tt=np.linspace(0,1,len(L));N=14
    cap_taper=np.minimum(1,.18+tt*8)*np.minimum(1,.22+(1-tt)*8);larg=larg*cap_taper;ep=ep*cap_taper
    theta=np.arange(N)*2*np.pi/N; ph=theta[None,:]+.025*np.sin(tt*7)[:,None]
    ridge=.012*np.cos(5*ph)
    V=L[:,None,:]+c[:,None,:]*((np.cos(ph)*larg[:,None])*(1.025+ridge))[:,:,None]+o[:,None,:]*((np.sin(ph)*ep[:,None])*(1.02+ridge))[:,:,None]
    col=lin(np.clip(BASE[None,None,:]*(ton[:,None,None]*(1+.035*np.cos(5*ph))[:,:,None]),0,1))
    v=V.reshape(-1,3);co=col.reshape(-1,3);t=[]
    for i in range(len(L)-1):
      for j in range(N):a=i*N+j;b=i*N+(j+1)%N;cc=(i+1)*N+j;dd=(i+1)*N+(j+1)%N;t.extend([(a,cc,dd),(a,dd,b)])
    for j in range(1,N-1):t.extend([(0,j+1,j),((len(L)-1)*N,(len(L)-1)*N+j,(len(L)-1)*N+j+1)])
    t=np.array(t,dtype=np.int64)
    no=np.zeros_like(v);face=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if np.sum(face*(v[t[:,0]]-np.repeat(L,N,axis=0)[t[:,0]]))<0:t=t[:,::-1];face=-face
    for i in range(3):np.add.at(no,t[:,i],face)
    GRO.append((v,normalize(no),t,co))
    for j,f in enumerate(np.linspace(-.88,.88,7) if LOD=='studio' else []):
      offset=f+.028*np.sin(tt*7+j*.8)*np.sin(np.pi*tt)
      top=np.sqrt(np.clip(1-offset**2,0,1))
      mid=L+c*(offset*larg)[:,None]+o*((top-.040)*ep)[:,None]
      # Fibre across the ellipse's tangent, so its root and edge do not
      # gouge the support volume as the lock twists.
      tangent=normalize(c*top[:,None]-o*offset[:,None])
      radial=normalize(c*offset[:,None]+o*top[:,None])
      tscale=np.minimum(1,.12+tt*9)*np.minimum(1,.10+(1-tt)*8)
      width=np.maximum(larg*.119*tscale,.00017)
      thick=np.maximum(ep*.17*tscale,.00017)
      tint=lin(np.clip(BASE*np.mean(ton)*(.985+.055*np.sin(j*2.7)),0,1))
      fiber(mid,tangent,radial,width,thick,tint,7)
    return None
def puffs(C):
    rg=np.random.default_rng(42);n=520 if LOD=='studio' else 55
    for s in (-1,1):
      center=np.array([s*.17,.005,1.115]);raw=PUFF_SURF-center
      ok=(np.linalg.norm(raw,axis=1)>.065)&(np.linalg.norm(raw,axis=1)<.145)&(PUFF_SURF[:,2]>1.04)
      raw=raw[ok];radii=np.linalg.norm(raw,axis=1);tree=cKDTree(normalize(raw)) if len(raw) else None
      for i in range(n):
       z=1-2*(i+.5)/n;a=i*2.399963;w=np.array([np.sqrt(1-z*z)*np.cos(a),np.sqrt(1-z*z)*np.sin(a),z])
       if w[2]<-.55 and w[0]*s<.1:continue
       u=normalize(np.cross(w,[0,0,1.]));v=np.cross(w,u);tt=np.linspace(0,2*np.pi*rg.uniform(1.3,1.9),22);u0=np.linspace(0,1,len(tt));rr=rg.uniform(.005,.008)*(.70+.30*np.sin(np.pi*u0));ph=tt+rg.uniform(0,6.28)
       rbase=.111
       if tree is not None:
        _,idx=tree.query(w,k=min(5,len(raw)));rbase=np.mean(radii[idx])
       L=center+w*(rbase-.009+.010*u0+.0015*np.sin(tt*.5))[:,None]+(u*np.cos(ph)[:,None]+v*(.65+.25*np.sin(tt*.3))[:,None]*np.sin(ph)[:,None])*rr[:,None]
       tan=normalize(np.gradient(L,axis=0));rad=np.broadcast_to(w,L.shape);side=normalize(np.cross(tan,rad));rad=normalize(np.cross(side,tan))
       radius=np.sin(np.linspace(.12,np.pi-.12,len(L)))*.0019+.00030
       tint=lin(np.clip(BASE*rg.uniform(.97,1.10)+.003,0,1))
       fiber(L,side,rad,radius,radius*.85,tint,7)
def crepu_groom(C):
    """Short coiled hair: sample the real existing cap surface in the
    direction of each guide, embed the root and vary the curl's handedness.
    """
    rg=np.random.default_rng(59);raw=PUFF_SURF-CE;radii=np.linalg.norm(raw,axis=1)
    ok=(radii>.17)&(radii<.28)&(PUFF_SURF[:,2]>.77)
    raw=raw[ok];radii=radii[ok]
    if len(raw)<8:return
    tree=cKDTree(normalize(raw));N=1000 if LOD=='studio' else 130
    for i in range(N):
      z=1-2*(i+.5)/N;az=i*2.399963;w=np.array([np.sqrt(1-z*z)*np.cos(az),np.sqrt(1-z*z)*np.sin(az),z])
      _,near=tree.query(w,k=min(6,len(raw)));r0=np.mean(radii[near]);center=CE+w*r0
      th=abs(np.arctan2(center[0],-center[1]))
      if center[2]<np.interp(th,[0,.6,1.0,1.25,1.5,1.9,3.14],[1.038,1.02,.975,.90,.875,.80,.76]):continue
      u=normalize(np.cross(w,[0,0,1.]));v=np.cross(w,u);t=np.linspace(0,1,18);phase=rg.uniform(0,2*np.pi);phi=phase+rg.choice([-1,1])*2*np.pi*rg.uniform(1.25,1.8)*t
      radius=rg.uniform(.0045,.0075)*np.sin(np.pi*(.10+.80*t))**.35
      L=center+w*(-.007+.010*t)[:,None]+(u*np.cos(phi)[:,None]+v*np.sin(phi)[:,None]*rg.uniform(.65,1.0))*radius[:,None]
      d=normalize(np.gradient(L,axis=0));side=normalize(np.cross(d,w));rad=normalize(np.cross(side,d));width=.0016*np.sin(np.pi*(.08+.84*t))+.0002
      color=lin(np.clip(BASE*rg.uniform(.93,1.10)+.002,0,1));fiber(L,side,rad,width,width*.80,color,7)
def scalp_support(C):
    """Continuous closed ellipsoid cap with source hairline and welded pole.
    This support fills genuine open roots, including from high camera angles.
    It is opaque hair-colored geometry, not a texture overlay or black plane.
    """
    g=C['coupe'];arc=dict(boucles=(1.012,1.1),bataille=(1.03,.9),puffs=(1.02,.75),frange=(1.0,.55),epis=(1.02,.7),carre=(1.0,.55),chignons=(1.0,.55),natte=(1.03,.85),crepu=(1.035,.8),boucle_court=(1.03,.9))[g]
    N=140;M=32;az=np.linspace(-np.pi,np.pi,N,endpoint=False);r=np.array([.205,.2,.205])+.0145
    def point(a,p):
      w=np.stack([np.sin(a)*np.cos(p),-np.cos(a)*np.cos(p),np.sin(p)],axis=-1);return CE+w*(r+.00085*np.cos(62*a+1.5*np.sin(3*p))[...,None]*np.cos(p)[...,None])
    lo=np.full(N,-np.pi/2);hi=np.full(N,np.pi/2)
    for _ in range(32):
      p=(lo+hi)/2;x,y,z=point(az,p).T;inside=arc[0]-arc[1]*x*x*2.2-z-np.maximum(0,y+.12)*2.4<=-.002
      hi=np.where(inside,p,hi);lo=np.where(inside,lo,p)
    boundary=hi;verts=[CE+np.array([0,0,r[2]])]
    for j in range(1,M+1):verts.extend(point(az,np.pi/2+(boundary-np.pi/2)*j/M))
    verts.append(CE+np.array([0,.035,.01]));v=np.asarray(verts);T=[]
    for i in range(N):T.append((0,1+i,1+(i+1)%N))
    for j in range(M-1):
      for i in range(N):a=1+j*N+i;b=1+j*N+(i+1)%N;cc=a+N;dd=b+N;T.extend([(a,cc,dd),(a,dd,b)])
    for i in range(N):T.append((len(v)-1,1+(M-1)*N+(i+1)%N,1+(M-1)*N+i))
    t=np.array(T,dtype=np.int64);face=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if np.sum(face*(v[t[:,0]]-CE))<0:t=t[:,::-1];face=-face
    no=np.zeros_like(v)
    for i in range(3):np.add.at(no,t[:,i],face)
    color=lin(np.clip(BASE*.93,0,1));GRO.append((v,normalize(no),t,np.broadcast_to(color,(len(v),3)).copy()))
def swept_undercoat(C):
    g=C['coupe'];arc=(1.012,1.1) if g=='boucles' else (1.02,.75)
    rg=np.random.default_rng(42);N=145 if LOD=='studio' else 26
    for s in (-1,1):
      for j in range(N):
       f=(j+.5)/N;yy=-.90+1.79*f
       start=np.array([s*.025,yy,np.sqrt(max(.01,1-yy*yy))]);start=normalize(start)
       end=np.array([s*(.78+.12*np.sin(f*np.pi)),.22+.44*yy,.42-.20*abs(yy)]);end=normalize(end)
       if g=='puffs':end=normalize(np.array([s*.66,.08+.20*yy,.73]))
       mid=normalize(np.array([s*.52,yy*.70,.82]));L=[]
       for t in np.linspace(0,1,25):
        w=normalize((1-t)**2*start+2*t*(1-t)*mid+t*t*end)
        p=CE+w*(np.array([.205,.2,.205])+.021+.001*np.sin(j*3.16))
        x,y,z=p
        if arc[0]-arc[1]*x*x*2.2-z-max(0,y+.12)*2.4>-.006:continue
        L.append(p)
       if len(L)<4:continue
       L=np.asarray(L);t=np.linspace(0,1,len(L));d=normalize(np.gradient(L,axis=0));rad=normalize(L-CE);c=normalize(np.cross(d,rad));o=normalize(np.cross(c,d));wid=np.sin(np.pi*(.10+.82*t))**.45*rg.uniform(.0024,.0033)
       fiber(L,c,o,wid,wid*.42,lin(np.clip(BASE*rg.uniform(.97,1.07),0,1)),7)
def undercoat(C):
    g=C['coupe'];arc=dict(boucles=(1.012,1.1),bataille=(1.03,.9),puffs=(1.02,.75),frange=(1.0,.55),epis=(1.02,.7),carre=(1.0,.55),chignons=(1.0,.55),natte=(1.03,.85),crepu=(1.035,.8),boucle_court=(1.03,.9))[g]
    rg=np.random.default_rng(41);N=(260 if g=='boucles' else 200 if g=='puffs' else 150) if LOD=='studio' else 45
    for j in range(N):
      a0=-np.pi+2*np.pi*j/N+rg.uniform(-.015,.015)
      L=[]
      for t in np.linspace(0,1,25):
       phi=1.555-1.82*t
       a=a0+np.sign(a0)*.20*t if g in ('boucles','puffs','natte') else a0+.25*t
       w=np.array([np.sin(a)*np.cos(phi),-np.cos(a)*np.cos(phi),np.sin(phi)])
       p=CE+w*(np.array([.205,.2,.205])+.0205+.0010*np.sin(j*4.18))
       x,y,z=p
       front=arc[0]-arc[1]*x*x*2.2-z-max(0,y+.12)*2.4
       if front>-.007:break
       L.append(p)
      if len(L)<4:continue
      L=np.asarray(L);t=np.linspace(0,1,len(L));d=normalize(np.gradient(L,axis=0));rad=normalize(L-CE);c=normalize(np.cross(d,rad));o=normalize(np.cross(c,d))
      w=(.0028+.0008*rg.random())*np.sin(np.pi*np.clip(.10+.82*t,0,1))**.45
      h=w*.48;color=lin(np.clip(BASE*rg.uniform(.96,1.06),0,1))
      fiber(L,c,o,w,h,color,6)
def root_fill(C,old_count):
    # Project cap candidates along the original head ellipsoid and query
    # actual reconstructed lock surface; fill only uncovered root areas.
    if LOD!='studio' or C['coupe'] not in ('boucles','puffs') or not old_count:return
    g=C['coupe'];arc=(1.012,1.1) if g=='boucles' else (1.02,.75)
    tree=cKDTree(np.concatenate([v for v,*_ in GRO[:old_count]]));rg=np.random.default_rng(24)
    N=380
    for j in range(N):
      z=1-2*(j+.5)/N;az=j*2.399963;w=np.array([np.sqrt(1-z*z)*np.cos(az),np.sqrt(1-z*z)*np.sin(az),z])
      center=CE+w*(np.array([.205,.2,.205])+.023)
      x,y,zz=center
      if zz<.965 or arc[0]-arc[1]*x*x*2.2-zz-max(0,y+.12)*2.4>-.012:continue
      if tree.query(center)[0]<.006:continue
      # Keep a narrow, intentional off-center part, fill exposed patches.
      if abs(x-.004)<.006 and zz>1.085:continue
      c=normalize(np.cross(w,[0,0,1.]));o=normalize(np.cross(c,w));tt=np.linspace(-1,1,16);length=rg.uniform(.015,.028)
      L=center+c*(tt*length)[:,None]+o*(.003*np.sin(tt*3+j))[:,None]+w*(.0018*np.cos(tt*np.pi))[:,None]
      rad=normalize(L-CE);d=normalize(np.gradient(L,axis=0));side=normalize(np.cross(d,rad));rr=normalize(np.cross(side,d));wid=np.sin(np.linspace(.10,np.pi-.10,len(L)))**.6*.0022
      fiber(L,side,rr,wid,wid*.55,lin(np.clip(BASE*rg.uniform(.96,1.09),0,1)),7)
def rebuild_eyelids(a,pr,pos,co,am):
    # Existing exported primitive contains a 22x9 upper-lid grid per eye,
    # lower tube, and the lash geometry. Locate runs by color and validate
    # shape before altering anything; no existing indices are renumbered.
    cuts=np.r_[0,np.flatnonzero(np.any(co[1:]!=co[:-1],axis=1))+1,len(co)]
    runs=list(zip(cuts[:-1],cuts[1:]))
    upper=[i for i,(l,r) in enumerate(runs) if r-l==198 and i+2<len(runs) and runs[i+1][1]-runs[i+1][0]==176]
    if len(upper)!=2:return None
    original=author(pos);targets=[a.arr(t['POSITION']) for t in pr['targets']];endpoints=[author(pos+d) for d in targets]
    lower_positions=[];lower_normals=[];lower_colors=[];lower_tri=[];lower_delta=[[] for _ in targets];q=np.linspace(-1.5,1.5,22);cq=np.cos(q);sq=np.sin(q)
    facepr=a.g['meshes'][1]['primitives'][0];face=author(a.arr(facepr['attributes']['POSITION']));faceco=a.arr(facepr['attributes']['COLOR_0'])
    sel=(face[:,1]<-.10)&(face[:,2]>.81)&(face[:,2]<.94);tree=cKDTree(face[sel][:,[0,2]]);fcolor=faceco[sel]
    def matchcolor(points,base):
      dist,near=tree.query(points[:,[0,2]],k=6);w=1/np.maximum(dist,.001);w/=w.sum(axis=1,keepdims=True)
      return np.rint(.68*(fcolor[near]*w[:,:,None]).sum(1)+.32*base).astype('u1')
    for ei in upper:
      start,stop=runs[ei];lowstart,lowstop=runs[ei+1];lashstart,lashstop=runs[ei+2]
      B=original[start:stop].reshape(9,22,3);top=B[0];bottom=B[-1]
      cx,rx=np.linalg.lstsq(np.c_[np.ones(22),sq],top[:,0],rcond=None)[0];cz,rz=np.linalg.lstsq(np.c_[np.ones(22),cq],top[:,2],rcond=None)[0];cy=float(np.mean(top[:,1]))
      bottom_z=np.linalg.lstsq(np.c_[np.ones(22),cq],bottom[:,2],rcond=None)[0][1]
      theta_open=np.arccos(np.clip(bottom_z/rz,-.95,.95));ry=float(np.median((cy-bottom[:,1][cq>.35])/(cq[cq>.35]*np.maximum(np.sin(theta_open),.2))))
      if min(rx,ry,rz)<.014 or max(rx,ry,rz)>.085:return None
      R=np.array([rx,ry,rz]);center=np.array([cx,cy,cz])
      def sheet(t0,t1,radius=1.):
       th=np.linspace(t0,t1,9)[:,None];return center+np.stack([np.broadcast_to(sq,(9,22)),-cq[None,:]*np.sin(th),cq[None,:]*np.cos(th)],axis=-1)*R*radius
      upper_closed=sheet(0,np.radians(104));upper_closed[0]=B[0]
      low_base=sheet(np.pi,np.radians(140),.985);low_closed=sheet(np.pi,np.radians(104.5),1.0)
      base=warp(asset(low_base.reshape(-1,3)),'Paupiere',am);closed=warp(asset(low_closed.reshape(-1,3)),'Paupiere',am)
      t=[]
      for i in range(8):
       for j in range(21):x=i*22+j;t.extend([(x,x+22,x+1),(x+1,x+22,x+23)])
      t=np.array(t,dtype=np.int64);faceN=np.cross(base[t[:,1]]-base[t[:,0]],base[t[:,2]]-base[t[:,0]])
      if np.sum(faceN*(base[t[:,0]]-asset(center[None,:])))<0:t=t[:,::-1];faceN=-faceN
      norm=np.zeros_like(base)
      for k in range(3):np.add.at(norm,t[:,k],faceN)
      lower_tri.append(t+len(pos)+len(lower_positions)*198);lower_positions.append(base);lower_normals.append(normalize(norm*.58+np.array([0,0,1.])*.42))
      co[start:stop]=matchcolor(original[start:stop],co[start])
      co[lowstart:lowstop]=matchcolor(original[lowstart:lowstop],co[lowstart])
      seam=co[start:stop].reshape(9,22,4)[-1];matched=matchcolor(low_base.reshape(-1,3),co[lowstart]).reshape(9,22,4)
      mix=np.linspace(.20,.92,9)[:,None,None]
      lower_colors.append(np.rint(matched*(1-mix)+seam[None,:,:]*mix).reshape(-1,4).astype('u1'))
      # Shift both rims with their own curves while preserving lash offset.
      def shift_at(x,oldcurve,newcurve):
       return np.stack([np.interp(x,oldcurve[:,0],newcurve[:,k]-oldcurve[:,k]) for k in range(3)],axis=1)
      for ti,delta in enumerate(targets):
       active=bool(np.any(delta[start:stop]!=0))
       lower_delta[ti].append(closed-base if active else np.zeros_like(base))
       if not active:continue
       ep=endpoints[ti];old_upper=edge=ep[start:stop].reshape(9,22,3)[-1].copy()
       ep[start:stop]=upper_closed.reshape(-1,3)
       ep[lashstart:lashstop]+=shift_at(ep[lashstart:lashstop,0],old_upper,upper_closed[-1])
       ep[lowstart:lowstop]+=shift_at(ep[lowstart:lowstop,0],low_base[-1],low_closed[-1])
    return np.concatenate(lower_positions),np.concatenate(lower_normals),np.concatenate(lower_colors),np.concatenate(lower_tri),[warp(asset(e),'Paupiere',am) for e in endpoints],[np.concatenate(x) for x in lower_delta]
def main(src,input_dir,output_dir,ids):
 global BASE, CURRENT, CURVES, PUFF_SURF
 source=ast.parse(Path(src).read_text()); ns=globals()
 for n in source.body:
  if isinstance(n,ast.Assign) and any(isinstance(x,ast.Name) and x.id=='ENFANTS' for x in n.targets):exec(compile(ast.Module(body=[n],type_ignores=[]),str(src),'exec'),ns)
  if isinstance(n,ast.FunctionDef) and n.name=='meches':exec(compile(ast.Module(body=[n],type_ignores=[]),str(src),'exec'),ns)
 for C in ENFANTS:
  ident=C['id']
  if ids and ident not in ids:continue
  p=Path(input_dir)/(ident+'.glb')
  if not p.exists():continue
  a=GLB(p);g=a.g;am=C.get('amande',0.);GRO.clear();CURVES.clear();CURRENT=C;BASE=rgb(C['cheveux']);PUFF_SURF=author(a.arr(g['meshes'][1]['primitives'][1]['attributes']['POSITION']));
  if LOD!='face':meches(C)
  lock_count=len(GRO)
  if LOD!='face' and C['coupe']!='crepu':scalp_support(C)
  if STYLE=='swept' and LOD!='face' and C['coupe'] in ('boucles','puffs'):swept_undercoat(C)
  elif LOD!='face' and C['coupe']!='crepu':undercoat(C)
  if STYLE!='swept':root_fill(C,lock_count)
  if LOD!='face' and C['coupe']=='puffs':puffs(C)
  if LOD!='face' and C['coupe']=='crepu':crepu_groom(C)
  mat=g['materials']; jhead=next(i for i,j in enumerate(g['skins'][0]['joints']) if g['nodes'][j]['name']=='mixamorig:Head')
  for m in g['meshes'][1:4]:
   for pr in m['primitives']:
    kind=mat[pr['material']]['name'];attrs=pr['attributes'];pos=a.arr(attrs['POSITION']);nor=a.arr(attrs['NORMAL']).astype(float)/127.
    newpos=warp(pos,kind,am);newnor=normals(pos,nor,kind,am);lipoffset=np.zeros(len(pos));neutraloffset=np.zeros(len(pos))
    if kind=='Bouche' and len(pos)==420:
     q=author(pos);mid=(q[:28,2]+q[112:140,2])/2
     neutraloffset[:140]=np.tile(mid,5)-q[:140,2]
     neutraloffset[:140]*=(.76 if STYLE=='swept' else .48)*TK/.6
     # The closed rest teeth/tongue remain degenerate and behind the lips.
     newpos[:,1]+=neutraloffset
    elif kind=='Levres' and len(pos)==280:
     q=author(pos);mid=(q[:28,2]+q[140:168,2])/2
     for half in (0,1):
      inner=q[140*half:140*half+28,2];d=(mid-inner)*(.76 if STYLE=='swept' else .48)*TK/.6
      neutraloffset[140*half:140*(half+1)]=(np.array([1.,.82,.58,.32,.10])[:,None]*d).reshape(-1)
     newpos[:,1]+=neutraloffset
    if kind=='Levres' and len(pos)==280:
     row=(np.arange(len(pos))%140)//28;tt=(np.arange(len(pos))%28)/27
     lipoffset=np.array([.0008,.00135,.0016,.00085,0])[row]*np.sin(np.pi*tt)**.6*TK/.6
     newpos[:,2]+=lipoffset
    co=a.arr(attrs['COLOR_0']);cc=srgb(co[:,:3].astype(float)/255.)
    if kind=='Oeil' and 'TEXCOORD_0' in attrs:
     i=attrs['TEXCOORD_0'];uv=a.arr(i).astype(float);uv[:,1]=.5+(uv[:,1]-.5)*(.88+.025*am);attrs['TEXCOORD_0']=a.acc(uv,g['accessors'][i])
    if STYLE=='swept' and kind=='Bouche' and len(pos)==420:
     cc[:140]=cc[:140]*.72+rgb(C['peau'])*np.array([.50,.25,.23])*.28
    if kind=='Levres':
     # Softer vermilion, closer to skin. Existing shade gradient intact.
     cc=cc*.65+rgb(C['peau'])*np.array([.95,.72,.69])*.35
     if len(pos)==280:
      row=(np.arange(len(pos))%140)//28;tt=(np.arange(len(pos))%28)/27
      blend=np.maximum(np.array([.02,.04,.12,.38,.82])[row],(np.abs(tt-.5)*2)**5*.70)
      cc=cc*(1-blend[:,None])+rgb(C['peau'])*np.array([.99,.94,.90])*blend[:,None]
     mat[pr['material']]['pbrMetallicRoughness']['roughnessFactor']=.50
    if kind=='Peau':
     v=author(pos);x,y,z=v.T;front=np.clip((-y-.08)/.10,0,1)
     blush=g2(x,z,np.sign(x)*.082,.79,.05,.028)*front
     cc=cc*(1-.14*blush[:,None])+rgb(C['peau'])*np.array([1.08,.64,.53])*.14*blush[:,None]
     cc*=np.array([.99,.94,.90])
     mat[pr['material']]['pbrMetallicRoughness']['roughnessFactor']=.59
    if kind=='Cheveux':
     mat[pr['material']]['pbrMetallicRoughness']['roughnessFactor']=.65
    co[:,:3]=np.rint(lin(np.clip(cc,0,1))*255).astype('u1')
    append=0;eyelids=None
    if kind=='Paupiere':
     eyelids=rebuild_eyelids(a,pr,pos,co,am)
     if eyelids:
      vv,nn,cl,ii,overrides,targets_lower=eyelids;append=len(vv)
      newpos=np.vstack((newpos,vv));newnor=np.vstack((newnor,nn));co=np.vstack((co,cl))
      for key,val in [('JOINTS_0',[jhead,0,0,0]),('WEIGHTS_0',[255,0,0,0])]:
       i=attrs[key];x=a.arr(i);attrs[key]=a.acc(np.vstack((x,np.tile(val,(append,1)))),g['accessors'][i])
      i=pr['indices'];old=a.arr(i);ix=np.concatenate((old.ravel(),ii.ravel()))[:,None]
      template=copy.deepcopy(g['accessors'][i]);template['componentType']=5123;pr['indices']=a.acc(ix,template,index=True)
      print(ident,'two-sheet upper/lower eyelid morphs',append,'added vertices',flush=True)
    if kind=='Cheveux' and GRO:
     off=len(pos);vv=[];nn=[];ii=[];cl=[]
     for v,n,t,k in GRO:
      vv.append(asset(v));nn.append(np.c_[n[:,0],n[:,2],-n[:,1]]);ii.append(t+off);cl.append(k);off+=len(v)
     vv=np.concatenate(vv);nn=np.concatenate(nn)
     # Optimized source stores hue in material baseColorFactor and
     # brightness in grayscale vertex colors. Sample those values on
     # the prior surface rather than tinting a second time.
     dist,near=cKDTree(pos).query(vv,k=4)
     ww=1/np.maximum(dist,.0004);ww/=ww.sum(axis=1,keepdims=True)
     oldcolor=(co[near,:3]*ww[:,:,None]).sum(axis=1)/255.
     sourcecolor=np.concatenate(cl);luma=sourcecolor.mean(axis=1);gain=np.clip(luma/np.maximum(np.median(luma),1e-5),.85,1.15)
     cl=np.rint(np.c_[np.clip(oldcolor*gain[:,None],0,1),np.ones(len(vv))]*255).astype('u1');append=len(vv)
     newpos=np.vstack((newpos,vv));newnor=np.vstack((newnor,nn));co=np.vstack((co,cl))
     for key,val in [('JOINTS_0',[jhead,0,0,0]),('WEIGHTS_0',[255,0,0,0])]:
      i=attrs[key];x=a.arr(i);attrs[key]=a.acc(np.vstack((x,np.tile(val,(append,1)))),g['accessors'][i])
     i=pr['indices'];old=a.arr(i).reshape(-1,3)
     if lock_count:
      from scipy.sparse import coo_matrix
      from scipy.sparse.csgraph import connected_components
      rr=old.ravel();cc_=old[:,[1,2,0]].ravel();ncomp,lab=connected_components(coo_matrix((np.ones(len(rr)),(rr,cc_)),shape=(len(pos),)*2).tocsr(),directed=False)
      lock_vertices=asset(np.concatenate([v for v,*_ in GRO[:lock_count]]))
      dis=cKDTree(lock_vertices).query(pos,k=1)[0]
      brow=np.zeros(len(pos),bool)
      for target in pr.get('targets',[])[:2]:
       if 'POSITION' in target:brow|=np.any(a.arr(target['POSITION'])!=0,axis=1)
      remove=np.zeros(ncomp,bool)
      for k in range(ncomp):
       sel=lab==k
       if sel.sum()>8 and not np.any(brow[sel]) and np.percentile(dis[sel],80)<.012 and np.median(dis[sel])<.006:remove[k]=True
      old=old[~remove[lab[old[:,0]]]]
      print(ident,'old scalp/brow vertices retained; locks replaced',int(remove.sum()),'of',ncomp,flush=True)
     ix=np.concatenate((old.ravel(),np.concatenate(ii).ravel()))[:,None]
     template=copy.deepcopy(g['accessors'][i]);template['componentType']=5125 if off>65535 else 5123;pr['indices']=a.acc(ix,template,index=True)
    for k,data in [('POSITION',newpos),('NORMAL',np.rint(np.clip(newnor,-1.,1.)*127)),('COLOR_0',co)]:
     i=attrs[k];attrs[k]=a.acc(data,g['accessors'][i],position=k=='POSITION')
    for ti,target in enumerate(pr.get('targets',[])):
     if 'POSITION' not in target:continue
     i=target['POSITION'];delta=a.arr(i).astype(float);endpoint=overrides[ti] if eyelids else warp(pos+delta,kind,am);endpoint[:,2]+=lipoffset;moved=endpoint-newpos[:len(pos)]
     if not eyelids:moved[~np.any(delta!=0,axis=1)&(neutraloffset==0)]=0
     else:moved[np.linalg.norm(moved,axis=1)<1e-8]=0
     if append:moved=np.vstack((moved,targets_lower[ti] if eyelids else np.zeros((append,3))))
     target['POSITION']=a.acc(moved,g['accessors'][i],position=True,sparse=True)
     if eyelids and os.environ.get('RIKO_MORPH_NORMALS','1' if LOD=='studio' else '0')=='1':
      t=a.arr(pr['indices']).reshape(-1,3)
      def geon(v):
       face=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
       n=np.zeros_like(v)
       for k in range(3):np.add.at(n,t[:,k],face)
       return normalize(n)
      base_n=geon(newpos);end_n=geon(newpos+moved);dg=end_n-base_n
      # Don't perturb the nonmoving half on unilateral wink.
      touched=np.linalg.norm(moved,axis=1)>1e-8;incident=np.any(touched[t],axis=1);used=np.unique(t[incident]);active=np.zeros(len(moved),bool);active[used]=True
      dg[~active]=0;dg[np.linalg.norm(dg,axis=1)<1e-6]=0
      target['NORMAL']=a.acc(dg,{'componentType':5126,'type':'VEC3','count':len(dg)},sparse=True)
  out=Path(output_dir)/(ident+'.glb');a.save(out)
  if os.environ.get('RIKO_GUIDES'):
   dirs=Path(os.environ['RIKO_GUIDES']);dirs.mkdir(parents=True,exist_ok=True)
   (dirs/(ident+'.json')).write_text(json.dumps({'id':ident,'sourceColor':BASE.tolist(),'guides':CURVES},separators=(',',':')))
  print(ident,'strands',len(GRO),'extra vertices',sum(len(v) for v,*_ in GRO),'bytes',out.stat().st_size,flush=True)
if __name__=='__main__':main(*sys.argv[1:4],sys.argv[4:])
