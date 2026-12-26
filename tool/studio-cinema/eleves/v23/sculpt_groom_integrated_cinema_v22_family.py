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
 if kind=='Lunettes':
  t=np.clip((-y-.11)/.11,0,1);t=t*t*(3-2*t)
  q[:,1]-=.0115*t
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
CE=np.array([0,-.028,.905]); GRO=[]; GRO_UV=[]; CURVES=[]; CURRENT={}; PUFF_SURF=None; LOD=os.environ.get('RIKO_LOD','studio'); STYLE='v17_family'
def hair_fiber(L,radius,col,N=5):
 L=np.asarray(L);d=normalize(np.gradient(L,axis=0));ref=normalize(L-CE);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d)); ph=np.arange(N)*2*np.pi/N;nn=c[:,None,:]*np.cos(ph)[None,:,None]+o[:,None,:]*np.sin(ph)[None,:,None]
 v=L[:,None,:]+radius[:,None,None]*nn;t=[]
 for i in range(len(L)-1):
  for j in range(N):a=i*N+j;b=i*N+(j+1)%N;cc=(i+1)*N+j;dd=(i+1)*N+(j+1)%N;t.extend([(a,cc,dd),(a,dd,b)])
 v=v.reshape(-1,3);nn=nn.reshape(-1,3);t=np.array(t,dtype=np.int64)
 if ((np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])*nn[t[:,0]]).sum()<0):t=t[:,::-1]
 GRO.append((v,nn,t,np.broadcast_to(col,(len(v),3)).copy()))
 GRO_UV.append(np.c_[np.tile(np.arange(N)/N,len(L)),np.repeat(np.linspace(0,1,len(L)),N)])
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
    GRO_UV.append(np.c_[np.tile(np.arange(N)/N,n),np.repeat(np.linspace(0,1,n),N)])
    CURVES.append({'points':L.tolist(),'radius':np.sqrt(w*h).tolist(),'color':np.asarray(color).tolist()})
def volume_lock(L,c,o,w,h,tint,N=20,groove=.018):
    L=np.asarray(L);n=len(L);w=np.broadcast_to(w,(n,));h=np.broadcast_to(h,(n,));tt=np.linspace(0,1,n)
    phase=np.linspace(0,2*np.pi,N,endpoint=False)[None,:]+.03*np.sin(tt*5)[:,None]
    ridge=groove*np.cos(5*phase)+groove*.35*np.sin(9*phase+tt[:,None]*2)
    V=L[:,None,:]+c[:,None,:]*(np.cos(phase)*w[:,None]*(1+ridge))[:,:,None]+o[:,None,:]*(np.sin(phase)*h[:,None]*(1+ridge))[:,:,None]
    v=V.reshape(-1,3);T=[]
    for i in range(n-1):
      for j in range(N):a=i*N+j;b=i*N+(j+1)%N;cc=(i+1)*N+j;dd=(i+1)*N+(j+1)%N;T.extend([(a,cc,dd),(a,dd,b)])
    for j in range(1,N-1):T.extend([(0,j+1,j),((n-1)*N,(n-1)*N+j,(n-1)*N+j+1)])
    t=np.array(T,dtype=np.int64);face=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if np.sum(face*(v[t[:,0]]-np.repeat(L,N,axis=0)[t[:,0]]))<0:t=t[:,::-1];face=-face
    no=np.zeros_like(v)
    for i in range(3):np.add.at(no,t[:,i],face)
    tone=(1+.024*np.cos(5*phase)+.015*np.sin(3*phase+tt[:,None]*4)).reshape(-1,1)
    co=np.clip(tint[None,:]*tone,0,1)
    GRO.append((v,normalize(no),t,co))
    GRO_UV.append(np.c_[np.tile(np.arange(N)/N,n),np.repeat(np.linspace(0,1,n),N)])
    CURVES.append({'points':L.tolist(),'radius':np.sqrt(w*h).tolist(),'color':np.asarray(tint).tolist(),'type':'volume'})
def meche(L,larg,ep,ton,N=8):
    L=np.asarray(L);larg=np.broadcast_to(larg,(len(L),));ep=np.broadcast_to(ep,(len(L),));ton=np.broadcast_to(ton,(len(L),))
    step=2 if len(L)>28 else 1;ix=np.unique(np.r_[np.arange(0,len(L),step),len(L)-1]); L=L[ix].copy();larg=larg[ix];ep=ep[ix];ton=ton[ix]
    tt=np.linspace(0,1,len(L));L-=normalize(L-CE)*(.011*np.maximum(0,1-tt/.2)**2)[:,None]
    if CURRENT['coupe'] in ('bataille','frange','boucle_court'):
      va=identity_variant(CURRENT);larg=larg*(1+.045*va);ep=ep*(1+.04*va);L+=normalize(L-CE)*(.004*va*tt**2)[:,None]
    d=normalize(np.gradient(L,axis=0));ref=L-CE;ref[:,2]*=.6;ref=normalize(ref);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d))
    taper=np.minimum(1,.12+tt*8)*np.minimum(1,.09+(1-tt)*8);larg=larg*taper;ep=ep*taper
    base=lin(np.clip(BASE*np.mean(ton),0,1))
    # Coherent asymmetric overlapping lock volumes: finer silhouette,
    # rounded broad highlights, actual tapered ends rather than cords.
    iscurl=CURRENT['coupe'] in ('boucles','boucle_court','natte','chignons')
    specs=[(0,.68,.94),(-.39,.40,.73),(.39,.40,.73)] if iscurl else [(0,.58,.87),(-.40,.33,.68),(.42,.34,.72)]
    if CURRENT['coupe']=='epis':
      L-=normalize(L-CE)*(.005*tt**2)[:,None];L[:,2]-=.0035*tt**2;ep=ep*.79
      specs=[(0,.40,.83),(-.31,.27,.68),(.31,.27,.70),(-.62,.21,.56),(.62,.21,.57)]
    for j,(off,ww,hh) in enumerate(specs):
      shift=off+.035*np.sin(tt*5+j*1.7)
      tipspread=(off*.007*tt**2) if CURRENT['coupe']=='epis' else (off*.003*tt**2 if CURRENT['coupe']=='bataille' else 0)
      mid=L+c*(shift*larg+tipspread)[:,None]+o*((-.05+.055*np.sin(tt*4+j))*ep)[:,None]
      # Tiny offset in taper changes the actual locks' termination.
      tscale=np.minimum(1,.25+tt*7)*np.minimum(1,.12+(1-tt)*(7.0+j*.6))
      width=np.maximum(larg*ww*tscale,.00012);thick=np.maximum(ep*hh*tscale,.00011)
      tint=base*(.99+.025*np.sin(j*2.7))
      volume_lock(mid,c,o,width,thick,tint,N=20 if iscurl else 18,groove=.019)
    # A single fine accent strand, largely embedded and below pixel size
    # at gameplay scale. No bundles of seven high-contrast tubes.
    if len(L)>=7:
      f=.14*np.sin(tt*4+.6);mid=L+c*(f*larg)[:,None]+o*(.80*ep)[:,None]
      rad=np.maximum(.00010,.00038*np.sin(np.pi*tt)**.7)
      fiber(mid,c,o,rad,rad*.42,np.clip(base*1.015,0,1),6)
    return None
