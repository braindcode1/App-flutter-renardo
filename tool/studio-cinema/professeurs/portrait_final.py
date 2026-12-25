"""Derniers points de lecture en gros plan : couture en volume, direction des mèches, commissures et regard fermé."""
from geometrie import *
from math import pi

def finaliser(f):
 b=f.b
 # Sculpturiert small individual ribbons following the actual curvature of the main hair locks.
 # Existing 39 x 18 UV flow defines strand direction even when the wig flips between characters.
 for (gr,mt),parts in list(b.parts.items()):
  if gr=='Accessoires-HD' and mt==f.m['hair'] and f.animal:
   for P,F,U,N,C,J,W,D in list(parts):
    if len(P)!=39*18:continue
    pc=P.reshape(39,18,3);nn=N.reshape(pc.shape);c=C.reshape(pc.shape)
    for k in (0,2,4,6,8,10,12,14,16):
     t=np.linspace(0,1,39);v=(k+1.4*np.sin(t*pi+k*.13))%17;kk=np.floor(v).astype(int);mix=(v-kk)[:,None];xn=np.arange(39);sm=normalize((1-mix)*nn[xn,kk]+mix*nn[xn,(kk+1)%17]);q=(1-mix)*pc[xn,kk]+mix*pc[xn,(kk+1)%17];ra=.00019+.0018*(np.maximum(0,np.sin(t*pi))**.61)*(1-.24*t);q=q+sm*ra[:,None]*.44;col=((1-mix)*c[xn,kk]+mix*c[xn,(kk+1)%17])*(.91+.13*((k%3)/2));g=tube(q[2:-2],ra[2:-2],ra[2:-2]*.94,5);b.add(gr,mt,g,np.repeat(np.clip(col[2:-2],0,1),6,axis=0))
  if gr=='paupieres' and mt==f.m['fine']:
   for P,F,U,N,C,J,W,D in list(parts):
    key=next((k for k in D if k.startswith('haut')),None)
    if not key or len(P)!=900:continue
    side=1 if key.endswith('G') else -1;pp=P.reshape(12,75,3);sh=(P+D[key]).reshape(pp.shape);x=pp[0,:,0];t=((x-f.cx-side*f.ex)/f.sx);top,lo=f.aperture(side,t);rest=pp[0].copy();rest[:,2]+=.0042
    yc=lo+(.022+.004*np.cos(t*2))*np.maximum(0,1-t*t);z=np.array([np.interp(yc[j],sh[:,j,1],sh[:,j,2]) for j in range(len(x))]);cl=np.stack([x,yc,z+.0051],1);r=.0004+.0038*np.maximum(0,1-t*t)**.66;geo=tube(rest,r,r*.75,7);dest=tube(cl,r,r*.75,7);b.add(gr,f.m['brow'],geo,np.clip(f.base*.30+rgb('32221b')*.34,0,1),morph={key:dest[0]-geo[0]})
  if gr=='langue':
   for j,(P,F,U,N,C,J,W,D) in enumerate(parts):
    for k in ('ouvert','rond','langue','etire'):
     if k in D:D[k][:,2]+=.015 if k in ('ouvert','langue') else .011
    cc=np.clip(1.-np.abs((P[:,0]-f.cx)/f.mw),0,1);col=C*(.91+.13*cc[:,None]);parts[j]=(P,F,U,N,np.clip(col,0,1),J,W,D)
 # The small upper dental arcade appears only in open vowels; no protruding teeth at rest for other teachers.
 if f.id!='castor':
  t=np.linspace(-.82,.82,53);T,K=np.meshgrid(t,np.linspace(0,1,6))
  def dental(shape=None):
   x,line,gap,rr=f.lip(t,shape);X=np.tile(x,(len(K),1));Y=line+gap-(.03+.36*K)*gap*np.maximum(0,1-(T/.84)**4);Z=f.surf(X,Y)+(.014 if shape in ('ouvert','rond','sourire','etire','langue') else -.002)+.0020*np.sin(K*pi)
   P=np.stack([X,Y,Z],-1);return P.reshape(-1,3),grid(*K.shape,rev=True),np.stack([(T/.82+1)/2,K],-1).reshape(-1,2)
  g=dental();ds={k:dental(k)[0]-g[0] for k in ['ouvert','rond','sourire','etire','moue','triste']};c=np.ones((len(g[0]),3))*(.91+.073*K.reshape(-1,1));b.add('interieur',f.m['tooth'],g,c,morph=ds)
 # Two actual, rounded collar lobes converge beside the drawstrings. The body print/UV and proportions remain original.
 mat=next((i for i,m in enumerate(b.a.g['materials']) if 'Capuche en jersey' in m['name']),None)
 if mat is not None and f.V<9:
  original=b.parts[('Accessoires-HD',mat)][0];base=np.median(original[4],axis=0);m=f.b.a
  for side in (-1,1):
   t=np.linspace(0,1,61);theta=side*(.14+2.99*t);sn=np.sin(theta);cr=np.cos(theta);fr=np.clip(cr,0,1);X=f.cx+.201*sn;Y=.097+.073*np.sin(pi*t*.84)+.020*t-.027*fr;Z=-.012+.164*cr
   p=np.stack([X,Y,Z],1);R=.017+.040*np.sin(pi*t)**.64+.009*smooth(t/.23);geo=tube(p,R,R*.77,15);J=np.tile([2,4,0,0],(len(geo[0]),1)).astype('u1');W=np.tile([.85,.15,0,0],(len(geo[0]),1)).astype('f4');b.add('Accessoires-HD',mat,geo,base*np.array([1.13,1.10,1.09]),node=(J,W))
   # Small topstitch segments follow the outward hem; they never cross into the neck.
   for i in range(3,56,4):
    u=t[i:i+3];q=p[i:i+3]+np.stack([.72*sn[i:i+3],.53+0*u,.70*cr[i:i+3]],1)*R[i:i+3,None];g=tube(q,.0011,.00085,5);jj=np.tile([2,4,0,0],(len(g[0]),1)).astype('u1');ww=np.tile([.85,.15,0,0],(len(g[0]),1)).astype('f4');b.add('Accessoires-HD',mat,g,np.clip(base*1.23,0,1),node=(jj,ww))
