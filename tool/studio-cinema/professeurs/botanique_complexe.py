"""Nez et joues continus avec la peau du fruit ; couronne de brassica et hyménium de champignon sculptés."""
from geometrie import *
from math import pi
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
def fusion(f):
 if f.animal:return
 gg=lambda x:np.exp(-x*x);hc=f.headcolor;tom=f.id=='tomate';f.mx=.336;veg=f.id
 # Broad subtle orbital recess, continuous shallow cheek; no animal muzzle, appended bulb or round cheek pads.
 def field(x,y):
  xx=x-f.cx;gap=.026 if tom else .033 if veg in ('fraise','citron','brocoli') else .035
  orbit=-(.033 if tom else .030)*gg((np.abs(xx)-f.ex)/.108)*gg((y-f.ey)/.103);cheek=(.0035 if tom else .006)*gg((np.abs(xx)-.246)/.116)*gg((y-.410)/.115)
  bridge=.0067*gg(xx/.050)*gg((y-.474)/.069);tip=gap*gg(xx/.045)*gg((y-.427)/.029);wings=.0073*gg((np.abs(xx)-.035)/.016)*gg((y-.414)/.018);holes=-.0054*gg((np.abs(xx)-.025)/.0068)*gg((y-.414)/.0067);phil=-.0021*gg(xx/.0090)*gg((y-.374)/.028);mouth=-.009*gg(xx/.127)*gg((y-f.mx)/.025);return orbit+cheek+bridge+tip+wings+holes+phil+mouth
 f.offset=field
 def newcol(p):
  col=hc(p);x,y,z=p.T;x=x-f.cx;front=smooth((z-.105)/.15)
  shade=(.30*gg((np.abs(x)-.025)/.0071)*gg((y-.414)/.0065)+.07*gg(x/.039)*gg((y-.402)/.009)+.047*gg((np.abs(x)-.044)/.009)*gg((y-.415)/.015))*front
  warm=.081*gg(x/.052)*gg((y-.429)/.037)*front;col*=1-shade[:,None];col[:,0]=np.minimum(1,col[:,0]+warm*.17);col[:,1]*=1-warm*.45;col[:,2]*=1-warm*.55;return col

 if f.V>=15 and f.id in ('champignon','brocoli'):
  flatcol=newcol;isbroc=f.id=='brocoli'
  def stalkcol(p):
   col=flatcol(p);x,y,z=p.T;th=np.arctan2(x-f.cx,z-f.cz);v=(y-f.cy)/f.ry
   if isbroc:
    line=np.maximum(0,np.cos(9*th+.5*np.sin(v*2)+.32))**5;higher=smooth((v-.14)/.64);col=mix(col,np.broadcast_to(rgb('6d9658'),col.shape),.42*higher);col*=1+.070*line[:,None]*(.2+.8*higher[:,None]);
    if f.V>=18:
     rib=0*v
     for n in range(8):
      ang=n*2*np.pi/8+.30+.13*np.sin(4.4*n)+.16*v*np.sin(n+.1);dv=np.arctan2(np.sin(th-ang),np.cos(th-ang));hi=smooth((v-(.15+.09*np.cos(1.81*n)))/.62);rib+=np.exp(-(dv/(.13+.057*hi))**2)*hi
     col=mix(col,np.broadcast_to(rgb('a6b981'),col.shape),.24*np.clip(rib,0,1))
   else:
    # Cicatrice de voile pigmentée, ni anneau séparé ni bord surélevé.
    scar=np.exp(-((v-(.60+.044*np.cos(6*th+.6)+.016*np.sin(19*th)))/.026)**2)*(.48+.25*np.sin(th*5)+.2*np.sin(th*9+.5));col*=1-.074*scar[:,None]
   return np.clip(col,0,1)
  f.headcolor=stalkcol
 else:f.headcolor=newcol
 def eye(side,x,y):
  dx=x-(f.cx+side*f.ex);dy=y-f.ey;return f.surf(f.cx+side*f.ex,f.ey)-.009-side*dx*.30-dy*.092+.059*np.sqrt(np.maximum(.032,1-(dx/.124)**2-(dy/.149)**2))
 f.eyez=eye
 if tom:
  prev=f.factors
  def fa(v,t):
   rib=.0085*np.cos(5*t+.14+.51*v)*(.12+.88*gg((v-.82)/.32));w=(1+.024*v)*(1+rib+.006*np.sin(t+.72));return w,(1+rib*.81)
  f.factors=fa

