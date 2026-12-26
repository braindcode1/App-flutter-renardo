"""Ananasia, Broco et Nuagine : anatomie botanique complexe V7.
Trois identités existantes du catalogue (Ananas #30, Brocoli #112, Chou-fleur
#321). Les écailles de l'ananas sont déplacées réellement selon le swatch,
les inflorescences ont des volumes fusionnés et des milliers de petits buds.
Le visage reste intégré à la plante, pas de grosses joues ni nez humain.
"""
import numpy as np
from corps import bruit,pas,norme,lin,hexa,zone
from fiches import peau,feuilles
from macrotexture import sample

EXTRAS=[('ananasia','Ananasia','Ananas','30'),('nuagine','Nuagine','Chou-fleur','321')]

def configure_complexe(f):
    e=f['espece']
    if e not in ('Ananas','Brocoli','Chou-fleur','Maïs'):return f
    f['sans_nez_botanique']=True;f['relief_visage']=False;f['complexe_botanique']=e;f['maillage_pas']=.0046;f['tris']=38000;f['bouche_ouverte']=.09;f['oeil_creux']=.75;f['paupiere']=.90;f['cils']=();f['gaze_scale']=.76;f['short']=1
    # Garder les vêtements identitaires, retirer les objets de leçon flottant
    # sur la tête : la fiche carte et l'accessoire d'origine restent intacts.
    f['details']=[g for g in f.get('details',()) if getattr(g,'tenue',0)]
    if e=='Maïs':
        # Épi compact, vrais reliefs de grains alignés à la macro de maïs ;
        # les gaines vertes continuent l'enveloppe de l'épi, sans joues humaines.
        f['tete']=(0,.678,.005,.154,.254,.142);f['fruit']=[(0,0,0,.154,.254,.142)];f['forme_specifique']='mais';f['sommet']=(0,.246,0);f['yeux']=(.068,.674,.052);f['bouche']=(0,.584,.040);f['tris']=38000;f['maillage_pas']=.0046
        f['couleur']=peau('e1b54b','a87725',None,habit='758e58',habit2='b4c798',botte='78533a',revers='f3e5b8',joue='d4b14e')
        arr=[]
        for i,a in enumerate((.9,1.8,3.8,5.1)):
            arr.append((.095*np.sin(a),-.325,.074*np.cos(a),(np.sin(a)*.47,.96,np.cos(a)*.47),.215+.04*(i%2),.088,.40,.04))
        f['details'].append(feuilles(arr,'4d7336','90a95c'));return f
    if e=='Ananas':
        # Fruit ovoïde continu, épaules larges, vrais yeux hélicoïdaux sculptés
        # après le maillage en cohérence avec la carte albedo originale.
        f['tete']=(0,.677,.005,.185,.246,.174);f['fruit']=[(0,0,0,.185,.246,.174)];f['forme_specifique']='ananas';f['sommet']=(0,.230,0);f['yeux']=(.074,.678,.055);f['bouche']=(0,.583,.051);f['bouche_ouverte']=.13;f['levre']='614824';f['tris']=42000;f['maillage_pas']=.0043
        f['couleur']=peau('ba8533','795322',None,habit='647f56',habit2='98a77c',botte='765039',revers='e8d2a7',joue='c99355')
        # Couronne de feuilles épées, trois rangs spiraux. Les jeunes feuilles
        # centrales dressées sont plus longues, les plus âgées arquées vers l'extérieur.
        arr=[]
        for layer,(count,l,w,r,m,c) in enumerate([(10,.235,.061,.036,.80,.42),(9,.292,.056,.025,.51,.28),(7,.348,.048,.013,.26,.12)]):
            for i,a in enumerate(np.linspace(0,2*np.pi,count,False)+layer*.45):
                k=.85+.22*np.sin(i*2.7+layer)**2;arr.append((r*np.sin(a),-.014+.008*layer,r*np.cos(a),(np.sin(a)*m,1.0,np.cos(a)*m),l*k,w*(.9+.15*np.sin(i)),c,.085))
        f['details'].append(feuilles(arr,'31542d','6e8c43'))
    else:
        f.pop('forme_specifique',None);f.pop('forme_botanique',None)
        cauliflower=e=='Chou-fleur';f['tete']=(0,.671,.005,.215,.228,.185);f['sommet']=(0,.227,0);f['yeux']=(.074,.657,.055);f['bouche']=(0,.574,.042)
        # Stipe plus étroit en bas, large couronne de grappes irrégulières.
        # Les gros groupes sont des volumes fusionnés ; les bourgeons qui
        # couvrent ces groupes sont ajoutés en vraie microgéométrie ensuite.
        f['fruit']=[(0,-.075,.012,.123,.147,.127,.072),(0,-.027,.058,.143,.143,.123,.079),
          (-.117,.063,.017,.106,.106,.102,.033),(.115,.079,.010,.114,.117,.100,.034),
          (-.067,.150,.018,.100,.091,.092,.032),(.055,.170,-.002,.103,.092,.096,.031),
          (-.134,.124,-.054,.086,.084,.085,.029),(.143,.120,-.050,.086,.084,.083,.030),
          (0,.125,-.080,.125,.112,.106,.038),(-.113,.027,-.085,.106,.103,.085,.034),
          (.104,.031,-.084,.111,.098,.090,.035),(0,.032,-.096,.125,.104,.082,.038),
          (-.159,.006,.006,.066,.073,.070,.027),(.163,.005,.003,.065,.074,.068,.024)]
        if cauliflower:
            # Chou-fleur plus rond et crémeux, bouquets serrés, pas de tige longue.
            f['fruit']+=[(-.092,-.041,-.020,.103,.109,.106,.041),(.093,-.035,-.028,.110,.102,.100,.038),(0,-.065,-.059,.130,.105,.093,.042)]
        def motif(C,h,p,n,z,k):
            yy=(p[:,1]-k['y0']);q=z=='fruit';stipe=pas(.09,-.13,yy);front=pas(.03,.13,p[:,2]);t=q*stipe*(.42+.42*front)
            col=hexa('f1e8d0' if cauliflower else 'a2b876');C=C*(1-t[:,None])+col*t[:,None];return C,h
        f['couleur']=peau('d8d1b3' if cauliflower else '47763b','aea17d' if cauliflower else '2b522c',motif,habit='a2b786' if cauliflower else '596e43',habit2='e1e4be' if cauliflower else 'aab582',botte='83664b',revers='e9e0c3',joue='c8b994' if cauliflower else '8faa65')
        # Feuilles réelles partant de la base du bouquet, jamais une couronne
        # florale au-dessus des fleurettes. Largeur, inclinaison et teinte par feuille.
        arr=[]
        for i,a in enumerate((.95,2.0,3.8,5.25)):
            arr.append((.11*np.sin(a),-.285,.10*np.cos(a),(np.sin(a)*.78,.85,np.cos(a)*.78),.18+.04*(i%2),.095 if cauliflower else .078,.36,.065))
        f['details'].append(feuilles(arr,'446b37' if cauliflower else '335a34','779856' if cauliflower else '729451'))
    return f


