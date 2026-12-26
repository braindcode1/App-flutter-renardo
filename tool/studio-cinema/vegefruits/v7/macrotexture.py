"""V7 : échantillonnage de vraies images-matériaux originales GPT dans l'atlas.
Projection cylindrique continue pour les fibres verticales, reprojection polaire,
height dérivé seulement des bandes de fréquence utiles (pas d'ombre globale),
rugosité et micropores séparés. Les images restent locales et sont intégrées
au GLB final, aucun téléchargement en jeu ni référence externe.
"""
from pathlib import Path
from functools import lru_cache
import json,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from corps import bruit,pas,norme,lin,hexa

ROOT=Path(__file__).resolve().parent/'textures_botaniques'
MANIFEST=json.loads((ROOT/'manifest.json').read_text())
MATERIALS={x['id']:x for x in MANIFEST['materials']};_LAST=[None,None,None]
SETTINGS={
 # blend diffuse, poids relief moyen/fin, échelle U/V, strength normal, contraste local
 'tomate':(.79,2.1,1.8,2.,1.24,1.00,.88),
 'racine':(.84,5.9,3.8,2.,1.33,1.25,1.07),
 'courge':(.85,5.6,3.1,2.,1.16,1.20,1.00),
 'fraise':(.78,3.5,2.8,2.,1.29,1.10,.96),
 'citron':(.80,4.1,3.2,2.,1.20,1.15,.95),'orange':(.82,4.5,3.0,2.,1.20,1.14,.95),
 'pomme':(.77,2.5,1.9,2.,1.21,.95,.90),'poire':(.81,3.5,2.7,2.,1.24,1.08,.96),
 'aubergine':(.73,1.8,1.5,2.,1.20,.85,.90),'concombre':(.82,4.0,2.8,2.,1.22,1.13,.97),
 'courgette':(.82,3.8,2.6,2.,1.22,1.10,.96),'avocat':(.85,5.6,3.5,2.,1.19,1.22,.96),
 'ananas':(.87,4.4,3.0,2.,1.27,1.20,1.0),'brocoli':(.88,4.3,3.2,2.,1.28,1.12,1.0),
 'chou-fleur':(.88,4.0,3.1,2.,1.26,1.05,1.0),'mais':(.85,3.8,2.6,2.,1.23,1.08,.96),
 'pois':(.78,2.2,1.8,2.,1.15,.94,.96),'pois-chiche':(.83,4.0,3.0,2.,1.22,1.15,.95),'lentille':(.80,2.8,2.2,2.,1.13,1.00,.97),'arachide':(.88,5.6,3.5,2.,1.26,1.23,.99),
 'champignon':(.80,2.4,1.8,2.,1.19,.92,.95),'pruine':(.84,2.6,1.9,2.,1.16,.94,.93),'banane':(.82,3.2,2.4,2.,1.26,1.07,.95),'kiwi':(.88,5.1,3.5,2.,1.23,1.19,.99),
 'betterave':(.86,4.7,3.1,2.,1.24,1.15,.96),'epinard':(.78,3.6,2.9,2.,1.16,1.12,.99),'menthe':(.82,4.1,3.0,2.,1.21,1.12,.99),'poireau':(.84,3.7,2.5,2.,1.28,1.08,.97),
 'ble':(.85,3.7,2.6,2.,1.23,1.1,.97),'cacao':(.87,4.8,3.2,2.,1.2,1.2,.96),'yaourt':(.80,1.4,1.0,2.,1.05,.72,.90),'artichaut':(.83,4.2,3.0,2.,1.21,1.10,.96),
}

@lru_cache(maxsize=32)
def tile(typ):
    info=MATERIALS[typ];rgb=np.asarray(Image.open(ROOT/info['file']).convert('RGB'),np.float32)/255
    # Fin / moyen sans ombrage basse fréquence. La photo diffuse n'est pas
    # utilisée en guise de normale brute : on isole les détails de surface.
    lum=rgb@np.array([.2126,.7152,.0722],np.float32);low=gaussian_filter(lum,22);med=gaussian_filter(lum,2.3)-gaussian_filter(lum,13);fine=lum-gaussian_filter(lum,1.55);broad=gaussian_filter(lum,5)-low
    # Le diffuse conserve les nuances chromatiques d'origine mais écrête les
    # valeurs extrêmes d'un reflet accidentel ; les grands gradients ne deviennent pas du relief.
    cap=np.quantile(rgb,.997,axis=(0,1));rgb=np.minimum(rgb,cap)
    arr=np.concatenate([rgb,med[:,:,None],fine[:,:,None],broad[:,:,None],(low-np.median(low))[:,:,None]],-1).astype(np.float32)
    return arr

