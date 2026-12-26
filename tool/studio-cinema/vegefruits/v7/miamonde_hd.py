"""Bibliothèque cinéma des hôtes de la première saison de Miamonde.
Les noms de la série proviennent de tool/miamonde/s01.json. Le modèle mobile
existant reste indépendant ; ces GLB ont leur propre fiche et 163 clips communs.
Usage Blender + numpy/scipy/scikit-image/Pillow :
  blender -b --python tool/glb/miamonde_hd.py -- SORTIE [ids...] [--preview]
Utiliser un dossier versionné neuf pour publier, jamais écraser l'ancien CDN.
"""
import argparse,copy,json,os,sys,time
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import numpy as np
import gestes
from fiches import FICHES, vege, peau, couronne, feuilles, tige, robe, salopette_vege, fleurs, foulard, m_lisse, m_carotte, lin, H
from especes import L, fiche, slug, IRIS
from corps import norme, pas, bruit, rx, ry, rz
from personnage import fabriquer,ecrire,sphere,tube,grille,normales
from squelette import lire

# Noms exacts de la bible, source de base (carte ou profil nommé), robe de série.
CAST=[
 ('tomatina','Tomatina','Tomate','67'),('carotin','Carotin','Carotte','carotine'),
 ('citronella','Citronella','Citron','citronella'),('fraisie','Fraisie','Fraise','fraisie'),
 ('pommeline','Pommeline','Pomme','pommeline'),('pisette','Pisette','Petit pois','pisette'),
 ('broco','Broco','Brocoli','112'),('poirella','Poirella','Poire','poirella'),
 ('champi','Champi','Champignon','83'),('orangine','Orangine','Orange','20'),
 ('aubergina','Aubergina','Aubergine','aubergina'),('chef-potiron','Chef Potiron','Citrouille','95'),
 ('myrtillou','Myrtillou','Myrtille','myrtillou'),('bananette','Bananette','Banane','85'),
 ('concombrine','Concombrine','Concombre','81'),('cornelio','Cornelio','Maïs','49'),
 ('betteravine','Betteravine','Betterave','45'),('epinardo','Épinardo','Épinard','207'),
 ('kevin-kiwi','Kevin Kiwi','Kiwi','15'),('zara','Zara','Courgette','80'),
 ('aguacata','Aguacata','Avocat','189'),('leontine','Leontine','Lentille','71'),
 ('chicho','Chicho','Pois chiche','135'),('petit-grain','Petit Grain','Épi de blé','312'),
 ('violette','Violette','Yaourt',None),('poireau','Poireau','Poireau','55'),
 ('cacahuete','Cacahuète','Cacahuète',None),('cacao','Cacao','Fève de cacao','158'),
 ('menta','Menta','Menthe','209'),('carotine','Carotine','Carotte','carotine'),
]


