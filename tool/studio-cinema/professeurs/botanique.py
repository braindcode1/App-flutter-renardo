"""Études botaniques du proviseur et de la prof de cuisine : racine, réceptacle, loges et véritables sépales."""
from geometrie import *
from scipy.interpolate import PchipInterpolator
from math import pi

def caractere(f):
 if f.id not in ['carotte','fraise']:return
 carrot=f.id=='carotte';f.cy=.520 if carrot else .508;f.ry=.478 if carrot else .447;f.rx=.463 if carrot else .467;f.rz=.348 if carrot else .350
 f.base=rgb('df711f' if carrot else 'c62a35');f.muzzle=rgb('f08a32' if carrot else 'e64d4b')
 # Sections directrices : une pointe non sphérique, deux épaules distinctes, un sommet arrondi.
 v=np.array([-1.,-.975,-.91,-.80,-.65,-.48,-.30,-.10,.14,.38,.59,.77,.89,.967,1.])
 width=np.array([0,.034,.099,.23,.38,.55,.72,.88,.979,1,.985,.893,.737,.446,0]) if carrot else np.array([0,.054,.14,.275,.438,.611,.786,.925,1.002,1.026,.971,.865,.718,.469,0])
 # Near the poles a smooth square-root cap; middle smoothly follows the observed longitudinal profile.
 fn=PchipInterpolator(v,width)
 def factors(v,theta):
  v=np.asarray(v);rad=fn(np.clip(v,-1,1));hi=v>.967;lo=v<-.975;rad=np.where(hi,width[-2]*np.sqrt(np.clip((1-v)/.033,0,1)),rad);rad=np.where(lo,width[1]*np.sqrt(np.clip((v+1)/.025,0,1)),rad);wf=rad/np.sqrt(np.maximum(.000002,1-v*v))
  asym=(.022 if carrot else .047)*np.sin(theta+(.18 if carrot else .76))*(.5+.5*np.cos(v*2.7));lobe=(.007 if carrot else .024)*np.sin((7 if carrot else 5)*theta+.35+v*.80)*(1-.38*v*v)
  deep=.94+.059*v if carrot else .973+.026*v
  return wf*(1+asym+lobe),wf*deep*(1+.36*lobe)
 f.factors=factors
 if not carrot:
  pre=f.geo
  def heart(x,y,z):
   p=pre(x,y,z);xx=p[...,0]-f.cx;zz=p[...,2]-f.cz;lift=smooth((y-.62)/.33);dep=.064*np.exp(-(xx/.119)**2-(zz/.15)**2);hump=.025*np.exp(-((np.abs(xx)-.177)/.106)**2-(zz/.19)**2);p[...,1]+=lift*(hump-dep+.019*np.sin(xx*7+.16));return p
  f.geo=heart

def normal(f,v):
 v=normalize(v);e=np.cross(v,np.array([0.,1.,0.]))
 if np.linalg.norm(e)<.001:e=np.array([1.,0.,0.])
 e=normalize(e);h=normalize(np.cross(v,e));A=normalize(v+e*.003);B=normalize(v-e*.003);C=normalize(v+h*.003);D=normalize(v-h*.003);geo=getattr(f,'geo_base',f.geo);a=geo(*A)-geo(*B);b=geo(*C)-geo(*D);n=normalize(np.cross(a,b));return n if n@v>=0 else -n

def vrais_akenes(f):
 for i,(d,r) in enumerate(zip(f.seedD,f.seedRad)):
  n=normal(f,d);p=f.geo(*d);dv=np.array([0.,1.,0.]);vv=normalize(dv-n*(n@dv));u=normalize(np.cross(vv,n));tilt=.20*np.sin(i*2.37);b=normalize(vv+u*tilt);a=normalize(np.cross(b,n))
  # Recessed at one end, proud but never detached at the tapered end of the achene.
  g=sphere(lambda x,y,z:p+(x*r*(.71+.105*y))[...,None]*a+(y*r*1.35)[...,None]*b+(.0027+.0046*z+.0019*y)[...,None]*n,12,22)
  px=g[0];rel=(px-p);Y=rel@b/(r*1.35);X=rel@a/(r*.71);nut=(rgb(('dfb361','d8aa59','dac075','c69455','cfac69','cb9555')[i%6])*(.94+.08*np.sin(i*2.27)) if f.V>=21 else rgb('e3b454')*(.95+.065*np.sin(i*2.27)));C=np.broadcast_to(nut,(len(px),3)).copy()*(1+.095*Y[:,None]);groove=np.exp(-((X-.18)/.21)**2-((Y+.02)/.77)**2);C*=1-.15*groove[:,None];f.b.add('Accessoires-HD',f.m['seed'],g,np.clip(C,0,1))