def identity_variant(C):
    if C['id'] in ('lina','noe','awa','kenji'):return 0.
    k=sum((i+1)*ord(ch) for i,ch in enumerate(C['id']))
    return (k%201-100)/100.
def identity_seed(C,base):
    if C['id'] in ('lina','noe','awa','kenji'):return base
    return base+sum((i+1)*ord(ch) for i,ch in enumerate(C['id']))
def long_curls_groom(C):
    rg=np.random.default_rng(identity_seed(C,128));base=lin(BASE);r=np.array([.205,.2,.205])+.023
    length_offset={'lina':0.,'sofia':-.020,'chloe':.014,'ines':-.010,'jade':.025,'zoe':-.012}.get(C['id'],0.)
    for side in (-1,1):
      for layer in range(4):
       for j in range(12):
        f=j/11;a=side*(1.0+1.94*f+rg.uniform(-.06,.06));e=.72+.18*layer+rg.uniform(-.08,.08)
        w=np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)])
        root=CE+w*r
        # The front locks stay outside the cheeks, the back layer follows
        # the skull and neck. Vary length and helix phase naturally.
        az=side*(1.05+1.94*f)
        v=np.array([np.sin(az),-np.cos(az),0])
        xside=side*(.228+.018*layer+.018*rg.random())
        yside=CE[1]+v[1]*(.205+.012*layer)
        if f>.75:xside*=1-.30*(f-.75)/.25
        c1=np.array([root[0]*.7+xside*.3,root[1]*.6+yside*.4,1.055-.014*layer])
        c2=np.array([xside,yside,.845+rg.uniform(-.025,.025)])
        end=np.array([xside*(.94+.10*rg.random()),yside*.86,.606+rg.uniform(.00,.105)+.012*layer+length_offset])
        t=np.linspace(0,1,39);L=(1-t)[:,None]**3*root+3*((1-t)**2*t)[:,None]*c1+3*((1-t)*t*t)[:,None]*c2+(t**3)[:,None]*end
        d=normalize(np.gradient(L,axis=0));ref=normalize(L-CE);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d))
        # Naturally irregular waves: avoid repeated spring-like cords. Two
        # flattened adjacent locks share the mass, with a split at the end.
        amp=rg.uniform(.010,.022)*np.sin(np.pi*np.clip((t-.05)/.95,0,1))**.45
        phase=rg.uniform(0,2*np.pi)+rg.uniform(1.7,3.2)*2*np.pi*t+.35*np.sin(7*t)
        L=L+c*(amp*np.cos(phase))[:,None]+o*(amp*.67*np.sin(phase))[:,None]
        d=normalize(np.gradient(L,axis=0));ref=normalize(L-CE);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d))
        taper=np.minimum(1,.18+t*5)*np.minimum(1,.055+(1-t)*5.5)
        width=rg.uniform(.014,.019)*taper;thick=width*rg.uniform(.46,.61)
        tone=base*rg.uniform(.95,1.08)
        for k,off in enumerate((-.38,.40)):
         u=off+.13*np.sin(phase*.45+k*1.3)
         P=L+c*(width*u+.0045*off*t*t)[:,None]+o*(thick*.10*np.sin(8*t+k))[:,None]
         # The thicker lock core becomes a pair of softer waves rather than
         # a cylindrical rope. Edges partly merge and separate near tip.
         T=normalize(np.gradient(P,axis=0));sd=normalize(np.cross(T,o));rd=normalize(np.cross(sd,T));w=width*rg.uniform(.54,.65);h=thick*rg.uniform(.72,.93)
         col=tone*rg.uniform(.975,1.025);volume_lock(P,sd,rd,w,h,col,N=16,groove=.012)
         for j2 in range(4):
          f=-.72+1.44*(j2+.5)/4+.04*np.sin(7*t+j2+k)
          strand=P+sd*(w*f)[:,None]+rd*(h*np.sqrt(np.maximum(0,1-f*f))*1.012)[:,None]
          td=normalize(np.gradient(strand,axis=0));sc=normalize(np.cross(td,rd));rr=normalize(np.cross(sc,td));rad=.00020*np.sin(np.pi*(.06+.9*t))**.65
          fiber(strand,sc,rr,rad,rad*.58,col*rg.uniform(1.005,1.04),5)
    # Temple transition: a small number of naturally tapered, shallow
    # overlapping locks bridges the crown ribbons and hanging side waves.
    # These are actual hair geometry covering uncovered scalp by the ear.
    for side in (-1,1):
      for j in range(13):
       f=(j+.5)/13;a=side*(.91+.49*f);e=.72+.27*f;w=np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)])
       root=CE+w*(np.array([.205,.2,.205])+.024)
       tip=np.array([side*(.212+.022*f),-.123-.037*(1-f),.815+.050*f+rg.uniform(-.014,.014)])
       m1=root*.63+tip*.37+np.array([side*.013,-.009,.008]);m2=root*.25+tip*.75+np.array([side*.014,-.006,.010]);t=np.linspace(0,1,29)
       P=(1-t)[:,None]**3*root+3*((1-t)**2*t)[:,None]*m1+3*((1-t)*t*t)[:,None]*m2+(t**3)[:,None]*tip
       d=normalize(np.gradient(P,axis=0));ref=normalize(P-CE);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d));P+=c*(.0038*np.sin(7*t+j*.45)*np.sin(np.pi*t))[:,None]
       d=normalize(np.gradient(P,axis=0));ref=normalize(P-CE);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d));taper=np.sin(np.pi*(.05+.93*t))**.45;w=rg.uniform(.006,.0095)*taper;h=w*.44;col=base*rg.uniform(.98,1.04);volume_lock(P,c,o,w,h,col,N=14,groove=.010)
    # Continuous three-strand braid across the forehead. Guide is a
    # curved arc on the surface; the three interlaced volumes retain
    # their own smooth highlights and taper into the temples.
    t=np.linspace(0,1,86);x=np.linspace(-.181,.181,len(t));z=1.022-.024*(x/.181)**2
    rr=np.array([.223,.218,.222]);y=CE[1]-rr[1]*np.sqrt(np.clip(1-(x/rr[0])**2-((z-CE[2])/rr[2])**2,.02,1))-.014
    path=np.c_[x,y,z];d=normalize(np.gradient(path,axis=0));up=np.broadcast_to(np.array([0,0,1.]),path.shape);normal=normalize(np.cross(d,up));up=normalize(np.cross(normal,d))
    for j in range(3):
      phase=2*np.pi*(4.6*t+j/3);taper=np.minimum(1,.22+t*9)*np.minimum(1,.22+(1-t)*9)
      L=path+normal*(.0052*np.cos(phase*2+.50*j)*taper)[:,None]+up*(.0155*np.sin(phase)*taper)[:,None]
      d=normalize(np.gradient(L,axis=0));n=normalize(L-CE);c=normalize(np.cross(d,n));o=normalize(np.cross(c,d))
      wid=.0128*taper;h=.0080*taper;volume_lock(L,c,o,wid,h,base*(.95+.045*j),N=22,groove=.012)
