"""Atlas macro+micro en coordonnées de la sculpture : circulation du poil ou épiderme propre à l'espèce.
Les cartes de relief et de rugosité sont des textures PNG standard ; aucune texture tierce ni shader propriétaire.
"""
from raffiner import *
import zlib
from scipy.ndimage import gaussian_filter,map_coordinates
COATS={'carotte':'1f3f7a','souris':'8e4fb0','ours':'c0392b','loup':'6b4fb0','faon':'3f7d3a','ecureuil':'ae5933','herisson':'205769','castor':'dc9b26','raton':'31998f','chat':'d07c31','blaireau':'445e75','marmotte':'aa536b','mouton':'486494','fraise':'3f7d3a','citron':'6b4fb0','myrtille':'863b69','tomate':'e0a11b','citrouille':'4a3a78','pomme':'b8336a','aubergine':'0e8f96','orange':'2864b7','poire':'a0522d','brocoli':'1f4e9c','petitpois':'d9527c','champignon':'8a5a34'}
def tex_of(a,im,name,j=False):return a.image(name,Image.fromarray(np.uint8(np.clip(im,0,1)*255+.5)),j)
def tri_wave(a):return np.arctan2(np.sin(a),np.cos(a))
def full_atlas(f,a):
 rng=np.random.default_rng(zlib.crc32(f.id.encode())+237);W=1536;H=768;Y,X=np.mgrid[:H,:W].astype('f4');u=X/(W-1);v=Y/(H-1);lat=(.5-v)*np.pi;lon=(2*u-1)*np.pi;ny=np.sin(lat);nx=np.sin(lon)*np.cos(lat);nz=np.cos(lon)*np.cos(lat);x=f.cx+f.rx*nx;y=f.cy+f.ry*ny;z=f.cz+f.rz*nz
 def noise(sig):
  p=gaussian_filter(rng.normal(size=(H,W)).astype('f4'),sig,mode='wrap');return np.clip(p/max(.0001,p.std()),-2.7,2.7)
 fine=noise(.65);mid=noise(2.4);broad=noise(18);big=noise(41.);mask=np.ones((H,W),'f4');col=np.ones((H,W,3),'f4')*.960;rough=.60+mid*.025;hh=.28*fine+.18*mid
 if f.animal:
  # Advection des fibres entre le front, les pommettes et les flancs : rien de périodique ni d'aplat à l'échelle du visage.
  vol=rng.normal(size=(H,W)).astype('f4');fib=gaussian_filter(vol,(5.6,.59),mode='wrap');fib/=fib.std();fib2=gaussian_filter(vol,(10.2,1.3),mode='wrap');fib2/=fib2.std();warp=10*np.sin(6.7*lat+1.6*np.cos(2.9*lon)+.9*np.sin(lat*13))+.91*np.sin(ny*13.+lon*18)+4.2*np.sin(5.4*lon-3*lat);coords=np.stack([Y,X+warp]);hair=map_coordinates(fib,coords,order=1,mode='wrap');under=map_coordinates(fib2,coords,order=1,mode='wrap');d=.042*hair+.035*under+.022*mid+.033*broad+.020*big;col[:]=(.919+d)[...,None];col[...,0]+=.009*np.clip(under,0,2);col[...,2]-=.009*np.clip(broad,0,2);hh=.75*hair+.39*under+.16*fine;rough=.79+np.clip(d,-.12,.10)*.39;ns=.62
 else:
  typ=f.typ;d=.010*mid+.016*broad+.012*big
  if typ=='racine':
   groove=np.zeros_like(Y);edge=np.zeros_like(Y)
   for i in range(89):
    th=rng.uniform(-np.pi,np.pi);cy=rng.uniform(.110,.915);wd=rng.uniform(.12,.48);wid=rng.uniform(.0018,.0049);dy=rng.uniform(-.015,.014);dx=tri_wave(lon-th);curve=cy+dy*dx+.004*np.sin(dx*12+i*.54)+.0018*np.sin(dx*41+i);vis=np.exp(-np.power(dx/wd,6));hit=np.exp(-((y-curve)/wid)**2)*vis;lit=np.exp(-((y-curve-wid*1.6)/(wid*.85))**2)*vis;groove=np.maximum(groove,hit*rng.uniform(.4,1.));edge=np.maximum(edge,lit)
   protect=1.-.57*np.exp(-((np.abs(x-f.cx)-f.ex)/.129)**2-((y-f.ey)/.103)**2)*smooth((nz-.15)/.55);groove*=protect;edge*=protect;col[...,0]=.965+d-.11*groove+.020*edge;col[...,1]=.954+d-.23*groove+.034*edge;col[...,2]=.930+d-.30*groove+.035*edge;hh=.18*fine+.17*mid-1.42*groove+.56*edge;rough=.60+.067*groove+.043*mid;ns=.89
   if f.V>=5:
    # Imperfections courtes, dégradées : garder la lecture de la carotte sans lui dessiner des rides de visage.
    trim=np.clip(.54+.28*np.sin(lon*23+lat*31)+.17*np.sin(lon*34-lat*9),.17,.92);groove*=trim;edge*=trim;col[...,0]=.921+d-.059*groove+.012*edge;col[...,1]=.900+d-.132*groove+.020*edge;col[...,2]=.87+d-.182*groove+.017*edge;hh=.16*fine+.15*mid-.91*groove+.35*edge;rough=.60+.048*groove+.035*mid;ns=.80
  elif typ=='akene':
   col[:]=(.976+d)[...,None];col[...,1]-=.011+.014*np.clip(big,0,2);rough=.43+.040*mid+.026*broad;hh=.33*fine+.23*mid;ns=.86
   if hasattr(f,'seedD'):
    for sd,sr in zip(f.seedD,f.seedRad):
     px=(np.arctan2(sd[0],sd[2])/(2*pi)+.5)*(W-1);py=(.5-np.arcsin(sd[1])/pi)*(H-1);rX=(sr/.41)*W/(2*pi*max(.35,np.sqrt(1.-sd[1]*sd[1])));rY=(sr/.41)*H/pi;lx=np.arange(int(px-3*rX),int(px+3*rX)+1);ly=np.arange(max(0,int(py-3*rY)),min(H,int(py+3*rY)+1));dx=(lx[None,:]-px)/rX;dy=(ly[:,None]-py)/(rY*1.27);rr=np.hypot(dx,dy);hole=np.exp(-(rr/1.10)**2);fr=np.exp(-((rr-1.27)/.32)**2);sl=np.ix_(ly,lx%W);col[sl]*=(1.-.118*hole+.026*fr)[...,None];hh[sl]+=-1.24*hole+.61*fr;rough[sl]+=.06*hole
   if f.V>=7:
    rough+=.135+.016*mid;hh*=.66;col[...,0]*=.971;col[...,1]*=.933;col[...,2]*=.949;ns=.71
  elif typ=='chapeau' and f.V>=14:
   fib=gaussian_filter(rng.normal(size=(H,W)).astype('f4'),(14.8,.85),mode='wrap');fib/=fib.std();fiber=np.clip(fib,-2.5,2.5);col[:]=(.973+.008*mid+.012*broad-.011*np.maximum(fiber,0))[...,None];col[...,1]-=.008*np.maximum(fiber,0);col[...,2]-=.014*np.maximum(fiber,0);hh=.092*fiber+.037*mid;rough=.68+.024*broad;ns=.34
  elif f.id=='tomate' and f.V>=14:
   blush=np.clip(.5+.28*np.sin(lon*2+lat*3)+.19*big,0,1);col[...,0]=.981+.012*broad;col[...,1]=.941+.021*big-.023*blush;col[...,2]=.933+.022*big-.010*blush;rough=.46+.034*broad+.014*mid;hh=.057*fine+.055*mid+.044*broad;ns=.32
  elif typ=='floret' and f.V>=11:
   stalk=gaussian_filter(rng.normal(size=(H,W)).astype('f4'),(7.7,.73),mode='wrap');stalk/=stalk.std();ridge=np.sin(lon*23+.69*np.sin(lat*5+lon*3)+.21*stalk)*.5+.5;col[:]=(.937+d+.023*stalk+.021*ridge)[...,None];col[...,1]+=.011*ridge;hh=.32*stalk+.13*fine+.27*ridge;rough=.71+.038*stalk;ns=.57
  elif typ=='agrume':
   spots=np.zeros((H,W),'f4');ii=(rng.integers(0,H,25000),rng.integers(0,W,25000));np.add.at(spots,ii,rng.uniform(.65,1.52,25000));narrow=gaussian_filter(spots,1.35,mode='wrap');wide=gaussian_filter(spots,2.7,mode='wrap');oil=np.clip((narrow-wide*.55)*10,0,1.4);rim=np.clip((wide*1.58-narrow)*9,0,1);col[:]=(.974+d-.046*oil+.011*rim)[...,None];col[...,1]-=.012*np.clip(big,0,2);hh=.22*fine+.18*mid-1.25*oil+.72*rim;rough=.47+.078*oil-.032*rim+.02*broad;ns=.83
  elif typ in ['poire','cire'] and f.id in ['poire','pomme']:
   s=np.zeros((H,W),'f4');ii=(rng.integers(0,H,4300),rng.integers(0,W,4300));np.add.at(s,ii,rng.uniform(.47,1.12,4300));pore=np.clip(gaussian_filter(s,.82,mode='wrap')*4.8,0,1);col[:]=(.974+d)[...,None];col-=pore[...,None]*np.array([.094,.151,.216]);hh=.12*fine+.11*mid-.55*pore;rough=(.39 if f.id=='pomme' else .61)+.085*pore+.025*broad;ns=.84
  elif typ=='courge':
   ribs=np.power(np.maximum(0,(np.cos(10*lon+.16*np.sin(lat*3))+.29)/1.29),3);col[:]=(.98+d-.055*ribs)[...,None];col[...,1]-=.039*ribs;hh=.23*fine+.18*mid-.65*ribs;rough=.54+.05*ribs+.025*broad;ns=.82
  elif typ=='pruine':
   bloom=np.clip(.54+.23*big+.11*broad,0,1);col[...,0]=.86+d+.09*bloom;col[...,1]=.89+d+.10*bloom;col[...,2]=.95+d+.045*bloom;hh=.22*fine+.12*mid;rough=.54+.21*bloom+.018*mid;ns=.67
  elif typ=='cire':
   col[:]=(.954+d)[...,None];col[...,0]-=.014*np.clip(broad,0,2);hh=.18*fine+.115*mid+.055*broad;rough=.33+.036*broad+.018*mid;ns=.65
  else:
   col[:]=(.959+d)[...,None];hh=.35*fine+.26*mid;rough=.63+.035*mid+.028*broad;ns=.72
 dy,dx=np.gradient(hh);q=np.stack([-dx*ns*1.45,-dy*ns*1.45,np.ones_like(hh)],-1);q/=np.linalg.norm(q,axis=2,keepdims=True);nr=tex_of(a,q*.5+.5,'Sculpt HD • '+f.id+' • relief continu');ct=tex_of(a,col,'Sculpt HD • '+f.id+' • pigment de surface',True);orm=tex_of(a,np.stack([np.ones_like(rough),np.clip(rough,.13,.96),np.zeros_like(rough)],-1),'Sculpt HD • '+f.id+' • micro rugosité',True);m=a.g['materials'][f.m['head']];pm=m['pbrMetallicRoughness'];pm['baseColorTexture']={'index':ct,'texCoord':1};pm['metallicRoughnessTexture']={'index':orm,'texCoord':1};m['normalTexture']={'index':nr,'texCoord':1,'scale':.73 if f.animal else .84};m.setdefault('extras',{})['RikoSurfaceEntiere']=True

