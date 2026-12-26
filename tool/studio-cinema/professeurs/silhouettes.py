"""Oreilles, mèches, calices, racines et fruits : volumes spécifiques à l’espèce."""
from visages import *
DARKGREEN=rgb('476e31');GREEN=rgb('739345')
def earweights(p,side,y0,dy):
 h=smooth((p[:,1]-y0+.032)/(.65*dy));j=np.zeros((len(p),4),np.uint8);w=np.zeros((len(p),4),np.float32);j[:,0]=5;j[:,1]=27 if side>0 else 29;j[:,2]=28 if side>0 else 30;w[:,0]=1-h;w[:,2]=.34*h*smooth((p[:,1]-y0)/dy);w[:,1]=h-w[:,2];j[w<1e-8]=0;return j,w
def ears(face):
 f=face;id=f.id;b=f.b;m=f.m;point=id in ['chat','loup','ecureuil','faon'];R=.163 if id=='souris' else .124 if id not in ['chat','loup','faon'] else .151;H=.193 if id=='souris' else .221 if point else .132
 if f.V>=7:R*=1.22 if id in ["souris","ours","castor"] else 1.10;H*=1.28 if id in ["souris","ours","castor"] else 1.13
 if f.V>=18 and id=='herisson':R*=.77;H*=.76
 if f.V>=20 and id=='ours':R*=.93;H*=.83
 for side in (-1,1):
  y0=.732 if point else .771 if id=='souris' else .773;y0+=.046 if f.V>=7 else 0;y0-=.073 if f.V>=18 and id=='herisson' else 0;cx=f.cx+side*(.326 if id=='souris' else .335 if not point else .320);cz=.078 if f.V>=7 else .038;T,V=np.meshgrid(np.linspace(-pi,pi,69),np.linspace(.003,1.,27));cs=np.cos(T);ss=np.sin(T); taper=.97-.56*((ss+1)*.5)**1.4 if point else 1+.08*ss
  X=cx+R*cs*V*taper+side*H*(.63 if id=='faon' and f.V>=4 else .26)*ss*V;Y=y0+H*ss*V; outer=.043+.043*np.exp(-((V-.84)/.13)**2)+.018*V;Z=cz+outer-side*.19*(X-cx)-.013*(Y-y0)/H;P=np.stack([X,Y,Z],-1).reshape(-1,3);F=grid(*V.shape,rev=True);U=np.stack([(T+pi)/(2*pi)*2,V*2],-1).reshape(-1,2)
  col=np.broadcast_to(f.base,(len(P),3)).copy();cart=rgb('cf9290') if id=='souris' else rgb('b47e71') if f.V>=20 and id=='ours' else rgb('c18c7d') if id in ['chat','loup'] else rgb('bb8b73');cc=(1-smooth((V-.68)/.19))*(.85+.11*(1-V));col=mix(col,np.broadcast_to(cart,col.shape),cc.ravel());j=earweights(P,side,y0-H,H*2);b.add('Accessoires-HD',m['ear'],(P,F,U),col,node=j)
  K=np.linspace(0,1,13)[:,None];x=cx+(X[-1]-cx)*(1-.998*K);y=y0+(Y[-1]-y0)*(1-.998*K);z=Z[-1][None,:]-.070*np.sin(K*pi/2)*(.6+.4*np.cos(K*pi/2));pp=np.stack([x,y,z],-1).reshape(-1,3);uv=np.stack(np.broadcast_arrays((T[0:1]+pi)/(2*pi),K),-1).reshape(-1,2);b.add('Accessoires-HD',m['hair'],(pp,grid(*x.shape,rev=True),uv),f.base,node=earweights(pp,side,y0-H,H*2))
  # inner cartilage ridge, nested into the ear cup not a separate pink disc
  t=np.linspace(-.9,.85,42);X=cx+side*R*(.17+.19*t*t);Y=y0+H*t*.57;Z=cz+.047+ .013*(1-t*t)-side*.19*(X-cx);rad=.002+.008*(1-t*t);geo=tube(np.stack([X,Y,Z],-1),rad,rad*.58,8);b.add('Accessoires-HD',m['ear'],geo,cart*1.04,node=earweights(geo[0],side,y0-H,H*2))
def lock(f,a,b,c,d,base,width=.035,handed=1,group='Accessoires-HD',mt=None):
 t=np.linspace(0,1,25);p0,p1,p2,p3=map(np.asarray,(a,b,c,d));path=(1-t[:,None])**3*p0+3*t[:,None]*(1-t[:,None])**2*p1+3*(t[:,None]**2)*(1-t[:,None])*p2+t[:,None]**3*p3;rad=width*(.72+.34*np.sin((t*.84+.08)*pi))*(1-t)**.70+.0008;geo=tube(path,rad,rad*.55,11);v=np.repeat(t,12);col=np.broadcast_to(base,(len(v),3)).copy()*(.89+.15*v[:,None]);f.b.add(group,f.m[mt or 'hair'],geo,col)
