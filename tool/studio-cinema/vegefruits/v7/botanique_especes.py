"""Anatomies V6 pour les fruits simples et microdétails des espèces complexes.
Module de suite : les profils pilotes restent indépendants jusqu'à validation.
"""
import numpy as np
from corps import Vol,bruit,pas,norme,hexa,lin,zone

# Profil de rayon organique, sans toucher à la fleur, aux grappes ni aux épis.
PROFILS={'Pomme':'pomme','Poire':'poire','Citron':'citron','Orange':'orange','Petit pois':'pois','Aubergine':'aubergine','Myrtille':'myrtille','Banane':'banane','Concombre':'concombre','Betterave':'betterave','Kiwi':'kiwi','Courgette':'courgette','Avocat':'avocat','Lentille':'lentille','Pois chiche':'chiche','Fève de cacao':'cacao','Épinard':'feuille','Menthe':'feuille'}

class AnatomieSpecifique(Vol):
    def __init__(self,f,typ):super().__init__('e',f['tete'][:3],f['tete'][3:],'Head',.035,'fruit');self.typ=typ
    def d(self,P):
        q=(P-self.a)/self.b;x,y,z=np.moveaxis(q,-1,0);a=np.arctan2(x,z);r=np.hypot(x,z);yy=np.clip(y,-1.3,1.3);pole=np.clip(1-yy*yy,0,1)**.55;front=pas(.4,.91,np.cos(a))*pas(-.75,-.30,yy)*pas(.82,.40,yy);asym=(.025*np.sin(a*3+yy*1.8)+.014*np.cos(a*5-yy*1.6))*pole;typ=self.typ
        scale=1+asym;power=2.
        if typ=='pomme':
            scale*=1+.04*np.cos(a*5)*pole*(1-.65*front);y+=.19*np.exp(-(r/.35)**2)*pas(.35,.9,y)-.12*np.exp(-(r/.32)**2)*pas(-.5,-1,y)
        elif typ in ('poire','aubergine','avocat'):
            taper={'poire':.27,'aubergine':.25,'avocat':.21}[typ];scale*=.99-taper*yy+.075*pole;x+=.026*(1+yy)**2
            if typ=='aubergine':scale*=.99+.02*np.sin(a*5)*pole
        elif typ=='citron':scale*=.80+.20*pole+.045*np.cos(a*2);y-=.035*np.sign(y)*np.exp(-(r/.30)**2)*pas(.45,1,np.abs(y));x+=.018*yy
        elif typ=='orange':y+=.045*np.exp(-(r/.39)**2)*pas(.4,.96,y)-.04*np.exp(-(r/.32)**2)*pas(-.5,-1,y)
        elif typ=='myrtille':scale*=1+.026*np.cos(a*5)*pole*(1-.8*front);y+=.13*np.exp(-(r/.43)**2)*pas(.32,.97,y)
        elif typ=='banane':x-=.24*yy*yy;z+=.033*np.sin(yy*2.2);scale*=.96+.06*pole+.042*np.cos(a*5)*pole*(1-.75*front)
        elif typ in ('concombre','courgette'):
            power=3.0;scale*=.93+.055*pole+.035*np.cos(a*(7 if typ=='courgette' else 6))*pole*(1-.7*front);x+=.06*yy+.034*yy*yy
        elif typ=='betterave':scale*=.89+.13*yy+.13*pole;y-=.09*np.exp(-(r/.25)**2)*pas(-.54,-1,y)
        elif typ=='kiwi':scale*=1+.033*np.cos(a*4+yy*.5)*pole*(1-.5*front)
        elif typ=='lentille':scale*=1+.027*np.cos(a*5)*pole;power=2.15
        elif typ=='chiche':scale*=1+.085*np.sin(a*3+yy*1.4)*pole*(1-.72*front);x+=.035*yy;y+=.075*np.exp(-(r/.3)**2)*pas(.35,.9,y)
        elif typ=='feuille':scale*=.87+.16*pole+.035*np.sin(a*7+yy*4)*pole*(1-.65*front);power=2.1
        elif typ=='cacao':scale*=1+.06*np.cos(a*6+yy*.25)*pole*(1-.77*front);x+=.04*yy
        scale=np.clip(scale,.52,1.32);xx=x/scale;zz=z/scale
        if power==2.:
            qq=np.stack([xx,y,zz],-1);k=np.linalg.norm(qq,axis=-1);k1=np.linalg.norm(qq/self.b,axis=-1)
            return np.where(k<.35,(k-1)*self.b.min(),k*(k-1)/(k1+1e-9))
        k=(np.hypot(xx,zz)**power+np.abs(y)**power)**(1/power);return (k-1)*self.b.min()