def vraie_capuche(f,src):
 # Tailor a real near-neck collar over the former scan's jagged collar opening. Body/embroidered subject below retained.
 a=f.b.a;im=atlas_hoodie(str(src));orig=a.g['meshes'][0]['primitives'][0];at=orig['attributes'];p=a.ac(at['POSITION']);u=a.ac(at['TEXCOORD_0']);sel=(p[:,1]>-.18)&(p[:,1]<-.015)&(np.abs(p[:,0])>.17)&(np.abs(p[:,0])<.31);uv=u[sel];S=im[(uv[:,1]%1*(im.shape[0]-1)).astype(int),(uv[:,0]%1*(im.shape[1]-1)).astype(int)].astype(float)/255;ma=S.max(1);mi=S.min(1);s=S[((ma-mi)/np.maximum(.01,ma)>.26)&(ma>.17)&(ma<.85)];base=np.median(s,axis=0) if len(s)>7 else rgb(COATS[f.id]);m=f.b.a.mat('HD • Capuche en jersey de coton',rough=.79,normalTex=(a.g['materials'][f.m['nose']]['normalTexture']['index'],.22),double=True);K,T=np.meshgrid(np.linspace(0,1,16),np.linspace(-pi,pi,101),indexing='ij');cr=np.cos(T);sn=np.sin(T);rx=.109+(.158 if f.V>=5 else .125)*K;rz=.101+(.143 if f.V>=5 else .128)*K;X=f.cx+rx*sn;Z=-.009+rz*cr;front=smooth((cr-.15)/.82);vcut=np.exp(-(sn/.43)**2)*front;shape=.05*(1-front)+.015*np.cos(T*2+.6);Y=.146+.035*(1-K)+.005*np.cos(T*4+K*2)*np.sin(pi*K)+shape-.071*vcut*(.4+.6*K)-.047*K;Y+=.018*np.sin(pi*K)*(.45+.55*(1-front))-.007*np.exp(-((K-.68)/.17)**2);P=np.stack([X,Y,Z],-1);D=.82+.17*K+.072*np.sin(pi*K*2+.47*sn);CC=base*D[...,None];U=np.stack([(T+pi)/(2*pi)*6,K*2],-1);J=np.zeros((X.size,4),'u1');J[:,0]=2;J[:,1]=4;W=np.zeros_like(J,'f4');W[:,0]=.79+.15*K.ravel();W[:,1]=1-W[:,0];f.b.add('Accessoires-HD',m,(P.reshape(-1,3),grid(*X.shape,rev=f.V>=5),U.reshape(-1,2)),np.clip(CC.reshape(-1,3),0,1),node=(J,W));
 # Rolled edge and broken-up topstitch, weighted to the garment, never the head.
 for kk,ra,shade in [(0,.0063,.72),(-1,.0055,.87)]:
  ed=P[kk]+[0,.001,0];geo=tube(ed,ra,ra*.74,8);jg=np.tile([2,4,0,0],(len(geo[0]),1)).astype('u1');wg=np.tile([.87,.13,0,0],(len(geo[0]),1)).astype('f4');f.b.add('Accessoires-HD',m,geo,base*shade,node=(jg,wg))