def legume_matiere(f,id):
 if f.V>=17:
  from epidermes import matiere
  return matiere(f,id)
 a=f.b.a;rng=np.random.default_rng(8826 if id=='brocoli' else 1935);H=W=384;yy,xx=np.mgrid[:H,:W];n=rng.normal(size=(H,W));g=gaussian_filter(n,1.1,mode='wrap');g=(g-g.mean())/(g.std()+1e-8);p=gaussian_filter(n,(2.75,.65),mode='wrap');p/=p.std();h=(.39*g+.23*n if id=='brocoli' else .23*p+.10*g);dy,dx=np.gradient(h);N=normalize(np.stack([-dx,-dy,np.ones_like(h)],-1));im=lambda v:Image.fromarray(np.uint8(np.clip(v,0,1)*255+.5));nr=a.image('Biologie • '+id+' • microrelief',im(N*.5+.5));rough=np.clip((.76 if id=='brocoli' else .65)+.043*g,.43,.98);rt=a.image('Biologie • '+id+' • rugosité',im(np.stack([np.ones_like(g),rough,0*g],-1)),True);return a.mat('HD • '+('Bourgeons de brassica imbriqués' if id=='brocoli' else 'Cuticule et lamelles de champignon'),rough=1.,normalTex=(nr,.53 if id=='brocoli' else .37),orm=rt,double=True)
def brocoli(f,rng):
 # Entire crown = one continuous triangulated surface. Three scales: branch heads > lobes > flower buds.
 m=legume_matiere(f,'brocoli');lo=f.cy+f.ry-.024;radx=.405;radz=.325;h=.177 if f.V>=12 else .138;cz=.018
 def seeddirs(k,miny):
  y=rng.uniform(miny,.999,k);th=rng.uniform(-pi,pi,k);dd=np.sqrt(1-y*y);return np.stack([np.sin(th)*dd,y,np.cos(th)*dd],1)
 coarse=seeddirs(36,-.43);fine=seeddirs(1280,-.43);tr1=cKDTree(coarse);tr2=cKDTree(fine);sum1=rng.uniform(.012,.036,len(coarse));sum2=rng.uniform(.0028,.0068,len(fine)) if f.V>=12 else rng.uniform(.0038,.0100,len(fine));r1=rng.uniform(.17,.28,len(coarse));r2=rng.uniform(.043,.070,len(fine)) if f.V>=12 else rng.uniform(.028,.057,len(fine));yellow=rng.uniform(0,1,len(fine))
 def field(x,y,z):
  n=np.stack(np.broadcast_arrays(x,y,z),-1);shape=n.shape;ds,ix=tr1.query(n.reshape(-1,3),k=3);di,ii=tr2.query(n.reshape(-1,3),k=3);m1=(sum1[ix]*np.exp(-1.5*(ds/r1[ix])**2)).sum(1).reshape(shape[:-1]);ww=np.exp(-1.49*(di/r2[ii])**2);m2=(sum2[ii]*ww).sum(1).reshape(shape[:-1]);yt=(yellow[ii]*ww).sum(1).reshape(shape[:-1]);th=np.arctan2(x,z);rim=.014*np.sin(7*th+.26)+.011*np.sin(11*th-1.6);en=smooth((y+.62)/.51);X=f.cx+radx*x*(1+rim)+(.97*m1+1.26*m2)*en*x;Y=lo+h*y+.028-.043*(np.sqrt(x*x+z*z))**2+(m1*1.35+m2*1.75)*en;Z=cz+radz*z*(1+rim)+(m1+.95*m2)*en*z;return np.stack([X,Y,Z],-1),m1,m2,yt
 P,F,U=sphere(lambda x,y,z:field(x,y,z)[0],160,254);v=(.5-U[:,1])*pi;th=(U[:,0]*2-1)*pi;arr,m1,m2,yt=field(np.sin(th)*np.cos(v),np.sin(v),np.cos(th)*np.cos(v));q=np.clip(.05+m2*41+m1*3.1+yt*.17,0,.98);base=np.broadcast_to(rgb('365d39'),(len(q),3));tips=np.broadcast_to(rgb('739143'),base.shape);C=mix(base,tips,q);broad=.030*np.sin(th*4+v*5)*np.cos(v*3.7);C*=1+broad[:,None];f.b.add('Accessoires-HD',m,(P,F,U*[11,6]),np.clip(C,0,1))
 # Exposed, bifurcating stalk tissue below the crown, pale inside and dark toward the flower buds.
 for k in range(13):
  th=k*2*pi/13+rng.uniform(-.13,.13)
  if f.V>=12 and np.cos(th)>.33:continue # no severed twigs hanging over the forehead; frontal stalk lives inside the torso
  dir=np.array([np.sin(th),0,np.cos(th)]);ee=np.array([np.cos(th),0,-np.sin(th)]);p=np.array([f.cx,.705,cz])+dir*rng.uniform(.17,.218);end=np.array([f.cx,lo-.009,cz])+dir*rng.uniform(.292,.355);t=np.linspace(0,1,25);q=p+(end-p)*t[:,None]+dir[None]*.026*np.sin(t*pi)[:,None];r=.031-.013*t;f.b.add('Accessoires-HD',f.m['leaf'],tube(q,r,r*.79,10),rgb('6e9758')*rng.uniform(.91,1.06))
  for sg in (-1,1):
   p=q[13];end=q[-1]+ee*sg*.043+np.array([0,.021,0]);t=np.linspace(0,1,13);r=.012-.005*t;f.b.add('Accessoires-HD',f.m['leaf'],tube(p+(end-p)*t[:,None],r,r*.75,7),rgb('81a568'))