def toque_chef():
    def g(x):
        f=x['f'];cx,cy,cz,rx_,ry_,rz_=f['tete'];adulte=f.get('chef_adulte',False);o=np.array([cx-rx_*(.42 if adulte else .29),cy+ry_*(.86 if adulte else .65),cz+(.055 if adulte else -.018)]);s=rx_*(.62 if adulte else .56)
        if f.get('cinema_v6'):
            # Toque gonflée continue, plis de tissu convergeant vers le haut et
            # bande cousue ; pas de grappe de sphères blanches.
            A,U=np.meshgrid(np.linspace(0,2*np.pi,73,False),np.linspace(0,1,29),indexing='ij');a=A.ravel();u=U.ravel();rr=s*(.55+.24*np.sin(np.pi*u)**.66)*np.sqrt(np.clip(1-u**6,0,1));rr*=1+.065*np.sin(a*9+u*1.1)*np.sin(np.pi*u)**.6
            P=np.column_stack([rr*np.cos(a),.018+s*1.33*u,rr*np.sin(a)])@rz(.16).T+o;t=grille(73,29,True);n=normales(P,t)
            if np.mean((n*(P-o)*[1,0,1]).sum(1))<0:t=t[:,::-1];n=-n
            C=lin(H('e8dfcb'))*(.84+.13*np.sin(a*9+u*1.1)**2+.07*bruit(P*110))[:,None];x['D'].plus(P,n,t,C.clip(0,1),'Head',mat='tissu')
            A,U=np.meshgrid(np.linspace(0,2*np.pi,73,False),np.linspace(0,1,9),indexing='ij');rr=s*(.59+.02*np.sin(U*np.pi));P=np.stack([rr*np.cos(A),s*.27*U-.011,rr*np.sin(A)],-1).reshape(-1,3)@rz(.16).T+o;t=grille(73,9,True);n=normales(P,t)
            if np.mean((n*(P-o)*[1,0,1]).sum(1))<0:t=t[:,::-1];n=-n
            C=lin(H('f1e4ce'))*(.93+.09*bruit(P*160+5))[:,None];x['D'].plus(P,n,t,C,'Head',mat='tissu')
            for k in (0,8):
                Q=P.reshape(73,9,3)[:,k];Q=np.vstack([Q,Q[:1]]);pp,nn,tt=tube(Q,.0020,7);x['D'].plus(pp,nn,tt,lin(H('cfbfa8')),'Head',mat='tissu')
            return
        for k,r in [(0,(s*.75,s*.20,s*.75)),(.028,(s*.76,s*.27,s*.76))]:
            p,n,t=sphere(o+[0,k,0],r,28,18);x['D'].plus(p,n,t,lin(H('fff5df')),'Head',mat='tissu')
        for a in np.linspace(0,2*np.pi,8,False):
            q=o+[s*.47*np.cos(a),.067,s*.47*np.sin(a)];p,n,t=sphere(q,(s*.43,s*.45,s*.43),22,14);x['D'].plus(p,n,t,lin(H('fff7e7')),'Head',mat='tissu')
        p,n,t=sphere(o+[0,.082,0],(s*.72,s*.43,s*.72),26,18);x['D'].plus(p,n,t,lin(H('fff9ef')),'Head',mat='tissu')
    return g


def tablier(c='efe0ba', bord='af7c4f'):
    def g(x):
        u,v=np.meshgrid(np.linspace(-1,1,25),np.linspace(0,1,18),indexing='ij');P=[]
        coef=1.13 if x['f'].get('chef_adulte') else 1.;v6=x['f'].get('cinema_v6',False)
        apron_length=.196 if v6 else .16;apron_flare=.038 if v6 else .022
        for xx,y in zip((u*(.044+apron_flare*v)*coef).ravel(),(.400-apron_length*v).ravel()):
            z,_=x['face'](xx,y);P.append((xx,y,(z if z is not None else .069)+.010+(.008 if v6 else .005)*np.cos(xx*65)*(1+(max(0,.31-y)*2 if v6 else 0))))
        p=np.array(P);t=grille(25,18);n=normales(p,t)
        if n[:,2].mean()<0:t=t[:,::-1];n=-n
        if v6:
            C=lin(H(c))*(.84+.12*bruit(p*120+3)+.09*(.5+.5*np.cos(p[:,0]*65)))[:,None];j=np.tile([x['noms'].index('Spine1'),x['noms'].index('Hips'),0,0],(len(p),1));w0=pas(.235,.351,p[:,1]);w=np.column_stack([w0,1-w0,np.zeros(len(p)),np.zeros(len(p))]);x['D'].plus(p,n,t,C,j=j,w=w,mat='tissu');x['D'].plus(p-n*.0017,-n,t[:,::-1],C*.77,j=j,w=w,mat='tissu')
        else:x['D'].plus(p,n,t,np.tile(lin(H(c)),(len(p),1)),'Spine1',mat='tissu');x['D'].plus(p-n*.0017,-n,t[:,::-1],lin(H(c))*.78,'Spine1',mat='tissu')
        q=p.reshape(25,18,3)[:,-1];pp,nn,tt=tube(q,.0023,8);x['D'].plus(pp,nn,tt,lin(H(bord)),'Spine1',mat='tissu')
        # Fine embroidery in the lower central panel, following its actual surface.
        for side in (-1,1):
            pts=[]
            for k in np.linspace(0,1,16):
                xx=side*(.004+.028*k);yy=.285+.032*k;zz,_=x['face'](xx,yy)
                if zz is not None:pts.append((xx,yy,zz+.015+.004*np.cos(xx*65)))
            if len(pts)>3:
                pp,nn,tt=tube(np.array(pts),.0014,6);x['D'].plus(pp,nn,tt,lin(H(bord)),'Spine1',mat='tissu')
        zz,_=x['face'](0,.325)
        if zz is not None:fleurs([(0,.325,zz+.021,(0,.05,1),.012,'f8dfaf','Spine1')],repere=False)(x)
    return g


