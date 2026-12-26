"""Groom portable pour deux silhouettes d'enseignants : manteau de piquants anatomiquement orientés et toison ondulée en mèches, sans primitives empilées ni photo."""
from geometrie import *
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,map_coordinates
from math import pi

def zone(theta):return -.39+.98*smooth((np.cos(theta)+.25)/1.20)+.038*np.sin(theta*3+.4)
def pente(D):
 up=np.array([0.,1.,0.]);back=np.array([0.,-.19,-1.]);b=back-D*np.sum(D*back,axis=-1,keepdims=True);return normalize(b)
def surface_f(x):
 n=np.asarray(x,float);return normalize(n)
def hmask(f):
 cl=f.headcolor;old=f.offset
 def col(P):
  base=cl(P);q=P-[f.cx,f.cy,f.cz];D=normalize(q/np.array([f.rx,f.ry,f.rz]));th=np.arctan2(D[:,0],D[:,2]);la=np.arcsin(D[:,1]);margin=la-zone(th);mask=smooth((margin+.055)/.145);base=mix(base,np.broadcast_to(rgb('6d6053'),base.shape),.66*mask);return np.clip(base,0,1)
 def face(x,y):
  d=x-f.cx;return old(x,y)+.026*np.exp(-(d/.122)**2-((y-.425)/.07)**2)-.010*np.exp(-((np.abs(d)-.22)/.10)**2-((y-.35)/.09)**2)
 f.headcolor=col;f.offset=face

def matiere(f,ident,rng):
 W=384;yy,xx=np.mgrid[:W,:W];wool=(ident=='mouton');noise=rng.normal(size=(W,W));n=gaussian_filter(noise,(7.7,.64) if wool else (12.6,.61),mode='wrap');n/=n.std();n=map_coordinates(n,[yy,xx+(.97 if wool else .20)*np.sin(2*pi*yy/W*(6 if wool else 3)+.81*np.sin(2*pi*xx/W*5))],order=1,mode='wrap');N=smooth((n+2.)/4.);height=(.38 if wool else .20)*n+.10*noise;dy,dx=np.gradient(height);norm=normalize(np.stack([-dx,-dy,np.ones_like(dx)*1.1],-1));im=lambda v:Image.fromarray(np.uint8(np.clip(v,0,1)*255+.5));a=f.b.a;imn=a.image('Studio • relief de '+('la toison' if wool else 'la kératine'),im(norm*.5+.5));rough=(.80 if wool else .57)+(.083 if wool else .071)*N;rt=a.image('Studio • rugosité de '+ident,im(np.stack([np.ones_like(rough),rough,0*rough],-1)),True);m=a.mat('Studio • '+('Mèches de fourrure sculptées / toison crêpée' if wool else 'Manteau de piquants de Pico'),rough=1,normalTex=(imn,.59 if wool else .40),orm=rt,double=True);ex=a.g['materials'][m].setdefault('extensions',{});ex['KHR_materials_sheen']={'sheenColorFactor':[.19,.16,.13] if wool else [.032,.026,.014],'sheenRoughnessFactor':.77 if wool else .60};
 if 'KHR_materials_sheen' not in a.g['extensionsUsed']:a.g['extensionsUsed'].append('KHR_materials_sheen')
 return m

def dirs(k,rng,offset=.0):
 idx=np.arange(k);y=1-2*(idx+.5)/k;th=idx*(pi*(3-np.sqrt(5)))+rng.uniform(-.014,.014,k);la=np.arcsin(y);ok=la>zone(th)+offset;s=np.sqrt(1-y*y);return np.stack([s*np.sin(th),y,s*np.cos(th)],1)[ok]