def crown_waves(C):
    # Broad, shallow, slightly interleaved ribbons; irregular part and
    # individual root trajectories are embedded into the continuous cap.
    rg=np.random.default_rng(identity_seed(C,77));base=lin(BASE)
    for side in (-1,1):
      for j in range(23):
       f=(j+.4+rg.uniform(-.26,.26))/23;yy=-.86+1.66*f
       part=.024*np.sin(yy*4.2)+.018*np.sin(yy*8.0+.45)
       start=normalize(np.array([part+side*rg.uniform(.023,.043),yy,np.sqrt(max(.02,1-yy*yy))]))
       end=normalize(np.array([side*.82,yy*.76+rg.uniform(-.05,.05),.45]));mid=normalize(np.array([side*(.45+rg.uniform(-.05,.05)),yy*.73+.025*np.sin(j*1.1),.86]))
       t=np.linspace(0,1,29);L=[]
       for u in t:
        w=normalize((1-u)**2*start+2*u*(1-u)*mid+u*u*end)
        q=.022+.0032*np.sin(np.pi*u)+.0012*np.sin(7*u+j*.66)*np.sin(np.pi*u)
        p=CE+w*(np.array([.205,.2,.205])+q)
        x,y,z=p
        if 1.012-1.1*x*x*2.2-z-max(0,y+.12)*2.4>-.005:continue
        L.append(p)
       if len(L)<4:continue
       L=np.asarray(L);u=np.linspace(0,1,len(L));d=normalize(np.gradient(L,axis=0));ref=normalize(L-CE);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d))
       L+=c*(.0065*np.sin(u*8+j*.83)*np.sin(np.pi*u))[:,None]+o*(.0008*np.sin(u*7+j)*np.sin(np.pi*u))[:,None]
       d=normalize(np.gradient(L,axis=0));ref=normalize(L-CE);c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d))
       taper=np.sin(np.pi*(.10+.86*u))**.35
       width=rg.uniform(.013,.021)*taper;h=width*.20
       volume_lock(L,c,o,width,h,base*rg.uniform(.985,1.025),N=18,groove=.010)
       # Fine longitudinal strand geometry follows the actual elliptical
       # ribbon surface. Very small scale, nearly same color; root is tapered.
       for k in range(10):
        a=-.89+1.78*(k+.5)/10+rg.uniform(-.035,.035)
        jitter=.035*np.sin(u*11+j*.7+k)
        f=np.clip(a+jitter,-.95,.95)
        P=L+c*(width*f)[:,None]+o*(h*np.sqrt(1-f*f)*1.01)[:,None]
        T=normalize(np.gradient(P,axis=0));sd=normalize(np.cross(T,o));rd=normalize(np.cross(sd,T));rad=.00014*np.sin(np.pi*(.06+.9*u))**.45*rg.uniform(.8,1.2)
        fiber(P,sd,rd,rad,rad*.68,base*rg.uniform(.995,1.035),5)
