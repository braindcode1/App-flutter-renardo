"""Finition cinéma optionnelle des Végéfruités (maillage/UV/rig existants).
Aucune ressource externe : fruits, akènes, plis, peau et relief générés à partir
des espèces et des matériaux déjà dans le projet. Ne modifie pas le profil mobile.
"""
import numpy as np
from scipy.spatial import cKDTree
from corps import champ,gradient,norme,pas,lin,hexa,zone


def sculpte_bouche(f,p,n):
    """Forme une vraie concavité du sourire dans la peau, sans modifier la topologie.
    Les normales sont transportées par le jacobien de la déformation; les rayons
    des cinq morphs buccaux sont ensuite projetés sur ce nouveau relief.
    """
    bx,by,bw=f['bouche']; z0=f['tete'][2]; rz=f['tete'][5]
    def d(P):
        x,y,z=P.T; u=(x-bx)/max(.001,bw)
        center=by+bw*(.36*(u*u-.35)-.10)
        front=pas(z0+rz*.40,z0+rz*.75,z)
        across=pas(1.14,.20,np.abs(u)); dy=(y-center)/(bw*.19)
        hollow=bw*.155*across*np.exp(-dy*dy)*front
        # Lèvre inférieure arrondie, très légère; commissures intégrées, pas de bille.
        lower=bw*.034*across*np.exp(-((y-center+bw*.24)/(bw*.14))**2)*front
        return hollow-lower
    delta=d(p); eps=.00035
    deriv=[]
    for ax in np.eye(3):deriv.append((d(p+eps*ax)-d(p-eps*ax))/(2*eps))
    dx,dy,dz=deriv; new=p.copy();new[:,2]-=delta
    normals=norme(np.column_stack([n[:,0]*(1-dz)+n[:,2]*dx,n[:,1]*(1-dz)+n[:,2]*dy,n[:,2]]))
    return new,normals


def cils_bas(f,face,centre,re,peau,D,tube):
    """Pli et bourrelet inférieurs suivent l'intersection globe/visage.
    Le bord ne flotte pas devant le globe et ne s'anime pas avec la pupille.
    """
    points=[]; arcs=np.linspace(.18,np.pi-.18,32); ep=[]
    for a in arcs:
        d=np.array([np.cos(a),-np.sin(a)])
        lo,hi=0.,re*.98
        def ecart(r):
            q=centre[:2]+d*r; z,_=face(q[0],q[1]);
            if z is None:return -1.
            return centre[2]+np.sqrt(max(0,re*re-r*r))-z
        if ecart(lo)<0 or ecart(hi)>0:continue
        for _ in range(10):
            m=(lo+hi)*.5
            if ecart(m)>0:lo=m
            else:hi=m
        r=(lo+hi)*.5; xy=centre[:2]+d*r; z,_=face(*xy)
        if z is not None:points.append([xy[0],xy[1],z+.0011]);ep.append(re*.033*(.55+.45*np.sin(a)))
    if len(points)<8:return
    pp=np.array(points);p,n,t=tube(pp,np.array(ep),9)
    q,_=peau(p,n,np.full(len(p),'fruit')); c=lin(np.clip(q*np.array([1.015,.955,.94]),0,1))
    D.plus(p,n,t,c,'Head',mat='peau')