def feuillage_carotte(f,rng):
 # Six pédicelles subdivisés et 48 folioles : la carotte ne ressemble plus à un poireau ou à un ananas.
 root=np.array([f.cx,f.cy+f.ry-.021,.011]);m=f.m['leaf'];b=f.b
 for i in range(9 if f.V>=7 else 6):
  a=2*pi*i/(9 if f.V>=7 else 6)+.22+rng.uniform(-.12,.12);D=np.array([np.cos(a),0,np.sin(a)]);L=np.array([-np.sin(a),0,np.cos(a)]);Up=np.array([0.,1.,0.]);span=rng.uniform(.135,.208);rise=rng.uniform(.195,.292)*(1 if f.V<7 or i%3 else .69);t=np.linspace(0,1,25);path=root+D[None]*span*(t[:,None]**1.15)+Up[None]*(rise*np.sin(t*pi*.60))[:,None]+L[None]*(.019*np.sin(t*pi))[:,None];ra=.0068*(1-t)**.70+.0009;b.add('Accessoires-HD',m,tube(path,ra,ra,8),rgb('668449'))
  base=rgb('5f823f')*rng.uniform(.91,1.10)
  for j,st in enumerate([.33,.51,.68,.83]):
   for sign in (-1,1):
    start=int((st+(.014 if sign>0 else -.014))*24);org=path[start];u=np.linspace(.002,.995,13);k=np.linspace(-1,1,9);K,T=np.meshgrid(k,u);reach=(.091-.047*st)*rng.uniform(.9,1.13);wide=(.025-.011*st)*(1.25 if f.V>=7 else 1);axis=normalize(D*.40+L*sign*.61+Up*(.32+.14*st));side=normalize(np.cross(axis,normalize(D*.35+Up*.93)));wave=1+.205*np.sin(7*pi*T+.38);W=wide*np.sin(T*pi)**.65*wave;Q=org+axis[None,None]*reach*T[...,None]+side[None,None]*(K*W)[...,None]+Up[None,None]*(.006*np.sin(T*pi)*(1-K*K)-.010*T*T)[...,None];C=np.broadcast_to(base,Q.shape).copy()*(.90+.13*T[...,None]+.085*(1-np.abs(K))[...,None]);U=np.stack([(K+1)*.5,T],-1);b.add('Accessoires-HD',m,(Q.reshape(-1,3),grid(*K.shape),U.reshape(-1,2)),np.clip(C.reshape(-1,3),0,1));vein=Q[:,4]+Up*.0007;rr=.00165*(1-u)+.00018;b.add('Accessoires-HD',m,tube(vein,rr,rr*.72,5),base*1.10)
  # Terminal leaflet with the slightly serrated edge of carrot greens.
  blade(f,path[-6],a,span*.48,.023,.052,.025,base,rng,leafshape=2)
