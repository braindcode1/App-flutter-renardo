"""Segmentation du vrai vêtement homologué sur son atlas : préserver les coutures et les poids d'origine, sans découpes triangulaires au col."""
from geometrie import *
from raffiner import atlas_hoodie
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import maximum_flow,breadth_first_order
from functools import lru_cache

@lru_cache(maxsize=3)
def selection(src):
 a=Asset(src);p=a.g['meshes'][0]['primitives'][0];at=p['attributes'];P=a.ac(at['POSITION']);I=a.ac(p['indices']).reshape(-1,3);j=a.ac(at['JOINTS_0']);wt=a.ac(at['WEIGHTS_0']);q=P[I].mean(1);# old face and garment share the same densely seamed primitive.
 ref=src.parent/'carotte.glb';im=atlas_hoodie(str(ref));uv=a.ac(at['TEXCOORD_0'])[I];coords=[uv.mean(1)]
 for co in ([.72,.14,.14],[.14,.72,.14],[.14,.14,.72],[.48,.48,.04],[.48,.04,.48],[.04,.48,.48],[.90,.05,.05],[.05,.90,.05],[.05,.05,.9]):
  coords.append(np.sum(uv*np.array(co)[None,:,None],axis=1))
 s=np.stack(coords,axis=1);sx=(s%1.*np.array([im.shape[1]-1,im.shape[0]-1])).round().astype(int);C=im[sx[:,:,1],sx[:,:,0]].astype(float);R,G,B=C[:,:,0],C[:,:,1],C[:,:,2];bl=((B>R*1.10+5)&(B>G*.99+1.4)).mean(1);skin=((R>B*1.26+6)&(R>G*1.03+3)).mean(1);y=q[:,1];dom=(wt*np.isin(j,[5,6,7,27,28,29,30,31])).sum(1)[I].mean(1)
 # Independent saturated uniform colour is strong evidence even where the original collar follows the head bone.
 val=2.3*(.115-y)/.118+9.3*(bl-.24)-5.8*skin-.80*dom
 val=np.where(y<-.065,85.,val);val=np.where(y>.237,-85.,val);val=np.where((y<.218)&(bl>.68),85.,val);val=np.where((y>.083)&(skin>.72),-75.,val)
 # Cut across genuine material or sharp boundaries; keep coherent small neutral-coloured knit, seams, strings.
 n=len(I);vv=np.unique(np.round(P,5),axis=0,return_inverse=True)[1][I];edges=np.sort(np.stack([vv,np.roll(vv,-1,axis=1)],-1).reshape(-1,2),axis=1);si=np.lexsort((edges[:,1],edges[:,0]));pairs=(edges[si][1:]==edges[si][:-1]).all(1);ia=si[:-1][pairs]//3;ib=si[1:][pairs]//3;good=(ia!=ib);ia,ib=ia[good],ib[good];t=P[I];norm=normalize(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]));sim=np.maximum(0,(norm[ia]*norm[ib]).sum(1));cap=np.rint(160+220*sim+320*(1-np.abs(bl[ia]-bl[ib]))**2).astype(int);nin=np.arange(n);S=n;E=n+1;posit=np.maximum(0,val)*228+1;neg=np.maximum(0,-val)*228+1;A=coo_matrix((np.r_[cap,cap,posit.astype(int),neg.astype(int)],(np.r_[ia,ib,np.full(n,S),nin],np.r_[ib,ia,nin,np.full(n,E)])),shape=(n+2,n+2),dtype=np.int64).tocsr()
 fl=maximum_flow(A,S,E);rs=(A-fl.flow).tocsr();rs.eliminate_zeros();vis=breadth_first_order(rs,S,directed=True,return_predecessors=False);mask=np.zeros(n+2,bool);mask[vis]=1;keep=mask[:n];assert np.all(keep[y<-.11]) and not np.any(keep[y>.25]);return keep

def sous_pull(f):
 # Safety lining BEHIND the original collar: seals only unavoidable scan gaps without hiding its silhouette,
 # role text, drawcords or shoulder seams. All visible design remains that of the teacher.
 m=f.b.a.mat('HD • Sous-patte de jersey',rough=.86,double=True);from surfaces_hd import COATS
 base=rgb(COATS[f.id]);K,T=np.meshgrid(np.linspace(0,1,18),np.linspace(-np.pi,np.pi,81),indexing='ij');cr=np.cos(T);sn=np.sin(T);rx=.094+.110*K;rz=.091+.093*K;cz=.024+.046*K;Y=.155-.275*K+.030*(1-np.maximum(0,cr));P=np.stack([f.cx+rx*sn,Y,cz+rz*cr],-1);j=np.zeros((K.size,4),'u1');j[:,0]=3;j[:,1]=4;w=np.zeros_like(j,'f4');w[:,0]=.49+.50*K.ravel();w[:,1]=1-w[:,0];f.b.add('Accessoires-HD',m,(P.reshape(-1,3),grid(*K.shape,rev=True),np.stack([(T+np.pi)/np.pi,K],-1).reshape(-1,2)),base*.84,node=(j,w))