def calice(f,rng):
 if f.V>=21 and f.id=='fraise':
  from croissance_organique import port_fraise
  return port_fraise(f,rng)
 from silhouettes import lock
 green=rgb({'fraise':'447632','tomate':'4d7835','aubergine':'476d40'}[f.id]);nn={'fraise':8,'tomate':6,'aubergine':5}[f.id];m=f.m['leaf'];U=np.array([0.,1.,0.]);origin=f.geo(0,1,0);base=origin+.002*U
 for j in range(nn):
  theta=2*pi*j/nn+.19+rng.uniform(-.10,.10);end=rng.uniform(.49,.76) if f.id=='fraise' else rng.uniform(.53,.83);spread=rng.uniform(.25,.37) if f.id=='fraise' else rng.uniform(.23,.36);curl=rng.uniform(.009,.028) if f.id=='fraise' else rng.uniform(.005,.021);
  if f.V>=12 and f.id=='tomate':end=rng.uniform(.72,1.08);spread=rng.uniform(.115,.198);curl=rng.uniform(.019,.059)
  if f.V>=12 and f.id=='fraise':end*=rng.uniform(.90,1.15);spread*=rng.uniform(.78,1.03);curl*=rng.uniform(1.13,1.83)
  loop=np.linspace(0,1,28);wide=np.linspace(-1,1,15);K,T=np.meshgrid(wide,loop);angle=np.minimum(1.42,.030+end*T);th=theta+spread*K*np.sin(pi*T)**.64*(1+.105*np.sin(9*pi*T+.4))+.105*np.sin(T*pi)*np.sin(j*3.1)
  vx=np.sin(angle)*np.sin(th);vy=np.cos(angle);vz=np.sin(angle)*np.cos(th);P=f.geo(vx,vy,vz);D=np.stack([vx,vy,vz],-1);roll=.005+.005*np.sin(T*pi)*(1-K*K)+curl*T**6+.0032*K*K*np.sin(T*pi);
  if f.V>=12:roll+=.0058*K*np.sin(pi*T+.3*j)*T+.0035*np.sin(6*pi*T+.6*j)*K*K*np.sin(pi*T)
  P+=D*roll[...,None];F=grid(*K.shape);n=normals(P.reshape(-1,3),F).reshape(P.shape);F=F[:,::-1] if np.sum(n*D)<0 else F;C=np.broadcast_to(green*rng.uniform(.85,1.12),P.shape).copy()*(.81+.16*T[...,None]+.13*(1-K*K)[...,None]);C+=np.maximum(0,(np.abs(K)-.67))[...,None]*rgb('2c3311')*.33;geo=(P.reshape(-1,3),F,np.stack([(K+1)*.5,T],-1).reshape(-1,2));f.b.add('Accessoires-HD',m,geo,np.clip(C.reshape(-1,3),0,1));mid=P[:,7]+D[:,7]*.0017;ra=.00035+.0024*(1-loop)**.60;f.b.add('Accessoires-HD',m,tube(mid,ra,ra*.62,6),green*1.11)
  for sg in (-1,1):
   for j0 in (8,13,18):
    jx=np.arange(6);y=j0+jx;x=7+sg*jx;q=P[y,x]+D[y,x]*.0013;rr=np.linspace(.0009,.0002,len(q));f.b.add('Accessoires-HD',m,tube(q,rr,rr*.6,5),green*1.10)
 s=np.linspace(0,1,18);p=base+np.stack([(.055 if f.V>=12 and f.id=='tomate' else .032)*s*s,(.082 if f.V>=12 and f.id=='tomate' else .042)*s-.011*s*s,-.022*s],axis=1);r=(.0123 if f.V>=12 and f.id=='tomate' else .0090)*(1-.41*s);f.b.add('Accessoires-HD',m,tube(p,r,r*.79,10),green*.81)