def mirror(u):return 1-np.abs((u%2)-1)
def bilinear(img,u,v):
    H,W=img.shape[:2];x=mirror(u)*(W-1);y=mirror(v)*(H-1);ix=x.astype(int);iy=y.astype(int);fx=(x-ix)[:,None];fy=(y-iy)[:,None];jx=np.minimum(ix+1,W-1);jy=np.minimum(iy+1,H-1);return (img[iy,ix]*(1-fx)+img[iy,jx]*fx)*(1-fy)+(img[jy,ix]*(1-fx)+img[jy,jx]*fx)*fy

def sample(f,p,n=None):
    typ=f.get('macro_surface',f.get('botanique_surface'))
    if typ not in MATERIALS:return None
    if _LAST[0] is p and _LAST[1]==typ:return _LAST[2]
    img=tile(typ);cfg=SETTINGS[typ];c=np.array(f['tete'][:3]);rad=np.array(f['tete'][3:]);x,y,z=((p-c)/rad).T;r=np.hypot(x,z);a=np.arctan2(x,z)
    # Deux périodes miroir autour du fruit, couture continue à l'arrière.
    # Les coupures transverses de carotte restent transverses ; les fibres du
    # potiron restent verticales. Déformation légère et non répétition uniforme.
    warp=bruit(p*8+23)-.5;u=(a+np.pi)/(2*np.pi)*cfg[3]+(.39 if typ in ('ananas','mais') else .18 if typ in ('brocoli','chou-fleur') else 0)+.025*warp;v=(1-y)*.5*cfg[4]+.025*(bruit(p*10+8)-.5)
    cyl=bilinear(img,u,v);pole=bilinear(img,.5+x*.66,.5+z*.66);w=pas(.09,.39,r);A=pole*(1-w[:,None])+cyl*w[:,None]
    _LAST[:]=[p,typ,A];return A

def appliquer(C,h,p,n,z,f):
    A=sample(f,p,n)
    if A is None:return C,h
    typ=f['macro_surface'];blend,m,fine,*_=SETTINGS[typ];q=z=='fruit'
    # La couleur générée est un véritable matériau échantillonné, pas un
    # simple motif de bruit. La géométrie et les pigments V6 restent présents.
    x,y,zz=((p-np.array(f['tete'][:3]))/np.array(f['tete'][3:])).T;front=pas(.22,.82,zz)*pas(-.8,-.25,y)*pas(.82,.43,y)
    b=q*blend*(1-.28*front)*pas(-.99,-.72,y);
    crown=np.ones_like(y)
    if typ in ('brocoli','chou-fleur'):
        # La tige porte le visage : surface verte/ivoire plus lisse, pas une
        # texture de fleurettes collée sur la joue comme une peau de reptile.
        crown=np.clip(pas(-.10,.38,y)*(.55+.45*(1-front))+.55*pas(.50,.90,np.abs(x))+.4*pas(.08,.65,-zz),0,1);b*=.08+.92*crown
    if typ=='ananas':
        ex,ey,re=f['yeux'];bx,by,bw=f['bouche'];de=np.minimum(np.hypot(p[:,0]-ex,p[:,1]-ey),np.hypot(p[:,0]+ex,p[:,1]-ey));dm=np.hypot(p[:,0]-bx,p[:,1]-by)
        local=pas(re*1.9,re*.72,de)+.80*pas(bw*1.9,bw*.55,dm);local=local.clip(0,1)*pas(.02,.10,p[:,2]);b=q*blend*(1-.25*front)*(1-.28*local)
    rgb=A[:,:3].copy();rgb=np.clip(rgb*(1+(SETTINGS[typ][6]-1)*A[:,5,None]*3),0,1)
    C=C*(1-b[:,None])+rgb*b[:,None]
    # Une dépression sombre et une strie claire donnent un relief calibré,
    # sans convertir les grandes variations de maturation en bosses.
    h=h+q*(m*A[:,3]+fine*A[:,4]+.35*A[:,5])*(1-.38*front)*(.12+.88*crown)
    if typ=='fraise' and f.get('_akenes') is not None:
        from cinema_vege import texture_akenes
        T=texture_akenes(C,h,p,z,f)
        if T is not None:C,hh=T;h=.65*h+.35*hh
    return C,h