def configure_espece(f):
    typ=PROFILS.get(f['espece']);cx,cy,cz,rx,ry,rz=f['tete']
    if typ:
        radii={'myrtille':(.207,.182,.195),'pomme':(.208,.207,.185),'poire':(.185,.241,.173),'aubergine':(.164,.244,.157),'avocat':(.184,.238,.169),'lentille':(.204,.178,.147),'pois':(.204,.196,.185),'feuille':(.183,.235,.106)}.get(typ,(rx,ry,rz))
        f['tete']=(cx,cy,cz,*radii);f['fruit']=[(0,0,0,*radii)];f['forme_specifique']=typ
        sx,sy,sz=f.get('sommet',(0,radii[1],0));f['sommet']=(sx,min(sy,radii[1]*.96),sz)
    if f['espece']=='Kiwi':
        # Duvet fin réellement maillé, sans recouvrir yeux/bouche : même rig.
        f.update(poils=True,n_poils=6500,poil=(.0062,.00055),poil_zone={'fruit':1,'poil':0,'main':0,'habit':0,'botte':0,'revers':0,'semelle':0,'chemise':0,'ourlet':0},leve=.45)
    return f

def details_botaniques(ctx,sphere,tube):
    f,p,n,t=ctx['f'],ctx['pos'],ctx['nr'],ctx['tri'];typ=f.get('botanique_surface');rng=np.random.default_rng(411)
    # Brocoli : petites inflorescences réelles, pas un unique relief à points.
    # Avocat : tubercules moins nombreux et plus fins, hors du masque facial.
    if typ=='racine' and f.get('cinema_v7'):
        from macrotexture import sample
        zones=zone(ctx['V'],p);ex,ey,re=f['yeux'];bx,by,bw=f['bouche'];safe=(p[:,2]<f['tete'][2]+.025)|((np.minimum(np.hypot(p[:,0]-ex,p[:,1]-ey),np.hypot(p[:,0]+ex,p[:,1]-ey))>re*1.9)&(np.hypot(p[:,0]-bx,p[:,1]-by)>bw*1.60));ii=np.flatnonzero((zones=='fruit')&safe)
        if len(ii):
            A=sample(f,p[ii],n[ii]);score=(np.maximum(A[:,4],0)+.7*np.maximum(-A[:,3],0)) if A is not None else rng.random(len(ii));pool=ii[np.argsort(score)[-max(48,min(len(ii),400)):]];ids=rng.choice(pool,min(45,len(pool)),replace=False)
            for k in ids:
                q,m=p[k],n[k];down=norme(np.array([0,-1.,0])-m*(-m[1]));side=norme(np.cross(down,m));L=rng.uniform(.005,.017);u=np.linspace(0,1,7);pts=q+m*.00035+u[:,None]*L*down+side*rng.uniform(-.003,.003)*u[:,None]**2+m*(.0025*u[:,None]**1.7);pp,nn,tt=tube(pts,np.linspace(.00037,.00008,len(pts)),5);ctx['D'].plus(pp,nn,tt,lin(hexa('c99562'))*rng.uniform(.74,1.07),'Head',mat='peau')
        return
    if typ not in ('brocoli','avocat'):return
    z=zone(ctx['V'],p);front=p[:,2]>f['tete'][2]+.07;ex,ey,re=f['yeux'];bx,by,bw=f['bouche'];safe=(np.minimum(np.hypot(p[:,0]-ex,p[:,1]-ey),np.hypot(p[:,0]+ex,p[:,1]-ey))>re*1.43)&(np.hypot(p[:,0]-bx,p[:,1]-by)>bw*1.45)
    select=np.flatnonzero((z=='fruit')&(~front|safe));count=940 if typ=='brocoli' else 530
    if not len(select):return
    ids=rng.choice(select,min(count,len(select)),replace=False);P=p[ids];N=n[ids];colors=ctx['coul'](P,N,np.full(len(P),'fruit'))[0]
    for i,(q,m) in enumerate(zip(P,N)):
        r=(.0032 if typ=='brocoli' else .0018)*rng.uniform(.58,1.50);a=norme(np.cross(m,[0,1,0]));a=norme(np.cross(m,[1,0,0])) if np.linalg.norm(a)<.8 else a;b=norme(np.cross(m,a));R=np.column_stack([a,b,m]);pp,nn,tt=sphere(q+m*r*.28,(r,r*.91,r*.70),8,6,R);c=colors[i];C=lin(c)*rng.uniform(.78,1.12);ctx['D'].plus(pp,nn,tt,np.clip(C,0,1),'Head',mat='feuille' if typ=='brocoli' else 'peau')
