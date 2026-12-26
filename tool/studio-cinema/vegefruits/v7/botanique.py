"""V6 — anatomie botanique, pigmentation locale et rugosité PBR.
Le champ déformé sert au maillage, aux normales, à la projection des orbites,
aux graines et à l'atlas. Aucun changement de squelette, aucune texture distante.
"""
import numpy as np
from corps import Vol,bruit,pas,norme,hexa,lin

def mel(a,b,t):return a*(1-t[:,None])+b*t[:,None]

def coords(f,p):
    c=np.array(f['tete'][:3]);q=p-c;r=np.array(f['tete'][3:]);x,y,z=(q/r).T;theta=np.arctan2(x,z);rad=np.hypot(x,z)
    front=pas(.35,.76,np.cos(theta))*pas(-.75,-.30,y)*pas(.82,.43,y)
    return x,y,z,theta,rad,front

class FruitOrganique(Vol):
    """Ellipsoïde déformé par rayon analytique et creux des pôles ; les normales
    sont évaluées sur le même champ. Les côtes ne sont pas des sphères collées.
    """
    def __init__(self,f,typ):
        c=f['tete'][:3];r=f['tete'][3:];super().__init__('e',c,r,'Head',.035,'fruit');self.typ=typ
    def d(self,P):
        q=(P-self.a)/self.b;x,y,z=np.moveaxis(q,-1,0);a=np.arctan2(x,z);r=np.hypot(x,z)
        yy=np.clip(y,-1.3,1.3);front=pas(.42,.91,np.cos(a))*pas(-.76,-.38,yy)*pas(.78,.34,yy)
        pole=np.clip(1-yy*yy,0,1)**.55;asym=(.018*np.sin(a*3+yy*1.6)+.012*np.cos(a*5-yy*1.4))*pole
        typ=self.typ
        if typ=='tomate':
            groove=np.cos(a*6+.18*np.sin(yy*4))*.088*pole*(1-.73*front)
            scale=(1+groove+asym)*(1+.045*np.exp(-((yy-.42)/.30)**2))
            dent=.16*np.exp(-(r/.38)**2)*pas(.36,.9,y);y=y+dent-.045*np.exp(-(r/.32)**2)*pas(-.5,-1,y)
        elif typ=='citrouille':
            groove=(.145*np.cos(a*9+.14*np.sin(yy*4))+.020*np.cos(a*18))*pole*(1-.75*front)
            scale=(1+groove+asym)*(1+.032*np.exp(-((yy-.40)/.38)**2));y=y+.095*np.exp(-(r/.37)**2)*pas(.35,.9,y)-.075*np.exp(-(r/.27)**2)*pas(-.48,-1,y)
        elif typ=='carotte':
            scale=(.79+.24*yy+.18*pole)*(1+asym*.52);x=x+.028*(1-yy)**2;z=z+.017*np.sin(yy*2.7)
            # Épaule large, racine affinée sans pointe agressive au-dessus du cou.
            y=y+.045*np.exp(-(r/.38)**2)*pas(.45,1,y)
        elif typ=='fraise':
            scale=(.83+.28*yy+.15*pole)*(1+asym*.7);x=x+.021*(1-yy)**2
            y=y+.095*np.exp(-(r/.36)**2)*pas(.42,1,y)
        else:scale=np.ones_like(y)+asym
        scale=np.clip(scale,.52,1.28);qq=np.stack((x/scale,y,z/scale),axis=-1);k=np.linalg.norm(qq,axis=-1)
        k1=np.linalg.norm(qq/self.b,axis=-1)
        return np.where(k<.35,(k-1)*self.b.min(),k*(k-1)/(k1+1e-9))

PILOT={'Tomate':'tomate','Carotte':'carotte','Citrouille':'citrouille','Fraise':'fraise'}

# Une nature distincte pour chaque matière, pas un vernis uniforme. Différents
# profils de pellicule, grains cireux/racines/fibres, plus de 20 familles.
SURFACES={
 'Tomate':(.48,.08,.42,'tomate'), 'Carotte':(.75,.018,.60,'racine'), 'Citrouille':(.61,.04,.48,'courge'), 'Fraise':(.57,.03,.43,'fraise'),
 'Pomme':(.46,.13,.48,'pomme'), 'Poire':(.64,.035,.43,'poire'), 'Citron':(.63,.06,.47,'agrume'), 'Orange':(.66,.05,.48,'agrume'),
 'Petit pois':(.53,.07,.45,'pois'), 'Brocoli':(.79,.012,.39,'brocoli'), 'Champignon':(.67,.023,.47,'champignon'), 'Aubergine':(.43,.15,.46,'aubergine'),
 'Myrtille':(.68,.02,.40,'pruine'), 'Banane':(.63,.04,.42,'banane'), 'Concombre':(.64,.048,.42,'concombre'), 'Maïs':(.53,.05,.42,'mais'),
 'Betterave':(.74,.018,.43,'betterave'), 'Épinard':(.65,.04,.47,'feuille'), 'Kiwi':(.83,.006,.42,'kiwi'), 'Courgette':(.59,.055,.45,'courgette'),
 'Avocat':(.80,.012,.40,'avocat'), 'Lentille':(.70,.025,.40,'lentille'), 'Pois chiche':(.73,.022,.40,'pois-chiche'), 'Épi de blé':(.71,.02,.45,'ble'),
 'Yaourt':(.59,.03,.40,'yaourt'), 'Poireau':(.60,.05,.45,'poireau'), 'Cacahuète':(.83,.006,.44,'arachide'), 'Fève de cacao':(.75,.018,.43,'cacao'), 'Menthe':(.64,.045,.45,'feuille'),'Ananas':(.77,.009,.32,'ananas'),'Chou-fleur':(.74,.008,.36,'chou-fleur'),'Artichaut':(.69,.018,.38,'artichaut')}

