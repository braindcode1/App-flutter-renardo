"""Correctifs du second passage après inspection face et profil des quatre premiers vrais GLB."""
from silhouettes import *
from scipy.spatial import cKDTree
from PIL import Image
import io
from functools import lru_cache
@lru_cache(maxsize=1)
def atlas_hoodie(p):
 a=Asset(p);g=a.g;i=next(x for x in g['images'] if x['name']=='Image_0');v=g['bufferViews'][i['bufferView']];o=v.get('byteOffset',0);return np.asarray(Image.open(io.BytesIO(a.raw[o:o+v['byteLength']])).convert('RGB')).astype('int16')
def collar(a,src,at,I,q,keep):
 # Atlas homologues des 25 professeurs : le bleu de l’uniforme de Carotin distingue matériau vêtement et anciens morceaux de joue.
 # Ne modifie pas les UV ni les couleurs du professeur à exporter.
 ref=src.parent/'carotte.glb'
 if not ref.is_file():raise RuntimeError('Le dossier source doit contenir le professeur carotte.glb pour le masque anatomique de col commun.')
 im=atlas_hoodie(str(ref));uv=a.ac(at['TEXCOORD_0']);coords=uv[I];b=np.concatenate([coords,coords.mean(1)[:,None]],axis=1);vv=(b%1*np.array([im.shape[1]-1,im.shape[0]-1])).round().astype(int);C=im[vv[:,:,1],vv[:,:,0]];R,G,B=C[:,:,0],C[:,:,1],C[:,:,2];fabric=(B>R*1.16+4)&(B>G*.99+1);valid=(fabric.sum(1)>=2)|fabric[:,-1];return keep & ((q[:,1]<.058)|valid)
def neck(f):
 def fn(x,y,z):
  return np.stack([f.cx+(.113-.020*y)*x,.119+.120*y,.004+.121*z],-1)
 p,t,u=sphere(fn,22,44);s=smooth((p[:,1]-.044)/.157);j=np.zeros((len(p),4),'u1');w=np.zeros((len(p),4),np.float32);j[:,0]=4;j[:,1]=5;w[:,0]=1-s;w[:,1]=s;j[w<1e-8]=0;c=f.headcolor(p)*.93;f.b.add('Accessoires-HD',f.m['head'],(p,t,u*2),c,node=(j,w))
def seed_dirs(f):
 rng=np.random.default_rng(349);dirs=[];rad=[]
 for li,l in enumerate(np.linspace(-1.145 if f.V>=21 else -1.105,1.245 if f.V>=21 else 1.185,14 if f.V>=21 else 11)):
  nn=max(8,round((29 if f.V>=21 else 25)*np.cos(l)));alpha=(li%2)*pi/nn
  for theta in np.arange(nn)*2*pi/nn+alpha:
   th=theta+rng.uniform(-.041,.041);ll=l+rng.uniform(-.025,.025);d=np.array([np.sin(th)*np.cos(ll),np.sin(ll),np.cos(th)*np.cos(ll)]);p=f.geo_base(*d);x,y,z=p
   if f.V>=21:
    xx=abs(x-f.cx);oeil=((xx-f.ex)/.138)**2+((y-f.ey)/.103)**2;ligne=f.mx+.037*min(1,(xx/.144)**2);bouche=(xx<.146 and abs(y-ligne)<.053);centre=(xx<.064 and .385<y<.491)
    if z>.085 and (oeil<1.14 or bouche or centre):continue
   elif z>.085 and .215<y<.737 and abs(x-f.cx)<(.249 if f.V>=7 else .291):continue
   dirs.append(d);rad.append(rng.uniform(.0082,.0123) if f.V>=21 else rng.uniform(.0105,.0153) if f.V>=7 else rng.uniform(.0072,.0105))
 return np.array(dirs),np.array(rad)
def refine(f):
 f.mw=.147 if f.animal else .127
 original=f.offset
 def off(x,y):
  xn=x-f.cx;o=original(x,y);mask=(.058 if f.animal else .016)*G((np.abs(xn)-.085)/.103)*G((y-.371)/.090);snout=(.020 if f.animal else .006)*G(xn/.122)*G((y-.428)/.073);sulc=.008*G((np.abs(xn)-.146)/.026)*G((y-.355)/.028);phil=.0045*G(xn/.014)*G((y-.375)/.035)
  return o+mask+snout-sulc-phil
 f.offset=off
 if f.id=='fraise':
  f.geo_base=f.geo;dirs,rad=seed_dirs(f);f.seedD=dirs;f.seedRad=rad;tree=cKDTree(dirs)
  def bearing(x,y,z):
   p=f.geo_base(x,y,z);n=np.stack(np.broadcast_arrays(x,y,z),-1);di,idx=tree.query(n.reshape(-1,3));d=di.reshape(n.shape[:-1]);id=idx.reshape(n.shape[:-1]);r=rad[id]/.41;hole=(-.0079 if f.V>=7 else -.0042)*np.exp(-1.42*(d/r)**2)+(.0025 if f.V>=7 else .0018)*np.exp(-((d/r-1.11)/.36)**2);return p+hole[...,None]*n
  f.geo=bearing
 # Preserve upper-face warmth but give animals a continuous ivory muzzle with rounded cheek pads.
 hc=f.headcolor
 def newcol(p):
  c=hc(p);x,y,z=p.T;x=x-f.cx
  if f.animal:
   pad=.61*G((np.abs(x)-.096)/.111)*G((y-.39)/.082)*smooth((z-.175)/.119);c=mix(c,np.broadcast_to(f.muzzle,c.shape),pad)
  return c
 f.headcolor=newcol
 # A fuller but not open daytime smile; stretched, sad and O shapes reuse this rest curvature.
 lip=f.lip
 def line(t,shape=None):
  x,y,g,r=lip(t,shape);return x,y+.013*t*t-.003*(1-t*t),g+.0015*r,r
 f.lip=line

