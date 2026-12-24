"""Enfants de L'école de Riko : une copie de notre modèle (même corps, mêmes os, mêmes gestes), avec une tête humaine neuve.
Usage : python3 tool/enfants/enfants.py [id…]   (pip install numpy pillow scipy scikit-image fast_simplification) → tool/enfants/modeles/<id>.glb"""
import json,struct,sys,io,os,numpy as np
sys.path.insert(0,os.getcwd())
from PIL import Image,ImageDraw
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
import fast_simplification
ICI=os.path.dirname(os.path.abspath(__file__)); os.chdir(ICI+'/../riko'); sys.path[:0]=['.',ICI]; SRC='renardeau-origine.glb'; O=ICI+'/modeles/'; os.makedirs(O,exist_ok=True)
from textures import peindre,relief,rugosite
import mains as MAINS
from scipy.spatial import cKDTree
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]); lin=lambda c:np.where(np.asarray(c)<=.04045,np.asarray(c)/12.92,((np.asarray(c)+.055)/1.055)**2.4)
ENFANTS=[dict(id='lina',nom='Lina',peau='#d9a47a',cheveux='#4a2a1a',iris='#6b3f1d',pull='#e9b01e',cils=True,coupe='boucles',boucle='#f3d27a'),
 dict(id='noe',nom='Noé',peau='#f4c9a8',cheveux='#a9471a',iris='#3f8f5f',pull='#2e8b57',cils=False,coupe='bataille',rousseur=True),
 dict(id='awa',nom='Awa',peau='#7a4a2e',cheveux='#1f1512',iris='#3b2112',pull='#8e4fb0',cils=True,coupe='puffs',boucle='#f2b632',nez=(1.18, 0.55)),
 dict(id='kenji',nom='Kenji',peau='#efc39c',cheveux='#17161a',iris='#33200f',pull='#c0392b',cils=False,coupe='epis',lunettes=True,amande=1.0,nez=(1.0, 0.35)),
 {'id': 'sofia', 'nom': 'Sofia', 'peau': '#efc09a', 'cheveux': '#7a4a22', 'iris': '#4d7a3a', 'pull': '#e86a92', 'cils': True, 'coupe': 'boucles', 'boucle': '#f2b632'},
 {'id': 'adam', 'nom': 'Adam', 'peau': '#c98f62', 'cheveux': '#20150f', 'iris': '#4a2a16', 'pull': '#2f78c4', 'cils': False, 'coupe': 'boucle_court', 'nez': (1.02, 0.9), 'sourcil': 1.3},
 {'id': 'chloe', 'nom': 'Chloé', 'peau': '#f6d0b2', 'cheveux': '#d9a441', 'iris': '#3f7fb5', 'pull': '#f08a3c', 'cils': True, 'coupe': 'boucles', 'boucle': '#f2b632', 'rousseur': True},
 {'id': 'ibrahim', 'nom': 'Ibrahim', 'peau': '#6b3f28', 'cheveux': '#15100e', 'iris': '#3a2010', 'pull': '#e2b02a', 'cils': False, 'coupe': 'crepu', 'nez': (1.28, 0.5)},
 {'id': 'mei', 'nom': 'Mei', 'peau': '#f3cda8', 'cheveux': '#14131a', 'iris': '#2f1d10', 'pull': '#36a8a0', 'cils': True, 'coupe': 'chignons', 'boucle': '#f2b632', 'amande': 1.0, 'nez': (0.96, 0.3)},
 {'id': 'lucas', 'nom': 'Lucas', 'peau': '#f3c6a4', 'cheveux': '#8a5a2c', 'iris': '#5a7a9a', 'pull': '#3569b8', 'cils': False, 'coupe': 'frange'},
 {'id': 'fatou', 'nom': 'Fatou', 'peau': '#5f3822', 'cheveux': '#17100d', 'iris': '#38200f', 'pull': '#f26d5b', 'cils': True, 'coupe': 'puffs', 'boucle': '#f2b632', 'nez': (1.22, 0.5)},
 {'id': 'hugo', 'nom': 'Hugo', 'peau': '#f5cdb0', 'cheveux': '#e0b050', 'iris': '#4a8ac0', 'pull': '#5a9e3f', 'cils': False, 'coupe': 'bataille', 'lunettes': True},
 {'id': 'ines', 'nom': 'Inès', 'peau': '#d8a078', 'cheveux': '#2a1812', 'iris': '#5a3418', 'pull': '#a35bc4', 'cils': True, 'coupe': 'boucles', 'boucle': '#f2b632', 'nez': (1.0, 1.0), 'sourcil': 1.2},
 {'id': 'rayan', 'nom': 'Rayan', 'peau': '#b97f55', 'cheveux': '#1a120e', 'iris': '#452812', 'pull': '#1f9a8a', 'cils': False, 'coupe': 'bataille', 'nez': (1.04, 1.0), 'sourcil': 1.35},
 {'id': 'emma', 'nom': 'Emma', 'peau': '#f7d2b6', 'cheveux': '#a8602c', 'iris': '#4f8a5a', 'pull': '#d94a4a', 'cils': True, 'coupe': 'puffs', 'boucle': '#f2b632', 'rousseur': True},
 {'id': 'tom', 'nom': 'Tom', 'peau': '#f1c29c', 'cheveux': '#5a3a20', 'iris': '#6b4a2a', 'pull': '#e8952c', 'cils': False, 'coupe': 'bataille'},
 {'id': 'priya', 'nom': 'Priya', 'peau': '#a56c45', 'cheveux': '#17110f', 'iris': '#3f2412', 'pull': '#ec5f9a', 'cils': True, 'coupe': 'natte', 'boucle': '#f2b632', 'nez': (1.0, 0.9), 'sourcil': 1.15},
 {'id': 'leo', 'nom': 'Léo', 'peau': '#f4caa8', 'cheveux': '#c9822e', 'iris': '#4f86a8', 'pull': '#7a55b8', 'cils': False, 'coupe': 'frange'},
 {'id': 'aya', 'nom': 'Aya', 'peau': '#cf9668', 'cheveux': '#1d1410', 'iris': '#48290f', 'pull': '#4aa84f', 'cils': True, 'coupe': 'natte', 'boucle': '#f2b632', 'lunettes': True, 'nez': (0.98, 0.9), 'sourcil': 1.2},
 {'id': 'malik', 'nom': 'Malik', 'peau': '#7d4c30', 'cheveux': '#130f0d', 'iris': '#3a2212', 'pull': '#4b8fd6', 'cils': False, 'coupe': 'crepu', 'nez': (1.2, 0.55)},
 {'id': 'jade', 'nom': 'Jade', 'peau': '#eec19b', 'cheveux': '#33201a', 'iris': '#5f7a3a', 'pull': '#29a0c8', 'cils': True, 'coupe': 'boucles', 'boucle': '#f2b632', 'lunettes': True},
 {'id': 'nathan', 'nom': 'Nathan', 'peau': '#f2c5a2', 'cheveux': '#3a2418', 'iris': '#5c3d22', 'pull': '#c8443a', 'cils': False, 'coupe': 'frange'},
 {'id': 'lucia', 'nom': 'Lucía', 'peau': '#d69e74', 'cheveux': '#3b2015', 'iris': '#5b371b', 'pull': '#f0b428', 'cils': True, 'coupe': 'puffs', 'boucle': '#f2b632'},
 {'id': 'samuel', 'nom': 'Samuel', 'peau': '#5a3521', 'cheveux': '#120e0c', 'iris': '#331c0e', 'pull': '#44a35c', 'cils': False, 'coupe': 'crepu', 'lunettes': True, 'nez': (1.24, 0.5)},
 {'id': 'zoe', 'nom': 'Zoé', 'peau': '#f8d5ba', 'cheveux': '#e3b45c', 'iris': '#5a92c4', 'pull': '#9a5fd0', 'cils': True, 'coupe': 'boucles', 'boucle': '#f2b632'},
 {'id': 'wei', 'nom': 'Weï', 'peau': '#f0c49c', 'cheveux': '#15141a', 'iris': '#2e1c10', 'pull': '#c0392b', 'cils': False, 'coupe': 'frange', 'amande': .85, 'nez': (1.06,.4), 'sourcil': 1.1},
 {'id': 'yuki', 'nom': 'Yuki', 'peau': '#f8d8bd', 'cheveux': '#1a161b', 'iris': '#3a2415', 'pull': '#8e4fb0', 'cils': True, 'coupe': 'carre', 'boucle': '#e86a92', 'amande': .9, 'nez': (.94,.4)},
 {'id': 'arjun', 'nom': 'Arjun', 'peau': '#94603d', 'cheveux': '#15100f', 'iris': '#3a2212', 'pull': '#f08a3c', 'cils': False, 'coupe': 'boucle_court', 'nez': (1.08,.95), 'sourcil': 1.35}]