def sculpte_ananas(f,p,n):
    """Épiderme à vrais reliefs hélicoïdaux alignés à l'albedo original.
    Les joints sombres des cellules deviennent des sillons réels, leurs
    petites facettes/pointes ligneuses du relief réel. Pas de damier plan."""
    if f.get('complexe_botanique') not in ('Ananas','Maïs'):return p,n
    q=p-np.array(f['tete'][:3]);rad=np.array(f['tete'][3:]);x,y,z=(q/rad).T;mask=pas(-.99,-.80,y)*pas(.39,.75,np.hypot(x,z))
    def d(P):
        A=sample(f,P);xx,yy,zz=((P-np.array(f['tete'][:3]))/rad).T;front=pas(.28,.83,zz)*pas(-.68,-.24,yy)*pas(.82,.43,yy);lum=A[:,:3]@np.array([.2126,.7152,.0722]);groove=pas(.49,.26,lum);wood=pas(.4,.70,A[:,2]/np.maximum(.05,A[:,0]))*pas(.43,.64,lum)
        if f.get('complexe_botanique')=='Maïs':return (.024*A[:,3]+.027*A[:,5]+.009*A[:,4]-.0025*groove)*mask*(1-.64*front)
        return (.022*A[:,3]+.025*A[:,5]+.011*A[:,4]-.0038*groove+.0020*wood)*mask*(1-.68*front)
    delta=d(p);tag='mais' if f.get('complexe_botanique')=='Maïs' else 'ananas';f['botanique_mesh_stats']={tag+'DeplacementMin':float(delta.min()),tag+'DeplacementMax':float(delta.max()),tag+'DeplacementStd':float(delta.std())};eps=.0007;grad=np.column_stack([(d(p+eps*e)-d(p-eps*e))/(2*eps) for e in np.eye(3)]);grad-=n*(grad*n).sum(1)[:,None];return p+n*delta[:,None],norme(n-grad)