def radicelles(f):
 rng=np.random.default_rng(814);m=f.m['hair']
 for side in (-1,1):
  for j in range(6):
   y=rng.uniform(-.82,-.12);t=side*rng.uniform(.84,1.97);d=np.array([np.sin(t)*np.sqrt(1-y*y),y,np.cos(t)*np.sqrt(1-y*y)]);p=f.geo(*d);n=normal(f,d);u=np.linspace(0,1,12);v=rng.uniform(.010,.026);q=p+n[None]*v*u[:,None]+np.stack([side*.011*u*u,-v*(.65*u+u*u),-.003*np.sin(pi*u)],1);r=rng.uniform(.0008,.00135)*(1-u)**.68+.00010;f.b.add('Accessoires-HD',m,tube(q,r,r*.72,6),rgb('c1813a')*rng.uniform(.83,1.05))

def autres_especes(f):
 id=f.id
 if f.animal or id in ('fraise','carotte'):return
 fac=f.factors;G=lambda x:np.exp(-x*x)
 if id=='citron':f.rx=.511;f.ry=.385;f.rz=.332;f.base=rgb('e9bc24');f.muzzle=rgb('f2ce46')
 if id=='aubergine':f.rx=.453;f.ry=.482;f.rz=.344;f.base=rgb('674071');f.muzzle=rgb('97618f')
 if id=='poire':f.rx=.454;f.ry=.465;f.rz=.344
 if id=='citrouille':f.rx=.495;f.ry=.376;f.rz=.375
 if id=='pomme':f.rx=.477;f.ry=.396;f.rz=.363
 if id=='tomate':f.rx=.486;f.ry=.389;f.rz=.36;f.base=rgb('ca3930' if f.V>=12 else 'bc3d29');f.muzzle=rgb('e7684b' if f.V>=12 else 'e46446')
 if id=='brocoli':f.rx=.412;f.ry=.412;f.base=rgb('81a255');f.muzzle=rgb('a4bf73')
 if id=='petitpois':f.base=rgb('78a834');f.muzzle=rgb('9dc356')
 def factors(v,t):
  w,d=fac(v,t)
  if id in ['poire','aubergine']:
   w=(1-(.375 if id=='poire' else .337)*v-.041*np.exp(-((v-.43)/.23)**2))*(1+.022*np.sin(3*t+.47)*(1-v*v));d=1-.23*v
  if id=='citrouille':
   fold=(1+.066*np.cos(10*t+.37+.17*v)+.012*np.cos(20*t+.74))*(1+.025*v);w=fold;d=fold*.975
  if id in ['pomme','tomate']:
   n=5 if id=='pomme' else 6;ridge=1+(.029 if id=='pomme' else .052)*np.cos(n*t+.12+.4*v)*(.4+.6*v*v);w=(1+(.075 if id=='pomme' else .035)*v)*ridge;d=1.+.82*(w-1)
  if id=='brocoli':w=1+.205*v;d=1+.15*v
  return w,d
 f.factors=factors;old=f.geo
 def geo(x,y,z):
  p=old(x,y,z);xx=p[...,0]-f.cx;zz=p[...,2]-f.cz;y=np.asarray(y)
  if id=='citron':
   flank=np.power(np.abs(x),10)*(.65+.35*np.sin(1.1*x));p[...,0]+=.074*np.sign(x)*flank;p[...,1]-=.013*x*flank
  if id in ['citrouille','pomme','tomate','orange']:
   r=.163 if id=='citrouille' else .112;p[...,1]-=(.049 if id=='citrouille' else .033)*np.exp(-(xx/r)**2-(zz/(r*.94))**2)*smooth((y-.70)/.25);p[...,1]+=.019*np.exp(-(xx/.087)**2-(zz/.095)**2)*smooth((-y-.71)/.22)
  if id=='myrtille':p[...,1]-=.015*np.exp(-(xx/.10)**2-(zz/.10)**2)*smooth((y-.71)/.22)
  return p
 f.geo=geo