def rugosite(f,p,n,z,r):
    A=sample(f,p,n)
    if A is None:return r
    q=z=='fruit';typ=f['macro_surface'];pit=np.clip(-A[:,3]*2.8,0,.24);fine=np.clip(np.abs(A[:,4])*1.9,0,.14)
    # Cire de tomate suivant nuances naturelles ; sillons/radicelles et
    # rugosité plus prononcée des courges/racines ; tissu fraise distinct.
    if typ=='tomate':r+=q*(.11*A[:,6]+.18*pit+.12*fine-.04*pas(.5,.8,A[:,0]))
    elif typ=='racine':r+=q*(.46*pit+.36*fine-.13*A[:,5])
    elif typ in ('courge','ananas','brocoli','chou-fleur','avocat','citron','orange'):r+=q*(.39*pit+.45*fine-.08*A[:,5])
    else:r+=q*(.25*pit+.23*fine+.07*A[:,5])
    return np.clip(r,.25,.96)

def surface_id(f):
    return {'Citron':'citron','Orange':'orange','Ananas':'ananas','Chou-fleur':'chou-fleur','Brocoli':'brocoli','Maïs':'mais','Épinard':'epinard','Menthe':'menthe','Artichaut':'artichaut'}.get(f['espece'],f['botanique_surface'])

def configure(f):
    typ=surface_id(f);f['cinema_v7']=True;f['cinema_revision']='v7';f['cinema_detail']='v7-macro-r4';f['texture']=2048
    if typ in MATERIALS:
        f['macro_surface']=typ;f['macro_source_sha256']=MATERIALS[typ]['sha256'];f['relief']=SETTINGS[typ][5]
        if typ=='tomate':f['coat_v6']=.053;f['spec_v6']=.37;f['rugosite']=.50
        if typ=='fraise':f['coat_v6']=.020;f['spec_v6']=.37
        if typ in ('ananas','brocoli','chou-fleur'):f['coat_v6']=.007;f['spec_v6']=.29;f['rugosite']=.76
        f['gaze_scale']=.80
    else:
        # Pas de promesse de texture image lorsque cette espèce n'a pas encore son swatch.
        f['macro_surface']=None
    return f


@lru_cache(maxsize=1)
def leaf_maps(T=512):
    """Atlas foliaire neutre multiplié par le pigment vertex de chaque feuille.
    Réseau vasculaire principal, secondaire et tertiaire, normales physiques
    et rugosité locales distinctes de la couleur du fruit."""
    Y,X=np.mgrid[0:T,0:T].astype(np.float32)/(T-1);x=(X-.5)*2;y=Y;mid=np.exp(-(x/.045)**2)*(1-.18*y)
    side=np.exp(-(np.sin(np.pi*(y*7.5-np.abs(x)*.76+.06*np.sin(y*18)))/.13)**2)*pas(.06,.18,np.abs(x))*pas(.99,.88,y)
    tertiary=np.exp(-(np.sin(np.pi*(y*17.3+np.abs(x)*2.1+.09*np.sin(x*22)))/.22)**2)*np.exp(-(np.sin(np.pi*(y*15.1-np.abs(x)*3.1))/.46)**2)*pas(.12,.34,np.abs(x))
    pts=np.stack([X*28,Y*32,0*X+7],-1);micro=bruit(pts*4)-.5;macro=bruit(pts*.58+5)-.5
    gray=np.clip(.84+.11*mid+.075*side+.045*tertiary+.13*macro+.035*micro, .60,1.);rgb=np.stack([gray*.966,gray,gray*.92],-1);alb=(rgb.clip(0,1)*255).astype(np.uint8)
    H=.70*mid+.31*side+.13*tertiary+.095*micro;gy,gx=np.gradient(H);N=np.stack([-gx*3.0,gy*3.0,np.ones_like(H)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9;normal=((N*.5+.5)*255).astype(np.uint8)
    rough=np.clip(.57+.11*macro+.035*micro+.13*mid+.065*side,.36,.83);mr=np.zeros((T,T,3),np.uint8);mr[:,:,0]=255;mr[:,:,1]=(rough*255).astype(np.uint8)
    return alb,normal,mr
