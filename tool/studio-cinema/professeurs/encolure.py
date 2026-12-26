"""Doublure de capuche originale : supprime la vue dans les triangles du fond sans effacer le cordon ni l'impression du hoodie.
Le pourtour de la doublure vient de la géométrie et du squelette du vrai vêtement, pas d'une texture photographique retouchée.
"""
from geometrie import *
from costume_original import selection
from surfaces_hd import COATS,tex_of
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator

def garnir(f,src):
 a=f.b.a;pr=a.g['meshes'][0]['primitives'][0];J=a.ac(pr['attributes']['JOINTS_0']);W=a.ac(pr['attributes']['WEIGHTS_0']);P=a.ac(pr['attributes']['POSITION']);I=a.ac(pr['indices']).reshape(-1,3);q=P[I].mean(1);m=(selection(src) if src is not None else np.ones(len(I),bool))&(q[:,1]>-.18)&(q[:,1]<.202)&(np.abs(q[:,0]-f.cx)<.305);ind=np.unique(I[m]);tree=cKDTree(P[ind]);
 def skin(v):
  ds,ix=tree.query(v,k=6);ix=ind[ix];wd=1/(.017+ds)**2;acc=np.zeros((len(v),52));np.add.at(acc,(np.arange(len(v))[:,None,None],J[ix]),W[ix]*wd[...,None]);sr=np.argsort(acc,axis=1)[:,-4:][:,::-1];w=np.take_along_axis(acc,sr,axis=1);w/=w.sum(1,keepdims=True);sr[w<1.e-7]=0;return sr.astype('u1'),w.astype('f4')
 # Warm dark umber facing, an intentional textile a half-step deeper than the shell. Well-defined ribs follow the knit.
 sz=384;u,v=np.meshgrid(np.arange(sz)/sz,np.arange(sz)/sz);ph=2*np.pi*(u*27+.026*np.sin(v*2*np.pi*7));fiber=.240*np.cos(ph)+.044*np.cos(2*ph)+.041*np.sin(2*np.pi*v*23+np.sin(ph));dy,dx=np.gradient(fiber);N=normalize(np.stack([-dx,-dy,np.ones_like(u)*.9],-1));nmap=tex_of(a,N*.5+.5,'Côtes de la parementure • normales');rough=.78+.056*np.cos(ph);rt=tex_of(a,np.stack([np.ones_like(rough),rough,0*rough],-1),'Côtes de la parementure • rugosité',True);mt=a.mat('Studio • Parementure côtelée de '+('Champi' if f.id=='champignon' else f.id),rough=1,normalTex=(nmap,.63),orm=rt,double=True);base=rgb('825331') if f.id=='champignon' else np.clip(rgb(COATS[f.id])*(.76 if f.V>=18 else 1.15)+(.102 if f.V>=18 else .035),0,1);pi=np.pi;
 if f.V>=19:
  from jersey_source import rectangle
  ti,rect=rectangle(f,src);surfmat=a.g['materials'][mt];surfmat['name']='Studio • Jersey intérieur assorti / '+f.id;surfmat['pbrMetallicRoughness']['baseColorTexture']={'index':ti,'texCoord':1};surfmat.setdefault('extras',{})['RikoRectangleDuVraiTissu']=rect;base=rgb('f0ede7');
 # Seam sits behind the original rolled brown hood, but in front of its back face and skin-coloured scan fragments.
 kk=np.array([0,.14,.32,.54,.73,1]);xs=PchipInterpolator(kk,[.181,.204,.221,.231,.247,.251]);zs=PchipInterpolator(kk,[.153,.179,.202,.216,.222,.205]);cent=PchipInterpolator(kk,[.033,.036,.043,.046,.054,.058]);he=PchipInterpolator(kk,[.204,.176,.141,.100,.055,-.052]);
 if f.V>=20:
  # Le second essayage dans Cycles localise les deux pans sombres du scan (rayons réels, lais d’UV 0.68/0.28 et 0.59/0.32). Les envelopper dans le pli du tissu, sans effacer les mailles extérieures.
  xs=PchipInterpolator(kk,[.178,.224,.255,.265,.260,.251]);zs=PchipInterpolator(kk,[.151,.199,.224,.229,.226,.205])
 def surf(k,t):
  sn=np.sin(t);cs=np.cos(t);front=smooth((cs-.05)/.93);hi=he(k)+.016*(1-front)-(.016+.020*(1-k)**1.4 if f.V>=18 else .016)*front*np.exp(-(sn/.67)**2)+.0023*np.sin(2*t+.32)*np.sin(pi*k);hi-=((.036*(1-k)**1.25+.006*np.sin(pi*k))*front*np.exp(-(sn/.70)**2) if f.V>=20 else 0);x=f.cx+xs(k)*sn;z=cent(k)+zs(k)*cs;return np.stack([x,hi,z],-1)
 k,t=np.meshgrid(np.linspace(0,1,39),np.linspace(-pi,pi,163),indexing='ij');P=surf(k,t);C=np.broadcast_to(base,P.shape).copy()*(.88+.12*k+.021*np.cos(t*9+.5)*np.sin(pi*k))[...,None];UV=np.stack([(t+pi)/(2*pi)*5.5,k*1.52],-1);G=(P.reshape(-1,3),grid(*k.shape,rev=True),UV.reshape(-1,2));f.b.add('Accessoires-HD',mt,G,np.clip(C.reshape(-1,3),0,1),node=skin(G[0]));
 # Tiny rolled finish along the crew-neck and one line of attached, low-contrast topstitching.
 for h,ra,c in [(0,.0048,1.04),(.24,.00155,1.14)]:
  th=np.linspace(-pi,pi,158);points=surf(h+0*th,th);points[:,0]+=.0013*np.sin(th);points[:,2]+=.0013*np.cos(th);G=tube(points,ra,ra*.74,8);f.b.add('Accessoires-HD',mt,G,base*c,node=skin(G[0]))


def enlever_revers_decoupe(f,q,keep):
 # Uniquement les facettes résiduelles À L’INTÉRIEUR du tour d’encolure, entre le maillage de l’ancien visage et le bord roulé historique.
 # L’extérieur des épaules, les cordons, les œillets et toute la sérigraphie sont laissés en place, y compris au centre du V.
 x,y,z=q.T;dx=x-f.cx;theta=np.arctan2(dx,z-.049);front=smooth((np.cos(theta)-.03)/.94);radius=np.hypot(dx/.229,(z-.049)/.218);threshold=.103+.040*(1-front);interieur=(radius<1.048)&(y>threshold)&((np.abs(dx)>.097)|(y>.146));return keep&~interieur