def couvercle_yaourt():
    def g(x):
        f=x['f'];cx,cy,cz,rx_,ry_,rz_=f['tete'];center=np.array([cx,cy+ry_*.91,cz]);u=np.linspace(0,2*np.pi,64)
        pp,nn,tt=tube(center+np.stack([np.sin(u)*rx_*.91,0*u,np.cos(u)*rz_*.92],-1),.012,10);x['D'].plus(pp,nn,tt,lin(H('ddd5ee')),'Head',mat='detail')
        pp,nn,tt=sphere(center+[0,.008,0],(rx_*.89,.017,rz_*.90),32,18);x['D'].plus(pp,nn,tt,lin(H('f6edf9')),'Head',mat='detail')
    return g


def encolure_tomate():
    """Petit liseré textile raccordé au volume du cou, couvre la jonction peau/col."""
    def g(x):
        from fiches import contour
        from personnage import tube_transport
        z=x['f']['tete'][2];Q=contour(x,.460,z,.0025,72);Q=np.vstack([Q,Q[:1]]);pp,nn,tt=tube_transport(Q,.0040,10);x['D'].plus(pp,nn,tt,lin(H('9e4540')),'Neck',mat='tissu')
    return g

def yaourt():
    # Nouveau gardien original, le catalogue des cartes ne porte pas de yaourt.
    return vege('violette','Violette','Yaourt',[],tete=(0,.665,.005,.180,.200,.171),
        fruit=[(0,-.055,0,.151,.136,.146),(0,.055,0,.183,.126,.174,.065)],
        yeux=(.074,.669,.065),bouche=(0,.585,.045),couleur=peau('f7eee3','e5d7cf',m_lisse(.35),habit='bea1e7',habit2='e8d7f0',botte='a386c9',joue='dda3ad'),
        sommet=(0,.18,0),details=[couvercle_yaourt(),robe('b99bdc','e8d6f4',R=.136,n=9,forme='petale')],iris=IRIS['violet'],rugosite=.48)


def noix_cacahuete():
    def motif(C,h,p,n,z,k):
        m=z=='fruit';u=np.arctan2(p[:,0],p[:,2]);v=p[:,1];g=np.abs(np.sin(u*11+v*75))*np.abs(np.sin(u*9-v*90));
        C=C*(1-.18*m*(1-g))[:,None];return C,h-.60*m*(1-g)
    return vege('cacahuete','Cacahuète','Cacahuète',[],tete=(0,.675,.005,.156,.236,.145),
        fruit=[(0,-.079,0,.154,.147,.140),(0,.098,0,.139,.140,.130,.105)],
        yeux=(.066,.695,.058),bouche=(0,.606,.042),couleur=peau('cda66e','9a7043',motif,habit='5e9484',habit2='adc6b1',botte='816044',joue='e8a77c'),
        sommet=(0,.22,0),short=1,details=[salopette_vege('4f7d70','d8c29a')],iris=IRIS['noisette'],rugosite=.80)