def reglage(f):return SURFACES.get(f['espece'],(.63,.035,.44,'generique'))

def configure(f):
    f['cinema_v6']=True;f['cinema_revision']='v6';f['cinema_detail']='v6e';f['texture']=1536;f['tris']=32000 if f['espece'] in PILOT else 23000;f['maillage_pas']=.0046 if f['espece'] in PILOT else .0057
    f['rugosite'],f['coat_v6'],f['spec_v6'],f['botanique_surface']=reglage(f);f['relief']=1.05
    typ=PILOT.get(f['espece']);f['forme_botanique']=typ
    # Ce profil entièrement séparé laisse les silhouettes V4/V5 disponibles.
    if typ:
        cx,cy,cz,rx,ry,rz=f['tete']
        radii={'tomate':(.218,.190,.192),'citrouille':(.242,.193,.203),'carotte':(.181,.245,.164),'fraise':(.207,.228,.186)}[typ]
        if typ=='fraise':cy=.675;f['sommet']=(0,.212,0)
        if typ=='tomate':cy=.665;f['sommet']=(0,.178,0)
        if typ=='carotte':cy=.665;f['sommet']=(0,.226,0)
        if typ=='citrouille':cy=.671;f['sommet']=(.04,.186,-.014)
        f['tete']=(cx,cy,cz,*radii);f['fruit']=[(0,0,0,*radii)]
        # Proportions adultes/enfants distinctes, expression douce et iris lisibles.
        eye={'tomate':(.079,.666,.064),'citrouille':(.087,.674,.066),'carotte':(.071,.670,.060),'fraise':(.079,.680,.065)}[typ]
        f['yeux']=eye;f['oeil_creux']=.75;f['paupiere']=.875;f['bouche_ouverte']=.11
        mouth={'tomate':(0,.574,.049),'citrouille':(0,.575,.053),'carotte':(0,.576,.043),'fraise':(0,.575,.047)}[typ]
        f['bouche']=mouth
    else:
        f['oeil_creux']=max(.72,f.get('oeil_creux',.73));f['paupiere']=.90;f['bouche_ouverte']=.12
        from botanique_especes import configure_espece
        configure_espece(f)
    return f

def pigment(C,h,p,n,z,f):
    q=z=='fruit'
    if not q.any():return C,h
    x,y,zz,a,r,front=coords(f,p);base,coat,spec,typ=reglage(f);large=bruit(p*16+3)-.5;medium=bruit(p*48+9)-.5;fine=bruit(p*170+13)-.5
    grain=bruit(p*245+5);pores=pas(.70,.91,grain);variation=.050*large+.035*medium+.018*fine;rel=.23*fine+.15*medium-.18*pores
    if typ=='tomate':
        shoulder=pas(.24,.91,y)*(1-.55*front);vein=pas(.60,.91,.5+.5*np.cos(a*13+y*3+large*3))*shoulder
        C=mel(C,hexa('f0a94f'),q*(.22*shoulder+.095*vein));C=mel(C,hexa('698b3d'),q*.35*pas(.58,1,y)*pas(.39,.75,large+.5));variation+=.16*large+.075*medium-.055*pores;rel=.22*fine+.14*medium-.28*pores
    elif typ=='courge':
        phase=a*9+.10*np.sin(y*4);furrow=pas(.1,.96,-np.cos(phase))*(1-.80*front);stria=.5+.5*np.sin(a*51+4*y+medium*2);lent=pas(.72,.91,bruit(p*113+8));C=mel(C,hexa('9e4f17'),q*(.29*furrow+.16*lent));C=mel(C,hexa('eeb354'),q*.10*pas(.10,.82,np.cos(phase))*(1-.7*front));variation+=.13*large+.075*stria;rel+=.45*stria-.35*furrow-.35*lent
    elif typ=='racine':
        wave=y*32+np.sin(a*3)*.95+large*2.4;groove=pas(.82,.99,.5+.5*np.sin(wave))*pas(.37,.68,bruit(p*[8,32,8]))*(1-.65*front);scars=pas(.78,.96,bruit(p*[110,38,110]))*(1-.45*front);long=bruit(p*[210,17,210])-.5
        C=mel(C,hexa('a14b18'),q*(.44*groove+.26*scars));C=mel(C,hexa('f2b34e'),q*.10*pas(.25,.79,y));variation+=.13*large+.13*long;rel+=-1.10*groove-.55*scars+.35*long
    elif typ=='fraise':
        ripe=pas(.20,.93,y)*(1-.42*front);C=mel(C,hexa('f4b65b'),q*.10*ripe);C=mel(C,hexa('a41620'),q*.14*pas(.45,.82,large+.5));variation+=.17*large+.09*medium-.05*pores;rel+=.36*medium+.29*fine
    elif typ in ('agrume','avocat','kiwi','arachide','brocoli'):
        b=bruit(p*100+10);pit=pas(.56,.82,b);variation+=.12*large+.08*medium-.055*pit;rel+=.56*(b-.5)-.38*pit
        if typ=='kiwi':variation+=.10*(bruit(p*[170,46,170])-.5)
    elif typ in ('feuille','poireau','courgette','betterave','concombre','aubergine','banane','ble','mais'):
        longitudinal=bruit(p*[92,10,92])-.5;stripe=.5+.5*np.sin(a*13+y*.6+large*.7);variation+=.13*longitudinal+.045*(stripe-.5);rel+=.21*longitudinal
    elif typ in ('poire','pomme','pruine','pois-chiche','lentille','champignon','cacao'):
        freckles=pas(.73,.91,bruit(p*125+3));variation+=.12*large+.045*medium-.09*freckles;rel-=.18*freckles
    C*= (1+q*variation)[:,None];h+=q*rel
    return C,h