def puff_core(center,tint,scale=1.):
    N=46;M=24;az=np.linspace(0,2*np.pi,N,endpoint=False);verts=[center+[0,0,.098]]
    for j in range(1,M):
      p=np.pi*j/M
      w=np.c_[np.sin(p)*np.cos(az),np.sin(p)*np.sin(az),np.full(N,np.cos(p))]
      r=.098+.0017*np.sin(az*9+p*3)*np.sin(p)**2
      verts.extend(center+w*r[:,None])
    verts.append(center+[0,0,-.098]);v=center+(np.asarray(verts)-center)*scale;T=[]
    for i in range(N):T.append((0,1+i,1+(i+1)%N))
    for j in range(M-2):
      for i in range(N):a=1+j*N+i;b=1+j*N+(i+1)%N;cc=a+N;dd=b+N;T.extend([(a,cc,dd),(a,dd,b)])
    for i in range(N):T.append((len(v)-1,1+(M-2)*N+(i+1)%N,1+(M-2)*N+i))
    t=np.array(T,dtype=np.int64);face=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if np.sum(face*(v[t[:,0]]-center))<0:t=t[:,::-1];face=-face
    nn=np.zeros_like(v)
    for i in range(3):np.add.at(nn,t[:,i],face)
    GRO.append((v,normalize(nn),t,np.broadcast_to(tint,(len(v),3)).copy()))
    GRO_UV.append(np.vstack(([.5,0.],np.c_[np.tile(np.arange(N)/N,M-1),np.repeat(np.arange(1,M)/M,N)],[.5,1.])))