def fiche_serie(entree,preview=False,v5=False,v6=False,v7=False):
    i,nom,espece,source=entree
    if source in FICHES:f=copy.deepcopy(FICHES[source])
    elif source:f=fiche(source,'vege')
    elif i=='violette':f=yaourt()
    else:f=noix_cacahuete()
    nom_orig=f['nom'];f['source_carte']=list(f.get('cartes',[]));f['source_nom']=nom_orig
    if nom_orig!=nom:f['cartes']=[]
    # Tomatina et Chef Potiron sont des personnages centraux de la série, pas
    # des cartes de leçon : ne pas leur imposer un accessoire de matière aléatoire.
    if i in ('tomatina','chef-potiron'):
        f0=copy.deepcopy(L[espece]);c=f0['couleur'];assert isinstance(c,tuple)
        if i=='tomatina':
            pal=dict(habit='8a3833',habit2='b86b5b',botte='75452b',revers='e8d1b3')
            def tomate_peau(C,h,p,n,z,k):
                q=z=='fruit';a=np.arctan2(p[:,0],p[:,2]);u=p[:,1]-k['y0'];lobes=.5+.5*np.cos(a*6+.15*np.sin(u*19));
                C*= (1-q*.045*lobes)[:,None];grain=bruit(p*126+7)-.5;C*= (1+q*.018*grain)[:,None];return C,h+q*.10*grain
            f0['couleur']=peau('d82d20','9b1d16',tomate_peau,joue='f4866a',**pal);f0['short']=1
            # Tomate côtelée subtile (et non boule lisse), vrai calice vert visible sur le dessus.
            f0['fruit']=[(0,0,0,.205,.168,.178)]+[(.10*np.sin(a),.002,.087*np.cos(a),.124,.159,.112,.058) for a in np.linspace(0,2*np.pi,6,False)]
            f0['sommet']=(0,.196,0)
            f0['details']=[couronne(7,.154,.064,.43,.20,.030,'406e2a','83ad48'),tige([(0,-.015,0),(0,.045,0),(.016,.095,-.005),(.045,.120,.008)],.019,.011,'5a8830'),salopette_vege('8f332d','d6ab72')]
            f0['rugosite']=.39;f0['iris']=IRIS['noisette']
        else:
            pal=dict(habit='7b5f40',habit2='b79a71',botte='69412b',revers='e9d8b8')
            f0['couleur']=peau(c[0],c[1],c[2],joue='f5ae69',**pal);f0['short']=1;f0['rugosite']=.45;f0['iris']=IRIS['noisette']
        f0['source_carte']=f['source_carte'];f0['source_nom']=nom_orig;f=f0
    f['id']=i;f['nom']=nom;f['espece']=espece
    # Profil séparé : les proportions de rig, les morphs et les clips hérités restent stables.
    core=i in ('tomatina','carotin','chef-potiron','fraisie','citronella','aubergina','carotine')
    f.update(cinema_hd=True,aliases_serie=not preview,texture=1024,tris=22500 if core else 18000,maillage_pas=.0058 if core else .0062,main=max(.031,f.get('main',.027)),paupiere=.99,oeil_creux=.66,bouche_ouverte=.42)
    # Personnalité de héros ; aucune réassignation de carte ni remplacement du prof historique.
    if i in ('carotin','broco','champi','cornelio','epinardo','kevin-kiwi','poireau','chef-potiron','petit-grain'):
        f['cils']=(); f['c_sourcil']='5a3822'
    if i in ('carotin','carotine'):
        f['fruit']=[f['fruit'][0],(0,-.045,.002,.148,.140,.140,.12)]
    if i=='carotin':
        # Le Carotin de Miamonde n'est pas la Carotine de la carte 2 ; mêmes fanes botaniques,
        # costume d'aventurier plus masculin et sourcils propres.
        f['cartes']=[];f['details']=[g for g in f.get('details',[]) if not getattr(g,'__qualname__','').startswith('fleurs')]
        f['couleur']=peau('f07c1e','c4560f',m_carotte,habit='416d63',habit2='6d988a',botte='7f4e32',revers='ead8ba',joue='ffa678');f['iris']=IRIS['noisette']
    if i=='chef-potiron':
        f['cartes']=[];f['details']=[g for g in f.get('details',[]) if not getattr(g,'tenue',0)]+[toque_chef(),tablier('ab6940','dab17c'),foulard('efe2ca',.444,.050)];f['short']=1;f['chemise']='f1e2c6'
        if v5:
            # Le plateau facial arrondi comble uniquement les sillons des orbites.
            # Les huit côtes extérieures de la citrouille restent lisibles de profil.
            f['fruit']=list(f['fruit'])+[(0,.0,.065,.150,.142,.156,.085)]
            f['yeux']=(.087,.674,.066);f['oeil_creux']=.75;f['paupiere']=.92
            f['bouche']=(0,.575,.056);f['bouche_ouverte']=.36
            f.update(chef_adulte=True,main=.035,bras=.030,jambe=.034,pied=(.047,.037,.075),cinema_revision='v5')
    if i=='tomatina':
        f['cartes']=[];f['details'] += [tablier('923830','d5a35e')];f['chemise']='e7d6b7'
    if v6:
        from botanique import configure
        configure(f)
        if v7:
            from macrotexture import configure as macro_config
            macro_config(f)
            from complexes import configure_complexe
            configure_complexe(f)
        if preview:f['texture']=768;f['tris']=24000 if f.get('complexe_botanique') else 18000;f['maillage_pas']=.0057 if f.get('complexe_botanique') else .006
        if i=='chef-potiron':
            f['details']=[g for g in f['details'] if not getattr(g,'__qualname__','').startswith(('tablier','foulard'))]+[tablier('d5bd98','967659'),foulard('ab6747',.444,.050)]
        if i=='tomatina':
            f['short']=0;f['chemise']='a64a38';f['manches']=False
            # Sépales de calice plus fins, alternés, courbe irrégulière, pédoncule courbé.
            f['details']=[g for g in f['details'] if not getattr(g,'__qualname__','').startswith(('feuilles','tige','tablier'))]+[couronne(7,.155,.05,.68,.35,.018,'325d28','63843b',dec=.19,onde=.045),tige([(0,-.015,0),(0,.036,0),(.020,.079,.004),(.048,.116,-.005),(.066,.093,-.012)],.019,.008,'506939'),tablier('8a3935','c8a47a'),robe('8a3935','98453e',y=.312,L=.119,r=.075,R=.118,n=8)]+([encolure_tomate()] if v7 else [])
    return f


