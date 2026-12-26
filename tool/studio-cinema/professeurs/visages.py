"""Sculpt, regard et labiales compatibles avec les 32 cibles historiques.
Forme arrière, joues, fente palpébrale, narines et sourire sont de vrais volumes 3D.
"""
from geometrie import *
from matieres import *
from math import pi
G=lambda x:np.exp(-x*x)
class Face:
 def __init__(self,id,build,mats,version=2):
  self.id=id; self.b=build;self.m=mats;self.V=version;self.cx=-.0105; self.cy=.507;self.cz=.010; self.typ,base,muz,eye,self.rx,self.ry,self.rz=PROFILES[id];self.base=rgb(base);self.muzzle=rgb(muz);self.animal=id in ANIMALS;self.ex=.175 if self.animal else .171;self.ey=.535;self.mx=.335;self.mw=.122 if self.animal else .110;self.nz=.430;self.sx=.113 if self.animal else .111
 def factors(self,v,theta):
  w=np.ones_like(theta);d=np.ones_like(theta);id=self.id
  if self.animal:w=1-.075*v+.065*G((v+.34)/.44);d=1-.055*v
  elif id=='fraise':w=1+.206*v-.043*v*v+.032*np.sin(5*theta+.6)*(1-v*v);d=1+.14*v
  elif id=='carotte':w=.96+.31*v+.012*np.sin(8*theta+v)*np.clip(1-v*v,0,1);d=1+.198*v
  elif id=='poire' or id=='aubergine':w=1-.29*v;d=1-.17*v
  elif id=='citron':w=(1+.09*v)*(1+.036*np.cos(2*theta));d=1-.026*v
  elif id=='citrouille':w=(1+.016*np.cos(10*theta))*(1+.025*v);d=(1+.018*np.cos(10*theta))*(1+.02*v)
  elif id=='champignon':w=.91-.06*v;d=.92+0*v
  else:w=1+.035*v;d=1+.025*v
  return w,d
 def offset(self,x,y):
  x=x-self.cx;id=self.id;mw=.285 if self.animal else .206
  muzzle=(.109 if self.animal else .036)*G(x/mw)*G((y-.367)/(.151 if self.animal else .115));cheek=(.038 if self.animal else .023)*G((np.abs(x)-.253)/.104)*G((y-.412)/.113)
  bridge=.022*G(x/.092)*G((y-.465)/.098);eye=.032*G((np.abs(x)-self.ex)/.110)*G((y-self.ey)/.103);mouth=.013*G(x/.135)*G((y-self.mx)/.027)
  return muzzle+cheek+bridge-eye-mouth
 def geo(self,sx,v,cz):
  th=np.arctan2(sx,cz);wf,df=self.factors(v,th);x=self.cx+self.rx*wf*sx;y=self.cy+self.ry*v;z=self.cz+self.rz*df*cz;front=smooth((np.cos(th)-.01)/.62);z+=self.offset(x,y)*front;return np.stack([x,y,z],-1)
 def surf(self,x,y):
  x=np.asarray(x);y=np.asarray(y);v=np.clip((y-self.cy)/self.ry,-.999,.999);h=np.sqrt(1-v*v);th=np.arcsin(np.clip((x-self.cx)/(self.rx*h),-.999,.999));
  for i in range(3):w,d=self.factors(v,th);th=np.arcsin(np.clip((x-self.cx)/(self.rx*h*w),-.999,.999))
  w,d=self.factors(v,th);return self.cz+self.rz*d*h*np.cos(th)+self.offset(x,y)*smooth((np.cos(th)-.01)/.62)
 def headcolor(self,p):
  x,y,z=p.T;x=x-self.cx;front=smooth((z-.015)/.22);v=(y-self.cy)/self.ry
  # A single colour field across the skull and muzzle, with deliberate coat markings.
  col=np.broadcast_to(self.base,(len(p),3)).copy();amount=np.clip(.15-.12*v,0,.4)+.11*G((np.abs(x)-.30)/.17)*G((y-.43)/.19)*front
  col+=np.array([.055,.024,.004])[None]*amount[:,None]
  if self.animal:
   lower=(1-smooth((y-.355-.047*np.cos(x*7.))/.100))*smooth((z+.07)/.27)
   center=.99*G(x/.215)*G((y-.388)/.107)*front;ch=np.maximum(lower,center);col=mix(col,np.broadcast_to(self.muzzle,col.shape),np.clip(ch,0,1));
   if self.id=='blaireau':
    band=G((np.abs(x)-(.142+.085*np.clip(v,0,1)))/.056)*G((y-.583)/.32)*front;col=mix(col,np.broadcast_to(rgb('413c39'),col.shape),.94*band)
   if self.id=='raton':
    band=G((np.abs(x)-self.ex)/.152)*G((y-.532)/.086)*front;col=mix(col,np.broadcast_to(rgb('4b4544'),col.shape),.91*band)
   if self.id=='chat':
    for i in [0,.061,-.061,.12,-.12]:
     st=G((x-i*(.67+np.maximum(0,(y-.65)*4)))/.017)*G((y-.789)/.102)*front;col=mix(col,np.broadcast_to(rgb('485e79'),col.shape),.44*st)
   if self.id=='faon':
    for sx0,sy in [(.27,.67),(.31,.625),(.34,.69),(.225,.71)]:
     dot=G((np.abs(x)-sx0)/.018)*G((y-sy)/.013)*front;col=mix(col,np.broadcast_to(rgb('f0d7b1'),col.shape),.88*dot)
  else:
   zone=.17+.29*G(x/.24)*G((y-.37)/.14)*front;col=mix(col,np.broadcast_to(self.muzzle,col.shape),zone)
   # Pigment organique à grande échelle, distinct de la micro-rugosité du shader.
   spe=.013*np.sin(x*25+y*18+z*13)*np.sin(x*27-y*17+z*11)+.014*np.cos(x*11+y*7-z*13);col*=1+spe[:,None]
   if self.id=='poire' or self.id=='pomme':col+=G((x+.27)/.19)[:,None]*G((y-.52)/.25)[:,None]*front[:,None]*[.095,-.038,-.014]
  return np.clip(col,0,1)
 def head(self):
  p,f,u=sphere(self.geo,139 if self.id=='fraise' and self.V>=7 else 106 if self.id=='fraise' and self.V>=2 else 109 if (not self.animal and self.V>=11 or self.V>=19 and self.id=='mouton') else 70,245 if self.id=='fraise' and self.V>=7 else 192 if self.id=='fraise' and self.V>=2 else 198 if (not self.animal and self.V>=11 or self.V>=19 and self.id=='mouton') else 128);c=self.headcolor(p)
  # Correctifs localisés, pas de transformation linéaire du crâne ou du haut du buste.
  x,y,z=p.T;front=smooth((z-.105)/.22);q=G((np.abs(x-self.cx)-.190)/.116)*G((y-.383)/.10)*front;mid=G((x-self.cx)/.156)*G((y-.343)/.096)*front
  def dv(a,b,c):return np.stack([a,b,c],-1)
  d={'sourire':dv(np.sign(x-self.cx)*.007*q,.012*q,.009*q),'triste':dv(-np.sign(x-self.cx)*.002*q,-.009*q,-.002*q),'moue':dv(-np.sign(x-self.cx)*.004*mid,.002*mid,.008*mid),'joues':dv(np.sign(x-self.cx)*.016*q,.006*q,.024*q),'ouvert':dv(0*mid,-.013*mid,.001*mid),'rond':dv(-np.sign(x-self.cx)*.006*mid,.001*mid,.008*mid),'etire':dv(np.sign(x-self.cx)*.010*mid,0*mid,.002*mid)}
  self.b.add('visage',self.m['head'],(p,f,u*[6,3]),c,morph=d)
 def eyez(self,side,x,y):
  dx=x-(self.cx+side*self.ex);dy=y-self.ey;return self.surf(self.cx+side*self.ex,self.ey)-.010-side*dx*.32-dy*.10+.073*np.sqrt(np.maximum(.032,1-(dx/.124)**2-(dy/.149)**2))
 def aperture(self,side,t):
  span=np.maximum(0.,1-t*t);center=self.ey+side*.012*t;up=.083*span**.63*(1-.09*side*t);lo=-.060*span**.68*(1+.10*side*t);return center+up,center+lo
 def eyes(self):
  for side in (-1,1):
   ec=self.cx+side*self.ex;t=np.linspace(-.998,.998,75);top,lo=self.aperture(side,t);T,K=np.meshgrid(t,np.linspace(0,1,29));X=ec+self.sx*T;Y=lo[None,:]*(1-K)+top[None,:]*K;Z=self.eyez(side,X,Y);U=np.stack([.5+(X-ec+side*.003)/.255,.5-(Y-self.ey)/.275],-1)
   self.b.add('Accessoires-HD',self.m['eye'],(np.stack([X,Y,Z],-1).reshape(-1,3),grid(*X.shape),U.reshape(-1,2)))
   for upper in (True,False):
    H=(top if upper else lo);boundary= self.ey+side*.012*t+(1 if upper else -1)*(((.128 if upper else .086) if self.V>=9 else (.137 if upper else .099))*np.maximum(0,1-(t/.9995)**2)**.48+.014)
    T,K=np.meshgrid(t,np.linspace(0,1,12));X=ec+self.sx*T;ey=H[None,:];outer=boundary[None,:];Y=ey*(1-K)+outer*K;rz=self.eyez(side,X,Y);sk=self.surf(X,Y)+.0008
    # The outer edge blends into the cheek instead of reading like a separate ring.
    gl= smooth((K-.12)/.83) if self.V>=9 else smooth((K-.26)/.74);Z=rz*(1-gl)+sk*gl+.0058*(1-K)+.0055*np.sin(K*pi)**1.4;P=np.stack([X,Y,Z],-1);basecolor=self.headcolor(P.reshape(-1,3));shade= (1-.095*(1-K)**1.3).ravel();C=basecolor*shade[:,None];F=grid(*X.shape,rev=not upper);UV=np.stack([(T+1)*.5,K],-1).reshape(-1,2)
    q='haut' if upper else 'bas';key=q+('G' if side>0 else 'D');targetH=np.where(upper,lo+.010*(1-t*t),top-.016*(1-t*t));Y2=targetH[None,:]*(1-K)+outer*K;Z2=self.eyez(side,X,Y2)*(1-gl)+self.surf(X,Y2)*gl+.007*(1-K)+.006*np.sin(K*pi)**1.4;D=np.stack([0*X,Y2-Y,Z2-Z],-1).reshape(-1,3);app=np.stack([0*X,0*Y,.00065*(1-K)],-1).reshape(-1,3);self.b.add('paupieres',self.m['fine'],(P.reshape(-1,3),F,UV),C,morph={key:D,'apparaitre':app})
    if upper:
     pth=np.stack([ec+self.sx*t,top,self.eyez(side,ec+self.sx*t,top)+.0052],-1);radius=.0011+.0030*(1-t*t)**.63*(1+.15*side*t);geo=tube(pth,radius,radius*.80,8);pth2=pth.copy();pth2[:,1]=targetH;pth2[:,2]=self.eyez(side,pth2[:,0],pth2[:,1])+.007;pg2=tube(pth2,radius,radius*.80,8)[0];self.b.add('paupieres',self.m['brow'],geo,rgb('44342f') if self.animal else self.base*.48,morph={key:pg2-geo[0]})
     # Discrete eyelashes taper into the lid, never float like human false lashes.
     if self.id in ['souris','chat','faon','fraise','citron','aubergine','myrtille']:
      for j in range(3):
       v=side*(.70+.095*j);xx=ec+self.sx*v;hh,ll=self.aperture(side,np.array([v]));yy=hh[0];zz=self.eyez(side,xx,yy)+.005;s=np.linspace(0,1,8);q=np.stack([xx+side*(.007+j*.0015)*s, yy+.010*s+.005*s*s, zz+.003*s-.004*s*s],-1);ra=.0019*(1-s)**.65+.00014;geo=tube(q,ra,ra*.6,6);delta=np.tile([0,ll[0]+.010*(1-v*v)-yy,self.eyez(side,xx,ll[0]+.010*(1-v*v))-self.eyez(side,xx,yy)],(len(geo[0]),1));self.b.add('paupieres',self.m['brow'],geo,rgb('3e302d'),morph={key:delta})
   # Volumetric eyebrow with natural taper and asymmetry; existing brow animation controls it.
   v=np.linspace(-1,1,42);X=ec+side*v*.094;Y=self.ey+.130+.030*(1-v*v)-.014*v+.004*side;Z=self.surf(X,Y)+.006;P=np.stack([X,Y,Z],-1);ra=.0012+.012*np.maximum(0,1-v*v)**.68*(1-.26*v);geo=tube(P,ra,ra*.66,10);nn=11;Q=geo[0];f=np.repeat(1-.24*v,nn);sg=np.zeros_like(Q);sg[:,1]=.033*f;sg[:,2]=-.008*f;fr=np.zeros_like(Q);fr[:,0]=-side*.011*f;fr[:,1]=-.021*f;fr[:,2]=.010*f;pn=np.zeros_like(Q);pn[:,1]=np.repeat(.033*(1-v)/2-.007,nn);pn[:,2]=-.003*f;self.b.add('front',self.m['brow'],geo, np.minimum(.9,self.base*.45+rgb('171210')*.34),morph={'hausse':sg,'fronce':fr,'peine':pn})
 def nose(self):
  nx=self.cx;ny=self.nz;nz=self.surf(nx,ny)+(.024 if self.V>=2 else .017);w=(.070 if self.animal else .057) if self.V>=2 else (.064 if self.animal else .052);h=.043 if self.animal else .036;dep=.040 if self.animal else .027
  def prof(x,y,z):
   X=nx+w*x*(1+.25*y);Y=ny+h*y;Z=nz+dep*z;f=smooth((z-.12)/.57);hole=G((np.abs(x)-.53)/.155)*G((y+.065)/.19)*f;Z-=.0105*hole;Y+=.001*hole;return np.stack([X,Y,Z],-1)
  P,F,U=sphere(prof,31,64);x=(P[:,0]-nx)/w;y=(P[:,1]-ny)/h;z=(P[:,2]-nz)/dep;hole=G((np.abs(x)-.54)/.143)*G((y+.07)/.175)*smooth((z-.34)/.36)
  base=rgb('61443a') if self.animal else np.clip(self.base*[.69,.62,.58],0,1)
  if self.id in ['souris','chat','faon']:base=rgb('b77873') if self.id=='souris' else rgb('665054');bu=np.maximum(0,1-np.abs(x))*.018
  C=np.broadcast_to(base,(len(P),3)).copy();C*=1+.070*y[:,None];C=mix(C,np.broadcast_to(base*.30,C.shape),np.clip(hole*1.14,0,.95));self.b.add('Accessoires-HD',self.m['nose'],(P,F,U*2),C)
 def glasses(self):
  for side in (-1,1):
   v=np.linspace(0,2*pi,86);ec=self.cx+side*self.ex;rx=.152 if self.animal else .148;ry=.148;X=ec+rx*np.cos(v);Y=self.ey-.004+ry*np.sin(v); basez=self.eyez(side,ec,self.ey)+.022;Z=basez-side*(X-ec)*.34-(Y-self.ey)*.08-.018*(np.cos(v))**2;geo=tube(np.stack([X,Y,Z],-1),.0081+.001*np.sin(v+.06),.0079,10);self.b.add('Accessoires-HD',self.m['frame'],geo)
   x=ec+side*rx;y=self.ey+.004;front=basez-rx*.34-.017;t=np.linspace(0,1,44);X=x+side*(.130*np.sin(t*pi/2));Y=y+.026*np.sin(t*pi)-.020*t*t;Z=front-(.465 if self.animal else .50)*t;self.b.add('Accessoires-HD',self.m['frame'],tube(np.stack([X,Y,Z],-1),.007+.0018*(1-t),.0064,9));p=np.array([x+.010*side,y+.001,front-.013]);self.b.add('Accessoires-HD',self.m['gold'],bulb(p,[.008,.005,.006],10,16))
  t=np.linspace(-1,1,36);X=self.cx+t*(self.ex-(.152 if self.animal else .148)+.005);Y=self.ey+.015+.015*(1-t*t);zz=self.eyez(1,self.cx+self.ex,self.ey)+.022+.152*.34-.019;Z=zz-.011*(1-t*t);self.b.add('Accessoires-HD',self.m['frame'],tube(np.stack([X,Y,Z],-1),.0068,.0068,10))
 def lip(self,t,shape=None):
  s=shape or '';width=self.mw*(1+({'etire':.34,'rond':-.48,'sourire':.14,'triste':-.05,'moue':-.22}.get(s,0)));x=self.cx+width*t;arch=.030*t*t+.004*t;line=self.mx+arch;rr=np.maximum(0,1-t*t)**.72;line+=({'sourire':.021*t*t-.001,'triste':-.028*t*t+.004,'moue':.007*(1-t*t),'ouvert':-.016*(1-t*t),'rond':-.006*(1-t*t),'etire':.002*t*t}.get(s,0));gap=.0022*rr+({'ouvert':.045,'rond':.034,'etire':.010,'sourire':.009,'triste':.006,'moue':.009,'langue':.032}.get(s,0))*rr;return x,line,gap,rr
 def mouth(self):
  keys=['ouvert','rond','etire','sourire','triste','moue','joues'];t=np.linspace(-.998,.998,67)
  def fn(shape,ty):
   x,line,gap,rr=self.lip(t,shape);n=9 if ty in ('top','bottom') else 12;T,K=np.meshgrid(t,np.linspace(0,1,n));X=np.tile(x,(n,1));edge=line+(gap if ty=='top' else -gap);w=(.006 if ty=='top' else .008)*rr
   if ty in ('top','bottom'):
    Y=edge+(1 if ty=='top' else -1)*w*K;Z=self.surf(X,Y)+.0038*(1-K)+.0065*(np.sin(K*pi)**1.2)*rr+.0010
   elif ty=='inside':
    Y=line[None,:]+gap[None,:]*(2*K-1);Z=self.surf(X,Y)+.0023+.0017*(1-4*K*(1-K))*rr
   else:
    # La langue ne sort jamais au repos. Elle suit l’ouverture, brièvement visible au bas de la cavité.
    fac={'ouvert':.47,'rond':.30,'etire':.15,'langue':.88}.get(shape,0);mx=(1-np.abs(T)**2);Y=line[None,:]-gap[None,:]+gap[None,:]*(.12+fac*K)*mx;Z=self.surf(X,Y)+(-.004 if fac==0 else .0028)+.0027*(1-(2*K-1)**2)*mx*(fac>0)
   P=np.stack([X,Y,Z],-1).reshape(-1,3);F=grid(*X.shape,rev=ty=='bottom');uv=np.stack([(T+1)/2,K],-1).reshape(-1,2);return P,F,uv
  for ty in ['top','bottom','inside','tongue']:
   gr='visage' if ty in ['top','bottom'] else 'interieur' if ty=='inside' else 'langue';geo=fn(None,ty);P=geo[0];D={k:fn(k,ty)[0]-P for k in keys if k!='joues'};Col=self.headcolor(P)
   if self.V>=4:
    xx=(P[:,0]-self.cx)/self.mw;cc=np.clip(1-xx*xx,0,1);D['joues']=np.stack([.0028*xx*cc,.0022*cc,.0060*cc],axis=1)
   if ty in ('top','bottom'):
    color=np.array([.97,.91,.88]) if self.animal else [.96,.85,.82];Col=np.clip(Col*color,0,1);mt=self.m['fine']
   elif ty=='inside':Col=rgb('673e39') if self.animal else self.base*.36;mt=self.m['inner'];D['apparaitre']=np.tile([0.,0.,.0004],(len(P),1))
   else:Col=rgb('c37c76');mt=self.m['tongue'];D['langue']=fn('langue',ty)[0]-P;D['apparaitre']=np.tile([0.,0.,.0003],(len(P),1))
   self.b.add(gr,mt,geo,Col,morph=D)
