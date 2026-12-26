"""Brassica cinématographique. Isosurface union douce de bouquets + phyllotaxie des boutons ; couronne continue, aucune bille rapportée."""
from geometrie import *
from math import pi
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
from botanique_complexe import legume_matiere
def iso(field,axes):
 # Marching tetrahedra avec arêtes globalement partagées. L’orientation de chaque triangle est confrontée au gradient réel.
 n,m,o=field.shape;flat=field.ravel();shape=(n-1,m-1,o-1);offs=np.array([0,m*o,m*o+o,o,1,m*o+1,m*o+o+1,o+1]);v=(field<0);low=v[:-1,:-1,:-1].copy();high=low.copy()
 for i,j,k in [(0,0,1),(1,0,0),(1,0,1),(0,1,0),(0,1,1),(1,1,0),(1,1,1)]:
  p=v[i:i+n-1,j:j+m-1,k:k+o-1];low &=p;high|=p
 xx,yy,zz=np.nonzero(high&~low);base=xx*m*o+yy*o+zz;cells=base[:,None]+offs;edge_arrays=[]
 for ti in ([0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]):
  ids=cells[:,ti];state=((flat[ids]<0)*[1,2,4,8]).sum(1)
  for code in range(1,15):
   which=ids[state==code]
   if not len(which):continue
   ins=[i for i in range(4) if (code>>i)&1];out=[i for i in range(4) if i not in ins];sets=[]
   if len(ins)==1 or len(out)==1:
    a,bs=(ins[0],out) if len(ins)==1 else (out[0],ins);sets=[[(a,b) for b in bs]]
   else:
    a,b=ins;c,d=out;sets=[[(a,c),(a,d),(b,c)],[(a,d),(b,d),(b,c)]]
   for template in sets:edge_arrays.append(which[:,np.array(template).ravel()].reshape(-1,3,2))
 edges=np.sort(np.concatenate(edge_arrays).reshape(-1,2),axis=1).astype('int64');maxnode=field.size;keys,inv=np.unique(edges[:,0]*maxnode+edges[:,1],return_inverse=True);a=keys//maxnode;b=keys%maxnode;l=flat[a]/(flat[a]-flat[b]);q1=np.array(np.unravel_index(a,field.shape)).T;q2=np.array(np.unravel_index(b,field.shape)).T;xyz=q1+(q2-q1)*l[:,None];origin=np.array([k[0] for k in axes]);step=np.array([k[1]-k[0] for k in axes]);P=origin+xyz*step;F=inv.reshape(-1,3);gd=np.gradient(field,*step);V=np.stack([map_coordinates(c,xyz.T,order=1,mode='nearest') for c in gd],1);g=V[F].mean(1);cross=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);flip=np.sum(cross*g,1)<0;F[flip]=F[flip,::-1];good=np.linalg.norm(cross,axis=1)>1.e-10;return P,F[good],normalize(V)