def hair(f,rng):
 if f.id in ['herisson','mouton']:
  # Crown curls/quills retain their recognisable silhouette (head bone attachment).
  for i in range(90 if f.id=='mouton' else 108):
   t=rng.uniform(-pi,pi);la=rng.uniform(.19,1.52);n=np.array([np.sin(t)*np.cos(la),np.sin(la),np.cos(t)*np.cos(la)]);p=f.geo(*n);x,y,z=p
   if z>.105 and y<.74:continue
   if f.id=='mouton':
    rad=rng.uniform(.046,.070);geo=bulb(p,[rad,rad*.87,rad],12,19);f.b.add('Accessoires-HD',f.m['hair'],geo,np.clip(f.base*rng.uniform(.91,1.07),0,1))
   else:lock(f,p-.018*n,p+.02*n,p+.055*n+[0,.02,0],p+.090*n+[0,.02,-.018],f.base*rng.uniform(.56,.93),.017)
 else:
  # Swept, layered forelock with credible roots and tips. No pointed tufts on fruit.
  for i in range(8):
   t=i/7;x=f.cx-.135+.238*t;root=f.geo((x-f.cx)/f.rx,.88,np.sqrt(max(.01,1-.88**2-((x-f.cx)/f.rx)**2)));P=root+np.array([0.,-.012,.0]);s=-1 if f.id=='souris' else 1
   curl=np.array([.066*s,.094,.023]);end=P+[.129*s,.043+.018*np.sin(t*pi),-.033];lock(f,P,P+curl,P+curl+[.037*s,.011,-.065],end,np.clip(f.base*(.90+.13*t),0,1),.027+.013*np.sin(t*pi))
 # Real short tactile whiskers, following surface instead of jutting from the mouth; pigs/berry get none.
 if f.id in ['souris','chat','castor','marmotte','ecureuil','raton','blaireau']:
  for side in [-1,1]:
   for i in range(4):
    x=f.cx+side*(.188+.017*(i%2));y=.370+.013*i;z=f.surf(x,y)+.002;t=np.linspace(0,1,32);X=x+side*(.17+.014*(i%2))*t;Y=y+(.045-.022*i)*t+.012*t*t;Z=z+.017*np.sin(t*pi)-.047*t*t;ra=.0014*(1-t)**.62+.00012;f.b.add('Accessoires-HD',f.m['ear'],tube(np.stack([X,Y,Z],-1),ra,ra,5),np.clip(f.muzzle*1.07,0,1))
def blade(f,base,theta,length,width,rise,droop,green,rng,leafshape=1):
 # Double-sided leaf with folded midrib, actual secondary veins and an organic waving edge.
 t=np.linspace(.002,.998,24);s=np.linspace(-1,1,13);S,T=np.meshgrid(s,t);L=T*length;W=width*np.sin(pi*T)**.70*(1+.06*np.sin(T*21+theta))*(1 if leafshape==1 else 1+.37*np.sin(T*10*pi)**2);w=W*S;h=rise*T-droop*T*T+.014*(1-np.abs(S))**1.3*np.sin(pi*T)-.009*S*S*np.sin(pi*T)+.007*np.sin(12*T+theta)*S*T;X=base[0]+np.cos(theta)*L-np.sin(theta)*w;Z=base[2]+np.sin(theta)*L+np.cos(theta)*w;Y=base[1]+h;P=np.stack([X,Y,Z],-1);col=np.broadcast_to(green,(*X.shape,3)).copy()*(.90+.14*T[...,None]+.07*(1-np.abs(S))[...,None]);col+=np.exp(-(S/.092)**2)[...,None]*[.058,.064,.017];UV=np.stack([S*.5+.5,T],-1);f.b.add('Accessoires-HD',f.m['leaf'],(P.reshape(-1,3),grid(*X.shape,rev=False),UV.reshape(-1,2)*2),np.clip(col.reshape(-1,3),0,1));q=P[:,6]+[0,.0013,0];r=.0029*(1-t)**.67+.0003;f.b.add('Accessoires-HD',f.m['leaf'],tube(q,r,r*.75,6),np.minimum(1,green*1.12));
 for ss in (-1,1):
  for k in (6,10,14,18):
   j=np.linspace(0,1,7);ri=np.minimum(23,k+(j*3).astype(int));ci=np.clip(6+(j*ss*5).astype(int),0,12);q=P[ri,ci]+[0,.0012,0];ra=.00125*(1-j)+.00018;f.b.add('Accessoires-HD',f.m['leaf'],tube(q,ra,ra*.6,5),green*1.06)
