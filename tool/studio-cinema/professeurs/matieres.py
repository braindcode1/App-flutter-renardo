"""Matières PBR glTF des professeurs ; albédo, rugosité et relief réellement embarqués."""
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
from geometrie import rgb,smooth
# Identités au plus près des uniformes et cartouches de la série (pas d'asset externe).
PROFILES={
'ours':('pelage','a87948','edcd9c','764321',.49,.405,.38),'souris':('pelage','aaa4b2','e9cfc5','764d80',.46,.41,.35),
'castor':('pelage','94704f','e6c19a','724222',.50,.40,.39),'chat':('pelage','677e9b','e9d4c2','476b84',.465,.415,.35),
'blaireau':('pelage','8c8987','e6d9c6','725235',.48,.415,.37),'raton':('pelage','868183','e2d3bb','7c6246',.475,.415,.36),
'loup':('pelage','827b79','decdb9','966e3d',.48,.42,.385),'ecureuil':('pelage','b06b3d','f2ce9f','6b462a',.455,.425,.36),
'faon':('pelage','ae8456','edcda3','735635',.445,.435,.365),'herisson':('pelage','a48662','ecd4ae','725037',.47,.40,.37),
'marmotte':('pelage','a07d5a','e7cda7','775739',.49,.40,.38),'mouton':('laine','d6cebb','debd9e','847251',.48,.41,.36),
'fraise':('akene','d5353e','f06759','783b38',.475,.419,.36),'carotte':('racine','ef862b','ffa445','8a5a32',.47,.433,.36),
'citron':('agrume','e8c333','f6d652','887839',.499,.405,.36),'orange':('agrume','e89429','f4aa43','85532a',.48,.425,.37),
'pomme':('cire','c75e47','e78764','7b5b39',.475,.425,.36),'poire':('poire','aec348','c3d467','77673c',.455,.45,.37),
'aubergine':('cire','735080','a76c9e','694b76',.46,.445,.36),'myrtille':('pruine','6675a7','9097c0','65658d',.47,.41,.365),
'citrouille':('courge','dc8538','efa352','865e36',.49,.395,.37),'brocoli':('floret','66964b','84ab63','656e3e',.435,.415,.34),
'champignon':('chapeau','d6b792','e9cbaa','775e42',.44,.408,.35),'tomate':('cire','cf4d40','ee7663','854d34',.485,.413,.36),
'petitpois':('pois','809f49','a2bd68','64703e',.46,.413,.355)}
ANIMALS={k for k,v in PROFILES.items() if v[0] in ('pelage','laine')}
def mats(a,key,rng,version=2):
 typ,base,muz,eye,*_=PROFILES[key];S=512;y,x=np.mgrid[:S,:S]; xx=x/S;yy=y/S
 noise=lambda scale:gaussian_filter(rng.normal(size=(S,S)),scale,mode='wrap')
 def std(z):return z/(np.std(z)+1e-8)
 if key in ANIMALS:
  # fibres groupées et orientées sans rayures régulières
  h=std(noise((4.3,.7)))*.29+std(noise((6.4,1.8)))*.12+std(noise(.9))*.14; var=.009; rough=.78
 elif typ=='agrume':
  h=std(noise(.75))*.14+std(noise(3))*.11
  for i in range(2600):
   px,py=rng.uniform(0,S,2);r=rng.uniform(.9,3.8);X=np.arange(int(px)-6,int(px)+7);Y=np.arange(int(py)-6,int(py)+7);d=((X[None,:]-px)**2+(Y[:,None]-py)**2)/r**2;h[Y[:,None]%S,X[None,:]%S]+=-.75*np.exp(-d)+.15*np.exp(-((np.sqrt(d)-1.0)/.35)**2)
  var=.013;rough=.48
 elif typ=='racine':
  h=std(noise((.76,3.4)))*.17+std(noise((3.,7.)))*.13+.12*np.sin(yy*np.pi*90+2.*np.sin(xx*12*np.pi));var=.016;rough=.63
 elif typ in ('akene','courge','poire'):
  h=std(noise(1))*.13+std(noise(2.8))*.17+std(noise(8.))*.075;var=.013;rough=.45 if typ=='akene' else .58
 else:
  h=std(noise(.85))*.14+std(noise(2.8))*.065;var=.010;rough=.4 if typ=='cire' else .64
 dx=(np.roll(h,-1,1)-np.roll(h,1,1))*.75;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*.75;N=np.stack([-dx,-dy,np.ones_like(h)],-1);N/=np.linalg.norm(N,axis=2,keepdims=True)
 im=lambda ar:Image.fromarray(np.uint8(np.clip(ar,0,1)*255+.5));nr=a.image('HD_Anatomie_'+key+'_normal',im(N*.5+.5));R=np.clip(rough+.035*std(noise(1.7))+.04*h,.15,.96);orm=a.image('HD_Anatomie_'+key+'_rugosite',im(np.stack([np.ones_like(R),R,np.zeros_like(R)],-1)),True)
 C=.987+var*std(noise(3.2))+.006*std(noise(1.));ct=a.image('HD_Anatomie_'+key+'_pigment',im(np.stack([C,C-.003,C-.007],-1)),True)
 d={};d['head']=a.mat('HD • Peau organique' if key not in ANIMALS else 'HD • Fourrure courte',rough=1,coat=.11 if typ in ('akene','cire','agrume') else 0.,normalTex=(nr,.75 if key not in ANIMALS else .48),baseTex=ct,orm=orm);d['fine']=a.mat('HD • Rebords paupières et lèvres',rough=.58,coat=.045);d['brow']=a.mat('HD • Sourcils velours',rough=.76);d['nose']=a.mat('HD • Nez satiné',rough=.52,coat=.09,normalTex=(nr,.27));d['nostril']=a.mat('HD • Fond des narines',rough=.85);d['inner']=a.mat('HD • Intérieur de la bouche',rough=.65);d['tongue']=a.mat('HD • Langue',rough=.54,coat=.1);d['frame']=a.mat('HD • Monture acétate brun en volume','2c211e' if version>=7 else '372c29',.31 if version>=7 else .34,coat=.19);d['gold']=a.mat('HD • Charnières laiton brossé','a67a4d',.43,.44);d['ear']=a.mat('HD • Cartilage doux',rough=.68,normalTex=(nr,.13));d['hair']=a.mat('HD • Mèches de fourrure sculptées',rough=.72,normalTex=(nr,.57));d['leaf']=a.mat('HD • Pétales et nervures',rough=.58,normalTex=(nr,.15),double=True);d['seed']=a.mat('HD • Graines et bourgeons',rough=.62,normalTex=(nr,.22));d['tooth']=a.mat('HD • Incisives ivoire','f6e5c7',.36,coat=.07)
 # Atlas d’œil unique pour deux globes derrière des paupières en volume. Centre et regard dépendent des mm du mesh, pas du vieux scan UV.
 S=768;y,x=np.mgrid[:S,:S];X=(x/(S-1)-.5)*.255;Y=(.5-y/(S-1))*.275
 dx=X/.061;dy=(Y-(.020 if version>=3 else .004))/(.067 if version>=3 else .064);rr=np.hypot(dx,dy);theta=np.arctan2(dy,dx);pup=smooth((rr-(.596 if version>=2 else .495))/.055);lim=smooth((rr-.84)/.17);base=np.array(rgb(eye));phase=rng.uniform(0,6.28,5);fib=np.sin(61*theta+7*rr+1.6*np.sin(theta*8+phase[0]))*.55+np.sin(105*theta-13*rr+2*np.sin(theta*19+phase[1]))*.22+np.sin(33*theta+7*rr+phase[2])*.27;band=np.exp(-((rr-.68)/.19)**2);L=np.clip(.76+.41*band+.16*fib*band-.12*np.clip((Y/.07),-.8,1),.45,1.4);iris=base*L[...,None];iris=iris*(1-lim[...,None])+base*.43*lim[...,None];iris=np.array([.055,.043,.039])*(1-pup[...,None])+iris*pup[...,None];cov=1-smooth((rr-.992)/.027);sss=np.exp(-((np.abs(X)-.105)/.024)**2)*.10;sc=np.stack([.96-.10*sss,.925-.34*sss,.85-.29*sss],-1);col=sc*(1-cov[...,None])+iris*cov[...,None];# neutral/off-white views naturally reflect the area light, not a graphics decal.
 if version>=3:
  # One small, softly feathered standard portrait-card reflection baked into the portable iris. Native area lights still add real corneal highlights.
  u=np.hypot((X+.012)/.0064,(Y-.040)/.0079);gl=(1-smooth((u-.70)/.35))*.89;col=col*(1-gl[...,None])+np.array([1.,.971,.903])*gl[...,None];u=np.hypot((X-.015)/.0027,(Y+.008)/.0025);gl=(1-smooth((u-.30)/.75))*.39;col=col*(1-gl[...,None])+np.array([.85,.88,.90])*gl[...,None]
 if version>=20:
  from portrait_vivant import iris
  col=iris(X,Y,({'ours':'875334','fraise':'865548'} if version>=22 else {'ours':'755333','fraise':'815349'}).get(key,eye),key,version)
 eyeTex=a.image('HD_Iris_'+key+'_radial',im(col),True);d['eye']=a.mat('HD • Cornée et iris '+key,rough=.20 if version>=2 else .30,coat=.56 if version>=2 else .39,baseTex=eyeTex);return d