def champignon(f,rng):
 m=legume_matiere(f,'champignon');top=f.cy+f.ry;Y=top-.081
 def brim(t):return 1+.040*np.cos(3*t+.57)+.019*np.sin(5*t+.23)+.011*np.sin(10*t)
 def fo(t):return .014*np.sin(3*t-.7)+.008*np.sin(8*t+.51)
 def get(a,b,c):
  th=np.arctan2(a,c);rr=np.sqrt(a*a+c*c);side=brim(th);roll=(1+.021*np.exp(-((b-.075)/.14)**2)-.078*np.exp(-((b+.36)/.19)**2)) if f.V>=14 else 1;xx=f.cx+.499*a*side*roll;zz=f.cz+.404*c*side*roll;upper=(.252 if f.V>=15 else .223 if f.V>=14 else .175)*np.maximum(b,0)**.88;under=(-.083 if f.V>=14 else -.040)*np.maximum(-b,0)**.76;yy=Y+upper+under+fo(th)*rr**2+.009*np.cos(th*2+1.1)*np.maximum(0,b)*rr-.014*np.exp(-((xx-f.cx+.015)/.119)**2-((zz-f.cz)/.113)**2)*smooth(b/.50);
  if f.V>=15:
   # Marge involutée : le bord retombe sous la naissance du pied, puis se retourne vers les lames.
   yy-=.066*rr**3.25+.009*np.sin(th*4+.52)*rr**3;xx+=.010*b*rr*rr;zz+=.006*np.sin(th*2+.49)*rr**2
  return np.stack([xx,yy,zz],-1)
 P,F,U=sphere(get,103 if f.V>=14 else 87,177 if f.V>=14 else 162);v=(.5-U[:,1])*pi;ny=np.sin(v);th=(2*U[:,0]-1)*pi;tone=np.broadcast_to(rgb('aa8059'),(len(P),3)).copy();d=.075*np.sin(th*3-v*6)*np.cos(v*8)+.035*np.sin(th*13+v*7);tone*=1+d[:,None];under=1-smooth((ny+.03)/.146);tone=mix(tone,np.broadcast_to(rgb('dfc9ad'),tone.shape),under);f.b.add('Accessoires-HD',m,(P,F,U*[8,4]),tone)
 gmat=f.b.a.mat('HD • Hyménium mat de Champi',rough=.89,double=True) if f.V>=14 else m
 for j in range(83):
  th=2*pi*j/83+rng.uniform(-.011,.011);start=.35+rng.uniform(-.045,.047) if j%3!=1 else rng.uniform(.62,.75);t=np.linspace(0,1,24);K,T=np.meshgrid(np.linspace(-1,1,5 if f.V>=14 else 4),t);l=start+(1.-start)*T*.986+.001;tt=th+.015*np.sin(T*pi)*(1+.2*np.sin(th*5))+.0033*K*(.52+.48*np.sin(T*pi));ss=np.sin(tt);cc=np.cos(tt);bb=-np.sqrt(np.clip(1.-l*l,0,1));Q=get(l*ss,bb,l*cc);depth=(.008+.015*np.sin(pi*T)**.46)*(1-np.abs(K))*(.48+.52*T)*(1-.69*T**8);Q[...,1]-=depth+.0010;col=np.broadcast_to(rgb('c5a581'),Q.shape).copy()*(1+.11*np.abs(K)[...,None]);
  if f.V>=14:col=(rgb('997571')[None,None]*(1-T[...,None]) + rgb('cbb499')[None,None]*T[...,None])*(.91+.14*np.abs(K)[...,None]);
  f.b.add('Accessoires-HD',gmat,(Q.reshape(-1,3),grid(*K.shape),np.stack([(K+1)/2,T],-1).reshape(-1,2)),np.clip(col.reshape(-1,3),0,1))