def plants(f,rng):
 id=f.id;b=f.b;m=f.m;top=f.cy+f.ry;base=np.array([f.cx,top-.012,.012]);base=f.geo(0,1,0)+np.array([0.,-.005,.002]) if f.V>=8 else base;
 if id=='fraise' and f.V<2:
  # Achènes orientés selon la normale de la surface. Face dégagée (yeux, bouche, verres).
  j=0
  for l in np.linspace(-1.11,1.14,9):
   nn=max(8,round(25*np.cos(l)));alpha=(j%2)*pi/nn;j+=1
   for theta in np.arange(nn)*2*pi/nn+alpha:
    th=theta+rng.uniform(-.041,.041);ll=l+rng.uniform(-.027,.027);dir=np.array([np.sin(th)*np.cos(ll),np.sin(ll),np.cos(th)*np.cos(ll)]);p=f.geo(*dir);x,y,z=p
    if z>.045 and y<.735 and y>.22 and abs(x-f.cx)<.315:continue
    n=normalize(dir);dv=np.array([0.,1.,0.]);v=normalize(dv-n*(n@dv));u=normalize(np.cross(v,n));rad=rng.uniform(.0082,.0123);offset=p+n*.002;q,g,uv=sphere(lambda a,b,c:offset+a[...,None]*u*rad*(1+.13*b)[...,None]+b[...,None]*v*rad*1.37+c[...,None]*n*.0053,10,15);b.add('Accessoires-HD',m['seed'],(q,g,uv),rgb('deae63')*rng.uniform(.87,1.07))
 if id in ['carotte','fraise','tomate','aubergine','petitpois','citrouille','poire','pomme','citron','orange']:
  if id in ['carotte','fraise','tomate','aubergine']:
   leaves=9 if id=='carotte' else 7
   for i in range(leaves):
    t=i*2*pi/leaves+.17;L=(.16+.065*rng.random()) if id!='carotte' else .11+.11*rng.random();rise=(.30+.13*rng.random()) if id=='carotte' else .13+.07*rng.random();droop=(.07+.06*rng.random()) if id=='carotte' else .15+.065*rng.random();wid=.035+.02*rng.random() if id=='carotte' else .052+.020*rng.random();blade(f,base,t,L,wid,rise,droop,GREEN*rng.uniform(.82,1.08),rng,leafshape=2 if id=='carotte' else 1)
  else:
   t=np.linspace(0,1,18);p=np.stack([base[0]+.024*t*t,base[1]+.093*t,base[2]-.021*t],-1);r=(.014 if id=='citrouille' else .010)*(1-.48*t);b.add('Accessoires-HD',m['seed'],tube(p,r,r*.88,11),rgb('81643d'))
   for i in range(2 if id in ['pomme','poire','petitpois'] else 1):blade(f,p[9]+[0,.005,0],(.28 if i==0 else 2.85),.187,.052,.133,.085,rgb('628b42'),rng)
 if id=='brocoli':
  for i in range(58):
   a=i*2.39996;u=(i+.5)/58;rad=.373*np.sqrt(u);x=f.cx+np.cos(a)*rad;z=.01+np.sin(a)*rad*.77;y=top-.081-.042*u+.075*(1-u);rr=rng.uniform(.071,.098);p=np.array([x,y,z]);b.add('Accessoires-HD',m['seed'],bulb(p,[rr,rr*.83,rr],14,22),rgb('4e773b')*rng.uniform(.87,1.13));
   for j in range(5):
    q=j*2*pi/5+u*.53;loc=p+np.array([np.cos(q)*.047,.048,np.sin(q)*.043]);ss=rr*.47;b.add('Accessoires-HD',m['seed'],bulb(loc,[ss,ss*.76,ss],9,15),rgb('628b46')*rng.uniform(.89,1.09))
 if id=='champignon':
  def cap(x,y,z):
   return np.stack([f.cx+.496*x,top-.065+(.187 if np.mean(y)>2 else .174)*np.maximum(0,y)+.04*np.minimum(y,0),.010+.393*z],-1)
  p,tri,uv=sphere(cap,49,89);col=np.broadcast_to(rgb('aa805b'),(len(p),3)).copy();u=smooth((top-.056-p[:,1])/.03);col=mix(col,np.broadcast_to(rgb('e3c9a8'),col.shape),u);b.add('Accessoires-HD',m['seed'],(p,tri,uv*4),col)
 if id=='myrtille':
  for i in range(6):blade(f,base,i*2*pi/6,.093,.017,.024,.021,rgb('565d7c'),rng)
