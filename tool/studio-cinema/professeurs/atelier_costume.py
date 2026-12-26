"""Capuche cousue au modèle, avec emmanchure et vrais poids du buste original (plutôt qu'un col rigide posé sur le cou)."""
from surfaces_hd import *
from scipy.spatial import cKDTree

def veste(f,src):
 a=f.b.a;im=atlas_hoodie(str(src));orig=a.g['meshes'][0]['primitives'][0];at=orig['attributes'];p=a.ac(at['POSITION']);u=a.ac(at['TEXCOORD_0']);j=a.ac(at['JOINTS_0']);wg=a.ac(at['WEIGHTS_0']);uv=u%1.;pix=im[(uv[:,1]*(im.shape[0]-1)).astype(int),(uv[:,0]*(im.shape[1]-1)).astype(int)].astype(float)/255.;ma=pix.max(1);mi=pix.min(1);cloth=((ma-mi)/np.maximum(.05,ma)>.25)&(ma>.17)&(ma<.89);srcsel=cloth&(p[:,1]>-.18)&(p[:,1]<.14)&(np.abs(p[:,0])<.345)&(p[:,2]<.36)&((np.isin(j,[5,6,7,27,28,29,30,31])*wg).sum(1)<.34);data=np.flatnonzero(srcsel);assert len(data)>30;tree=cKDTree(p[data]);sample=(p[:,1]>-.16)&(p[:,1]<-.028)&(p[:,2]>.14)&(np.abs(p[:,0])>.14)&(np.abs(p[:,0])<.25)&cloth;base=np.median(pix[sample],axis=0) if sample.sum()>10 else rgb(COATS[f.id]);base=np.clip(base*(1.015+.025*(base<.35)),0,1)
 def weights(q):
  dist,ix=tree.query(q,k=5);J=j[data[ix]];W=wg[data[ix]]/(.007+dist[...,None])**2;acc=np.zeros((len(q),52))
  np.add.at(acc,(np.arange(len(q))[:,None,None],J),W);order=np.argsort(acc,axis=1)[:,-4:][:,::-1];w=np.take_along_axis(acc,order,axis=1);w=w/np.maximum(w.sum(1,keepdims=True),1e-8);order[w<1e-7]=0;return order.astype('u1'),w.astype('f4')
 S=256;Y,X=np.mgrid[:S,:S]/S;xx=(X*19)%1;vv=2*pi*(Y*19-.29*np.abs(np.sin(pi*xx)));fiber=np.sin(vv)*.19+np.sin(2*vv+.4)*.06+np.cos(2*pi*X*38)*.17;dy,dx=np.gradient(fiber);N=normalize(np.stack([-dx,-dy,np.ones_like(dx)*.93],-1));nti=tex_of(a,N*.5+.5,'Jersey • armure tricotée • normal');rm=.80+.08*fiber;rt=tex_of(a,np.stack([np.ones_like(rm),rm,np.zeros_like(rm)],-1),'Jersey • rugosité du fil',True);m=a.mat('HD • Capuche en jersey de coton / couture',rough=1.,normalTex=(nti,.58),orm=rt,double=True);eyelet=a.mat('HD • Œillets textile brunis','77665b',.42,.27);cord=a.mat('HD • Cordon de coton cassé','e9d8bd',.76,normalTex=(nti,.34));f.b._costume_poinds=weights
 def add(mt,geo,c):
  q,tri,uv=geo;f.b.add('Accessoires-HD',mt,geo,c,node=weights(q))
 # Full shoulder-to-neck sleeve, swept from the opening down into the measured true shirt envelope.
 K,T=np.meshgrid(np.linspace(0,1,31),np.linspace(-pi,pi,117),indexing='ij')
 def surface(k,t):
  cr=np.cos(t);sn=np.sin(t);front=smooth((cr+.05)/1.01);back=smooth((-cr+.12)/.98);V=np.exp(-np.power(sn/.40,2))*front;rx=.115+.172*k+.013*np.sin(pi*k);rz=.115+.126*k+.011*np.sin(pi*k);cz=.021+.047*k+.007*np.sin(pi*k);x=f.cx+rx*sn;z=cz+rz*cr;hi=.152+.052*back+.006*np.sin(t+1)-.047*V;lo=-.043+.040*back-.025*V+.016*sn*sn;y=(1-k)*hi+k*lo+.007*np.sin(3*t-.35+k*4)*np.sin(pi*k)+.009*np.sin(pi*k)**2;return np.stack([x,y,z],-1)
 P=surface(K,T);U=np.stack([(T+pi)/(2*pi)*6,K*3.3],-1);C=base[None,None]*(.895+.105*K+.036*np.sin(K*pi*2+.6*np.sin(T)))[...,None];add(m,(P.reshape(-1,3),grid(*K.shape,rev=True),U.reshape(-1,2)),np.clip(C.reshape(-1,3),0,1))
 # The underside is hemmed, not open; it overlaps the old chest by 15–24 mm at the front and back.
 s=np.linspace(0,1,6)[:,None];outer=P[-1];inn=outer.copy();inn[:,0]=f.cx+(inn[:,0]-f.cx)*.92;inn[:,2]=.065+(inn[:,2]-.065)*.91;inn[:,1]-=.025;Q=(1-s[...,None])*outer+s[...,None]*inn;uu=np.stack(np.broadcast_arrays((T[0:1]+pi)/pi,s),-1);add(m,(Q.reshape(-1,3),grid(*Q.shape[:2],rev=True),uu.reshape(-1,2)),base*.89)
 # The shoulder roll follows the draped layer. No flat disk: elliptical changing cross section and side folds.
 for sd in (-1,1):
  t=np.linspace(0,1,64);th=sd*(.13+(pi-.14)*t);pc=surface(.48+.035*np.cos(t*2*pi),th);cr=np.cos(th);sn=np.sin(th);out=np.stack([sn,.13+0*t,cr],1);r=(.009+.041*np.sin(t*pi)**.65+.011*t);pc+=out*(.004+.54*r[:,None]);pc[:,1]+=.008;geo=tube(pc,r,r*.79,13);add(m,geo,np.clip(base*1.04,0,1))
  seam=pc+(out*.75+[0,.58,0])*r[:,None]
  for i in range(3,60,4):add(m,tube(seam[i:i+3],.00095,.0008,5),np.clip(base*1.26,0,1))
  th=sd*.438;pc=surface(.73,th);pc[2]+=.012;tt=np.linspace(0,2*pi,29);loop=pc+np.stack([.0098*np.cos(tt),.008*np.sin(tt),.0014*np.sin(tt)],1);add(eyelet,tube(loop,.0021,.0017,7),None);t=np.linspace(0,1,24);line=pc+np.stack([sd*(.008*np.sin(pi*t)+.010*t),-.118*t,.007+.059*t-.016*t*t],1);rr=.0049*(1-.18*t);add(cord,tube(line,rr,rr,8),None);add(cord,bulb(line[-1],[.0057,.008,.0055],7,14),None)
