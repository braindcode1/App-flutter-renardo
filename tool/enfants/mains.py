"""Les mains des élèves, modelées sur les os du modèle : paume, phalanges, plis, ongles. Les mêmes pour tous (commun.bin) ; la couleur vient
d'une petite palette par élève : u = du dos (0) à la paume (1), v = de clair à rosé ; un coin pour les ongles."""
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
import fast_simplification
from PIL import Image
DOIGTS=dict(Thumb=(.0285,.0235,1.12),Index=(.0245,.0195,1.18),Middle=(.0250,.0200,1.25),Ring=(.0240,.0193,1.18),Pinky=(.0205,.0165,1.30)) # rayon à la base, au bout, longueur du bout
n1=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
def u(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def cap(P,a,b,ra,rb): d=b-a; t=np.clip(((P-a)@d)/(d@d),0,1); return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def ell(P,c,ax,r): q=((P-c)@np.array(ax).T)/np.array(r); k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/np.array(r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def main(pos,cote):
    """pos : la place des os (repère du modèle). → sommets, normales, triangles, os (noms), poids, uv, ombre"""
    h=pos[f'mixamorig:{cote}Hand']; av=pos[f'mixamorig:{cote}ForeArm']; O={f:(pos[f'{cote}Hand{f}1'],pos[f'{cote}Hand{f}2']) for f in DOIGTS}
    long_=n1(O['Middle'][0]-h); tr=O['Index'][0]-O['Pinky'][0]; tr=n1(tr-long_*(tr@long_)); dos=n1(np.cross(tr,long_)); dos=dos if dos[1]>0 else -dos # la main pend : son dos regarde vers le haut
    F={}
    for f,(a,b) in O.items():
        d=n1(b-a); l=np.linalg.norm(b-a); r0,r1,al=DOIGTS[f]; do=dos if f!='Thumb' else n1(np.cross(d,np.cross(n1(-tr*.25+dos*.55),d))); do=n1(do-d*(do@d)); F[f]=dict(a=a,b=b,c=b+d*l*al-d*r1,d=d,do=do,la=np.cross(d,do),r0=r0,r1=r1,l=l)
    def forme(P):
        D=None
        for f,q in F.items():
            a,b,c,d,do,r0,r1=(q[k] for k in('a','b','c','d','do','r0','r1')); rm=(r0+r1)/2
            x=u(cap(P,a,b,r0,rm*1.01),cap(P,b,c,rm*1.0,r1),.004); x=u(x,ell(P,b+do*r1*.10,(q['la'],d,do),(rm*1.03,rm*.75,rm*1.0)),.006)       # l'articulation
            x=u(x,ell(P,c-do*r1*.22-d*r1*.2,(q['la'],d,do),(r1*.95,r1*1.25,r1*.92)),.006)                                                # la pulpe
            for m,s in((b,1),(a+d*.004,1)): e=m-do*rm*1.10; x=-u(-x,cap(P,e-q['la']*rm*.75,e+q['la']*rm*.75,.0022,.0022),.005)           # les plis
            for s in(-1,0,1): e=b+do*rm*1.17+d*s*.0058; x=-u(-x,cap(P,e-q['la']*rm*.4,e+q['la']*rm*.4,.0011,.0011),.0035)
            q['x']=x; D=x if D is None else u(D,x,.007)
        pa=None
        for f in('Index','Middle','Ring','Pinky'):                                                                                     # les os de la paume
            q=F[f]; e=q['a']+q['d']*.002; s=h+long_*.028+tr*{'Index':.022,'Middle':.008,'Ring':-.008,'Pinky':-.022}[f]; x=cap(P,s,e,.034,q['r0']*1.10); x=u(x,ell(P,q['a']+dos*q['r0']*.30,(tr,long_,dos),(.015,.017,.021)),.012); pa=x if pa is None else u(pa,x,.024)
        t=F['Thumb']; pa=u(pa,cap(P,h+long_*.035+tr*.022-dos*.004,t['a'],.036,t['r0']*1.12),.028)
        pa=u(pa,ell(P,h+long_*.075+tr*.040-dos*.016,(tr,long_,dos),(.032,.050,.030)),.02); pa=u(pa,ell(P,h+long_*.07-tr*.040-dos*.012,(tr,long_,dos),(.026,.050,.028)),.02) # le gras du pouce, le bord
        pa=-u(-pa,ell(P,h+long_*.105-dos*.050,(tr,long_,dos),(.040,.040,.017)),.022)                                                   # le creux
        D=u(D,pa,.011); return u(D,cap(P,h+long_*.03,h+n1(av-h)*.085,.043,.047),.026)
    b0=np.min([q[k] for q in F.values() for k in('a','c')]+[h,h+n1(av-h)*.10],0)-.06; b1=np.max([q[k] for q in F.values() for k in('a','c')]+[h,h+n1(av-h)*.10],0)+.06; e=.0031; n=np.ceil((b1-b0)/e).astype(int)
    G=np.stack(np.meshgrid(*[b0[i]+np.arange(n[i])*e for i in range(3)],indexing='ij'),-1); D=np.concatenate([forme(G[i:i+16]) for i in range(0,n[0],16)]); D=gaussian_filter(D,.55); v,t,_,_=marching_cubes(D,0,spacing=(e,)*3); v+=b0
    v,t=fast_simplification.simplify(v.astype('f4'),t.astype('i4'),target_count=5200); v=v.astype(float); g=lambda w:np.stack([forme(v+k)-forme(v-k) for k in np.eye(3)*w],-1); N=n1(g(.0016)); t=np.array(t)
    if np.einsum('ij,ij->i',np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),N[t[:,0]]).sum()<0: t=t[:,::-1]
    creux=np.clip(forme(v+N*.010)/.010,0,1)*.5+np.clip(forme(v+N*.004)/.004,0,1)*.5; forme(v); X=np.stack([q['x'] for q in F.values()],1); noms=list(F); w=np.exp(-np.clip(X-X.min(1,keepdims=True),0,.05)/.004); w/=w.sum(1,keepdims=True)
    os_=[f'mixamorig:{cote}Hand']+[f'{cote}Hand{f}{i}' for f in noms for i in(1,2)]; W=np.zeros((len(v),len(os_))); rose=np.zeros(len(v)); S=lambda x:(lambda k:k*k*(3-2*k))(np.clip(x,0,1))
    for i,f in enumerate(noms):
        q=F[f]; s=(v-q['a'])@q['d']; k1=S((s+.016)/.030); k2=S((s-q['l']+.013)/.026); W[:,0]+=w[:,i]*(1-k1); W[:,1+2*i]+=w[:,i]*k1*(1-k2); W[:,2+2*i]+=w[:,i]*k2
        do=np.clip(N@q['do'],0,1)
        for c,r,p in((q['b'],.017,.8),(q['a']+dos*q['r0'],.022,.55)): rose=np.maximum(rose,p*do*np.exp(-((v-c)**2).sum(1)/r**2))
        rose=np.maximum(rose,.75*np.exp(-((v-q['c']-q['d']*q['r1']*.5)**2).sum(1)/.018**2))
    paume=S((-(N@dos)+.25)/.6); rose=np.clip(rose+(1-creux)*.75+.10*np.sin(v@[90,60,75])*np.sin(v@[-50,110,40]),0,1); uv=np.c_[.03+.70*paume,.04+.92*rose]; P2=np.c_[(v-h)@tr,(v-h)@long_]*14
    # les ongles : une petite plaque bombée au dos de chaque bout, un peu enfoncée
    V,Nn,T,UV,Q2,WW,CC=[v],[N],[t],[uv],[P2],[W],[.62+.38*creux]; z=len(v)
    for i,f in enumerate(noms):
        q=F[f]; r=q['r1']*1.02; m,k=9,9; A=np.linspace(-1,1,m); Bb=np.linspace(-1,1,k); p=[];nn=[]
        for y in Bb:
            la=.78*(1-.55*max(0,-y-.35)**1.5-.5*max(0,y-.45)**2)
            for x in A: an=x*la; h_=q['do']*np.cos(an)+q['la']*np.sin(an); bo=max(abs(x),abs(y))**6; pt=q['c']+q['d']*(y*r*.74+r*.10); av_=max(0,(y*.74+.10))*.25; p.append(pt+h_*r*(1.0+.035*(1-bo)-.05*bo-av_**1.5*.30)); nn.append(h_+q['d']*.18*y)
        p=np.array(p); nn=n1(np.array(nn)); tt=np.array([x for a in range(k-1) for b in range(m-1) for x in((a*m+b,a*m+b+1,a*m+m+b+1),(a*m+b,a*m+m+b+1,a*m+m+b))]); 
        if (np.cross(p[tt[0,1]]-p[tt[0,0]],p[tt[0,2]]-p[tt[0,0]])@nn[tt[0,0]])<0: tt=tt[:,::-1]
        yy=np.repeat(Bb,m); V.append(p); Nn.append(nn); T.append(tt+z); UV.append(np.c_[np.full(len(p),.90),.5+.40*np.clip(yy,-1,1)]); Q2.append(np.zeros((len(p),2))); w_=np.zeros((len(p),len(os_))); w_[:,2+2*i]=1; WW.append(w_); CC.append(1-.22*np.maximum(abs(np.tile(A,k)),abs(yy))**8); z+=len(p)
    W=np.concatenate(WW); ix=np.argsort(-W,1)[:,:4]; w4=np.take_along_axis(W,ix,1); w4/=w4.sum(1,keepdims=True); return dict(P=np.concatenate(V),N=np.concatenate(Nn),T=np.concatenate(T),J=ix,os=os_,W=w4,UV=np.concatenate(UV),UV2=np.concatenate(Q2),C=np.concatenate(CC),dos=dos)
def palette(peau,n=128):
    """La palette d'un élève (peau : rouge, vert, bleu de 0 à 1)."""
    y,x=np.mgrid[0:n,0:n]/(n-1); p=np.clip((x-.03)/.70,0,1)[...,None]; r=np.clip((y-.04)/.92,0,1)[...,None]; l=peau.mean(); clair=np.array([.93,.70,.58]); paume=peau*(1-.55*(1-l)**1.2)+clair*.55*(1-l)**1.2; c=peau*(1-p)+paume*p; c=c*(1-r)+c*np.array([1.0,.76,.70])*r
    k=np.clip((y-.1)/.8,0,1)[...,None]; ong=np.clip(peau*.55+np.array([.98,.76,.72])*.45,0,1); ong=ong*(1-k)+(ong*.45+np.array([.99,.93,.88])*.55)*k*np.where(k>.93,1,0)+ong*np.array([1.03,1.0,1.0])*k*np.where(k>.93,0,1); c=np.where(x[...,None]>.80,ong,c); return Image.fromarray((np.clip(c,0,1)*255).astype('u1'))
def pores(n=256):
    """Le grain de la peau (relief), qui se répète."""
    from scipy.spatial import cKDTree
    rg=np.random.default_rng(5); q=rg.uniform(0,1,(1500,2)); q=np.concatenate([q+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); y,x=np.mgrid[0:n,0:n]/n; d,_=cKDTree(q).query(np.stack([x,y],-1),k=2); h=np.clip((d[...,1]-d[...,0])*n/5,0,1)**.6-.55*np.exp(-(d[...,0]*n/1.5)**2); h=gaussian_filter(h,.8,mode='wrap')
    gx,gy=(np.roll(h,-1,1)-np.roll(h,1,1))*.55,(np.roll(h,-1,0)-np.roll(h,1,0))*.55; N=n1(np.dstack([-gx,gy,np.ones_like(h)])); return Image.fromarray(((N*.5+.5)*255).round().astype('u1'))