def rugosite(f,p,n,z):
    base,coat,spec,typ=reglage(f);rough=np.full(len(p),base);q=z=='fruit';macro=bruit(p*20+31)-.5;fine=bruit(p*128+7)-.5
    rough+=.18*macro+.075*fine
    if typ in ('tomate','pomme','aubergine'):rough-=.045*pas(.42,.90,bruit(p*43))
    if typ in ('racine','kiwi','avocat','arachide','courge','agrume'):rough+=.070*pas(.59,.91,bruit(p*95))
    rough[~q]=.65
    if f.get('cinema_v7'):
        cloth=np.isin(z,['habit','chemise','revers','ourlet','bas']);leather=np.isin(z,['botte','semelle']);rough[cloth]=(.80+.065*macro+.075*fine)[cloth];rough[leather]=(.67+.08*macro+.06*fine)[leather]
        from macrotexture import rugosite as macro_rough
        rough=macro_rough(f,p,n,z,rough)
    return np.clip(rough,.26,.95)


def sculpte_micro(f,p,n):
    """Microsculpture à l'échelle du visage : tégument réellement irrégulier et
    stries de racine. Displacement faible, amorti dans les zones expressives."""
    from corps import zone
    x,y,z,a,r,front=coords(f,p);q=(p[:,1]>f['tete'][1]-f['tete'][4]*.90)&(r>.35);typ=reglage(f)[3];amp=.0014
    def d(P):
        x,y,z,a,r,fr=coords(f,P);b=bruit(P*57+12)-.5;c=bruit(P*120+5)-.5;micro=(b*.65+c*.35)*amp
        if typ=='racine':
            g=pas(.82,.99,.5+.5*np.sin(y*32+np.sin(a*3)*.95+b*2.4))*pas(.37,.68,bruit(P*[8,32,8]));micro-=.0018*g*(1-.55*fr)
        elif typ=='courge':micro+=.0011*(bruit(P*[82,20,82])-.5)
        elif typ=='tomate':micro*=.62
        elif typ=='fraise':micro*=.72
        elif typ in ('brocoli','chou-fleur'):micro*=.20+.80*pas(-.1,.4,y)*(1-.5*fr)
        return micro*(1-.68*fr)*q
    delta=d(p);eps=.0007;grad=np.column_stack([(d(p+eps*e)-d(p-eps*e))/(2*eps) for e in np.eye(3)]);grad-=n*(grad*n).sum(1)[:,None]
    return p+n*delta[:,None],norme(n-grad)


def lacets(ctx,tube,sphere):
    """Deux bottes conservent leurs os, avec vrais lacets et coutures discrètes."""
    f=ctx['f'];P=ctx['P'];face=ctx['face'];color=lin(hexa('795737'));C=lin(hexa('c2a079'))
    for side in ('Left','Right'):
        cx=P[side+'Foot'][0];os=side+'Foot'
        for k in range(3):
            y=.027+k*.012
            for d in (-1,1):
                pts=[]
                for t in np.linspace(0,1,7):
                    x=cx+d*(.014-.028*t);yy=y+.008*t;z,_=face(x,yy)
                    if z is not None:pts.append((x,yy,z+.0022))
                if len(pts)>4:
                    pp,nn,tt=tube(np.array(pts),.0014,6);ctx['D'].plus(pp,nn,tt,C,os,mat='cuir')
            for d in (-1,1):
                x=cx+d*.015;z,_=face(x,y)
                if z is not None:
                    pp,nn,tt=sphere((x,y,z+.0017),(.0027,.0027,.0010),10,7);ctx['D'].plus(pp,nn,tt,color,os,mat='cuir')