def quills(f,rng):
 mt=matiere(f,'herisson',rng);D=dirs(2850,rng,-.018);K=len(D);B=f.geo(*D.T);th=np.arctan2(D[:,0],D[:,2]);lat=np.arcsin(D[:,1]);d=lat-zone(th);B-=.0061*D;back=pente(D);side=normalize(np.cross(D,back));jit=rng.uniform(-.095,.095,K);direction=normalize(D*(.54+.18*smooth(d/.24))[:,None]+.89*back+side*jit[:,None]);A=normalize(np.cross(direction,side));Y=normalize(np.cross(direction,A));length=rng.uniform(.064,.102,K)*(.56+.44*smooth((d+.05)/.24));width=rng.uniform(.0041,.0065,K)*(.80+.2*smooth(d/.28));T=np.array([0.,.09,.22,.38,.54,.67,.77,.87,.96,1.]);V=np.linspace(-pi,pi,9);tt=T[None,:,None,None];cent=B[:,None,:]+direction[:,None,:]*length[:,None,None]*T[None,:,None]+back[:,None,:]*.0118*(T[None,:,None]**2);rad=width[:,None]*np.interp(T,[0,.15,.37,.60,.76,.92,1],[.73,1.,1,.93,.74,.36,.032]);roll=rng.uniform(0,2*pi,K)[:,None,None]+V[None,None,:]+.11*T[None,:,None];circle=A[:,None,None,:]*np.cos(roll)[...,None]+Y[:,None,None,:]*np.sin(roll)[...,None]*.82;P=cent[:,:,None,:]+circle*rad[:,:,None,None];U=np.stack(np.broadcast_arrays(np.tile((V+pi)/(2*pi),(K,len(T),1))*1.2,np.tile(T[None,:,None],(K,1,len(V)))*1.85),axis=-1);face=grid(len(T),len(V));F=(face[None,:,:]+(np.arange(K)*len(T)*len(V))[:,None,None]).reshape(-1,3);pp=P.reshape(-1,3);nr=normals(pp,F);outside=(pp-np.repeat(cent,len(V),axis=1).reshape(-1,3));
 if np.sum(nr*outside)<0:F=F[:,::-1];nr=-nr
 # Band position and pigmentation vary by follicle; the pale tips help read the direction even in silhouette.
 shift=rng.uniform(-.067,.064,K)[:,None,None];timer=T[None,:,None]+shift;stripe=smooth((timer-.19)/.19)*(1-smooth((timer-.69)/.13));tip=smooth((timer-.72)/.18);root=np.broadcast_to(rgb('a99777'),(K,len(T),len(V),3)).copy();C=mix(root,np.broadcast_to(rgb('554638'),root.shape),np.broadcast_to(stripe,root.shape[:-1]));C=mix(C,np.broadcast_to(rgb('d9cdb1'),root.shape),np.broadcast_to(tip,root.shape[:-1]));C*=rng.uniform(.86,1.08,K)[:,None,None,None];f.b.add('Accessoires-HD',mt,(pp,F,U.reshape(-1,2)),np.clip(C.reshape(-1,3),0,1),norm=normalize(nr));