def main():
    from repo_config import repo_root,studio_output
    root=repo_root();argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:];p=argparse.ArgumentParser(description=__doc__);p.add_argument('sortie',type=Path);p.add_argument('ids',nargs='*');p.add_argument('--preview',action='store_true');p.add_argument('--force',action='store_true');p.add_argument('--v5',action='store_true',help='Passe facultative Chef Potiron, gardez le GLB validé précédent');p.add_argument('--v6',action='store_true',help='Anatomie et PBR botaniques optionnels ; conserver V5');p.add_argument('--v7',action='store_true',help='Atlas macro botanique GPT + AO local, édition vidéo 2048 ; conserver V6e');args=p.parse_args(argv);args.sortie=studio_output(args.sortie);args.sortie.mkdir(parents=True,exist_ok=True)
    sq=lire(root/'assets/3d/profs/fraise.bin');ids=set(args.ids)
    if args.preview:gestes.C={z:gestes.C[z] for z in ('Repos','Coucou','Rire','Parle_Explique') if z in gestes.C};gestes.CAPTURE={}
    EXTRAS=[]
    if ids and args.v7:
        from complexes import EXTRAS
    for entree in CAST+EXTRAS:
        if ids and entree[0] not in ids:continue
        f=fiche_serie(entree,args.preview,args.v5 or args.v6 or args.v7,args.v6 or args.v7,args.v7);out=args.sortie/(f['id']+'.glb')
        if out.exists() and not args.force:continue
        start=time.time();X=fabriquer(f,sq['noms']);print(f['id'],'animation',flush=True);clips=gestes.tout(f,X,sq);tmp=out.with_suffix('.tmp');n=ecrire(str(tmp),f,X,sq,clips);tmp.replace(out);print(f['id'],n,len(clips),'clips source',round(time.time()-start,1),'s',flush=True)

if __name__=='__main__':main()