# ---- formes : distances signées, réunies en douceur
def ell(P,c,r): 
    q=(P-np.array(c)); r=np.array(r,float); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/r**2,axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(P,a,b,ra,rb):
    a,b=np.array(a,float),np.array(b,float); d=b-a; t=np.clip(((P-a)@d)/(d@d),0,1); return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def u(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
TRAITS=dict(nez=(1.0,.6),amande=0.) # le visage en cours : largeur et arête du nez, yeux en amande
HO=lambda:.051-.0065*TRAITS['amande']
OEIL=lambda s:np.array([s*.075,-.197,.868])
def tete(P):
    d=ell(P,(0,-.035,.9),(.203,.2,.205)); d=u(d,ell(P,(0,-.085,.8),(.152,.145,.118)),.075)
    for s in(-1,1): d=u(d,ell(P,(s*.088,-.168,.793),(.05,.046,.042)),.06)
    d=u(d,ell(P,(0,-.196,.722),(.042,.036,.028)),.055)
    for s in(-1,1): d=-u(-d,ell(P,OEIL(s)+[0,-.022,0],(.05,.034,.048)),.032)
    l,ar=TRAITS['nez']; am=TRAITS['amande']
    if am:                                                                    # paupière lisse, petit pli au coin de l'œil
        for s in(-1,1): d=u(d,ell(P,OEIL(s)+[-s*.043,-.018,-.004],(.011,.012,.020)),.018); d=u(d,ell(P,OEIL(s)+[0,-.002,.056],(.046,.016,.018)),.034)
    d=u(d,cap(P,(0,-.198+.004*(1-ar),.888),(0,-.232,.826),.0105,.0135),.030-.006*ar); d=u(d,ell(P,(0,-.2465,.8155),(.0182*(1+(l-1)*.6),.0205,.0158)),.013) # arête, puis bout du nez
    for s in(-1,1): d=u(d,ell(P,(s*.0190*l,-.2310,.8095),(.0098*l**.5,.0150,.0098)),.0062)                                         # les ailes
    for s in(-1,1): d=-u(-d,ell(P,(s*.0098*l,-.2445,.7995),(.0056*l,.0080,.0048)),.0035)                                           # les narines
    d=-u(-d,cap(P,(0,-.243,.798),(0,-.243,.783),.0035,.0045),.007) # sillon
    d=u(d,ell(P,(0,-.224,.764),(.03,.012,.0125)),.02) # relief des lèvres
    for s in(-1,1): # oreilles : coque, creux, petit relief du dedans, lobe
        o=ell(P,(s*.214,-.03,.848),(.026,.046,.06)); o=u(o,ell(P,(s*.207,-.045,.797),(.015,.02,.018)),.015); o=-u(-o,ell(P,(s*.243,-.052,.852),(.021,.029,.042)),.01); o=u(o,ell(P,(s*.217,-.036,.846),(.012,.012,.026)),.01); d=u(d,o,.016)
    return u(d,cap(P,(0,-.04,.6),(0,-.045,.77),.05,.056),.035)
def crane(P,e=.016): # calotte de cheveux : le crâne gonflé
    return ell(P,(0,-.028,.905),(.205+e,.2+e,.205+e))
def front(P,z0,arc=1.1): # ligne des cheveux : dégage le visage
    x,y,z=P[...,0],P[...,1],P[...,2]; return (z0-arc*x**2*2.2)-z+np.maximum(0,(y+.12))*-2.4
def cheveux(C,P):
    g=C['coupe']; arc=dict(boucles=(1.012,1.1),bataille=(1.03,.9),puffs=(1.02,.75),frange=(1.0,.55),epis=(1.02,.7),carre=(1.0,.55),chignons=(1.0,.55),natte=(1.03,.85),crepu=(1.035,.8),boucle_court=(1.03,.9))[g]; d=np.maximum(crane(P,.012),front(P,*arc))
    if g=='puffs':
        for s in(-1,1):
            c=np.array([s*.17,.005,1.115]); q=P-c; d=u(d,np.linalg.norm(q,axis=-1)-.098,.008)
            for i in range(170): f=np.arccos(1-2*(i+.5)/170); h=i*2.39996; k=.102+.006*np.sin(i*7.3); d=np.minimum(d,np.linalg.norm(q-k*np.array([np.sin(f)*np.cos(h),np.sin(f)*np.sin(h),np.cos(f)]),axis=-1)-.0155)
    if g=='chignons':
        for s in(-1,1): d=u(d,np.linalg.norm(P-[s*.150,.02,1.095],axis=-1)-.062,.01)
    if g=='crepu':                                                            # petites boucles serrées, partout sur le crâne
        n=1500; f=np.arccos(1-2*(np.arange(n)+.5)/n); h=np.arange(n)*2.399963; w=np.stack([np.sin(f)*np.cos(h),np.sin(f)*np.sin(h),np.cos(f)],1); q=CE+w*(np.array([.205,.2,.205])+(.026+.006*np.sin(np.arange(n)*7.3))[:,None]); th=abs(np.arctan2(q[:,0],-q[:,1])); q=q[q[:,2]>np.interp(th,[0,.6,1.0,1.25,1.5,1.9,3.14],[1.035,1.02,.975,.90,.875,.80,.76])]; b,_=cKDTree(q).query(P.reshape(-1,3)); d=u(d,b.reshape(P.shape[:-1])-.0128,.006)
    return d
CE=np.array([0,-.028,.905])
def meche(L,larg,ep,ton,N=8):
    """Une mèche : tube aplati et pointu le long des points L, posé à plat sur le crâne."""
    L=np.array(L); m=len(L); d=np.gradient(L,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; o=L-CE; o[:,2]*=.6; o/=np.linalg.norm(o,axis=1)[:,None]; c=np.cross(d,o); c/=np.maximum(np.linalg.norm(c,axis=1),1e-6)[:,None]; o=np.cross(c,d); V,M=[],[]
    for q in np.linspace(0,2*np.pi,N,endpoint=False): V.append(L+c*(np.cos(q)*larg)[:,None]+o*(np.sin(q)*ep)[:,None]); M.append(c*np.cos(q)*.6+o*np.sin(q))
    V=np.stack(V,1).reshape(-1,3); M=np.stack(M,1).reshape(-1,3); M/=np.maximum(np.linalg.norm(M,axis=1),1e-9)[:,None]; T=[]
    for i in range(m-1):
        for j in range(N): a,b,k,l=i*N+j,(i+1)*N+j,(i+1)*N+(j+1)%N,i*N+(j+1)%N; T+=[(a,b,k),(a,k,l)]
    T=np.array(T)
    if np.einsum('ij,ij->i',np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),M[T[:,0]]).sum()<0: T=T[:,::-1]
    return V,T,M,np.repeat(ton,N)
def meches(C):
    rg=np.random.default_rng(11); g=C['coupe']; R=[]; prof=lambda t,a,b:np.minimum(1,(t/a)**.6)*np.minimum(1,((1-t)/b))**.75
    if g in('bataille','frange','epis','boucle_court'):
        fin=dict(bataille=[1.0,.995,.955,.87,.895,.775],frange=[.957,.955,.94,.86,.89,.77],epis=[.985,.975,.95,.87,.895,.775],boucle_court=[1.0,.99,.955,.875,.89,.775])[g]; pole=np.array([.12,.42,.9]); pole/=np.linalg.norm(pole); e1=np.cross([0,1.,0],pole); e1/=np.linalg.norm(e1); e2=np.cross(pole,e1); tourne=dict(bataille=.75,epis=.25,boucle_court=.9).get(g,.12)
        for etage,(ph0,nb) in enumerate(((1.35,34),(1.0,30),(.68,24),(.38,16),(.05,11))):
            for k in range(nb):
                psi=2*np.pi*(k+.5*(etage%2))/nb+rg.normal(0,.05); lon=rg.uniform(.75,1.0) if g=='bataille' else rg.uniform(.95,1.15); L=[]; bout=rg.uniform(.012,.04) if g=='bataille' else rg.uniform(0,.006); 
                for t in np.linspace(0,1,12):
                    ph=ph0+lon*t; q=psi+tourne*t*(.5+.5*t); w=pole*np.cos(ph)+(e1*np.cos(q)+e2*np.sin(q))*np.sin(ph); h=.013+.006*(4-etage)*0+.0035*etage+bout*t**2.5; pt=CE+w*(np.array([.205,.2,.205])+h); th=abs(np.arctan2(pt[0],-pt[1]-.02)); zf=np.interp(th,[0,.6,1.0,1.25,1.6,3.14],fin)+.012*np.sin(k*2.4)*(.6 if g=='frange' else 1.3)
                    if pt[2]<zf: break
                    L.append(pt)
                if len(L)<4: continue
                if g=='boucle_court': # les mèches ondulent
                    L=np.array(L); t=np.linspace(0,1,len(L)); d_=np.gradient(L,axis=0); o_=L-CE; o_/=np.linalg.norm(o_,axis=1)[:,None]; c_=np.cross(d_,o_); c_/=np.maximum(np.linalg.norm(c_,axis=1),1e-9)[:,None]; L=L+c_*(.013*np.sin(t*9+k))[:,None]*np.minimum(1,t*3)[:,None]+o_*(.007*(1+np.sin(t*9+k+1.5)))[:,None]
                if g=='epis' and etage>1: L=np.array(L); t=np.linspace(0,1,len(L)); L=L+(L-CE)*(.16*t**2.2)[:,None]+np.array([0,0,.018])*(t**2)[:,None] # le bout se relève
                L=np.array(L); t=np.linspace(0,1,len(L)); la=rg.uniform(.023,.031) if g=='bataille' else rg.uniform(.024,.03); R.append(meche(L,la*prof(t,.25,.6),.009*prof(t,.25,.5)+.0008,(.74+.34*t)*rg.uniform(.86,1.12)))
    elif g=='boucles':
        for etage,(e0,nb) in enumerate(((.2,18),(.5,40),(.85,36),(1.15,28))):
            for k in range(nb):
                th0=-np.pi+2*np.pi*(k+.5*(etage%2))/nb+rg.normal(0,.04); av=abs(th0)<1.05; th1=np.sign(th0 or 1)*rg.uniform(1.12,1.45) if av else th0; zf=rg.uniform(.665,.74)+(.0 if not av else .03); ph=rg.uniform(0,6.28); r=.0125; L=[]; to=rg.uniform(4.5,6)
                n=54
                for i in range(n):
                    t=i/(n-1); a=th0+(th1-th0)*min(1,t*2.2); e=e0-(e0+.0)*min(1,t*2); h=.02+.006*etage+.03*np.sin(min(1,t*1.6)*np.pi/2); w=np.array([np.sin(a)*np.cos(max(e,0)),-np.cos(a)*np.cos(max(e,0)),np.sin(max(e,0))]); pt=CE+w*(np.array([.205,.2,.205])+h)
                    if t>.5: pt[2]=CE[2]-(t-.5)*2*(CE[2]-zf); pt[:2]*=1+.05*np.sin((t-.5)*np.pi)
                    if abs(a)<1.02 and pt[2]<1.0+.02*etage: pt[2]=1.0+.02*etage
                    f=ph+t*to*2*np.pi; k_=min(1,t*4); lat=np.array([np.cos(a),np.sin(a),0]); up=np.array([0,0,1.]) if t<.35 else w*[1,1,0]; L.append(pt+r*k_*(lat*np.cos(f)+up*np.sin(f)))
                L=np.array(L); t=np.linspace(0,1,n); R.append(meche(L,.0185*np.minimum(1,(1-t)/.12+.25)*np.minimum(1,t/.05+.4),.0125*np.minimum(1,(1-t)/.12+.25)*np.minimum(1,t/.05+.4),(.8+.3*t+.1*np.sin(t*to*2*np.pi+ph))*rg.uniform(.85,1.12),7))
        for k,x in enumerate(np.linspace(-.17,.17,15)): # petites boucles au bord du front
            n=26; t=np.linspace(0,1,n); y=-.028-.225*np.sqrt(max(0,1-(x/.24)**2)); L=np.array([[x+.018*q*np.sign(x or 1)+.012*np.cos(q*15+k),y-.002-.008*np.sin(q*15+k)+.02*(1-q),1.045-.052*q-.12*x*x] for q in t]); R.append(meche(L,.013*np.minimum(1,(1-t)/.2+.2),.010*np.minimum(1,(1-t)/.2+.2),(.85+.25*t)*rg.uniform(.9,1.1),7))
    elif g in('carre','chignons'):                                              # cheveux raides : frange droite, longueurs lisses
        for etage,(e0,nb) in enumerate(((.25,30),(.7,30),(1.1,22)) if g=='carre' else ()):
            for k in range(nb):
                th0=-np.pi+2*np.pi*(k+.5*(etage%2))/nb
                if abs(th0)<.95: continue
                th1=np.sign(th0 or 1)*rg.uniform(1.18,1.4) if abs(th0)<1.18 else th0; zf=.700+rg.uniform(-.004,.004)-.012*abs(th1)/3; n=22; L=[]
                for t in np.linspace(0,1,n):
                    a=th0+(th1-th0)*min(1,t*2.6); e=e0*(1-min(1,t*2.2)); w=np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)]); h=.018+.005*etage+.018*np.sin(min(1,t*1.8)*np.pi/2); pt=CE+w*(np.array([.205,.2,.205])+h)
                    if t>.45: k_=(t-.45)/.55; pt[2]=CE[2]-k_*(CE[2]-zf); pt[:2]*=1+.02*np.sin(k_*np.pi)-.09*max(0,k_-.6)/.4
                    if abs(a)<1.10 and pt[2]<1.0: pt[2]=1.0
                    L.append(pt)
                L=np.array(L); t=np.linspace(0,1,n); R.append(meche(L,.0250*np.minimum(1,t/.05+.4)*np.minimum(1,(1-t)/.05+.72),.0085*np.ones(n),(.84+.22*np.sin(t*3.0))*rg.uniform(.93,1.08),8))
        for s in(-1,1) if g=='chignons' else ():
            c=np.array([s*.150,.02,1.095])
            for k in range(9):                                                 # les mèches enroulées du chignon
                t=np.linspace(0,1,26); f=.25+2.3*t; q=k*2*np.pi/9+t*2.6; R.append(meche(c+.064*np.c_[np.sin(f)*np.cos(q),np.sin(f)*np.sin(q),np.cos(f)],.0165*np.sin(np.pi*np.clip(t*.9+.05,0,1))**.5,.006*np.ones(26),(.9+.25*np.sin(t*3))*rg.uniform(.92,1.08)))
            for k in range(26):                                                # les cheveux tirés vers lui
                a=np.pi*2*k/26; w0=np.array([s*.60,.10,.78]); w0/=np.linalg.norm(w0); e1=np.cross(w0,[0,1.,0]); e1/=np.linalg.norm(e1); e2=np.cross(w0,e1); L=[]
                for t in np.linspace(0,1,12):
                    ph=.25+1.6*t; w=w0*np.cos(ph)+(e1*np.cos(a)+e2*np.sin(a))*np.sin(ph); pt=CE+w*(np.array([.205,.2,.205])+.0125); th=abs(np.arctan2(pt[0],-pt[1])); zf=np.interp(th,[0,.7,1.1,1.3,1.6,3.14],[1.02,1.0,.95,.88,.885,.77])
                    if pt[2]<zf or pt[0]*s<.004: break
                    L.append(pt)
                if len(L)>3: t=np.linspace(0,1,len(L)); R.append(meche(np.array(L),.021*np.minimum(1,(1-t)/.2+.25),.0045*np.ones(len(L)),(1.0+.2*t)*rg.uniform(.92,1.08)))
        for k,x in enumerate(np.linspace(-.165,.165,17)):                       # la frange
            n=16; L=[]
            for t in np.linspace(0,1,n): e=1.25-.98*t; a=np.arcsin(np.clip(x/.215,-1,1))*(.45+.55*min(1,t*1.8)); L.append(CE+np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)])*(np.array([.205,.2,.205])+.020+.004*(k%2)))
            t=np.linspace(0,1,n); R.append(meche(np.array(L),.0155*np.minimum(1,t/.1+.4)*np.minimum(1,(1-t)/.06+.6),.0062*np.ones(n),(.86+.2*np.sin(t*2.8))*rg.uniform(.93,1.07)))
    elif g=='natte':                                                          # raie au milieu, cheveux tirés en arrière, une tresse sur l'épaule
        for s in(-1,1):
            for k in range(26):
                y0=-.17+.345*k/25; L=[]; fin=CE+np.array([.150,.150,-.075]) if s>0 else CE+np.array([-.02,.205,-.075])
                a0=np.arcsin(np.clip(y0/.2,-1,1)); st=np.array([s*.075,np.sin(a0),np.cos(a0)]); st/=np.linalg.norm(st); fi=(fin-CE)/[.205,.2,.205]; fi/=np.linalg.norm(fi); mi=np.array([s*.98,-.05+.35*max(0,y0)/.17,.30-.35*(k%5)/5]); mi/=np.linalg.norm(mi)
                for t in np.linspace(0,1,18): w=(1-t)**2*st+2*t*(1-t)*mi*1.25+t*t*fi; w/=np.linalg.norm(w); L.append(CE+w*(np.array([.205,.2,.205])+.0135+.002*(k%3)))
                L=np.array(L); ok=(L[:,2]>np.interp(abs(np.arctan2(L[:,0],-L[:,1])),[0,.7,1.1,1.3,1.6,3.14],[1.0,.99,.945,.875,.885,.77])); 
                if not ok.all(): L=L[:max(4,int(np.argmin(ok)))]
                t=np.linspace(0,1,len(L)); R.append(meche(L,.0200*np.minimum(1,t/.08+.5)*np.minimum(1,(1-t)/.2+.45),.0052*np.ones(len(L)),(.98+.2*np.sin(t*3))*rg.uniform(.92,1.08)))
        for k in range(26):                                                    # l'arrière du crâne, tiré vers la tresse
            az=1.35+(2*np.pi-2.7)*k/25; st=np.array([np.sin(az)*.55,-np.cos(az)*.55,.84]); fi=np.array([.150,.150,-.075])/[.205,.2,.205]; fi/=np.linalg.norm(fi); mi=np.array([np.sin(az),-np.cos(az),.10]); L=[]
            for t in np.linspace(0,1,16): w=(1-t)**2*st+2*t*(1-t)*mi*1.1+t*t*fi; w/=np.linalg.norm(w); L.append(CE+w*(np.array([.205,.2,.205])+.0128+.002*(k%3)))
            t=np.linspace(0,1,16); R.append(meche(np.array(L),.0200*np.minimum(1,t/.1+.4)*np.minimum(1,(1-t)/.2+.45),.0050*np.ones(16),(.96+.2*np.sin(t*3))*rg.uniform(.92,1.08)))
        A=np.array([CE+[.150,.150,-.075],[.232,.100,.780],[.262,-.010,.735],[.245,-.130,.690],[.205,-.225,.630],[.180,-.262,.560]]); n=80; t=np.linspace(0,1,n); from scipy.interpolate import CubicSpline; c=CubicSpline(np.linspace(0,1,len(A)),A)(t); d=np.gradient(c,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; o=c-np.array([0,0,1])*c[:,2:]; o/=np.linalg.norm(o,axis=1)[:,None]; o-=d*(o*d).sum(1)[:,None]; o/=np.linalg.norm(o,axis=1)[:,None]; l=np.cross(d,o); e=(1.05-.35*t)
        for j in range(3): f=t*4.6*2*np.pi+j*2*np.pi/3; R.append(meche(c+l*(.0165*e*np.sin(f))[:,None]+o*(.0085*e*np.sin(2*f))[:,None],.0165*e,.0135*e,(.88+.22*np.sin(f+1))*rg.uniform(.96,1.04),8))
        q=np.linspace(0,1,9); fi=c[-1]+(d[-1]*.055)*q[:,None]; [R.append(meche(fi+l[-1]*(x*.012*np.sin(q*2.6))[:,None]+o[-1]*(y_*.010*np.sin(q*2.6))[:,None],.009*np.sin(np.pi*np.clip(q*.85+.1,0,1)),.007*np.sin(np.pi*np.clip(q*.85+.1,0,1)),np.full(9,rg.uniform(.85,1.05)),6)) for x in(-1,0,1) for y_ in(-1,1)]
    elif g!='crepu':
        for s in(-1,1): # cheveux tirés vers les chignons, avec une raie au milieu
            for k in range(30):
                a=np.pi*2*k/30; c=np.array([s*.62,.05,.78]); c/=np.linalg.norm(c); e1=np.cross(c,[0,1.,0]); e1/=np.linalg.norm(e1); e2=np.cross(c,e1); L=[]
                for t in np.linspace(0,1,12):
                    ph=.42+1.5*t; w=c*np.cos(ph)+(e1*np.cos(a)+e2*np.sin(a))*np.sin(ph); pt=CE+w*(np.array([.205,.2,.205])+.0115); th=abs(np.arctan2(pt[0],-pt[1])); zf=np.interp(th,[0,.7,1.1,1.3,1.6,3.14],[1.025,1.01,.95,.89,.9,.78])
                    if pt[2]<zf or pt[0]*s<.005: break
                    L.append(pt)
                if len(L)>3: t=np.linspace(0,1,len(L)); R.append(meche(np.array(L),.017*np.ones(len(L))*np.minimum(1,(1-t)/.2+.2),.0045*np.ones(len(L)),(1.1+.35*t)*rg.uniform(.85,1.15)))
    return R
TK=.87; PIV=np.array([0,-.045,.69]); DJ=.075 # tête plus petite, jambes plus longues
def allonge(z): z=np.asarray(z,float); return np.where(z<.1,0,np.where(z<.33,(z-.1)/.23*DJ,DJ))
B0=np.array([-.34,-.32,.6]); B1=np.array([.34,.26,1.25])
def maille(f,h=.005,cible=None,doux=.7):
    n=np.ceil((B1-B0)/h).astype(int); ax=[B0[i]+np.arange(n[i])*h for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    D=np.concatenate([f(G[i:i+12]) for i in range(0,n[0],12)]); D=gaussian_filter(D,doux); v,t,_,_=marching_cubes(D,0,spacing=(h,)*3); v+=B0
    if cible and len(t)>cible: v,t=fast_simplification.simplify(v.astype('f4'),t.astype('i4'),target_count=cible)
    if np.einsum('ij,ij->i',v[t[:,0]],np.cross(v[t[:,1]],v[t[:,2]])).sum()<0: t=t[:,::-1]
    return v,t,normales(v,t)
def normales(v,t):
    a=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); n=np.zeros_like(v,dtype=float); [np.add.at(n,t[:,i],a) for i in range(3)]; return n/np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None]