def toison(f,rng):
 mt=matiere(f,'mouton',rng);d=dirs(1420,rng,-.113);K=len(d);tree=cKDTree(d);u,v=np.meshgrid(np.linspace(-pi,pi,242),np.linspace(0,1,111));lo=zone(u);
 if f.V>=19:lo+=.050*np.sin(7*u+.37)+.024*np.sin(15*u-.50)+.084*np.exp(-(u/.45)**2)
 la=lo+(pi/2-.0005-lo)*v;D=np.stack([np.sin(u)*np.cos(la),np.sin(la),np.cos(u)*np.cos(la)],-1).reshape(-1,3);P=f.geo(*D.T);cent=d;T=pente(d);S=normalize(np.cross(d,T));delta,ix=tree.query(D,k=6);v2=D[:,None,:]-d[ix];s=np.sum(v2*S[ix],2);t=np.sum(v2*T[ix],2);radius=rng.uniform(.064,.104,K);r=radius[ix];d2=(s/r)**2+(t/(r*1.41))**2;ww=np.exp(-1.26*d2);amp=rng.uniform(.017,.041,K)[ix];phi=rng.uniform(-pi,pi,K)[ix];wave=.5+.5*np.cos(5.3*t/r+.63*np.sin(4.0*s/r+phi)+phi);val=(amp*ww*(.81+.35*wave)).sum(1);marg=(la-lo).ravel();mask=smooth((marg+.004)/(.145 if f.V>=19 else .095));H=(-.0027 if f.V>=19 else .0005)+mask*(.009+val);P=P+D*H[:,None];q=np.clip(.24+.54*(val/(.032+val))+.13*(ww*wave).sum(1),0,.98);C=mix(np.broadcast_to(rgb('b9a58b'),P.shape),np.broadcast_to(rgb('e5dbc6'),P.shape),q);C*=1+.03*np.sin(7*D[:,0]+4*D[:,2])[:,None];
 if f.V>=19:C=mix(f.headcolor(P),C,.08+.92*smooth(marg/.112))
 F=grid(*u.shape);N=normals(P,F);
 if np.sum(N*D)<0:F=F[:,::-1];N=-N
 bad=np.linalg.norm(N,axis=1)<.9997;N[bad]=D[bad];U=np.stack([(u+pi)/(2*pi)*6.5,v*3.5],-1).reshape(-1,2);f.b.add('Accessoires-HD',mt,(P,F,U),np.clip(C,0,1),norm=normalize(N));
 if f.V>=21:
  from croissance_organique import boucles_laina
  boucles_laina(f,rng,D,P,C,mt,dirs,pente)
 # One dozen low uneven folded curls at the frontal hairline, laid tangent to the skull instead of upright round beads.
 for j in range(13):
  th=-.91+j*.145+rng.uniform(-.036,.036);lat=zone(th)+(.050*np.sin(7*th+.37)+.024*np.sin(15*th-.50)+.084*np.exp(-(th/.45)**2) if f.V>=19 else 0)+rng.uniform(.054,.113);d0=np.array([np.sin(th)*np.cos(lat),np.sin(lat),np.cos(th)*np.cos(lat)]);rr=rng.uniform(.014,.025);at=f.geo(*d0);a=pente(d0);b=normalize(np.cross(d0,a));k=np.linspace(0,1,34);ang=(1.34+.20*np.cos(j*.81))*2*pi*k-.72;ra=rr*(.43+.58*np.sin(pi*k));path=at+d0*(.011+.010*np.sin(pi*k))[:,None]+a*(.056*(k-.5)+ra*np.sin(ang))[:,None]+b*(ra*np.cos(ang))[:,None];rad=.0035+.0052*np.sin(pi*k)**.67;G=tube(path,rad,rad*.80,8);f.b.add('Accessoires-HD',mt,G,rgb('dbccb4')*rng.uniform(.94,1.045))

def oreilles_laine(f):
 for sd in (-1,1):
  t,k=np.meshgrid(np.linspace(.001,.999,34),np.linspace(-1.,1.,24),indexing='ij');a=np.sin(pi*t)**.66;span=.092*a*(1.12-.24*t);y=(.77 if f.V>=19 else .749)-.036*np.sin(pi*t)-(.092 if f.V>=19 else .066)*t*t+span*k;x=f.cx+sd*(.303+(.353 if f.V>=19 else .280)*t-.013*k*np.sin(pi*t));z=.040+.026*np.sin(pi*t)+(.071 if f.V>=19 else .039)*t+.019*k*a-.048*(1-k*k)*a;P=np.stack([x,y,z],-1);C=np.broadcast_to(rgb('dacbb7'),P.shape).copy();h=np.clip(.97*a*(1-smooth((np.abs(k)-.58)/.30)),0,1);C=mix(C,np.broadcast_to(rgb('c18c83'),P.shape),h);F=grid(*t.shape);nn=normals(P.reshape(-1,3),F);
  if nn[:,2].mean()<0:F=F[:,::-1]
  def W(q):
   t=q.ravel();v=smooth((t-.01)/.62);tip=.45*v*smooth((t-.43)/.48);j=np.tile([5,27 if sd>0 else 29,28 if sd>0 else 30,0],(len(t),1)).astype('u1');w=np.stack([1-v,v-tip,tip,0*t],1).astype('f4');j[w<1.e-7]=0;return j,w
  U=np.stack([t*3,(k+1)],-1).reshape(-1,2);G=(P.reshape(-1,3),F,U);f.b.add('Accessoires-HD',f.m['ear'],G,np.clip(C.reshape(-1,3),0,1),node=W(t));Q=P.copy();Q[:,:,2]-=.0017+.048*(1-k*k)*a;f.b.add('Accessoires-HD',f.m['hair'],(Q.reshape(-1,3),F[:,::-1],U),rgb('cdbca7'),node=W(t))