def signatures_botaniques(f,rng):
 from silhouettes import blade
 id=f.id;b=f.b;leaf=f.m['leaf'];seed=f.m['seed'];U=np.array([0.,1.,0.]);top=f.geo(0,1,0)
 if id=='citron':
  # Floral remnant at the blossom nipple on one side, distinct from the upper leaf.
  n=np.array([-1.,0.,0.]);p=f.geo(*n);g=bulb(p+[-.002,.0008,.001],[.006,.010,.009],10,16);b.add('Accessoires-HD',seed,g,rgb('b09546'))
 if id=='citrouille':
  p=top+.006*U;t=np.linspace(0,1,27);q=p+np.stack([.045*t*t,.127*t-.021*t*t,-.028*t],1);r=.030*(1-.37*t);b.add('Accessoires-HD',seed,tube(q,r,r*.79,11),rgb('75643b'))
  for j in range(7):
   th=2*pi*j/7;pp=q+np.stack([.88*r*np.cos(th+t*.39),0*t,.64*r*np.sin(th+t*.39)],1);rr=.001+.0018*(1-t);b.add('Accessoires-HD',seed,tube(pp,rr,rr*.74,5),rgb('8d7442'))
 if id in ['petitpois','citrouille']:
  t=np.linspace(0,1,97);a=.085 if id=='petitpois' else .10;p=top+.02*U;v=t*3.1*pi;rr=a*np.exp(-1.06*t);q=p+np.stack([.22*t+rr*(np.cos(v)-1),.115*t+rr*np.sin(v),-.04*t+.026*np.sin(v)],1);r=.0041*(1-t)**.60+.00043;b.add('Accessoires-HD',leaf,tube(q,r,r*.88,8),rgb('6f8c46'))
 if id=='petitpois':
  # Part-open pea pod as the character’s own botanical crest; three peas remain inside the sleeve.
  t=np.linspace(.003,.997,40);k=np.linspace(-1,1,21);K,T=np.meshgrid(k,t);sin=np.sin(pi*T);center=top+np.stack([-.16*T,.014+.08*sin+.04*T,-.021+.028*T],-1);P=center+np.stack([0*K,.039*K*sin,.021*(1-K*K)*sin],-1);base=rgb('59843d');cols=np.broadcast_to(base,P.shape)*(1.02+.14*T)[...,None];b.add('Accessoires-HD',leaf,(P.reshape(-1,3),grid(*K.shape),np.stack([(K+1)/2,T],-1).reshape(-1,2)),np.clip(cols.reshape(-1,3),0,1))
  for j in (.32,.48,.65):
   i=int(j*39);p=P[i,10]+[0,-.006,.008];r=.0125;b.add('Accessoires-HD',seed,bulb(p,[r,r,r],10,16),rgb('89a94a'))
 if id=='brocoli':
  root=top
  for i in range(52):
   th=i*2.399963;z=(i+.5)/52;rad=.374*np.sqrt(z);x=f.cx+np.cos(th)*rad;c=.01+np.sin(th)*rad*.77;yy=f.cy+f.ry-.081-.042*z+.075*(1-z);pc=np.array([x,yy+.065,c]);leafy=rgb('497c39')*rng.uniform(.77,1.10)
   if i>40:
    t=np.linspace(0,1,22);q=np.array([f.cx+.155*np.cos(th),yy-.137,.01+.13*np.sin(th)])+(pc-[f.cx+.155*np.cos(th),yy-.137,.01+.13*np.sin(th)])[None]*t[:,None];r=.027-.012*t;b.add('Accessoires-HD',leaf,tube(q,r,r*.8,7),rgb('67964c'))
   for j in range(15):
    ph=j*2.399963+rng.uniform(-.18,.18);at=.071*np.sqrt((j+.5)/15);y=.054*np.sqrt(max(0,1-(at/.085)**2));p=pc+[np.sin(ph)*at,y,np.cos(ph)*at*.87];r=rng.uniform(.012,.020);b.add('Accessoires-HD',seed,bulb(p,[r,r*.83,r],7,11),np.clip(leafy*rng.uniform(.83,1.16),0,1))
 if id=='champignon':
  # Fine natural freckles close to the warm upper cap; not a random white polka-dot texture.
  for i in range(83):
   a=rng.uniform(0,2*pi);r=rng.uniform(.13,.96);xx=f.cx+.496*r*np.sin(a);zz=.01+.393*r*np.cos(a);yy=f.cy+f.ry-.065+.174*np.sqrt(1-r*r);si=rng.uniform(.003,.008);b.add('Accessoires-HD',seed,bulb([xx,yy+.0005,zz],[si,.0014,si*.67],6,9),rgb('a47a55')*rng.uniform(.85,1.08))