def sphere(c,r,axe,anneaux,N=40):
    """Sphère dont le pôle regarde vers [axe] ; anneaux = [(angle début, angle fin, couleur)] : bords nets."""
    a=np.array(axe,float); a/=np.linalg.norm(a); e1=np.cross([0,0,1.],a); e1/=np.linalg.norm(e1); e2=np.cross(a,e1); V,T,K,M=[],[],[],[]
    for d,f,co in anneaux:
        m=max(2,int((f-d)/.12)+1); z=len(V)
        for x in np.linspace(d,f,m):
            for q in np.linspace(0,2*np.pi,N,endpoint=False): n=np.cos(x)*a+np.sin(x)*(np.cos(q)*e1+np.sin(q)*e2); V.append(np.array(c)+n*np.array(r)); M.append(n/np.array(r)); K.append(hx(co))
        for i in range(m-1):
            for j in range(N): k=(j+1)%N; T+=[(z+i*N+j,z+(i+1)*N+j,z+(i+1)*N+k),(z+i*N+j,z+(i+1)*N+k,z+i*N+k)]
    M=np.array(M); return np.array(V),np.array(T),M/np.linalg.norm(M,axis=1)[:,None],np.array(K)
def tube(pts,r,ferme=False,N=8):
    pts=np.array(pts,float); m=len(pts); r=np.broadcast_to(r,(m,)); d=np.roll(pts,-1,0)-np.roll(pts,1,0) if ferme else np.gradient(pts,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; V,M,T=[],[],[]
    for i in range(m):
        e=np.cross(d[i],[0,1,0.01]); e/=np.linalg.norm(e); f=np.cross(d[i],e)
        for q in np.linspace(0,2*np.pi,N,endpoint=False): n=np.cos(q)*e+np.sin(q)*f; V.append(pts[i]+n*r[i]); M.append(n)
    for i in range(m if ferme else m-1):
        for j in range(N): a,b,k,l=i*N+j,((i+1)%m)*N+j,((i+1)%m)*N+(j+1)%N,i*N+(j+1)%N; T+=[(a,b,k),(a,k,l)]
    V,T,M=np.array(V),np.array(T),np.array(M)
    if np.einsum('ij,ij->i',np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),M[T[:,0]]).sum()<0: T=T[:,::-1]
    return V,T,M