def silhouette_complexe(f):
 """La tige est le visage, pas une tête humaine sur laquelle on a posé une coiffure."""
 from scipy.interpolate import PchipInterpolator
 typ=f.id
 if typ in ['brocoli','champignon']:
  broc=typ=='brocoli';f.rx=(.393 if f.V>=15 else .432) if broc else .391;f.rz=.333 if broc else .316;f.ry=.425 if broc else .406;f.ex=.158 if broc else .150;f.sx=.107 if broc else .101
  v=np.array([-1.,-.956,-.84,-.64,-.42,-.19,.08,.33,.58,.76,.9,.962,1.]);w=(np.array([0,.34,.51,.66,.76,.83,.88,.93,.87,.69,.48,.28,0]) if f.V>=14 else np.array([0,.27,.42,.51,.58,.66,.757,.906,.998,1.00,.84,.64,0])) if broc else np.array([0,.35,.60,.77,.83,.827,.839,.81,.76,.72,.68,.59,0]);
  if f.V>=15:
   w=np.array([0,.31,.48,.62,.72,.81,.875,.89,.86,.92,.93,.74,0]) if broc else np.array([0,.35,.60,.77,.83,.827,.839,.81,.775,.855,.94,.81,0])
  fn=PchipInterpolator(v,w)
  def profile(y,t):
   y=np.asarray(y);rad=fn(np.clip(y,-1,1));rad=np.where(y<-.956,w[1]*np.sqrt(np.clip((y+1)/.044,0,1)),rad);rad=np.where(y>.962,w[-2]*np.sqrt(np.clip((1-y)/.038,0,1)),rad);r=rad/np.sqrt(np.maximum(.000002,1-y*y));grain=(.017 if broc else .009)*np.cos((7 if broc else 6)*t+.18*y)*(.36+.64*smooth((y-.06)/.7));
   if broc and f.V>=17:
    # The anterior branch roots now grow FROM the continuous skin/morph surface; no perched geometry at the forehead.
    rib=0*t;fork=0*t
    for n in range(8):
     angle=n*2*np.pi/8+.30+.13*np.sin(4.4*n)+.16*y*np.sin(n+.1);d=np.arctan2(np.sin(t-angle),np.cos(t-angle));V=smooth((y-(.15+.09*np.cos(1.81*n)))/.62);rib+=np.exp(-(d/(.215+.060*V))**2)*V
     for side in (-1,1):fork+=np.exp(-((d-side*.18*smooth((y-.63)/.32))/.092)**2)*smooth((y-.56)/.36)
    grain+=(.168 if f.V>=18 else .091)*rib+(.074 if f.V>=18 else .034)*fork
   return r*(1+grain+.017*np.sin(t+.5)),r*(1+(.88 if broc and f.V>=17 else .48)*grain)
  f.factors=profile
 elif typ=='aubergine':
  f.rx=.440;f.ry=.491;f.base=rgb('5f356c');f.muzzle=rgb('97648c');old=f.factors
  def ext(v,t):
   a,b=old(v,t);return a*(1+.041*np.sin(t+.19)*(.35+.65*v)),b
  f.factors=ext
 elif typ=='citrouille':
  def courge(v,t):
   te=t+.031*np.sin(3*t)+.035*v*np.sin(t+.6);c=np.cos(9*te+.20);l=1+.047*c-.027*((1-c)*.5)**3;return l*(1+.025*v),l*.972
  f.factors=courge