def sculpt_locks(f,rng):
 if f.id in ['herisson','mouton']:return hair(f,rng)
 # Main locks overlap at the hairline, not a row of parallel tubes. Asymmetry differs by teacher.
 flip=-1 if f.id in ['souris','blaireau','marmotte'] else 1
 scale=.79 if f.id in ['souris','faon'] else .94 if f.id in ['chat','raton'] else 1.
 crown=f.cy+f.ry
 strands=[(-.148,-.052,.122,-.126,.047,.142,-.047,.149,.061,.092,.098,-.042,.042),(-.079,-.055,.140,-.068,.060,.158,.029,.153,.045,.147,.084,-.070,.049),(-.058,-.076,.164,-.083,.011,.175,-.051,.109,.110,.057,.089,.047,.037),(.026,-.058,.136,.054,.024,.157,.129,.100,.095,.189,.044,.035,.038),(.083,-.065,.125,.133,-.006,.150,.184,.035,.100,.204,-.005,.047,.026)]
 for i,rec in enumerate(strands):
  pts=np.array(rec[:12]).reshape(4,3);pts[:,0]=f.cx+flip*pts[:,0];pts[:,1]=crown+pts[:,1]*scale;pts[:,2]+=.002;rad=rec[-1]*scale
  if f.V>=3:
   pts[:,1]=crown+(pts[:,1]-crown)*.63-np.array([.007,.004,.000,.049]);pts[:,2]+=np.array([.002,.002,-.001,-.017]);rad*=1.24
  # Shape lens-shaped cross-sections broad across the crown, thin towards silhouette tip.
  a,b,c,d=pts;t=np.linspace(0,1,39);v=t[:,None];path=(1-v)**3*a+3*v*(1-v)**2*b+3*v*v*(1-v)*c+v**3*d;dr=normalize(np.gradient(path,axis=0));ref=np.tile([0.,0.,1.],(len(t),1));binorm=normalize(ref-dr*np.sum(dr*ref,1,keepdims=True));nn=normalize(np.cross(binorm,dr));rr=rad*(1.0+.45*np.sin(pi*t))*(1-t)**.70+.00065;kn=np.linspace(0,2*pi,18);w=np.cos(kn);h=np.sin(kn);P=path[:,None]+binorm[:,None]*rr[:,None,None]*w[None,:,None]+nn[:,None]*rr[:,None,None]*.60*h[None,:,None];F=grid(*P.shape[:2]);N=normals(P.reshape(-1,3),F).reshape(P.shape);F=F[:,::-1] if np.sum((P-path[:,None])*N)<0 else F;U,T=np.meshgrid(kn/(2*pi),t);col=np.broadcast_to(np.minimum(1,f.base*(.73+.067*i)),P.shape).copy()*(1+.085*T[...,None]+.047*h[None,:,None]);f.b.add('Accessoires-HD',f.m['hair'],(P.reshape(-1,3),F,np.stack([U*2,T*4],-1).reshape(-1,2)),np.clip(col.reshape(-1,3),0,1))
 # Whiskers independent of this new fringe. Only users of vibrissae receive them.
 if f.id in ['souris','chat','castor','marmotte','ecureuil','raton','blaireau']:
  for side in (-1,1):
   for i in range(4):
    x=f.cx+side*(.183+.017*(i%2));y=.370+.013*i;z=f.surf(x,y)+.002;t=np.linspace(0,1,28);X=x+side*(.171+.018*(i%2))*t;Y=y+(.028-.018*i)*t+.009*t*t;Z=z+.017*np.sin(t*pi)-.051*t*t;ra=.00125*(1-t)**.62+.00012;f.b.add('Accessoires-HD',f.m['ear'],tube(np.stack([X,Y,Z],-1),ra,ra,5),np.clip(f.muzzle*1.04,0,1))