def puffs(C):
    rg=np.random.default_rng(identity_seed(C,42));n=690
    scale={'awa':1.,'fatou':1.045,'emma':.955,'lucia':.98}.get(C['id'],1.)
    for s in (-1,1):
      center=np.array([s*.17,.005,1.115]);base=lin(np.clip(BASE*.96,0,1));puff_core(center,base,scale)
      for i in range(n):
       z=np.clip(1-2*(i+.5)/n+rg.uniform(-.006,.006),-.999,.999);az=i*2.399963+rg.uniform(-.06,.06);w=np.array([np.sqrt(1-z*z)*np.cos(az),np.sqrt(1-z*z)*np.sin(az),z])
       if w[2]<-.62 and w[0]*s<.10:continue
       u=normalize(np.cross(w,[0,0,1.]));v=np.cross(w,u);a=rg.uniform(0,2*np.pi);u0=u*np.cos(a)+v*np.sin(a);v0=np.cross(w,u0)
       length=rg.uniform(.0065,.0125);thick=rg.uniform(.0045,.0086)
       t=np.linspace(-1,1,13);clump=center+scale*(w*rg.uniform(.0975,.102)+u0*(length*t)[:,None]+v0*(rg.uniform(.0018,.0041)*np.sin(3.4*t+a))[:,None]+w*(.0011*np.cos(t*4.5+a))[:,None])
       tan=normalize(np.gradient(clump,axis=0));side=normalize(np.cross(tan,w));rad=normalize(np.cross(side,tan))
       taper=np.sqrt(np.clip(1-t*t,0,1))+.045;wid=thick*taper*scale;h=thick*rg.uniform(.65,.88)*taper*scale
       tint=base*rg.uniform(.975,1.045);volume_lock(clump,side,rad,wid,h,tint,N=10,groove=.013)
       # Fine frizz in the actual puff surface, curved and tapered rather
       # than a visible ring. A few fibers break the silhouette naturally.
       if i%2==0:
        for k in range(2):
         tt=np.linspace(-1,1,16);phase=a+k*2.4
         arc=clump[len(clump)//2]+u0*(tt*length*.68)[:,None]+v0*(.0025*np.sin(tt*5+phase)+.0015*k)[:,None]+w*(thick*.64*np.sqrt(np.maximum(0,1-tt*tt))+.00065*np.sin(8*tt+phase))[:,None]
         tangent=normalize(np.gradient(arc,axis=0));sd=normalize(np.cross(tangent,w));rd=normalize(np.cross(sd,tangent));radius=.00016*np.sin(np.pi*(tt+1)/2)**.6+.000045
         fiber(arc,sd,rd,radius,radius*.68,tint*1.013,5)
def crepu_groom(C):
    rg=np.random.default_rng(identity_seed(C,59));N=1280 if LOD=='studio' else 150;variant=identity_variant(C)
    R=np.array([.205,.2,.205])+.027+.003*variant;base=lin(BASE)
    for i in range(N):
      z=1-2*(i+.5)/N;az=i*2.399963;w=np.array([np.sqrt(1-z*z)*np.cos(az),np.sqrt(1-z*z)*np.sin(az),z]);center=CE+w*R
      th=abs(np.arctan2(center[0],-center[1]))
      if center[2]<np.interp(th,[0,.6,1.0,1.25,1.5,1.9,3.14],[1.038,1.02,.975,.90,.875,.80,.76]):continue
      u=normalize(np.cross(w,[0,0,1.]));v=np.cross(w,u);a=rg.uniform(0,2*np.pi);u0=u*np.cos(a)+v*np.sin(a);v0=np.cross(w,u0)
      t=np.linspace(-1,1,13);length=rg.uniform(.007,.011);thick=rg.uniform(.0051,.0077)
      L=center+w*rg.uniform(-.002,.003)+u0*(length*t)[:,None]+v0*(.0028*np.sin(3.2*t+a))[:,None]
      d=normalize(np.gradient(L,axis=0));side=normalize(np.cross(d,w));rad=normalize(np.cross(side,d));taper=np.sqrt(np.clip(1-t*t,0,1))+.045;wid=thick*taper
      tint=base*rg.uniform(.95,1.08);volume_lock(L,side,rad,wid,wid*.85,tint,N=12,groove=.014)
      if i%2==0:
       arc=center+u0*(t*length*.72)[:,None]+v0*(.002*np.sin(3.1*t+a))[:,None]+w*(thick*.43*np.sqrt(np.maximum(0,1-t*t)))[:,None]
       tan=normalize(np.gradient(arc,axis=0));sd=normalize(np.cross(tan,w));rd=normalize(np.cross(sd,tan));rad2=.00045*np.sin(np.pi*(t+1)/2)**.6+.00008
       fiber(arc,sd,rd,rad2,rad2*.63,tint*1.02,6)
def scalp_support(C):
    """Continuous closed ellipsoid cap with source hairline and welded pole.
    This support fills genuine open roots, including from high camera angles.
    It is opaque hair-colored geometry, not a texture overlay or black plane.
    """
    g=C['coupe'];arc=dict(boucles=(1.012,1.1),bataille=(1.03,.9),puffs=(1.02,.75),frange=(1.0,.55),epis=(1.02,.7),carre=(1.0,.55),chignons=(1.0,.55),natte=(1.03,.85),crepu=(1.035,.8),boucle_court=(1.03,.9))[g]
    N=140;M=32;az=np.linspace(-np.pi,np.pi,N,endpoint=False);r=np.array([.205,.2,.205])+(.0225 if g=='boucles' else (.018 if g=='puffs' else .017))
    def point(a,p):
      w=np.stack([np.sin(a)*np.cos(p),-np.cos(a)*np.cos(p),np.sin(p)],axis=-1);return CE+w*(r+.0004*np.cos(48*a+1.5*np.sin(3*p))[...,None]*np.cos(p)[...,None])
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
    color=lin(np.clip(BASE*(.985 if g=='boucles' else .93),0,1));GRO.append((v,normalize(no),t,np.broadcast_to(color,(len(v),3)).copy()))
    GRO_UV.append(np.vstack(([.5,0.],np.c_[np.tile(np.arange(N)/N,M),np.repeat(np.arange(1,M+1)/M,N)],[.5,1.])))
def swept_undercoat(C):
    g=C['coupe'];arc=(1.012,1.1) if g=='boucles' else (1.02,.75)
    rg=np.random.default_rng(identity_seed(C,42));N=43
    for side in (-1,1):
      for j in range(N):
       f=(j+.5)/N;yy=-.90+1.79*f
       start=normalize(np.array([side*.055,yy,np.sqrt(max(.01,1-yy*yy))]))
       end=normalize(np.array([side*(.78+.12*np.sin(f*np.pi)),.22+.44*yy,.42-.20*abs(yy)]))
       if g=='puffs':end=normalize(np.array([side*.69,.09+.21*yy,.72]))
       mid=normalize(np.array([side*.49,yy*.72,.85]));L=[]
       for t in np.linspace(0,1,23):
        w=normalize((1-t)**2*start+2*t*(1-t)*mid+t*t*end)
        p=CE+w*(np.array([.205,.2,.205])+(.019 if g=='boucles' else .021)+.0008*np.sin(j*3.16))
        x,y,z=p
        if arc[0]-arc[1]*x*x*2.2-z-max(0,y+.12)*2.4>-.006:continue
        L.append(p)
       if len(L)<4:continue
       L=np.asarray(L);t=np.linspace(0,1,len(L));d=normalize(np.gradient(L,axis=0));rad=normalize(L-CE);c=normalize(np.cross(d,rad));o=normalize(np.cross(c,d));wid=np.sin(np.pi*(.06+.9*t))**.45*rg.uniform(.0095,.013)
       volume_lock(L,c,o,wid,wid*(.24 if g=='boucles' else .41),lin(np.clip(BASE*rg.uniform(.98,1.04),0,1)),N=14,groove=.010)
def puff_forehead(C):
    # Natural close-cropped curls along the scalp, not evenly combed
    # parallel plastic strips. Swept direction remains subtly present;
    # dense tiny clumps nest into a continuous cap and the puff roots.
    rg=np.random.default_rng(identity_seed(C,81));base=lin(BASE);N=1800
    R=np.array([.205,.2,.205])+.0183
    for i in range(N):
      z=np.clip(1-2*(i+.5)/N+rg.uniform(-.003,.003),-.999,.999);az=i*2.399963+rg.uniform(-.04,.04)
      w=np.array([np.sqrt(1-z*z)*np.cos(az),np.sqrt(1-z*z)*np.sin(az),z]);center=CE+w*R
      x,y,zz=center;boundary=1.02-.75*x*x*2.2-zz-max(0,y+.12)*2.4
      if boundary>-.0015:continue
      # Follow a soft swoop toward each puff but allow irregular cross-curls.
      tangent=normalize(np.array([np.sign(x)*.66,.35,.40])-w*np.dot([np.sign(x)*.66,.35,.40],w));side=normalize(np.cross(w,tangent));a=rg.uniform(-.65,.65);u=tangent*np.cos(a)+side*np.sin(a);v=np.cross(w,u)
      t=np.linspace(-1,1,13);length=rg.uniform(.0075,.0115);wide=rg.uniform(.0052,.0078);h=wide*rg.uniform(.36,.52);phase=rg.uniform(0,2*np.pi)
      L=center+w*rg.uniform(-.0009,.0011)+u*(t*length)[:,None]+v*(.0017*np.sin(t*5+phase))[:,None]+w*(.0013*np.sin(t*4.3+phase))[:,None]
      d=normalize(np.gradient(L,axis=0));sd=normalize(np.cross(d,w));rd=normalize(np.cross(sd,d));taper=np.sqrt(np.clip(1-t*t,0,1))+.045;col=base*rg.uniform(.975,1.04)
      volume_lock(L,sd,rd,wide*taper,h*taper,col,N=10,groove=.010)
      if i%4==0:
       P=L+rd*(h*taper*.91)[:,None];dt=normalize(np.gradient(P,axis=0));sc=normalize(np.cross(dt,rd));rr=normalize(np.cross(sc,dt));rad=.00013*np.sin(np.pi*(t+1)/2)**.6+.000045;fiber(P,sc,rr,rad,rad*.58,col*1.013,5)
    # Discrete lower hairline tendrils, tiny and irregular on the temple,
    # never thick cartoon painted swirls.
    for side in (-1,1):
      for j in range(24):
       f=(j+.5)/24;x=side*(.013+.18*f);z=1.02-.75*x*x*2.2+rg.uniform(-.002,.002);y=CE[1]-R[1]*np.sqrt(max(.02,1-(x/R[0])**2-((z-CE[2])/R[2])**2));root=np.array([x,y,z]);w=normalize((root-CE)/R);t=np.linspace(0,1,13)
       L=root+np.c_[side*.0052*t, -.0015*np.sin(np.pi*t),-.0075*np.sin(np.pi*t*.80)]+w*(.0007*np.sin(np.pi*t))[:,None];d=normalize(np.gradient(L,axis=0));sd=normalize(np.cross(d,w));rd=normalize(np.cross(sd,d));r=.00032*np.sin(np.pi*(.06+.9*t))**.55;fiber(L,sd,rd,r,r*.65,base*rg.uniform(.98,1.02),5)
def hair_normal_texture(a):
    # Small image, true longitudinal micro-normal relief in the spline UVs.
    # No baked dark line; broad lock shading remains in the real geometry.
    import io
    from PIL import Image
    g=a.g;N=256;y,x=np.mgrid[0:N,0:N]/N
    h=.70*np.sin(2*np.pi*19*x+.55*np.sin(2*np.pi*2*y))+.22*np.sin(2*np.pi*31*x+.35*np.sin(2*np.pi*3*y+.4))+.08*np.sin(2*np.pi*47*x+.41*np.sin(2*np.pi*y))
    dy,dx=np.gradient(h);n=normalize(np.stack([-dx*.23,-dy*.20,np.ones_like(h)],axis=-1))
    pic=np.uint8(np.rint(np.clip(n*.5+.5,0,1)*255));out=io.BytesIO();Image.fromarray(pic,'RGB').save(out,'PNG',optimize=True)
    view=a.buf(np.frombuffer(out.getvalue(),dtype='u1'));g['images'].append({'name':'groom_micro_normals','mimeType':'image/png','bufferView':view})
    g.setdefault('samplers',[]).append({'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497})
    g['textures'].append({'name':'Groom strand micro normal','source':len(g['images'])-1,'sampler':len(g['samplers'])-1})
    return len(g['textures'])-1
def undercoat(C):
    g=C['coupe'];arc=dict(boucles=(1.012,1.1),bataille=(1.03,.9),puffs=(1.02,.75),frange=(1.0,.55),epis=(1.02,.7),carre=(1.0,.55),chignons=(1.0,.55),natte=(1.03,.85),crepu=(1.035,.8),boucle_court=(1.03,.9))[g]
    rg=np.random.default_rng(identity_seed(C,41));N=80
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
      w=(.0045+.0012*rg.random())*np.sin(np.pi*np.clip(.10+.82*t,0,1))**.45
      h=w*.48;color=lin(np.clip(BASE*rg.uniform(.96,1.06),0,1))
      volume_lock(L,c,o,w,h,color,N=12,groove=.01)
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
def soft_lashes(v,co):
    q=v.copy();dark=np.max(co[:len(v),:3],axis=1)<12
    cuts=np.r_[0,np.flatnonzero(dark[1:]!=dark[:-1])+1,len(dark)]
    for start,stop in zip(cuts[:-1],cuts[1:]):
      if not dark[start] or (stop-start)%8:continue
      rings=q[start:stop].reshape(-1,8,3);cent=rings.mean(axis=1,keepdims=True)
      q[start:stop]=(cent+.78*(rings-cent)).reshape(-1,3)
    return q
def fair_nose(a,pr,pos,newpos,newnor):
    from scipy.sparse import coo_matrix
    raw=author(pos);x,y,z=raw.T
    w=np.exp(-((x/.038)**2+((z-.833)/.038)**2))*np.clip((-y-.16)/.06,0,1)
    w*=np.clip((z-.801)/.018,0,1)
    tri=a.arr(pr['indices']).reshape(-1,3)
    r=tri.ravel();c=tri[:,[1,2,0]].ravel();adj=coo_matrix((np.ones(len(r)),(r,c)),shape=(len(pos),)*2).tocsr()
    adj=adj+adj.T;adj.data[:]=1;cnt=np.asarray(adj.sum(1)).ravel()
    original=newpos.copy()
    # Taubin fairing of the low-poly SDF tip eliminates the angular point,
    # preserving volume and keeping the narine/eyelid junction untouched.
    for factor in (.22,-.18,.15):
      mean=(adj@newpos)/np.maximum(cnt[:,None],1);newpos+=w[:,None]*factor*(mean-newpos)
    face=np.cross(newpos[tri[:,1]]-newpos[tri[:,0]],newpos[tri[:,2]]-newpos[tri[:,0]])
    n=np.zeros_like(newpos)
    for k in range(3):np.add.at(n,tri[:,k],face)
    n=normalize(n);newnor[:]=normalize(newnor*(1-w[:,None])+n*w[:,None])
    return newpos-original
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
  a=GLB(p);g=a.g;am=C.get('amande',0.);GRO.clear();GRO_UV.clear();CURVES.clear();CURRENT=C;BASE=rgb(C['cheveux']);PUFF_SURF=author(a.arr(g['meshes'][1]['primitives'][1]['attributes']['POSITION']));
  if LOD!='face' and C['coupe']=='boucles':long_curls_groom(C)
  elif LOD!='face':meches(C)
  lock_count=len(GRO)
  if LOD!='face':scalp_support(C)
  if LOD!='face' and C['coupe'] in ('boucles','puffs'):
   if C['coupe']=='boucles':swept_undercoat(C);crown_waves(C)
  elif LOD!='face' and C['coupe']!='crepu':undercoat(C)

  if LOD!='face' and C['coupe']=='puffs':puff_forehead(C);puffs(C)
  if LOD!='face' and C['coupe']=='crepu':crepu_groom(C)
  mat=g['materials']; jhead=next(i for i,j in enumerate(g['skins'][0]['joints']) if g['nodes'][j]['name']=='mixamorig:Head')
  for m in g['meshes'][1:4]:
   for pr in m['primitives']:
    kind=mat[pr['material']]['name'];attrs=pr['attributes'];pos=a.arr(attrs['POSITION']);nor=a.arr(attrs['NORMAL']).astype(float)/127.
    newpos=warp(pos,kind,am);newnor=normals(pos,nor,kind,am);lipoffset=np.zeros(len(pos));neutraloffset=np.zeros(len(pos))
    if kind=='Bouche' and len(pos)==420:
     q=author(pos);mid=(q[:28,2]+q[112:140,2])/2
     neutraloffset[:140]=np.tile(mid,5)-q[:140,2]
     neutraloffset[:140]*=1.00*TK/.6
     # The closed rest teeth/tongue remain degenerate and behind the lips.
     newpos[:,1]+=neutraloffset
    elif kind=='Levres' and len(pos)==280:
     q=author(pos);mid=(q[:28,2]+q[140:168,2])/2
     for half in (0,1):
      inner=q[140*half:140*half+28,2];d=(mid-inner)*1.12*TK/.6
      neutraloffset[140*half:140*(half+1)]=(np.array([1.,.82,.58,.32,.10])[:,None]*d).reshape(-1)
     newpos[:,1]+=neutraloffset
    if kind=='Levres' and len(pos)==280:
     row=(np.arange(len(pos))%140)//28;tt=(np.arange(len(pos))%28)/27
     lipoffset=np.array([.0008,.00135,.0016,.00085,0])[row]*np.sin(np.pi*tt)**.6*TK/.6
     if CURRENT.get('id')=='awa':lipoffset*=1.32
     newpos[:,2]+=lipoffset
    co=a.arr(attrs['COLOR_0']);mouth_depth=np.zeros(len(pos))
    if kind=='Bouche' and len(pos)==420:
     mouth_depth[:140]=.0011
     mouth_depth[140:]=.0105
     newpos[:,2]-=mouth_depth
    cc=srgb(co[:,:3].astype(float)/255.)
    if kind=='Oeil':mat[pr['material']]['pbrMetallicRoughness']['baseColorFactor']=[.80,.80,.78,1.]
    if kind=='Oeil' and 'TEXCOORD_0' in attrs:
     i=attrs['TEXCOORD_0'];uv=a.arr(i).astype(float);uv[:,1]=.5+(uv[:,1]-.5)*(.88+.025*am);attrs['TEXCOORD_0']=a.acc(uv,g['accessors'][i])
    if kind=='Bouche' and len(pos)==420:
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
     skin_offset=fair_nose(a,pr,pos,newpos,newnor)
     if C.get('rousseur'):
      from scipy.sparse import coo_matrix
      from scipy.sparse.csgraph import connected_components
      t=a.arr(pr['indices']).reshape(-1,3);r=t.ravel();c_=t[:,[1,2,0]].ravel();ncomp,lab=connected_components(coo_matrix((np.ones(len(r)),(r,c_)),shape=(len(pos),)*2).tocsr(),directed=False)
      counts=np.bincount(lab,minlength=ncomp)
      for k in range(ncomp):
       if 8<counts[k]<400:
        sel=lab==k;center=newpos[sel].mean(axis=0);newpos[sel]=center+(newpos[sel]-center)*np.array([.73,.73,.92]);cc[sel]=cc[sel]*.83+rgb(C['peau'])*.17
     v=author(pos);x,y,z=v.T;front=np.clip((-y-.08)/.10,0,1)
     blush=g2(x,z,np.sign(x)*.082,.79,.05,.028)*front
     cc=cc*(1-.14*blush[:,None])+rgb(C['peau'])*np.array([1.08,.64,.53])*.14*blush[:,None]
     cc*=np.array([.99,.94,.90])
     mat[pr['material']]['pbrMetallicRoughness']['roughnessFactor']=.59
    if kind=='Cheveux':
     mat[pr['material']]['pbrMetallicRoughness']['roughnessFactor']=.57
    co[:,:3]=np.rint(lin(np.clip(cc,0,1))*255).astype('u1')
    lid_color=co.copy() if kind=='Paupiere' else None
    brow_shift=np.zeros(len(pos))
    if kind=='Paupiere':
     newpos=soft_lashes(newpos,co)
     dark=np.max(co[:,:3],axis=1)<10;co[dark,:3]=np.maximum(co[dark,:3],np.array([5,3,2],dtype='u1'))
    append=0;eyelids=None
    if kind=='Cheveux':
     from scipy.sparse import coo_matrix
     from scipy.sparse.csgraph import connected_components
     oldt=a.arr(pr['indices']).reshape(-1,3);r=oldt.ravel();c_=oldt[:,[1,2,0]].ravel()
     nc,lab=connected_components(coo_matrix((np.ones(len(r)),(r,c_)),shape=(len(pos),)*2).tocsr(),directed=False)
     mask=np.zeros(len(pos),bool)
     for tt_ in pr.get('targets',[])[:2]:mask|=np.any(a.arr(tt_['POSITION'])!=0,axis=1)
     for k in set(lab[mask]):
      sel=lab==k;x=newpos[sel,0];y=newpos[sel,1];t=2*(x-x.min())/max(np.ptp(x),1e-6)-1
      fit=np.polyval(np.polyfit(t,y,2),t);brow_shift[sel]=-.16*(y-fit)+.0015*(1-t*t)
      co[sel,:3]=np.uint8(np.rint(np.clip(co[sel,:3]*1.04,0,255)))
     newpos[:,1]+=brow_shift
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
     assert len(GRO_UV)==len(GRO),('UV guides',ident,len(GRO_UV),len(GRO))
     w=normalize(author(pos)-CE);old_uv=np.c_[(np.arctan2(w[:,0],-w[:,1])+np.pi)/(2*np.pi),np.arccos(np.clip(w[:,2],-1,1))/np.pi]
     groom_uv=np.vstack((old_uv,np.concatenate(GRO_UV)))
     attrs['TEXCOORD_0']=a.acc(groom_uv,{'componentType':5126,'type':'VEC2','count':len(groom_uv)})
     if LOD=='studio':
      mat[pr['material']]['normalTexture']={'index':hair_normal_texture(a),'scale':.40}
     for key,val in [('JOINTS_0',[jhead,0,0,0]),('WEIGHTS_0',[255,0,0,0])]:
      i=attrs[key];x=a.arr(i);attrs[key]=a.acc(np.vstack((x,np.tile(val,(append,1)))),g['accessors'][i])
     i=pr['indices'];old=a.arr(i).reshape(-1,3)
     if C['coupe']=='crepu':
      from scipy.sparse import coo_matrix
      from scipy.sparse.csgraph import connected_components
      rr=old.ravel();cc_=old[:,[1,2,0]].ravel();ncomp,lab=connected_components(coo_matrix((np.ones(len(rr)),(rr,cc_)),shape=(len(pos),)*2).tocsr(),directed=False)
      brow=np.zeros(len(pos),bool)
      for target in pr.get('targets',[])[:2]:brow|=np.any(a.arr(target['POSITION'])!=0,axis=1)
      labels=np.array(list(set(lab[brow])));old=old[np.isin(lab[old[:,0]],labels)]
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
      counts=np.bincount(lab,minlength=ncomp);browlabels=set(lab[brow]);scalp=int(max((k for k in range(ncomp) if k not in browlabels),key=lambda k:counts[k]))
      for k in range(ncomp):
       sel=lab==k
       if k!=scalp and k not in browlabels and sel.sum()>8:remove[k]=True
      old=old[~remove[lab[old[:,0]]]]
      if C['coupe']=='puffs':
       cent=author(pos)[old].mean(axis=1);puff=np.zeros(len(cent),bool)
       for side in (-1,1):puff|=(np.linalg.norm(cent-np.array([side*.17,.005,1.115]),axis=1)<.145)&(cent[:,2]>1.025)&(cent[:,0]*side>.060)
       old=old[~puff]
      print(ident,'old scalp/brow vertices retained; locks replaced',int(remove.sum()),'of',ncomp,flush=True)
     ix=np.concatenate((old.ravel(),np.concatenate(ii).ravel()))[:,None]
     template=copy.deepcopy(g['accessors'][i]);template['componentType']=5125 if off>65535 else 5123;pr['indices']=a.acc(ix,template,index=True)
    for k,data in [('POSITION',newpos),('NORMAL',np.rint(np.clip(newnor,-1.,1.)*127)),('COLOR_0',co)]:
     i=attrs[k];attrs[k]=a.acc(data,g['accessors'][i],position=k=='POSITION')
    for ti,target in enumerate(pr.get('targets',[])):
     if 'POSITION' not in target:continue
     i=target['POSITION'];delta=a.arr(i).astype(float);endpoint=overrides[ti] if eyelids else warp(pos+delta,kind,am);endpoint[:,2]+=lipoffset
     endpoint[:,1]+=brow_shift
     if kind=='Paupiere':endpoint=soft_lashes(endpoint,lid_color)
     if kind in ('Bouche','Levres') and ti>=4:endpoint[:,1]+=neutraloffset
     if kind=='Bouche' and len(pos)==420 and ti>=4:endpoint[:,2]-=mouth_depth
     moved=endpoint-newpos[:len(pos)]
     if not eyelids:moved[~np.any(delta!=0,axis=1)&(neutraloffset==0)&(mouth_depth==0)]=0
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
  if C['id']=='noe':
   import io
   from PIL import Image
   im=next((x for x in g['images'] if x.get('name')=='iris'),None)
   if im and im.get('mimeType')=='image/jpeg':
    vw=g['bufferViews'][im['bufferView']];off=vw.get('byteOffset',0);img=np.asarray(Image.open(io.BytesIO(a.bin[off:off+vw['byteLength']])).convert('RGB')).astype(float)/255.
    yy,xx=np.mgrid[-1:1:complex(img.shape[0]),-1:1:complex(img.shape[1])];r=np.hypot(xx,yy);w=np.clip((.43-r)/.05,0,1)*np.clip((r-.145)/.05,0,1)
    lum=img@np.array([.2126,.7152,.0722]);img=img*(1-.18*w[:,:,None])+lum[:,:,None]*.18*w[:,:,None];img*=1-.09*w[:,:,None]
    white=np.clip((r-.40)/.08,0,1);img=img*(1-white[:,:,None])+img*np.array([1.,.98,.955])*white[:,:,None]
    stream=io.BytesIO();Image.fromarray(np.uint8(np.clip(img,0,1)*255)).save(stream,'JPEG',quality=95)
    im['bufferView']=a.buf(np.frombuffer(stream.getvalue(),dtype='u1'))
  out=Path(output_dir)/(ident+'.glb');a.save(out)
  if os.environ.get('RIKO_GUIDES'):
   dirs=Path(os.environ['RIKO_GUIDES']);dirs.mkdir(parents=True,exist_ok=True)
   (dirs/(ident+'.json')).write_text(json.dumps({'id':ident,'sourceColor':BASE.tolist(),'guides':CURVES},separators=(',',':')))
  print(ident,'strands',len(GRO),'extra vertices',sum(len(v) for v,*_ in GRO),'bytes',out.stat().st_size,flush=True)
if __name__=='__main__':main(*sys.argv[1:4],sys.argv[4:])