def details_complexes(ctx,sphere,tube):
    f,p,n,t=ctx['f'],ctx['pos'],ctx['nr'],ctx['tri'];e=f.get('complexe_botanique');rng=np.random.default_rng(814)
    if not e or e=='Maïs':return
    cy=f['tete'][1];ex,ey,re=f['yeux'];bx,by,bw=f['bouche']
    def safe(P):
        front=P[:,2]>f['tete'][2]+.025;return (~front)|((np.minimum(np.hypot(P[:,0]-ex,P[:,1]-ey),np.hypot(P[:,0]+ex,P[:,1]-ey))>re*1.72)&(np.hypot(P[:,0]-bx,P[:,1]-by)>bw*1.52))
    if e=='Ananas':
        # Vrais petits yeux ligneux saillants choisis aux zones beige du swatch.
        ids=np.flatnonzero((zone(ctx['V'],p)=='fruit')&safe(p)&(p[:,1]>cy-.18)&(p[:,1]<cy+.19));A=sample(f,p[ids]);lum=A[:,:3]@np.array([.21,.72,.07]);score=pas(.4,.68,A[:,2]/np.maximum(.05,A[:,0]))*pas(.43,.69,lum)+.25*A[:,5];chosen=[]
        for ix in np.argsort(-score):
            q=p[ids[ix]]
            if chosen and np.min(np.linalg.norm(p[ids[np.array(chosen)]]-q,axis=1))<.021:continue
            chosen.append(ix)
            if len(chosen)>=66:break
        f.setdefault('botanique_mesh_stats',{})['bractees']=len(chosen)
        for k in chosen:
            q=p[ids[k]];m=n[ids[k]];up=norme(np.array([0,1,0])-m*m[1]);side=norme(np.cross(up,m));l=rng.uniform(.0035,.0067);w=l*.27;P=np.array([q-side*w,q+side*w,q+up*l*.45+m*.0016,q+up*l+m*.0027,q-side*w*.25+up*l*.48+m*.0012]);T=np.array([(0,1,2),(0,2,4),(1,3,2),(2,3,4),(0,4,3),(0,3,1)]);N=np.tile(m,(len(P),1));C=lin(np.clip(A[k,:3]*np.array([.90,.92,.78]),0,1));ctx['D'].plus(P,N,T,C,'Head',mat='bractee')
        return
    # Échantillonnage surfacique par aire : pas de densité artificielle liée aux
    # triangles de décimation. Bourgeons groupés en mini-fleurettes par 3–4.
    C=p[t].mean(1);N=n[t].mean(1);area=np.linalg.norm(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),axis=1);z=zone(ctx['V'],C)
    crown=(C[:,1]>cy+.015)|((np.abs(C[:,0])>.105)&(C[:,1]>cy-.055))|(C[:,2]<-.055)&(C[:,1]>cy-.03)
    mask=(z=='fruit')&crown&safe(C)&(area>1e-10);ii=np.flatnonzero(mask);pr=area[ii]/area[ii].sum();K=700 if e=='Brocoli' else 770;f['botanique_mesh_stats']={'volumesCouronne':len(f['fruit']),'microBourgeons':K*3};ids=rng.choice(ii,K,p=pr,replace=True);u,v=rng.random((2,K));q=u+v>1;u[q],v[q]=1-u[q],1-v[q];T=t[ids];P=p[T[:,0]]*(1-u-v)[:,None]+p[T[:,1]]*u[:,None]+p[T[:,2]]*v[:,None];N=norme(n[T[:,0]]*(1-u-v)[:,None]+n[T[:,1]]*u[:,None]+n[T[:,2]]*v[:,None]);colors=ctx['coul'](P,N,np.full(len(P),'fruit'))[0]
    for i,(q,m) in enumerate(zip(P,N)):
        a=norme(np.cross(m,[0,1,0]));a=norme(np.cross(m,[1,0,0])) if np.linalg.norm(a)<.8 else a;b=norme(np.cross(m,a));R=np.column_stack([a,b,m]);r=(.0040 if e=='Brocoli' else .0045)*rng.uniform(.70,1.36)
        for j in range(3):
            th=j*2*np.pi/3+rng.uniform(-.12,.12);w=rng.uniform(.66,1.04);centre=q+(a*np.cos(th)+b*np.sin(th))*r*.52+m*r*.28;pp,nn,tt=sphere(centre,(r*w,r*w*.91,r*w*(1.12 if e=='Brocoli' else .82)),8,6,R);c=lin(colors[i])*(rng.uniform(.76,1.12) if e=='Brocoli' else rng.uniform(.87,1.08));ctx['D'].plus(pp,nn,tt,np.clip(c,0,1),'Head',mat='fleurette')
