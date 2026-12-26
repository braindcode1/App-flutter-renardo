"""Modelage de portrait V20 : orbite enveloppée, modelé de museau, truffe à rhinarium et teintes localisées, sans nouveau nœud du rig."""
from geometrie import *
from math import pi
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
import zlib

def iris(X,Y,teinte,id,V=20):
 # Deux couches de fibres radiales + cryptes + bord du collier. Les paupières portent les ombres les plus fortes ;
 # ce très faible gradient commun évite le blanc de porcelaine au coin. Pas de disque blanc franc imprimé dans la pupille.
 rng=np.random.default_rng(311+zlib.crc32(id.encode()));x=X/(.067 if V>=22 else .0715);y=(Y-(.013 if V>=22 else .010))/(.067 if V>=22 else .0695);r=np.hypot(x,y);t=np.arctan2(y,x);phase=rng.uniform(-pi,pi,5);warp=.042*np.sin(7*t+phase[0])+.029*np.sin(15*t+3.1*r+phase[2]);tc=t+warp;fib=.39*np.sin(69*tc-5*r+1.6*np.sin(13*t+phase[0]))+.27*np.sin(108*tc+9*r+1.2*np.sin(17*t+phase[2]))+.34*np.sin(38*tc+10*r+.8*np.sin(7*t+phase[4]));band=np.exp(-((r-.78)/.18)**2);pup=smooth((r-((.552 if V>=22 else .591)+(.004 if V>=22 else .011)*np.sin(9*t+phase[4])))/.114);lim=smooth((r-.855)/.17);mixf=smooth((r-.55)/.43);base=np.array(rgb(teinte));gold=np.clip(base*np.array([1.055,1.14,1.11])+.026,0,1.);edge=base*np.array([.59,.70,.78]);c=gold*(1-mixf[...,None])+edge*mixf[...,None];c*=np.clip(.95+band*(.19+.23*fib)+.075*np.cos(t+1.48)-.095*lim,.60,1.33)[...,None];c=c*(1-lim[...,None]*.43)+np.array([.099,.080,.080])*lim[...,None]*.43;dark=np.array([.077,.060,.058]);c=dark*(1-pup[...,None])+c*pup[...,None];cov=1-smooth((r-.985)/.018);margin=np.exp(-((np.abs(X)-.110)/.021)**2);shade=.060*smooth((Y+.005)/.085)+.044*margin;sc=np.stack([.962-.60*shade,.928-.96*shade-.026*margin,.868-.85*shade-.021*margin],-1);c=c*cov[...,None]+sc*(1-cov[...,None]);gl=(1-smooth((np.hypot((X+.012)/(.0084 if V>=22 else .0048),(Y-(.034 if V>=22 else .030))/(.0092 if V>=22 else .0059))-(.67 if V>=22 else .20))/(.44 if V>=22 else .80)))*(.94 if V>=22 else .62);c=c*(1-gl[...,None])+np.array([.999,.986,.948])*gl[...,None];
 if V>=22:
  reb=(1-smooth(np.hypot((X-.020)/.0038,(Y+.008)/.0025)))*.21;c=c*(1-reb[...,None])+np.array([.73,.80,.85])*reb[...,None]
 return np.clip(c,0,1)

def preparer(f):
 if f.id=='ours':f.base=rgb('905c3e');f.muzzle=rgb('f0d7b4')
 if f.id=='souris':f.base=rgb('a9a0b0');f.muzzle=rgb('ead2cb')
 if f.id=='chat':f.base=rgb('61758d');f.muzzle=rgb('dfccc0')

def sculpter(f):
 lip0=f.lip;ape=f.aperture;off=f.offset;oldc=f.headcolor
 def ouverture(sd,t):
  h,l=ape(sd,t);ease=np.maximum(0,1-t*t);return h-(.0047 if f.animal and f.V>=22 else .0078 if f.animal else .0045)*ease**.67*(1+.12*sd*t),l+(.0065 if f.animal else .0045)*ease**.69
 def lip(t,shape=None):
  x,lin,g,r=lip0(t,shape);coef=(.024 if f.id=='ours' else .012 if f.animal else .008);return f.cx+(x-f.cx)*(1+coef),lin+.0029*t*t-.0018*(1-t*t),g+.0016*r,r
 def sculpt(x,y):
  o=off(x,y);dx=x-f.cx;nx=np.abs(dx)
  if f.id!='ours':return o
  pad=.038*np.exp(-((nx-.097)/.096)**2-((y-.375)/.076)**2);mid=.017*np.exp(-(dx/.13)**2-((y-.418)/.066)**2);phil=.004*np.exp(-(dx/.0085)**2-((y-.380)/.036)**2);cheek=.012*np.exp(-((nx-.277)/.085)**2-((y-.406)/.099)**2);return o+pad+mid+cheek-phil
 def color(P):
  c=oldc(P)
  if f.id!='ours':return c
  x,y,z=P.T;dx=x-f.cx;front=smooth((z-.103)/.23);cx= (dx/(.229+.023*np.maximum(0,-(y-.38)/.09)))**2+((y-.360-.009*np.cos(dx*12))/.13)**2;plaque=(1-smooth((cx-.47)/.98))*front;c=mix(c,np.broadcast_to(rgb('f0d8b8'),c.shape),.75*plaque);cheek=np.exp(-((np.abs(dx)-.274)/.073)**2-((y-.389)/.070)**2)*front;c=mix(c,np.broadcast_to(rgb('c58365'),c.shape),.16*cheek);root=np.exp(-(dx/.0088)**2-((y-.379)/.035)**2)*front;corn=np.exp(-((np.abs(dx)-.145)/.024)**2-((y-.365)/.023)**2)*front;return np.clip(c*(1-.23*root-.072*corn)[:,None],0,1)
 f.aperture=ouverture;f.lip=lip;f.offset=sculpt;f.headcolor=color