def akenes_fraise(f,V):
    """Positions déterministes d'akènes sur la vraie surface SDF (pas sur une boule).
    Écarte les orbites, les lèvres et l'extrémité basse trop étroite de la fraise.
    Le même nuage de points est réutilisé pour la couleur, le normal map et les maillages.
    """
    if f.get('espece')!='Fraise':return None
    verts=[v for v in V if v.z=='fruit']; x0,y0,z0,rx,ry,rz=f['tete']; ex,ey,re=f['yeux']; bx,by,bw=f['bouche'];
    top=max(k[1]+k[4] for k in f['fruit']);bottom=min(k[1]-k[4] for k in f['fruit']); rng=np.random.default_rng(42)
    cc=[]
    for row,yrel in enumerate(np.linspace(bottom+.022,top-.026,12)):
        y=y0+yrel; h=1-abs(yrel)/(top if yrel>=0 else abs(bottom)); radius=max(.04,rx*np.sqrt(max(.05,1-(yrel/(top if yrel>=0 else abs(bottom)))**2)))
        count=max(8,round(2*np.pi*radius/.032)); th=(np.arange(count)+.5*(row%2))*2*np.pi/count+rng.uniform(-.035,.035,count)
        d=np.column_stack([np.sin(th),np.zeros(count),np.cos(th)]); o=np.tile([x0,y,z0],(count,1));lo=np.zeros(count);hi=np.full(count,max(rx,rz)*1.6)
        ok=champ(verts,o)<0
        for _ in range(15):
            m=(lo+hi)*.5; inside=champ(verts,o+d*m[:,None])<0;lo=np.where(inside,m,lo);hi=np.where(inside,hi,m)
        p=o+d*((lo+hi)*.5)[:,None];p[:,1]+=rng.uniform(-.0018,.0018,count); g=gradient(verts,p); p-=g*champ(verts,p)[:,None]
        # Toute la bouche et les cernes restent libres, détails jamais collés aux paupières.
        mask=ok & ~((p[:,1]<min(by-.028,y0+bottom+.064)) & (np.abs(p[:,0]-x0)<.095)) & ~((p[:,2]>z0) & ((np.minimum(np.hypot(p[:,0]-ex,p[:,1]-ey),np.hypot(p[:,0]+ex,p[:,1]-ey)) < re*1.25) | (np.hypot((p[:,0]-bx)*.85,p[:,1]-by) < bw*1.15)))
        cc.extend(p[mask]);
    P=np.asarray(cc,float); N=gradient(verts,P);return P,N,cKDTree(P)


def poser_akenes(f,lot,sphere):
    a=f.get('_akenes');
    if a is None:return
    P,N,_=a; rng=np.random.default_rng(119)
    for q,n in zip(P,N):
        tangent=norme(np.array([0,1,0])-n*n[1]); side=norme(np.cross(tangent,n))
        if np.linalg.norm(tangent)<.8:tangent=norme(np.cross(n,[1,0,0]));side=norme(np.cross(tangent,n))
        R=np.column_stack([side,tangent,n]);s=rng.uniform(.78,1.18);p,nn,t=sphere(q+n*.00055,np.array([.00225,.0040,.00165])*s,14,9,R)
        c=lin(hexa('eeb64e'))*(.86+.25*rng.random());lot.plus(p,nn,t,np.clip(c,0,1),'Head',mat='akenes')


def mat_corps(V,p,t):
    """Classes PBR des triangles du corps (atlas de couleur partagé)."""
    z=zone(V,p[t].mean(axis=1));m=np.full(len(z),'peau',dtype='<U12')
    m[z=='fruit']='fruit';m[np.isin(z,['habit','chemise','revers','bas','ourlet'])]='tissu';m[np.isin(z,['botte','semelle'])]='cuir';return m


def texture_akenes(C,h,p,z,f):
    a=f.get('_akenes');
    if a is None:return None
    P,N,tree=a;dist,ix=tree.query(p);dv=p-P[ix]; up=np.tile([0,1,0],(len(p),1));tang=norme(up-N[ix]*N[ix,1,None]);side=norme(np.cross(tang,N[ix]));
    x=(dv*side).sum(1)/.70;y=(dv*tang).sum(1);r=np.hypot(x,y);q=(z=='fruit')&(dist<.018)
    pit=np.exp(-(r/.0058)**2)*q;rim=np.exp(-((r-.0072)/.0019)**2)*q
    C*= (1-.21*pit)[:,None];C=C*(1-.09*rim[:,None])+hexa('f4ad62')*.09*rim[:,None]
    return C,h-1.6*pit+.14*rim