def surface(xz,dy=0): # point du visage le plus en avant, en (x, z)
    xz=np.array(xz,float); y0=np.full(len(xz),-.32); y1=np.full(len(xz),-.02); 
    for _ in range(26): m=(y0+y1)/2; q=tete(np.c_[xz[:,0],m,xz[:,1]])<0; y1=np.where(q,m,y1); y0=np.where(q,y0,m)
    return np.c_[xz[:,0],y1+dy,xz[:,1]]
# ---- la bouche : quelques formes, mélangées pendant la parole
def bande(haut,bas,dy,N=28,M=5):
    t=np.linspace(-1,1,N); a=haut(t); b=bas(t); g=np.array([[(a[0][i],a[1][i]*(1-k)+b[1][i]*k) for i in range(N)] for k in np.linspace(0,1,M)]).reshape(-1,2); return surface(g,dy)
def tris(N=28,M=5):
    T=[]
    for i in range(M-1):
        for j in range(N-1): a=i*N+j; T+=[(a,a+N,a+1),(a+1,a+N,a+N+1)]
    return np.array(T)
ZB=.768
def formes_bouche(l,ouv,sour): # largeur, ouverture, sourire
    e=lambda t:np.sqrt(np.maximum(0,1-t*t)); coin=lambda t:sour*t*t
    h=lambda t:(t*l,ZB+coin(t)+.0022*e(t)+ouv*.18*e(t)); b=lambda t:(t*l,ZB+coin(t)-.0022*e(t)-ouv*.82*e(t)); return h,b
def bouche(l,ouv,sour):
    h,b=formes_bouche(l,ouv,sour); H=lambda t:h(t)[1]; Bz=lambda t:b(t)[1]
    fond=bande(h,b,-.0022); dents=bande(lambda t:(t*l*.86,H(t*.86)-.0006),lambda t:(t*l*.86,H(t*.86)-.0006-np.minimum(.011,.36*(H(t*.86)-Bz(t*.86)))*(ouv>.004)),-.0034); langue=bande(lambda t:(t*l*.6,Bz(t*.6)+.42*(H(t*.6)-Bz(t*.6))*(ouv>.004)*np.sqrt(np.maximum(0,1-t*t))),lambda t:(t*l*.6,Bz(t*.6)+.0006),-.0030)
    return np.concatenate([fond,dents,langue])