def construire(f,rng):
 m=legume_matiere(f,'brocoli');Y=f.cy+f.ry+.022;th0=.29;x0=f.cx;z0=.011
 centres=[];radii=[]
 centres.append(np.array([x0-.029,Y+.045,z0-.015]));radii.append(np.array([.143,.134,.137]))
 for count,rx,rz,rh,rv in [(5,.150,.113,.132,.122),(10,.298,.224,.117,.103)]:
  for j in range(count):
   th=th0+j*2*pi/count+rng.uniform(-.090,.090);rr=rng.uniform(.92,1.07);x=x0+rx*rr*np.sin(th);z=z0+rz*rr*np.cos(th);y=Y+(.011 if count==5 else -.040)+rng.uniform(-.018,.028)+.013*np.sin(th*3+.4);centres.append(np.array([x,y,z]));radii.append(np.array([rh*rng.uniform(.87,1.12),rv*rng.uniform(.87,1.16),rh*rng.uniform(.81,1.07)]))
 if f.V>=15:
  # Couronne plus large que le stipe ; les angles extérieurs se replient vers les épaules et le cœur du bouquet monte plus haut.
  for i,q in enumerate(centres):
   q[0]=x0+(q[0]-x0)*(1.15 if i>=6 else 1.08);q[2]=z0+(q[2]-z0)*(1.11 if i>=6 else 1.05);q[1]+=.044 if i==0 else .022 if i<6 else -.012
 cs=np.array(centres);rs=np.array(radii);ax=(np.linspace(x0-(.55 if f.V>=15 else .489),x0+(.55 if f.V>=15 else .489),139 if f.V>=15 else 125,dtype='f4'),np.linspace(Y-.190 if f.V>=15 else Y-.185,Y+(.271 if f.V>=15 else .220),76 if f.V>=15 else 66,dtype='f4'),np.linspace(z0-(.45 if f.V>=15 else .406),z0+(.45 if f.V>=15 else .406),118 if f.V>=15 else 108,dtype='f4'));X,YY,Z=np.meshgrid(*ax,indexing='ij',sparse=True);field=np.full((len(ax[0]),len(ax[1]),len(ax[2])),.8,'f4')
 def add(c,r,k):
  ds=(np.sqrt(((X-c[0])/r[0])**2+((YY-c[1])/r[1])**2+((Z-c[2])/r[2])**2)-1)*min(r);h=np.clip(.5+.5*(ds-field)/k,0,1);field[:]=ds*(1-h)+field*h-k*h*(1-h)
 for ct,rr in zip(cs,rs):
  add(ct,rr,.033)
  # Smaller flower-head lobes rise out of each main bouquet, all fused geometrically.
  for j in range(7):
   th=j*2*pi/7+rng.uniform(-.26,.26);rad=rng.uniform(.45,.79);phi=rng.uniform(.42,.77);c=ct+rr*np.array([rad*np.sin(th),phi,rad*np.cos(th)]);dv=rng.uniform(.031,.050);add(c,np.array([dv*1.04,dv*.86,dv]),.017)
 P,F,N=iso(field,ax);tri=P[F];area=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1);height=(tri[:,0,1]-Y);prob=area*np.clip(.34+3*(height+.093),.10,1.35);K=4100;ix=rng.choice(len(F),K,p=prob/prob.sum());a=np.sqrt(rng.random(K));b=rng.random(K);B=np.stack([1-a,a*(1-b),a*b],1);buds=(P[F[ix]]*B[:,:,None]).sum(1);tr=cKDTree(buds);dist,ci=tr.query(P,k=4);width=rng.uniform(.010,.018,K);amp=rng.uniform(.0028,.0068,K);ww=np.exp(-1.35*(dist/width[ci])**2);small=(amp[ci]*ww).sum(1);pollen=(rng.uniform(-.23,.29,K)[ci]*ww).sum(1);mask=smooth((P[:,1]-(Y-.094))/.128);H=np.clip(small,0,.0122)*(.51+.49*mask);P=P+N*H[:,None];hgt=(P[:,1]-Y);value=np.clip(.07+.44*smooth((hgt+.068)/.175)+H*21+pollen*.18+.09*N[:,1],0,.94);
 if f.V>=17:value=np.clip(.112+.19*smooth((hgt+.068)/.175)+.31*np.max(ww,axis=1)+pollen*.18+.076*N[:,1],0,.90)
 base=np.broadcast_to(rgb('284b3a' if f.V>=17 else '294d37'),(len(value),3));tips=np.broadcast_to(rgb('689058' if f.V>=17 else '638b46'),base.shape);col=mix(base,tips,value);under=(1-smooth((hgt+.092)/.086))*(1-smooth((N[:,1]+.60)/.90));col=mix(col,np.broadcast_to(rgb('64905a'),base.shape),.75*under);uv=np.stack([(P[:,0]*1.3+P[:,2]*.75)*8,P[:,1]*9],1);
 if f.V>=16:
  # Les tétraèdres de l’isovaleur peuvent avoir une quasi-aire de 1e-12 :
  # en ce point seul, la normale du champ continu est mieux conditionnée que la somme des aires du maillage discret.
  n_post=normals(P,F);valid=np.linalg.norm(n_post,axis=1)>.9997;n_post[~valid]=N[~valid];f.b.add('Accessoires-HD',m,(P,F,uv),np.clip(col,0,1),norm=n_post)
 else:f.b.add('Accessoires-HD',m,(P,F,uv),np.clip(col,0,1))
 # Short anatomical forks connect deep inside the stalk and each peripheral cluster. Foreground forks are concealed, not disconnected rods.
 for j,(end,rr) in enumerate(zip(cs[6:],rs[6:])):
  v=end-[x0,Y,z0];th=np.arctan2(v[0],v[2]);vis=np.cos(th);
  if f.V>=17 and vis>(.29 if f.V>=18 else -.21):continue # Foreground forks are integrated into the stalk, never light green floating fingers.
  high=(.698+.028*max(0,vis) if f.V>=15 else .761+.053*max(0,vis));frac=np.clip((high-f.cy)/f.ry,-.97,.97);ds=np.sqrt(1-frac*frac);surface=f.geo(ds*np.sin(th),frac,ds*np.cos(th));inside=np.array([x0+(surface[0]-x0)*(.905 if f.V>=15 else .81),high-.018,z0+(surface[2]-z0)*(.905 if f.V>=15 else .81)]);E=end+np.array([.0,-rr[1]*.31,0]);t=np.linspace(0,1,25);q=inside+(E-inside)*t[:,None];q[:,0]+=.009*np.sin(th)*np.sin(pi*t);q[:,1]+=.008*np.sin(pi*t);
  if f.V>=15:
   # Nervure souple, enchâssée dans le front sur la moitié de son trajet, puis soudée sous un bouquet.
   bulge=(.041 if f.V>=18 else .066)*np.sin(pi*t)**.77;q[:,0]+=np.sin(th)*bulge;q[:,2]+=np.cos(th)*bulge*.83
  rad=((.040-.019*t) if f.V>=18 else (.054-.030*t) if f.V>=15 else (.034-.014*t))*(1-.20*max(0,vis));g=tube(q,rad,rad*.81,11);c=np.array([rgb('85a665')*(1-ti)+rgb('5f8955')*ti for ti in np.repeat(t,12)]);f.b.add('Accessoires-HD',f.m['leaf'],g,c)
  for sign in (-1,1):
   t2=np.linspace(0,1,13);E2=E+np.array([np.cos(th)*sign*.043,.013,-np.sin(th)*sign*.043]);q2=q[15]+(E2-q[15])*t2[:,None];rad=.0128-.0042*t2;f.b.add('Accessoires-HD',f.m['leaf'],tube(q2,rad,rad*.8,7),rgb('74975d'))