def museau_laina(f):
 old=f.offset;col=f.headcolor
 def face(x,y):
  dx=x-f.cx;nx=np.abs(dx);slope=(y-.427)+.27*(nx-.038);nostril=np.exp(-((nx-.043)/.0125)**2-(slope/.0060)**2);septum=np.exp(-(dx/.010)**2-((y-.373)/.034)**2);return old(x,y)+.026*np.exp(-(dx/.085)**2-((y-.458)/.112)**2)+.010*np.exp(-(dx/.072)**2-((y-.421)/.040)**2)-.009*nostril-.0055*septum
 def tonal(P):
  cc=col(P);x,y,z=P.T;dx=x-f.cx;shade=.195*np.exp(-(dx/.006)**2-((y-.373)/.030)**2)*smooth((z-.14)/.19);return cc*(1-shade[:,None]);
 f.offset=face;f.headcolor=tonal

def nez_laina(f):
 # Pièce presque tangente : le miroir nasal est un changement de peau dans le relief du museau, pas une bille devant le visage.
 r,th=np.meshgrid(np.linspace(.002,1,29),np.linspace(-pi,pi,101),indexing='ij');a=np.cos(th);b=np.sin(th);w=.074*(1+.19*b);x=f.cx+r*w*a;y=.425+.034*r*b+.003*r*r*(a*a);z=f.surf(x,y)+.00085+.0024*(1-r*r);P=np.stack([x,y,z],-1);dx=x-f.cx;nx=np.abs(dx);sl=(y-.427)+.28*(nx-.038);nn=np.exp(-((nx-.043)/.0125)**2-(sl/.0059)**2);rim=np.exp(-((nx-.042)/.016)**2-((sl-.007)/.0048)**2);base=np.broadcast_to(rgb('8c7165'),P.shape).copy();base*=.94+.10*(1-r*r)[:,:,None];C=mix(base,np.broadcast_to(rgb('3e3232'),P.shape),.94*nn);C*=1+.065*rim[:,:,None];edge=smooth((r-.83)/.17);C=mix(C,np.broadcast_to(rgb('b8a396'),P.shape),.34*edge);F=grid(*r.shape);F=F[:,::-1] if normals(P.reshape(-1,3),F)[:,2].mean()<0 else F;f.b.add('Accessoires-HD',f.m['nose'],(P.reshape(-1,3),F,np.stack([(th+pi)/pi,r*2],-1).reshape(-1,2)),np.clip(C.reshape(-1,3),0,1))
def nez_pico(f):
 cx=f.cx;cy=.421;cz=f.surf(cx,cy)+.011;w=.057;h=.035
 def build(x,y,z):
  xp=cx+w*x*(1+.18*y);yp=cy+h*y;hollow=np.exp(-((np.abs(x)-.54)/.15)**2-((y+.05+.17*(np.abs(x)-.5))/.16)**2)*smooth((z-.2)/.48);zp=cz+.030*z-.0058*hollow-.0026*np.exp(-(x/.07)**2-((y+.42)/.24)**2)*smooth((z-.1)/.4);return np.stack([xp,yp,zp],-1)
 P,F,U=sphere(build,34,65);x=(P[:,0]-cx)/w;y=(P[:,1]-cy)/h;z=(P[:,2]-cz)/.030;mask=np.exp(-((np.abs(x)-.52)/.13)**2-((y+.05+.17*(np.abs(x)-.5))/.15)**2)*smooth((z-.18)/.5);C=np.broadcast_to(rgb('4f413d'),P.shape).copy()*(.91+.14*(y+1)/2)[:,None];C=mix(C,np.broadcast_to(rgb('2e2726'),P.shape),mask*.95);f.b.add('Accessoires-HD',f.m['nose'],(P,F,U*2),np.clip(C,0,1))