FORMES=dict(ouverte=(.043,.04,.012),ronde=(.022,.034,.0),large=(.054,.016,.02),rire=(.06,.05,.026)); REPOS=(.057,0,.027)
def paupiere(s,ferme,cils=False):
    c=OEIL(s); R=np.array([.05,.03,HO()])*1.06; V=[]; t1=np.radians(((46 if not cils else 43)+9*TRAITS['amande']) if not ferme else 152)
    for i in range(9):
        th=t1*i/8
        for q in np.linspace(-1.5,1.5,22): d=np.array([np.sin(q),-np.cos(q)*np.sin(th),np.cos(q)*np.cos(th)]); V.append(c+d*R)
    return np.array(V)
def boucher(X,p,P,NO,UV,J,W,ote,retour,T):
    """Referme le sweat là où passait la queue, avec des sommets devenus libres (aucun poids en plus)."""
    import collections
    ok=X[:,0]!=X[:,1]; _,inv=np.unique(np.round(p,4),axis=0,return_inverse=True); inv=inv.ravel(); c=collections.Counter(); ex={}
    for t in X[ok]:
        for a,b in((0,1),(1,2),(2,0)): k=tuple(sorted((int(inv[t[a]]),int(inv[t[b]])))); c[k]+=1; ex[k[0]]=ex.get(k[0],0); ex[int(inv[t[a]])]=int(t[a]); ex[int(inv[t[b]])]=int(t[b])
    bord=[ex[i] for i in {i for k,n in c.items() if n==1 for i in k}]; bord=np.array([i for i in bord if -.13<p[i,0]<.01 and p[i,1]>.015 and .3<p[i,2]<.44])
    m=p[bord].mean(0); nm=np.array([-.25,.95,0]); nm/=np.linalg.norm(nm); e1=np.cross([0,0,1.],nm); e1/=np.linalg.norm(e1); e2=np.cross(nm,e1); d=p[bord]-m; bord=bord[np.argsort(np.arctan2(d@e2,d@e1))]; n=len(bord)
    libres=np.setdiff1d(np.arange(len(p)),np.unique(X[ok]))[:2*n+1]; tissu=np.where((T[:,2]>T[:,0]+60)&(p[:,1]>.03)&(abs(p[:,2]-.5)<.03)&(abs(p[:,0])<.05))[0][0]
    P[libres[:n]]=P[bord]; NO[libres[:n]]=NO[bord]; J[libres[:n]]=J[bord]; W[libres[:n]]=W[bord]
    mi=(p[bord]+m)/2+nm*.006; P[libres[n:2*n]]=np.round(retour(mi)*32767); P[libres[2*n]]=np.round(retour((m+nm*.009)[None])*32767)[0]
    nn=np.round(np.array([nm[0],nm[2],-nm[1]])*32767); NO[libres[n:]]=nn; J[libres[n:2*n]]=J[bord]; W[libres[n:2*n]]=W[bord]; J[libres[2*n]]=J[bord[0]]; W[libres[2*n]]=W[bord[0]]; UV[libres]=UV[tissu]
    return_=UV[tissu].copy()
    L=[]
    for i in range(n): k=(i+1)%n; a,b,c_,d_=libres[i],libres[k],libres[n+i],libres[n+k]; L+=[(a,b,d_),(a,d_,c_),(c_,d_,libres[2*n])]
    vide=np.where(~ok)[0][:len(L)]; X[vide]=np.array(L); return return_