def seed_hd(f):
 for j,(d,r) in enumerate(zip(f.seedD,f.seedRad)):
  p=f.geo(*d);n=normalize(d);v=normalize(np.array([0.,1.,0.])-n*n[1]);u=normalize(np.cross(v,n));geo=sphere(lambda a,b,c:p+a[...,None]*u*r*(1+.18*b)[...,None]+b[...,None]*v*r*1.34+c[...,None]*n*.0046,9,16);f.b.add('Accessoires-HD',f.m['seed'],geo,rgb('cfa261')*(.93+.07*np.sin(j*2.39)))

def finitions_optiques(f):
 orig=f.geo
 def sculpture(x,y,z):
  p=orig(x,y,z)
  if f.animal and f.id not in ['mouton','herisson']:
   # Connect every raised tuft to a broad, swept crown rather than a row of isolated spikes.
   xx=(p[...,0]-f.cx)*(-1 if f.id in ['souris','blaireau','marmotte'] else 1);z0=p[...,2];y0=p[...,1];crown=smooth((y-.61)/.34);cap=.034*G((xx+.025)/.165)*G((z0-.098)/.127)+.020*G((xx-.039)/.091)*G((z0-.030)/.124);p[...,1]+=crown*cap
  return p
 f.geo=sculpture

def lunettes_v3(f):
 # Check clearance against the actual scalloped cheek/eyelid volume all around the rim, not against a plane.
 for sd in (-1,1):
  ec=f.cx+sd*f.ex;rx=(.143 if f.animal else .142) if f.V>=22 else .152 if f.animal else .148;ry=(.126 if f.animal else .129) if f.V>=22 else .148;lev=.0075 if f.V>=22 else -.004;v=np.linspace(0,2*pi,100);X=ec+rx*np.cos(v);Y=f.ey+lev+ry*np.sin(v);base=f.eyez(sd,ec,f.ey)+.020;plane=base-sd*(X-ec)*.34-(Y-f.ey)*.08-.018*np.cos(v)**2;surface=f.surf(X,Y)+.014;Z=(plane+surface+np.sqrt((plane-surface)**2+.006**2))/2;g=tube(np.stack([X,Y,Z+.0025*(f.V>=7)],-1),(.0094+.00175*(.5+.5*np.sin(v)) if f.V>=22 else .0124 if f.V>=7 else .0081)+.001*np.sin(v+.06),.0085 if f.V>=22 else .0105 if f.V>=7 else .0079,12);f.b.add('Accessoires-HD',f.m['frame'],g)
  # Retain form continuity into the hinges and follow the actual outer skull until the ear.
  x0=ec+sd*rx;y0=f.ey+lev;z0=float(Z[0 if sd>0 else len(v)//2]);t=np.linspace(0,1,55);Y=y0+.060*np.sin(t*pi*.8)-.008*t*t;Z=z0-.535*t;v=(Y-f.cy)/f.ry;height=np.sqrt(np.maximum(.001,1-v*v));ang=np.arccos(np.clip((Z-f.cz)/(f.rz*height),-1,1));ww,dd=f.factors(v,sd*ang);margin=(.007-.013*smooth((t-.58)/.40)) if f.V>=4 else np.minimum(.037,.016+.035*np.pi*t);Xs=f.cx+sd*(f.rx*height*ww*np.sin(ang)+margin);round0=x0+sd*((.073 if f.V>=4 else .135)*np.sin(np.pi*t/2));X=f.cx+sd*np.maximum(sd*(round0-f.cx),sd*(Xs-f.cx));X=(1-smooth(t/.25))*round0+smooth(t/.25)*X;ra=.0068+.0015*(1-t);f.b.add('Accessoires-HD',f.m['frame'],tube(np.stack([X,Y,Z],-1),ra,ra*.85,10));f.b.add('Accessoires-HD',f.m['gold'],bulb([x0+sd*.003,y0,z0],[.0084,.0055,.0067],11,16))
  # Tear duct pigment sits at the medial commissure, never inside the pupil.
  x=ec-sd*.109;yt,yb=f.aperture(sd,np.array([-sd*.978]));yy=float((yt[0]+yb[0])*.5);zz=f.eyez(sd,x,yy)+.0015;g=bulb([x,yy,zz],[.0082,.0038,.0030],10,16);f.b.add('Accessoires-HD',f.m['ear'],g,np.clip(f.base*.30+rgb('c18c82')*.65,0,1))
 t=np.linspace(-1,1,37);X=f.cx+t*(f.ex-rx+.005);Y=f.ey+(.024 if f.V>=22 else .015)+.015*(1-t*t);Z=np.maximum(f.eyez(1,f.cx+f.ex,f.ey)+.022+rx*.34-.019-.011*(1-t*t),f.surf(X,Y)+.012);f.b.add('Accessoires-HD',f.m['frame'],tube(np.stack([X,Y,Z],-1),.0068,.0068,10))
