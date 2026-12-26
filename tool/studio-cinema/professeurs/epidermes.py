"""Matières botaniques multiscales : bourgeons fermés de Brassica et fibrilles radiales d’Agaricus, sans photo ni texture externe."""
from geometrie import *
from scipy.ndimage import gaussian_filter,map_coordinates

def matiere(f,sp):
 rng=np.random.default_rng(12643 if sp=='brocoli' else 7719);W=672;H=672;yy,xx=np.mgrid[:H,:W];rnd=rng.normal(size=(H,W));
 def nf(sig):
  a=gaussian_filter(rng.normal(size=(H,W)),sig,mode='wrap');return a/max(a.std(),1.e-6)
 def texture(ss,name,im,jpeg=False):return ss.image(name,Image.fromarray(np.uint8(np.clip(im,0,1)*255+.5)),jpeg)
 a=f.b.a;morb=nf(27);spec=sp=='brocoli'
 if spec:
  # Jittered close-packed heads with a faint cleft between paired sepals, and occasional new paler buds. All stamps wrap in U/V.
  high=np.zeros((H,W),'f4');pig=np.zeros_like(high);cleft=np.zeros_like(high);flank=np.zeros_like(high);N=24;step=W/N
  for gy in range(N):
   for gx in range(N):
    cx=(gx+.5*(gy%2)+rng.uniform(-.26,.26))*step;cy=(gy+rng.uniform(-.26,.26))*step;theta=rng.uniform(-np.pi,np.pi);u=rng.uniform(.39,.55)*step;v=rng.uniform(.37,.52)*step;rg=int(np.ceil(max(u,v)*1.36));X=np.arange(int(cx-rg),int(cx+rg+1));Y=np.arange(int(cy-rg),int(cy+rg+1));x=X[None,:]-cx;y=Y[:,None]-cy;U=(x*np.cos(theta)+y*np.sin(theta))/u;V=(-x*np.sin(theta)+y*np.cos(theta))/v;R=U*U+V*V;inside=np.clip(1.-R,0,1);dome=inside**.71;sepal=np.exp(-((U+.11*np.sin(V*2))/.14)**2-(V/.76)**6)*dome;h=dome*rng.uniform(.85,1.12)-.115*sepal;iy=np.ix_(Y%H,X%W);mask=h>high[iy];pig[iy]=np.where(mask,rng.uniform(-.18,.21)*dome,pig[iy]);cleft[iy]=np.where(mask,sepal,cleft[iy]);flank[iy]=np.where(mask,np.maximum(0,(U-.12)/.97)*dome,flank[iy]);high[iy]=np.maximum(high[iy],h)
  high=gaussian_filter(high,.82,mode='wrap');val=.837+.112*high+.051*pig+.025*morb-.030*cleft;C=np.stack([val*.977+.011*high,val+.011*high,val-.016*high],-1);rough=.83+.079*(1-high)-.030*high+.011*nf(7);height=3.35*high-.29*cleft+.093*nf(1.0);nscale=.91;name='Brassica • boutons fermés, paires de sépales et légère pruine'
 else:
  # Fine fascicles oriented along the cap radius (latitude of its spherical UV), with dusty microscopic scales.
  v=yy/H;u=xx/W;shiftX=1.5*np.sin(2*np.pi*v*4+.56*np.sin(2*np.pi*u*3))+1.35*np.sin(2*np.pi*u*5-2*np.pi*v*3);fib=map_coordinates(nf((19.,.78)),[yy,xx+shiftX],order=1,mode='wrap');fib=np.clip(fib,-2.5,2.5);lentic=nf((3.5,1.3));dust=np.clip((lentic-.66)*.67,0,1);val=.957+.018*morb-.022*np.maximum(0,fib)-.017*dust;C=np.stack([val+.005*dust,val-.005*dust,val-.015*dust],-1);rough=.68+.045*dust+.032*nf(9.5)-.017*nf((9,1.8));height=.265*fib+.075*nf(.73)+.20*dust;nscale=.71;name='Agaricus • fibrilles et cuticule mate'
 dy=(np.roll(height,-1,0)-np.roll(height,1,0))*.5;dx=(np.roll(height,-1,1)-np.roll(height,1,1))*.5;N=normalize(np.stack([-dx,-dy,np.ones_like(dx)],-1));bi=texture(a,name+' • couleur',C,True);ni=texture(a,name+' • relief',N*.5+.5);ri=texture(a,name+' • rugosité',np.stack([np.ones_like(rough),np.clip(rough,.16,.99),np.zeros_like(rough)],-1),True);m=a.mat('Studio • '+name,rough=1.,baseTex=bi,normalTex=(ni,nscale),orm=ri,double=True);ex=a.g['materials'][m].setdefault('extensions',{});ex['KHR_materials_specular']={'specularFactor':.57 if spec else .77};
 if 'KHR_materials_specular' not in a.g['extensionsUsed']:a.g['extensionsUsed'].append('KHR_materials_specular')
 return m