def allonger(g,B,bv,ac,ajoute,noms):
    """Jambes plus longues : les sommets, les os et les gestes bougent ensemble."""
    for pr in g['meshes'][0]['primitives']:
        a=ac[pr['attributes']['POSITION']]; v=bv[a['bufferView']]; Q=np.ndarray((a['count'],3),'<i2',B,v.get('byteOffset',0)+a.get('byteOffset',0),(v['byteStride'],2)); z=Q[:,1]/32767*.6+.6; Q[:,1]=np.round((z+allonge(z)-.6)/.6*32767); a['min']=Q.min(0).tolist(); a['max']=Q.max(0).tolist()
    sk=g['skins'][0]; a=ac[sk['inverseBindMatrices']]; v=bv[a['bufferView']]; I=np.ndarray((a['count'],16),'<f4',B,v.get('byteOffset',0)+a.get('byteOffset',0)); D={}; Rr={}
    for k,j in enumerate(sk['joints']):
        M=np.linalg.inv(I[k].reshape(4,4).T.astype(float)); y=M[1,3]*.6+.6; dy=float(allonge(y)); D[j]=dy; q=M[:3,:3]; Rr[j]=q/np.linalg.norm(q,axis=0); M[1,3]+=dy/.6; I[k]=np.linalg.inv(M).T.ravel()
    pere={e:i for i,n in enumerate(g['nodes']) for e in n.get('children',[])}; dl={}
    for j in sk['joints']:
        q=pere.get(j); e=D[j]-D.get(q,0)
        if abs(e)>1e-6: dl[j]=(Rr[q].T if q in Rr else np.eye(3))@np.array([0,e,0])/.01; n=g['nodes'][j]; n['translation']=[float(x+y) for x,y in zip(n.get('translation',[0,0,0]),dl[j])]
    print('os déplacés',[g['nodes'][j]['name'][-10:] for j in dl])
    for an in g['animations']:
        for c in an['channels']:
            j=c['target']['node']
            if c['target']['path']!='translation' or j not in dl: continue
            sm=dict(an['samplers'][c['sampler']]); a=dict(ac[sm['output']]); v=bv[a['bufferView']]; q=np.ndarray((a['count'],3),'<f4',B,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride',12),4)).copy()+dl[j].astype('f4'); ac.append(dict(bufferView=ajoute(q.astype('<f4').tobytes()),componentType=5126,count=len(q),type='VEC3')); sm['output']=len(ac)-1; an['samplers'].append(sm); c['sampler']=len(an['samplers'])-1
def oeil_texture(C,n=320):
    """L'œil vu de face : fibres de l'iris, cerne, pupille douce, blanc nuancé ; u : vers l'extérieur du visage."""
    y,x=np.mgrid[0:n,0:n]/(n-1)*2-1; a=np.hypot(x,y)*AO; az=np.arctan2(x,-y); c=hx(C['iris']); rg=np.random.default_rng(4); S=lambda a0,a1,v:(lambda k:k*k*(3-2*k))(np.clip((v-a0)/(a1-a0),0,1)); mix=lambda A,B,k:A*(1-k[...,None])+B*k[...,None]
    f=sum(rg.uniform(.4,1)*np.sin(az*k+rg.uniform(0,6.3)+(a-.45)*rg.uniform(-9,9)) for k in(13,19,29,37,53,71,89))/4; t=np.clip((a-.27)/(.70-.27),0,1); lum=.92+.24*f*S(0,.25,t)+.32*np.exp(-((t-.30)/.16)**2)-.50*(y<9)*np.clip(-y*AO/.7,0,1)*.6+.34*np.clip(y*AO/.7,0,1)
    ir=c*1.12*lum[...,None]+np.array([.05,.035,.01])*np.exp(-((t-.25)/.18)**2)[...,None]; ir=mix(ir,c*.22,S(.60,.71,a)); ir=mix(ir,np.array([.030,.022,.022]),1-S(.265,.315,a))
    bl=np.array([.955,.945,.930])*(1-.20*S(.75,1.7,a))[...,None]; coin=np.clip((abs(x)*AO-.75)/.8,0,1)**1.3; bl=mix(bl,np.array([.93,.74,.70]),coin*.55)
    v=np.zeros((n,n))
    for _ in range(16):
        s0=rg.choice([-1,1]); p0=rg.uniform(-.7,.7); q=p0+.10*np.sin(a*rg.uniform(5,9)+rg.uniform(0,6)); e=np.arctan2(y,s0*x); v=np.maximum(v,np.exp(-((e-q)*a/.012)**2)*S(.95,1.5,a)*(s0*x>0)*rg.uniform(.3,.8))
    bl=mix(bl,np.array([.80,.42,.40]),v*.32); o=mix(ir,bl,S(.695,.735,a)); o=o*(1-.40*S(.12,.78,-y*AO))[...,None]*np.where(True,1,1); return Image.fromarray((np.clip(o,0,1)*255).astype('u1'))
AO=1.75
def fabriquer(C):
    I=C['id']; TRAITS.update(nez=C.get('nez',(1.0,.6)),amande=C.get('amande',0.)); peindre('tex1.webp',O+f'{I}-corps.png',C['peau'],C['pull'],"L'école\nde Riko"); MAINS.palette(hx(C['peau'])).save(O+f'{I}-mains.png'); relief('tex0.webp',O+f'{I}-relief.png'); rugosite('tex2.webp',O+f'{I}-rug.png')
    b=open(SRC,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); B=np.frombuffer(b[28+n:],'u1').copy(); E=bytearray(); bv,ac=g['bufferViews'],g['accessors']
    prim=g['meshes'][0]['primitives'][0]; A=prim['attributes']; V=bv[ac[A['POSITION']]['bufferView']]; N=ac[A['POSITION']]['count']
    vue=lambda nom,t,k:np.ndarray((N,k),t,B,V.get('byteOffset',0)+ac[A[nom]].get('byteOffset',0),(V['byteStride'],np.dtype(t).itemsize))
    P,UV,J,W=vue('POSITION','<i2',3),vue('TEXCOORD_0','<u2',2),vue('JOINTS_0','u1',4),vue('WEIGHTS_0','u1',4); ia=ac[prim['indices']]; X=np.ndarray((ia['count']//3,3),'<u2',B,bv[ia['bufferView']].get('byteOffset',0)+ia.get('byteOffset',0))
    q=P/32767.; p=np.stack([q[:,0]*.6+.0075,-q[:,2]*.6,q[:,1]*.6+.6],1); retour=lambda p:np.stack([(p[:,0]-.0075)/.6,(p[:,2]-.6)/.6,-p[:,1]/.6],1)
    noms=[g['nodes'][j]['name'] for j in g['skins'][0]['joints']]; num={x:i for i,x in enumerate(noms)}; pds=lambda L:(np.isin(J,[num[x] for x in L])*(W/255.)).sum(1)
    im=np.array(Image.open('tex1.webp').convert('RGB')).astype(int); H=im.shape[0]; uv=UV/65535.; T=im[np.clip((uv[:,1]*H).astype(int),0,H-1),np.clip((uv[:,0]*H).astype(int),0,H-1)]
    F=p[X].mean(1); TT=T[X].mean(1); poil=(TT[:,0]>TT[:,2]+55); tet=pds(['mixamorig:Head','Jaw','headfront','mixamorig:HeadTop_End','LeftEar1','LeftEar2','RightEar1','RightEar2'])[X].mean(1); que=pds(['Tail1','Tail2','Tail3'])[X].mean(1)
    bleu=TT[:,2]>TT[:,0]+25; ote=(tet>.5)&~(bleu&(F[:,2]<.72)); ote|=(F[:,2]>.7)&~bleu&(abs(F[:,0])<.2)&(tet>.05)
    bras=pds([x for x in noms if 'Arm' in x or 'Hand' in x])[X].mean(1)>.3; cordon=(abs(F[:,0])<.075)&(abs(F[:,0])>.033)&(F[:,1]<-.14)&(F[:,2]<.7)&(TT.min(1)>110); ote|=(F[:,2]>.62)&~bleu&~bras&~cordon&((abs(F[:,0])>.09)|(tet>.05)); ote|=(que>.3)|((poil|(que>.02))&(F[:,2]<.5)&(F[:,2]>.17)&~bras)|((que>.01)&(F[:,2]<.5)&~bras)|(~bleu&(F[:,2]<.5)&(F[:,2]>.09)&(F[:,0]<-.17)&~bras)|(poil&(F[:,1]>.03)&(F[:,2]>.09)&(F[:,2]<.5)&~bras); X[ote]=X[ote][:,:1]; zone=(F[:,0]>-.15)&(F[:,0]<.04)&(F[:,1]>.0)&(F[:,2]>.335)&(F[:,2]<.44)&(TT[:,2]>TT[:,0]+45); boucher(X,p,P,vue('NORMAL','<i2',3),UV,J,W,ote,retour,T); vz=np.unique(X[zone&~ote]); tis_=UV[np.where((T[:,2]>T[:,0]+60)&(p[:,1]>.03)&(abs(p[:,2]-.5)<.03)&(abs(p[:,0])<.05))[0][0]].copy(); lib=np.setdiff1d(np.arange(len(p)),np.unique(X[X[:,0]!=X[:,1]]))[:len(vz)]; NO_=vue('NORMAL','<i2',3)
    for M_ in(P,NO_,J,W): M_[lib]=M_[vz]
    UV[lib]=tis_; ren=np.arange(len(p)); ren[vz]=lib; zz=np.where(zone&~ote)[0]; X[zz]=ren[X[zz]]; print(I,'triangles retirés',ote.sum(),'/',len(X))
    def ajoute(o,**k):
        while len(E)%4: E.append(0)
        bv.append(dict(buffer=1,byteOffset=len(E),byteLength=len(o),**k)); E.extend(o); return len(bv)-1
    allonger(g,B,bv,ac,ajoute,noms)
    if not os.path.exists(O+'pores.png'): MAINS.pores().save(O+'pores.png')
    a_=ac[g['skins'][0]['inverseBindMatrices']]; v_=bv[a_['bufferView']]; pos_={n_:np.linalg.inv(np.ndarray((a_['count'],16),'<f4',B,v_.get('byteOffset',0)+a_.get('byteOffset',0))[k_].reshape(4,4).T.astype(float))[:3,3] for k_,n_ in enumerate(noms)}
    oeil_texture(C).save(O+f'{I}-iris.png')
    for n_ in('pores','iris'): g['images'].append(dict(name=n_,mimeType='image/webp')); g['textures'].append(dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=len(g['images'])-1))))
    PORES,IRIS=len(g['textures'])-2,len(g['textures'])-1
    for i_ in g['images']:
        s=io.BytesIO(); Image.open(O+dict(Image_0=f'{I}-corps',Image_1=f'{I}-relief',Image_2=f'{I}-rug',main_base=f'{I}-mains',pores='pores',iris=f'{I}-iris')[i_['name']]+'.png').convert('RGB').save(s,'WEBP',quality=88,method=6); i_['bufferView']=ajoute(s.getvalue())
    def acc(a,t,ct,**k): ac.append(dict(bufferView=ajoute(a.tobytes()),componentType=ct,count=len(a) if a.ndim>1 else a.size,type=t,**k)); return len(ac)-1
    def mat(nom,rug,**k): g['materials'].append(dict(name=nom,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=rug),**k)); return len(g['materials'])-1
    # les mains neuves, à la place des anciennes
    m_=g['materials'][1]; m_['pbrMetallicRoughness']['roughnessFactor']=.55; m_['normalTexture']=dict(index=PORES,texCoord=1,scale=.35)
    for pr_,cote in zip(g['meshes'][0]['primitives'][1:3],('Right','Left')):
        f_=O+f'main-{cote}.npz'
        if not os.path.exists(f_): np.savez(f_,**MAINS.main(pos_,cote))
        q_=np.load(f_); w_=np.rint(q_['W']*255).astype(int); w_[:,0]+=255-w_.sum(1); jo_=np.array([num[x] for x in q_['os']])[q_['J']]; jo_[w_==0]=0; f4=lambda a:a.astype('<f4')
        pr_['attributes']=dict(POSITION=acc(f4(q_['P']),'VEC3',5126,min=f4(q_['P']).min(0).tolist(),max=f4(q_['P']).max(0).tolist()),NORMAL=acc(f4(q_['N']),'VEC3',5126),TEXCOORD_0=acc(f4(q_['UV']),'VEC2',5126),TEXCOORD_1=acc(f4(q_['UV2']),'VEC2',5126),COLOR_0=acc(np.c_[np.rint(np.repeat(q_['C'][:,None],3,1)*255),np.full(len(q_['C']),255)].astype('u1'),'VEC4',5121,normalized=True),JOINTS_0=acc(jo_.astype('u1'),'VEC4',5121),WEIGHTS_0=acc(w_.astype('u1'),'VEC4',5121,normalized=True)); pr_['indices']=acc(q_['T'].astype('<u2').ravel(),'SCALAR',5123)
    prims={}
    def pose(groupe,v,t,no,co,cibles=None,cou=False,uv=None): prims.setdefault(groupe,[]).append((v,t,no,np.broadcast_to(co,(len(v),3)),cibles,cou,uv if uv is not None else np.c_[v[:,0],v[:,2]+v[:,1]*.35]*9))
    peau=hx(C['peau']); ch=hx(C['cheveux'])
    # tête : joues et nez rosés, oreilles, taches de rousseur
    v,t,no=maille(tete,.0036,11000 if C.get('leger') else 24000,.6); co=np.tile(peau,(len(v),1)); fonce=1-peau.mean(); rose=peau*np.array([1.03,.76,.70]) if fonce<.45 else peau*np.array([1.10,.80,.74]); av=np.clip((-v[:,1]-.08)/.06,0,1); X_,Z_=v[:,0],v[:,2]; zg=lambda x,z,rx,rz:np.exp(-((X_-x)/rx)**2-((Z_-z)/rz)**2)*av
    def teinte(c,k):
        global_=np.clip(k,0,1)[:,None]; return co*(1-global_)+c*global_
    co=teinte(peau*np.array([1.03,1.01,.93]),.55*zg(0,1.0,.13,.06)); co=teinte(peau*np.array([.97,.97,.95]),.5*zg(0,.735,.07,.03))           # front doré, menton
    for s in(-1,1): co=teinte(rose,.80*zg(s*.108,.802,.034,.028)); co=teinte(peau*np.array([.90,.78,.76]),.55*zg(s*.072,.806+.012,.036,.010)); co=teinte(peau*np.array([.95,.84,.82]),.35*zg(s*.078,.925,.045,.014)) # joues, cernes, paupières
    co=teinte(rose,.62*zg(0,.815,.024,.018)); co=teinte(rose,.55*np.clip((abs(X_)-.200)/.012,0,1)); co=teinte(rose,.30*zg(0,.725,.028,.018))         # nez, oreilles, menton
    l_=TRAITS['nez'][0]
    for s in(-1,1): q_=np.linalg.norm((v-[s*.0098*l_,-.2445,.7995])/[.0066*l_,.0105,.0056],axis=1); co=teinte(peau*np.array([.34,.22,.20]),1.15-.9*q_); q_=np.linalg.norm((v-[s*.0275*l_**.8,-.217,.808])/[.0045,.014,.0095],axis=1); co=teinte(peau*np.array([.84,.68,.64]),.75*(1.2-q_)) # narines, pli des ailes
    grain=sum(np.sin(v@k+f) for k,f in(([61,40,83],1.),([-97,55,49],2.),([130,20,-110],.5),([45,-140,150],4.)))/4; co=co*(1+grain[:,None]*np.array([.018,.034,.034]))
    pose('peau',v,t,no,co,None,True)
    if C.get('rousseur'):
        rg=np.random.default_rng(3)
        for s in(-1,1):
            for _ in range(9): x,z=s*rg.uniform(.05,.125),rg.uniform(.797,.83); c=surface([(x,z)],-.0006)[0]; r=rg.uniform(.0026,.0042); v_,t_,n_,k_=sphere(c,(r,.0008,r),(0,-1,0),[(0,1.57,'#c98a5e')],10); pose('peau',v_,t_,n_,k_)
    gros=C['coupe'] in('puffs','crepu'); v,t,no=maille(lambda P:cheveux(C,P),.0045,14000 if not gros else 34000); m=np.clip((v[:,2]-.8)/.35,0,1)[:,None]; bruit=(.5+.5*np.sin(v[:,0]*95+np.sin(v[:,2]*28)*2))[:,None]; pose('cheveux',v,t,no,np.clip(ch*((.6 if not gros else .85)+.25*m+.05*bruit),0,1))
    for v,t,no,ton in meches(C): pose('cheveux',v,t,no,np.clip(ch*ton[:,None]+.02*(ton[:,None]-.7),0,1))
    for s in(-1,1):
        c=OEIL(s); R0=np.array([.05,.03,HO()]); axe=(-s*.03,-1,0); v1,t1,n1,k1=sphere(c,R0,axe,[(0,AO,'#ffffff')],36); ax_=np.array(axe,float)/np.linalg.norm(axe); w=(v1-c)/R0; an=np.arccos(np.clip(w@ax_,-1,1)); h1=np.cross([0,0,1.],ax_); h1/=np.linalg.norm(h1); h2=np.cross(ax_,h1); e1_,e2_=w@h1,w@h2; k_=an/AO*.5/np.maximum(np.hypot(e1_,e2_),1e-9); sx=np.sign(h1[0]); uv1=np.c_[.5+e1_*k_*sx*s,.5-e2_*k_*np.sign(h2[2])]
        v1=v1+n1*(.0016*np.clip(1-(an/.74)**2,0,1))[:,None]; pose('oeil',v1,t1,n1,k1,None,False,uv1)                                     # la cornée, un peu bombée
        v1,t1,n1,k1=sphere(c+[-s*.0445,-.0095,-.004],(.0050,.0052,.0056),(0,-1,0),[(0,2.2,'#ffffff')],14); pose('paupiere',v1,t1,n1,np.array([.90,.60,.57])*(.55+.45*peau.mean()),dict(clignement=(np.tile([0,.012,0],(len(v1),1)),n1*0))) # le coin rose
        for dx,dz,r in((.0125,.0135,.0078),(-.0130,-.0165,.0034)):
            v1,t1,n1,k1=sphere(c+np.array([dx,-.0296 if dz>0 else -.0290,dz]),(r*.88,.002,r*1.12),(0,-1,0),[(0,1.57,'#ffffff')],18); pose('reflet',v1,t1,n1,k1,dict(clignement=(np.tile([0,.05,0],(len(v1),1)),n1*0)))
        a,f=paupiere(s,False,C['cils']),paupiere(s,True,C['cils']); t=tris(22,9); na=normales(a,t); 
        if (na*(a-c)).sum()<0: t=t[:,::-1]; na=-na
        nf=normales(f,t); pose('paupiere',a,t,na,peau*np.array([.95,.9,.88]),dict(clignement=(f-a,nf-na)))
        R_=np.array([.05,.03,HO()])*1.05; q_=np.linspace(-1.35,1.35,22); B_=c+np.c_[np.sin(q_),-np.cos(q_)*np.sin(np.radians(140)),np.cos(q_)*np.cos(np.radians(140))]*R_; v1,t1,n1=tube(B_,np.sin(np.linspace(.12,np.pi-.12,22))*.0052); pose('paupiere',v1,t1,n1,peau*np.array([.97,.88,.85]),dict(clignement=(np.tile([0,0,.002],(len(v1),1)),n1*0)))
        L=a.reshape(9,22,3)[-1]; Lf=f.reshape(9,22,3)[-1]; e=.0042 if C['cils'] else .0028; r=np.sin(np.linspace(.15,np.pi-.15,22))*e; v1,t1,n1=tube(L+[0,-.001,0],r); v2,_,n2=tube(Lf+[0,-.001,0],r); pose('paupiere',v1,t1,n1,hx('#1d1412'),dict(clignement=(v2-v1,n2-n1)))
        if C['cils']:
            for q in(16,18,20) if s>0 else (5,3,1): x=L[q]; xf=Lf[q]; d=np.array([s*.013,-.006,.009]); v1,t1,n1=tube([x,x+d*.5,x+d],[.0022,.0016,.0005]); v2,_,n2=tube([xf,xf+d*[.5,.5,-.4],xf+d*[1,1,-.7]],[.0022,.0016,.0005]); pose('paupiere',v1,t1,n1,hx('#1d1412'),dict(clignement=(v2-v1,n2-n1)))
        x=np.linspace(.035,.128,14); t=(x-.035)/.093; z=.952+.013*np.sin(t*2.7+.45)-.004*t; pts=surface(np.c_[s*x,z],-.002); k=np.sin(np.linspace(.35,np.pi-.12,14))*(.0076 if not C['cils'] else .0056)*C.get('sourcil',1); v1,t1,n1=tube(pts,k); pose('cheveux',v1,t1,n1,ch*.85)
    def levres(l,ouv,sour):
        h,b=formes_bouche(l,ouv,sour); q=np.linspace(-1,1,28); Z=[]
        for f,sg,e in((h,1,.0062),(b,-1,.0078)):
            x,z=f(q); ep=np.sqrt(np.maximum(0,1-q**2))**.8*e; arc=(1-.35*np.exp(-(q/.16)**2)) if sg>0 else 1; Z.append(np.concatenate([surface(np.c_[x,z+sg*ep*arc*k],-.0012-.0042*np.sin(np.pi*min(1,k*.9+.1))) for k in(0,.25,.5,.75,1)]))
        return np.concatenate(Z)
    l0=levres(*REPOS); tl=np.concatenate([tris(),tris()+140]); cl_=peau*np.array([.86,.56,.54]) if C['id']!='awa' else peau*np.array([1.0,.62,.62]); nl=normales(l0,tl); nl[nl[:,1]>0]*=-1; pose('levres',l0,tl,nl,np.concatenate([np.tile(cl_*.92,(140,1)),np.tile(cl_*1.06,(140,1))]),{k:(levres(*f)-l0,nl*0) for k,f in FORMES.items()})
    r0=bouche(*REPOS); t=np.concatenate([tris()+i*140 for i in range(3)]); lev=peau*np.array([.62,.38,.36]); co=np.concatenate([np.tile(c,(140,1)) for c in(lev*.55,hx('#fffdf8'),hx('#e2737a'))]); no=np.tile([0,-1.,0],(420,1)); cib={k:(bouche(*f)-r0,no*0) for k,f in FORMES.items()}
    if (normales(r0+0,t[:len(tris())])[70]*[0,-1,0]).sum()<0: t=t[:,::-1]
    pose('bouche',r0,t,no,co,cib)
    if C.get('lunettes'):
        for s in(-1,1): c=OEIL(s); pts=[(c[0]+.066*np.cos(q),c[1]-.047-.010*max(0,-np.sin(q))+.03*abs(np.cos(q))*(np.cos(q)*s>0),c[2]+.064*np.sin(q)) for q in np.linspace(0,2*np.pi,44,endpoint=False)]; pose('verres',*tube(pts,.0045,True),hx('#22252c')); pose('verres',*tube([(s*.144,-.21,.88),(s*.19,-.15,.882),(s*.212,-.03,.88)],.004),hx('#22252c'))
        pose('verres',*tube([(-.014,-.241,.88),(0,-.25,.886),(.014,-.241,.88)],.0042),hx('#22252c'))
    if C['coupe']=='puffs':
        for s in(-1,1):
            c=np.array([s*.128,-.004,1.045]); d=np.array([s*.55,.02,.83]); d/=np.linalg.norm(d); e1=np.cross(d,[0,1,0]); e2=np.cross(d,e1); pose('lunettes',*tube([c+.06*(np.cos(q)*e1/np.linalg.norm(e1)+np.sin(q)*e2/np.linalg.norm(e2)) for q in np.linspace(0,2*np.pi,30,endpoint=False)],.0125,True),hx(C['boucle']))
    if C['coupe']=='chignons':
        for s in(-1,1): d=np.array([s*.60,.10,.78]); d/=np.linalg.norm(d); c=np.array([s*.150,.02,1.095])-d*.044; e1=np.cross(d,[0,1,0]); e1/=np.linalg.norm(e1); e2=np.cross(d,e1); pose('lunettes',*tube([c+.050*(np.cos(q)*e1+np.sin(q)*e2) for q in np.linspace(0,2*np.pi,30,endpoint=False)],.010,True),hx(C['boucle']))
    if C['coupe']=='natte': c=np.array([.180,-.262,.560]); pose('lunettes',*tube([c+.0195*np.array([np.cos(q),np.sin(q)*.9,.25*np.sin(q)]) for q in np.linspace(0,2*np.pi,22,endpoint=False)],.0075,True),hx(C['boucle']))
    if C['coupe']=='carre': pose('lunettes',*tube([CE+np.array([np.sin(a)*.98,-np.cos(a)*.05-.10,np.cos(a)])*np.array([.238,.236,.232]) for a in np.linspace(-1.75,1.75,40)],.0085),hx(C['boucle']))
    if C['coupe']=='boucles': c=np.array([.165,-.155,1.0]); [pose('lunettes',*sphere(c+np.array([.02*np.cos(q),-.012,.02*np.sin(q)]),(.014,.008,.014),(0,-1,0),[(0,3.1,'#ff7f9d')],14)) for q in np.arange(5)*2*np.pi/5]; pose('lunettes',*sphere(c+[0,-.018,0],(.01,.007,.01),(0,-1,0),[(0,3.1,'#ffe08a')],14))
    pose('tissu',*sphere((0,-.03,.65),(.112,.1,.028),(0,-1,0),[(0,3.14159,C['pull'])],30)[:3],hx(C['pull'])*.8,None,'mixamorig:Spine2')
    for sg,av,ma in((1,'mixamorig:LeftForeArm','mixamorig:LeftHand'),(-1,'mixamorig:RightForeArm','mixamorig:RightHand')):
        c=np.array([.333,-.084,.462]) if sg>0 else np.array([-.321,-.077,.46]); ax_=np.array([sg*.83,-.13,-.54]); ax_/=np.linalg.norm(ax_); e1=np.cross(ax_,[0,1.,0]); e1/=np.linalg.norm(e1); e2=np.cross(ax_,e1); an=np.linspace(0,2*np.pi,48,endpoint=False); r1,r2=.041,.05
        for off,gr in((-.012,.0135),(.004,.0135)): v1,t1,n1=tube([c+ax_*off+e1*np.cos(q)*r1+e2*np.sin(q)*r2 for q in an],gr*(1+.07*np.sin(an*16)),True); pose('tissu',v1,t1,n1,hx(C['pull'])*.96,None,av)
    MT=dict(peau=mat('Peau',.55,normalTexture=dict(index=PORES,scale=.32)),cheveux=mat('Cheveux',.55),oeil=mat('Oeil',.12),reflet=mat('Reflet',.3,emissiveFactor=[1,1,1]),paupiere=mat('Paupiere',.55),bouche=mat('Bouche',.5),levres=mat('Levres',.38),tissu=mat('Tissu',.85),lunettes=mat('Accessoires',.4),verres=mat('Lunettes',.4))
    g['materials'][MT['oeil']]['pbrMetallicRoughness']['baseColorTexture']=dict(index=IRIS)
    noeud=next(i for i,x in enumerate(g['nodes']) if x.get('mesh')==0)
    pere=next((x for x in g['nodes'] if noeud in x.get('children',[])),None)
    def fini(nom,groupes,tete_=True):
        T_=(lambda v:PIV+(v-PIV)*TK+[0,0,DJ]) if tete_ else (lambda v:v+[0,0,DJ])
        ps=[]
        for gr in groupes:
            L=prims.get(gr)
            if not L: continue
            po=retour(T_(np.concatenate([l[0] for l in L]))).astype('<f4'); rn=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1); no=rn(np.concatenate([l[2] for l in L])).astype('<f4'); z=0; ix=[]
            for l in L: ix.append(l[1]+z); z+=len(l[0])
            ix=np.concatenate(ix).astype('<u4').ravel(); co=np.c_[lin(np.clip(np.concatenate([l[3] for l in L]),0,1)),np.ones(z)].astype('<f4'); w=np.zeros((z,4),'<f4'); jo=np.zeros((z,4),'u1'); jo[:,0]=num['mixamorig:Head']; jo[:,1]=num['mixamorig:Neck']; hz=np.concatenate([np.clip((l[0][:,2]-.66)/.06,0,1) if l[5] else np.ones(len(l[0])) for l in L]); w[:,0]=hz; w[:,1]=1-hz
            if isinstance(L[0][5],str): w[:]=0; w[:,0]=1; jo[:,0]=np.concatenate([np.full(len(l[0]),num[l[5]]) for l in L])
            pr=dict(attributes=dict(POSITION=acc(po,'VEC3',5126,min=po.min(0).tolist(),max=po.max(0).tolist()),NORMAL=acc(no,'VEC3',5126),COLOR_0=acc(co,'VEC4',5126),JOINTS_0=acc(jo,'VEC4',5121),WEIGHTS_0=acc(w,'VEC4',5126)),indices=acc(ix,'SCALAR',5125),material=MT[gr])
            if gr in('peau','oeil'): pr['attributes']['TEXCOORD_0']=acc(np.concatenate([l[6] for l in L]).astype('<f4'),'VEC2',5126)
            cl=L[0][4]
            if cl:
                pr['targets']=[]
                for k in cl:
                    dp=np.concatenate([l[4][k][0] for l in L]); dp=(np.stack([dp[:,0]/.6,dp[:,2]/.6,-dp[:,1]/.6],1)*TK).astype('<f4'); dn=rn(np.concatenate([l[4][k][1] for l in L])).astype('<f4'); pr['targets'].append(dict(POSITION=acc(dp,'VEC3',5126,min=dp.min(0).tolist(),max=dp.max(0).tolist()),NORMAL=acc(dn,'VEC3',5126)))
            ps.append(pr)
        m=dict(name=nom,primitives=ps); cl=prims[groupes[0]][0][4]
        if cl: m['weights']=[0]*len(cl); m['extras']=dict(targetNames=list(cl))
        g['meshes'].append(m); v=dict(g['nodes'][noeud],mesh=len(g['meshes'])-1,name=nom); v.pop('children',None); g['nodes'].append(v); (pere['children'] if pere else g['scenes'][0]['nodes']).append(len(g['nodes'])-1)
    fini('Tete',['peau','cheveux','oeil','lunettes','verres']); fini('Paupieres',['paupiere','reflet']); fini('Bouche',['bouche','levres']); fini('Poignets',['tissu'],False)
    use=sorted({a['bufferView'] for a in ac if 'bufferView' in a}|{i['bufferView'] for i in g['images']}); neuf=bytearray(); carte={}; nb=[]
    for i in use:
        v=dict(bv[i])
        while len(neuf)%4: neuf.append(0)
        o=v.get('byteOffset',0); v['byteOffset']=len(neuf); neuf+=(E if v['buffer'] else B.tobytes())[o:o+v['byteLength']]; v['buffer']=0; carte[i]=len(nb); nb.append(v)
    for a in ac:
        if 'bufferView' in a: a['bufferView']=carte[a['bufferView']]
    for i in g['images']: i['bufferView']=carte[i['bufferView']]
    g['bufferViews']=nb
    while len(neuf)%4: neuf.append(0)
    g['buffers']=[dict(byteLength=len(neuf))]; js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
    open(O+f'{I}.glb','wb').write(struct.pack('<III',0x46546c67,2,28+len(js)+len(neuf))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(neuf),0x4e4942)+bytes(neuf)); print(I,round((28+len(js)+len(neuf))/1e6,2),'Mo')
if __name__=='__main__':
    for C in ENFANTS:
        if len(sys.argv)<2 or C['id'] in sys.argv[1:]: fabriquer(C)