def nez(f):
 # La truffe de Bruno est modelée contre le museau. Deux ouvertures obliques sont de vrais retraits du relief,
 # avec narines teintes et aile plus épaisse au-dessus. La surface casse également les reflets en petits îlots.
 cx=f.cx;cy=.430;cz=f.surf(cx,cy)+.013;W,H,D=.074,.050,.037
 def body(x,y,z):
  w=.88+.26*y+.045*np.cos(pi*y);xp=cx+W*x*w;yp=cy+H*y;front=smooth((z-.040)/.67);dx=np.abs(x);s=(y+.13)+.34*(dx-.52);n=np.exp(-((dx-.54)/.172)**2-(s/.145)**2)*front;lip=np.exp(-((dx-.55)/.197)**2-((s-.178)/.095)**2)*front;cleft=np.exp(-(x/.072)**2-((y+.46)/.37)**2)*front;zp=cz+D*z-.0125*n+.0031*lip-.0026*cleft;return np.stack([xp,yp,zp],-1)
 P,F,U=sphere(body,41,83);x=(P[:,0]-cx)/W;y=(P[:,1]-cy)/H;z=(P[:,2]-cz)/D;dx=np.abs(x)/(.88+.26*y+.045*np.cos(pi*y));s=(y+.13)+.34*(dx-.52);n=np.exp(-((dx-.54)/.16)**2-(s/.140)**2)*smooth((z-.09)/.46);C=np.broadcast_to(rgb('563e35'),P.shape).copy()*(.91+.14*(y+1.)/2.)[:,None];C=mix(C,np.broadcast_to(rgb('2d2828'),P.shape),.95*n);f.b.add('Accessoires-HD',f.m['nose'],(P,F,U*2),np.clip(C,0,1))

def matiere(f):
 a=f.b.a
 if f.animal:
  head=a.g['materials'][f.m['head']];head['normalTexture']['scale']=.34 if f.id=='ours' else .45;head.setdefault('extras',{})['RikoGroomDoux']=True
  S=300;yy,xx=np.mgrid[:S,:S]/S;rng=np.random.default_rng(431+zlib.crc32(f.id.encode()));N=29;yv,xv=np.mgrid[:N,:N];seeds=(np.stack([xv,yv],-1).reshape(-1,2)+rng.uniform(.10,.90,(N*N,2)))/N;tree=cKDTree(seeds,boxsize=1.);d,ix=tree.query(np.stack([xx.ravel(),yy.ravel()],1),k=2);cell=(d[:,1]-d[:,0]).reshape(S,S)*N;h=smooth(cell/.34)+.18*gaussian_filter(rng.normal(size=(S,S)),.70,mode='wrap');dy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5;dx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5;norm=normalize(np.stack([-dx,-dy,np.ones_like(h)*.78],-1));im=lambda x: Image.fromarray(np.uint8(np.clip(x,0,1)*255+.5));nr=a.image('Truffe • dessin des îlots du rhinarium',im(norm*.5+.5));rough=.44+.16*(1-smooth(cell/.22))+.045*h;orm=a.image('Truffe • huiles du relief et rugosité',im(np.stack([np.ones_like(h),rough,0*h],-1)),True);m=a.g['materials'][f.m['nose']];m['normalTexture']={'index':nr,'scale':.49};m['pbrMetallicRoughness']['roughnessFactor']=1;m['pbrMetallicRoughness']['metallicRoughnessTexture']={'index':orm};m['extensions']['KHR_materials_clearcoat']['clearcoatFactor']=.11

def finir_sourcils(f):
 # La monture V22 laisse le pli de la paupière visible. Une légère asymétrie remonte le sourcil intérieur sans figer un sourire.
 for (grp,mt),coll in f.b.parts.items():
  if grp!='front' or mt!=f.m['brow']:continue
  for i,(p,F,uv,n,c,J,W,sh) in enumerate(coll):
   side=1 if p[:,0].mean()>f.cx else -1;t=np.clip((p[:,0]-f.cx-side*f.ex)*side/.095,-1,1);p=p.copy();p[:,1]+=.0034+.0040*side*np.exp(-((t+.30)/.67)**2)+.0049*np.maximum(0,-t);c=np.clip(c*np.array([1.13,1.08,1.05]),0,1);coll[i]=(p,F,uv,normals(p,F),c,J,W,sh)
