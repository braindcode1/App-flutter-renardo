"""Visage, poils, feuilles, habits, puis écriture du fichier GLB."""
import sys, os, json, struct, io
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import numpy as np
from PIL import Image
from corps import *
MORPHS = ['Ouvre', 'Rond', 'Sourire', 'Triste', 'Large']

class Lot:
    def __init__(s, noms): s.noms = noms; s.p, s.n, s.t, s.c, s.u, s.j, s.w, s.m, s.k = [], [], [], [], [], [], [], [], 0; s.styles=[]
    def plus(s, p, n, t, c, os=None, j=None, w=None, uv=None, m=None, mat='detail'):
        q = len(p); p = np.asarray(p, float); s.p.append(p); s.n.append(np.broadcast_to(n, p.shape)); s.t.append(np.asarray(t).reshape(-1, 3)+s.k); s.styles.append(np.full(len(s.t[-1]),mat,dtype='<U12')); s.k += q
        s.c.append(np.broadcast_to(np.asarray(c, float), (q, 3))); s.u.append(np.zeros((q, 2)) if uv is None else uv)
        if os is not None: j = np.tile([s.noms.index(os), 0, 0, 0], (q, 1)); w = np.tile([1., 0, 0, 0], (q, 1))
        s.j.append(j); s.w.append(w); s.m.append(np.zeros((len(MORPHS), q, 3)) if m is None else m)
    def fin(s): return [np.concatenate(x) for x in (s.p, s.n, s.t, s.c, s.u, s.j, s.w)]+[np.concatenate(s.m, 1)]

def normales(p, t):
    n = np.zeros_like(p); f = np.cross(p[t[:, 1]]-p[t[:, 0]], p[t[:, 2]]-p[t[:, 0]])
    for i in range(3): np.add.at(n, t[:, i], f)
    return norme(n)
def normales_export(p,n):
    """Normalise sans epsilon les normales valides ; aux pôles dégénérés,
    reprend la normale d'un voisin géométrique plutôt qu'écrire le vecteur nul."""
    n=np.asarray(n,float).copy()
    l=np.linalg.norm(n,axis=1); bon=np.isfinite(n).all(axis=1)&(l>.00001)
    if np.any(~bon):
        if np.any(bon):
            from scipy.spatial import cKDTree
            _,i=cKDTree(p[bon]).query(p[~bon]); n[~bon]=n[bon][i]
        else:
            n[:]=[0.,1.,0.]
    return n/np.linalg.norm(n,axis=1,keepdims=True)


def grille(nu, nv, ferme=False):
    t = []
    for i in range(nu-(0 if ferme else 1)):
        for j in range(nv-1): a, b = i*nv+j, ((i+1) % nu)*nv+j; t += [(a, b, a+1), (b, b+1, a+1)]
    return np.array(t)
def sphere(c, r, nu=28, nv=18, rot=None):
    u, v = np.meshgrid(np.linspace(0, 2*np.pi, nu, False), np.linspace(0, np.pi, nv), indexing='ij'); n = np.stack([np.sin(v)*np.sin(u), np.cos(v), np.sin(v)*np.cos(u)], -1).reshape(-1, 3)
    r = np.broadcast_to(r, 3); p = n*r; m = norme(n/r)
    if rot is not None: p, m = p@rot.T, m@rot.T
    return p+c, m, grille(nu, nv, True)[:, ::-1]
def tube(P, r, nv=8):
    P = np.asarray(P, float); r = np.broadcast_to(r, len(P)); d = norme(np.gradient(P, axis=0)); a = norme(np.cross(d, np.where(np.abs(d[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]))); b = np.cross(d, a)
    v = np.linspace(0, 2*np.pi, nv, False); n = a[:, None]*np.cos(v)[None, :, None]+b[:, None]*np.sin(v)[None, :, None]
    p = (P[:, None]+n*r[:, None, None]).reshape(-1, 3); t = []
    for i in range(len(P)-1):
        for j in range(nv): k = (j+1) % nv; t += [(i*nv+j, (i+1)*nv+j, i*nv+k), ((i+1)*nv+j, (i+1)*nv+k, i*nv+k)]
    t = np.array(t); n = n.reshape(-1, 3); f = np.cross(p[t[:, 1]]-p[t[:, 0]], p[t[:, 2]]-p[t[:, 0]]); return p, n, t if (f*n[t[:, 0]]).sum() > 0 else t[:, ::-1]
def tube_transport(P,r,nv=10):
    """Tube à repère transporté le long d'une tige courbe. Contrairement au
    produit vectoriel à axe arbitraire par segment, la section ne bascule pas
    en franchissant une tangente verticale ; aucun raccord ouvert."""
    P=np.asarray(P,float);r=np.broadcast_to(r,len(P));d=norme(np.gradient(P,axis=0));A=[];prev=norme(np.cross(d[0],[1,0,0]))
    if np.linalg.norm(prev)<.8:prev=norme(np.cross(d[0],[0,0,1]))
    for t in d:
        a=prev-t*np.dot(prev,t)
        if np.linalg.norm(a)<1e-5:a=np.cross(t,[0,0,1] if abs(t[2])<.9 else [1,0,0])
        a=norme(a);A.append(a);prev=a
    A=np.array(A);B=np.cross(d,A);v=np.linspace(0,2*np.pi,nv,False);N=A[:,None]*np.cos(v)[None,:,None]+B[:,None]*np.sin(v)[None,:,None];p=(P[:,None]+N*r[:,None,None]).reshape(-1,3);T=[]
    for i in range(len(P)-1):
        for j in range(nv):k=(j+1)%nv;T += [(i*nv+j,(i+1)*nv+j,i*nv+k),((i+1)*nv+j,(i+1)*nv+k,i*nv+k)]
    T=np.array(T);N=N.reshape(-1,3);f=np.cross(p[T[:,1]]-p[T[:,0]],p[T[:,2]]-p[T[:,0]]);return p,N,T if (f*N[T[:,0]]).sum()>0 else T[:,::-1]

def feuille(base, dir_, haut, L, W, courbe=.4, ondule=0, nu=12, nv=7, pointe=.55):
    """Une feuille bombée, avec nervures, à deux faces."""
    d = norme(dir_); b = norme(np.cross(haut, d)); k = np.cross(d, b); u = np.linspace(0, 1, nu); v = np.linspace(-1, 1, nv); U, Vv = np.meshgrid(u, v, indexing='ij')
    w = W*np.sin(np.pi*np.clip(U, 0, 1)**pointe)**.8; h = -courbe*L*U**2+.22*W*np.abs(Vv)*(w/W)+ondule*W*np.sin(U*22)*np.abs(Vv)
    p = (np.asarray(base)+d*(L*U)[..., None]+b*(w*Vv*.5)[..., None]+k*h[..., None]).reshape(-1, 3); t = grille(nu, nv); n = normales(p, t)
    if (n@k).sum() < 0: t = t[:, ::-1]; n = -n
    nerv = .80+.28*(1-np.exp(-(Vv.ravel()/.12)**2))-.10*(np.abs(np.sin((U.ravel()*2.6+np.abs(Vv.ravel())*.7)*np.pi*2)) < .13)
    e = .0018; return np.concatenate([p, p-n*e]), np.concatenate([n, -n]), np.concatenate([t, t[:, ::-1]+len(p)]), np.concatenate([nerv, nerv*.86])

def oeil_image(c1, c2, T=512, botanical=False, v7=False):
    """Iris détaillé, sclère ivoire, cornée douce. Pas de grands reflets blancs peints."""
    y, x = np.mgrid[0:T, 0:T]; x = (x+.5)/T*2-1; y = 1-(y+.5)/T*2
    r = np.hypot(x, y); a = np.arctan2(y, x)
    I = np.ones((T, T, 3))*([.92,.895,.86] if botanical else [.967,.951,.925])
    I *= (1-.055*pas(.25, 1, y)-.095*pas(.68, 1, r))[..., None]
    R, Q = (.665,.344) if v7 else (.72,.370) if botanical else (.68,.385)
    # Fibres radiales de plusieurs longueurs, collerette claire puis anneau limbique foncé.
    phase = a+.044*np.sin(a*7+r*21)+.018*np.sin(r*45-a*13)
    fibres = (.91+.11*np.sin(phase*41)+.078*np.sin(phase*73+r*22)+
              .046*np.sin(phase*117-r*40))
    g = pas(-.6, .55, -y)[..., None]; iris = (c1*(1-g)+c2*g)*fibres[..., None]
    iris *= (.53+.48*pas(R, R*.81, r)+.15*np.exp(-((r-.47)/.065)**2))[..., None]
    k = pas(R+.012,R-.012,r)[..., None]; I=I*(1-k)+iris*k
    k = pas(Q+.011,Q-.011,r)[..., None]; I=I*(1-k)+np.array([.018,.013,.012])*k
    # Un reflet principal ovale et un point secondaire discret, sans double disque agressif.
    k=(.76 if botanical else .88)*pas(1.13,.77,np.hypot((x+.205)/(.084 if botanical else .105),(y-.265)/.08))[...,None]; I=I*(1-k)+k
    k=(.32 if botanical else .46)*pas(.048,.025,np.hypot(x-.215,y+.21))[...,None]; I=I*(1-k)+k
    return (I.clip(0,1)*255).astype(np.uint8)


def truffe_detaillee(centre, rayon, teinte, f):
    """Truffe animale douce, profil légèrement triangulaire et relief narinaire subtil.
    La pointe reste à sa place sur le museau : les moustaches et le rig sont inchangés.
    """
    p, n, t = sphere(centre, [rayon, rayon*.77, rayon*.64], 30, 20)
    q = (p-centre)/np.array([rayon, rayon*.77, rayon*.64])
    xx, yy, zz = q.T
    ampleur = .84+.16*pas(-.85,.70,yy)
    devant = pas(-.05,.72,zz)
    creux = np.exp(-((np.abs(xx)-.55)/.18)**2-((yy+.22)/.23)**2)*devant
    p[:, 0] = centre[0]+(p[:, 0]-centre[0])*ampleur
    p[:, 2] += rayon*(.09*np.exp(-(xx/.64)**2-((yy-.16)/.68)**2)*devant-.075*creux)
    n = normales(p,t)
    # Les pôles d'une sphère paramétrique ont des triangles nuls : garder une normale unitaire.
    l = np.linalg.norm(n,axis=1); n[l<.5] = norme(q[l<.5])
    grain = .015*np.sin(xx*91+yy*73)*np.sin(yy*45-zz*35)
    c = lin(hexa(teinte))*np.clip(1-.17*creux+grain+.04*pas(-.1,.8,yy),.7,1.08)[:,None]
    return p,n,t,c.clip(0,1)

def fabriquer(f, noms_os):
    veg = f['famille'] == 'vege'; ex,ey,re=f['yeux']; f['yeux']=(ex,ey,re*(.89 if veg else .93)); f['paupiere']=max(.55,f.get('paupiere',.95)-.13); f['oeil_creux']=min(.75,f.get('oeil_creux',.60)+.075); V,P=corps(f)
    ex, ey, re = f['yeux']; s2 = (1, -1); arbre = None
    hd=bool(veg and f.get('cinema_hd'))
    if hd: print(f['id'], 'maillage HD',flush=True)
    pos, nr, uv, tri = mailler(V, h=f.get('maillage_pas',.0058) if hd else .0068, tris=f.get('tris', 14000)); import mathutils; from mathutils.bvhtree import BVHTree
    if hd:
        from cinema_vege import sculpte_bouche,akenes_fraise
        pos,nr=sculpte_bouche(f,pos,nr);f['_akenes']=akenes_fraise(f,V)
        if f.get('cinema_v6'):
            from cinema_vege import creuser_akenes
            pos,nr=creuser_akenes(f,pos,nr)
            from botanique import sculpte_micro
            pos,nr=sculpte_micro(f,pos,nr)
            if f.get('cinema_v7'):
                from complexes import sculpte_ananas
                pos,nr=sculpte_ananas(f,pos,nr)
    arbre = BVHTree.FromPolygons(pos.tolist(), tri.tolist())
    def face(x, y):
        r = arbre.ray_cast((x, y, 1.5), (0, 0, -1)); return (r[0][2], np.array(r[1])) if r[0] else (None, None)
    yeux = {}
    for c, s in (('G', 1), ('D', -1)): z, _ = face(s*ex, ey); yeux[c] = np.array([s*ex, ey, z-re*f.get('oeil_creux', .60)]); P['Oeil'+c] = P['Paupiere'+c] = yeux[c]; P['Sourcil'+c] = yeux[c]+[0, re*1.25, re*.4]
    noms = noms_os+[a+b for a in ('Oeil', 'Paupiere', 'Sourcil') for b in 'GD']; f['_yeux'] = yeux; bx, by, bw = f['bouche']; f['_P'] = P
    if hd: print(f['id'], 'atlas couleur/normal par blocs',flush=True)
    j, w = poids(V, pos, noms); coul = f['couleur'](f, P); mr=None
    if f.get('cinema_v6'):
        from botanique import rugosite
        img,rel,mr=texture(V,pos,uv,tri,coul,f.get('texture',1536),chunk=18000 if f.get('cinema_v7') else 24000,roughness=lambda p,n,z:rugosite(f,p,n,z),occlusion=f.get('cinema_v7',False))
    else:img, rel = texture(V, pos, uv, tri, coul, f.get('texture', 1024),chunk=32000 if hd else 0)
    if hd: print(f['id'], 'yeux, bouche, tissus et accessoires',flush=True)
    C = Lot(noms); C.plus(pos, nr, tri, [1, 1, 1], j=j, w=w, uv=uv); D, B, E, N = Lot(noms), Lot(noms), Lot(noms), Lot(noms)
    # yeux, paupières, cils, sourcils
    noir = lin(hexa(f.get('trait', '2a1a14')))
    for c, s in (('G', 1), ('D', -1)):
        o = yeux[c]; p, n, t = sphere(o, re, 32, 24); q = (p-o)/re; E.plus(p, n, t, [1, 1, 1], 'Oeil'+c, uv=np.c_[.5+q[:, 0]*.5, .5-q[:, 1]*.5]*1.0)
        a0 = f['paupiere']; u, v = np.meshgrid(np.linspace(0, np.pi, 26), np.linspace(0, np.pi, 12), indexing='ij')   # demi-coque : coupe horizontale, puis levée de a0
        n = np.stack([np.cos(u), np.sin(u)*np.sin(v), np.sin(u)*np.cos(v)], -1).reshape(-1, 3)@rx(-a0).T; p = o+n*re*1.055; t = grille(26, 12); fn = np.cross(p[t[:, 1]]-p[t[:, 0]], p[t[:, 2]]-p[t[:, 0]])
        t = np.where(((fn*n[t[:, 0]]).sum(-1) < 0)[:, None], t[:, ::-1], t); cp = coul(o+n*re*1.2+[0, re*.4, 0], n, np.full(len(p), 'fruit' if veg else 'tete'))[0]; D.plus(p, n, t, lin(np.clip(cp*np.array([.985,.962,.95]),0,1)), 'Paupiere'+c,mat='peau')
        u = np.linspace(.12, np.pi-.12, 26); bord = o+(np.stack([np.cos(u), 0*u, np.sin(u)], -1)@rx(-a0).T)*re*1.065; ep = re*(.048 if veg else .041)*np.sin(u)**.55*(1+.26*(np.cos(u)*s > 0)*veg); B.plus(*tube(bord, ep), noir*.70+lin(cp.mean(0))*.30, 'Paupiere'+c)
        for a in (f.get('cils', (.42, .72, 1.02) if veg else ())):
            d = np.array([s*np.cos(a), 0, np.sin(a)])@rx(-a0).T; x = np.linspace(0, 1, 7)[:, None]; k = norme(d+[s*.5, .75, .15]); B.plus(*tube(o+d*re*1.05+(d*.35*x+k*x*x*.65)*re*(.28 if f.get('cinema_v6') else .47), re*(.047 if f.get('cinema_v6') else .075)*(1-x[:, 0]*.92), 6), noir, 'Paupiere'+c)
        x = np.linspace(-1, 1, 9); sy = re*f.get('sourcil', 1.42); q = []
        for i in x: xx, yy = o[0]+i*re*.55, o[1]+sy-re*.20*i*i+(-.10*i*s)*re; z, _ = face(xx, yy); q.append((xx, yy, (z if z is not None else o[2])+.003))
        if f.get('sourcils', 1): B.plus(*tube(q, re*(.085 if veg else .10)*np.sqrt(np.clip(1.08-x*x, .02, 1)), 7), lin(hexa(f.get('c_sourcil', '5a3a28'))), 'Sourcil'+c)
        if hd:
            from cinema_vege import cils_bas,bas_amande
            if f.get('cinema_v6'):bas_amande(f,o,re,face,coul,D,B,tube,grille)
            else:cils_bas(f,face,o,re,coul,D,tube)
    # bouche : lèvre, fond, langue, dents ; cinq formes
    if not f.get('bec'):
        def forme(ouv=0., rond=0., sour=0., tri_=0., large=0.):
            W = bw*(1-.52*rond+.18*large+.10*sour); x = np.linspace(-1, 1, 25); base = bw*(.30+.22*sour-.62*tri_)*(x*x-.35)-bw*.0; o = bw*(.035+1.05*ouv+.80*rond+.35*large*0)*np.sqrt(np.clip(1-x**2, 0, 1))**(1+.2*(1-rond))
            haut = base+o*(.10+.35*rond); bas = base-o*(.90-.35*rond); X = bx+W*x
            def pose(xx, yy, e):
                r = []
                for a, b in zip(np.ravel(xx), np.ravel(yy)): z, _ = face(a, by+b); r.append((a, by+b, (z if z is not None else 0)+e))
                return np.array(r)
            v = np.linspace(0, 1, 7); fond = pose(np.repeat(X, 7), (haut[:, None]*(1-v)+bas[:, None]*v), .0022)
            k = np.clip(1-(x/.72)**2, 0, 1)**.5; hl = bas+(haut-bas)*.46*k; lang = pose(np.repeat(X*.72+bx*.28, 5), (np.interp(x*.72, x, bas)[:, None]*(1-np.linspace(0, 1, 5))+(np.interp(x*.72, x, bas)+(np.interp(x*.72, x, haut)-np.interp(x*.72, x, bas))*.45*k)[:, None]*np.linspace(0, 1, 5)), .0034)
            xd = x*(.62 if not f.get('incisives') else .26); hd = np.interp(xd, x, haut); bd = np.interp(xd, x, bas); hd2 = hd-np.minimum((hd-bd)*.30, bw*.22) if not f.get('incisives') else hd-bw*(.42+.15*ouv)
            dents = pose(np.repeat(bx+W*xd, 3), (hd[:, None]*(1-np.array([0, .5, 1]))+hd2[:, None]*np.array([0, .5, 1])), .0036 if not f.get('incisives') else .0065)
            lig = np.concatenate([pose(X, haut, .003), pose(X[::-1], bas[::-1], .003)[1:-1]]); return fond, lang, dents, lig
        def tout(**k):
            a, b, c, l = forme(**k); L = np.concatenate([l, l[:1]]); d = norme(np.gradient(L, axis=0)); n = np.array([0, 0, 1.]); bb = norme(np.cross(d, n)); r = bw*(.039 if f.get('cinema_v6') else .050 if hd else .037); v = np.linspace(0, 2*np.pi, 6, False)
            return a, b, c, (L[:, None]+(bb[:, None]*np.cos(v)[None, :, None]+n*np.sin(v)[None, :, None])*r).reshape(-1, 3)
        b0 = tout(sour=.42 if f.get('cinema_v6') else .32, ouv=f.get('bouche_ouverte', .18 if veg else .12)); F = [tout(ouv=1, sour=.2), tout(rond=1), tout(sour=1.25, ouv=.0), tout(tri_=1), tout(ouv=.45, large=1, sour=.5)]
        def tr(nu, nv, p): t = grille(nu, nv); g = np.cross(F[0][0][0]*0, [0, 0, 1]); a = p; n = np.cross(a[t[:, 1]]-a[t[:, 0]], a[t[:, 2]]-a[t[:, 0]])[:, 2].sum(); return t if n > 0 else t[:, ::-1]
        lt = []
        for i in range(len(b0[3])//6-1):
            for q in range(6): r = (q+1) % 6; lt += [(i*6+q, (i+1)*6+q, i*6+r), ((i+1)*6+q, (i+1)*6+r, i*6+r)]
        lt = np.array(lt); lt = np.concatenate([lt, lt[:, ::-1]])
        for i, (t, c) in enumerate(((tr(25, 7, F[0][0]), '3f1b1b' if hd else '6b1420'), (tr(25, 5, F[0][1]), 'd76f74' if hd else 'ee6f78'), (tr(25, 3, F[0][2]), 'fff5df' if hd else 'fffdf6'), (lt, f.get('levre', '6a1c1e' if veg else '4a2a20')))):
            couleur=lin(hexa(c))
            if i==3 and hd:
                sample,_=coul(b0[i],np.tile([0.,0.,1.],(len(b0[i]),1)),np.full(len(b0[i]),'fruit'))
                couleur=lin((.55*sample+.45*hexa(f.get('levre','6a1c1e'))) if f.get('complexe_botanique')=='Ananas' else (sample*.67) if f.get('cinema_v6') else .56*sample+.44*hexa(c))
            B.plus(b0[i], [0, 0, 1], t, couleur, 'Head', m=np.stack([g[i]-b0[i] for g in F]))
    else:   # bec : deux moitiés, celle du bas s'ouvre
        z, _ = face(0, by); c1 = lin(hexa(f['bec'])); L = f.get('bec_l', .062)
        for sg in (1, 0):
            u, v = np.meshgrid(np.linspace(0, 1, 12), np.linspace(0, 2*np.pi, 16, False), indexing='ij'); r = bw*(1-u)**.62*(1 if sg else .74); lo = L*(1 if sg else .74)
            p = np.stack([np.cos(v)*r*.78, np.sin(v)*r*(.95 if sg else .5)+(bw*.42 if sg else -bw*.28)-(u**2)*L*(.62 if sg else .30), u*lo], -1).reshape(-1, 3); g = np.array([0, by, z-.012])
            t = grille(16, 12, True); t = (t % 12)*16+t//12; n = normales(p, t); ce = p-np.array([0, 0, L*.4]);
            if (n*(p*[1, 1, 0])).sum() < 0: t = t[:, ::-1]; n = -n
            m = None
            if not sg: rot = lambda a: ((p-[0, 0, -.01])@rx(a).T+[0, 0, -.01])-p; m = np.stack([rot(.62), rot(.45), rot(.08), rot(0), rot(.35)])
            B.plus(p+g, n, t, c1*(1 if sg else .72), 'Head', m=m)
    # truffe, moustaches
    if f.get('nez'):
        a, b, c = f['nez']; z, _ = face(0, a); p, n, t, nc = truffe_detaillee(np.array([0,a,z+b*.05]), b, c, f); N.plus(p,n,t,nc,'Head')
        if f.get('moustaches', 1):
            for s in s2:
                for i in (-1, 0, 1):
                    xx = s*bw*1.15; yy = a-b*.9+i*.010; z, _ = face(xx, yy); x = np.linspace(0, 1, 7)[:, None]; B.plus(*tube(np.array([xx, yy, z])+x*[s*.105, i*.022, .012]+x*x*[0, -.018, -.03], .0011*(1-.7*x[:, 0]), 4), lin(hexa(f.get('c_moustache', 'e8e0d8'))), 'Head')
    ctx = dict(f=f, P=P, V=V, D=D, B=N, face=face, coul=coul, noms=noms, pos=pos, nr=nr, tri=tri, j=j, w=w)
    if (not veg or f.get('poils')) and not f.get('lisse'): poils(ctx)
    for g in f.get('details', ()): g(ctx)
    if f.get('cinema_v6'):
        from botanique import lacets
        lacets(ctx,tube,sphere)
        if f.get('complexe_botanique'):
            from complexes import details_complexes
            details_complexes(ctx,sphere,tube)
        else:
            from botanique_especes import details_botaniques
            details_botaniques(ctx,sphere,tube)
    styles={}
    if hd:
        from cinema_vege import poser_akenes,mat_corps
        poser_akenes(f,D,sphere);styles={'C':mat_corps(V,pos,tri),'D':np.concatenate(D.styles)}
    return dict(C=C.fin(), D=D.fin(), B=B.fin(), E=E.fin(), N=N.fin() if N.k else None, img=img, rel=rel, mr=mr, oeil=oeil_image(hexa(f['iris'][0]), hexa(f['iris'][1]),botanical=f.get('cinema_v6',False),v7=f.get('cinema_v7',False)), P=P, noms=noms, V=V, styles=styles)

def poils(x):
    """Petites mèches couchées dans le sens du poil (ou plumes), pour une vraie silhouette douce."""
    f, P, pos, nr, tri, noms = (x[k] for k in ('f', 'P', 'pos', 'nr', 'tri', 'noms')); r = np.random.default_rng(3); N = f.get('n_poils', 9000); L0, W0 = f.get('poil', (.023, .0041))
    A = np.linalg.norm(np.cross(pos[tri[:, 1]]-pos[tri[:, 0]], pos[tri[:, 2]]-pos[tri[:, 0]]), axis=1); k = r.choice(len(tri), N, p=A/A.sum()); a, b = r.random((2, N)); q = a+b > 1; a[q], b[q] = 1-a[q], 1-b[q]
    T = tri[k]; p = pos[T[:, 0]]*(1-a-b)[:, None]+pos[T[:, 1]]*a[:, None]+pos[T[:, 2]]*b[:, None]; n = norme(nr[T[:, 0]]*(1-a-b)[:, None]+nr[T[:, 1]]*a[:, None]+nr[T[:, 2]]*b[:, None]); z = zone(x['V'], p)
    lz = dict(dict(poil=1, tronc=1.1, tete=.8, museau=.35, main=0, patte=0, griffe=0, botte=0, revers=0, habit=0, oreille=.45, queue=1.8, aile=1.2, nu=0, fruit=0), **f.get('poil_zone', {})); l = np.array([lz.get(i, 1) for i in z])*L0*(.7+.6*r.random(N))
    ys = f['_yeux']; re = f['yeux'][2]; bx, by, bw = f['bouche']
    for o in ys.values(): l *= pas(re*1.12, re*2.0, np.linalg.norm(p-o, axis=1))
    zb, _ = x['face'](0, by); l *= pas(bw*.9, bw*2.0, np.linalg.norm((p-[0, by, zb])*[1, 1.1, 1], axis=1))
    if f.get('nez'): zn, _ = x['face'](0, f['nez'][0]); l *= pas(f['nez'][1]*1.1, f['nez'][1]*2.2, np.linalg.norm(p-[0, f['nez'][0], zn], axis=1))
    if f.get('sans_poil'): l *= f['sans_poil'](p, z)
    g = l > .004; p, n, z, l, T = p[g], n[g], z[g], l[g], T[g]; M = len(p); c = x['coul'](p, n, z)[0]
    fl = np.tile([0, -1., -.25], (M, 1)); t = z == 'tete'; fl[t] = norme(p[t]-[0, f['bouche'][1]+.02, f['tete'][2]+f['tete'][5]*1.1])*[1, 1, 1]
    if f.get('sens'): fl = f['sens'](p, z, fl)
    fl = fl+r.normal(0, .22, (M, 3)); d = norme(norme(fl-n*(fl*n).sum(-1, keepdims=True))+n*f.get('leve', .34)); s = norme(np.cross(d, n)); W = W0*(.7+.6*r.random(M))*np.clip(l/L0, .5, 1.6)
    pt = f.get('plume', 0); Q = np.stack([p-n*.003-s*W[:, None]*.5, p-n*.003+s*W[:, None]*.5, p+d*(l*.6)[:, None]+s*W[:, None]*(.62 if pt else .38), p+d*l[:, None]-n*(l*.12)[:, None], p+d*(l*.6)[:, None]-s*W[:, None]*(.62 if pt else .38)], 1)
    i = np.arange(M)[:, None]*5; t = np.concatenate([i+[0, 1, 2], i+[0, 2, 4], i+[4, 2, 3]]); v = (.90+.22*r.random(M))[:, None]; cc = lin(np.clip(c*v, 0, 1)); k = np.stack([cc*.80, cc*.80, cc*1.0, cc*1.14, cc*1.0], 1)
    j, w = x['j'][T[:, 0]], x['w'][T[:, 0]]; x['D'].plus(Q.reshape(-1, 3), np.repeat(norme(n+.25*d), 5, 0), np.concatenate([t, t[:, ::-1]])if f.get('double') else t, k.reshape(-1, 3).clip(0, 1), j=np.repeat(j, 5, 0), w=np.repeat(w, 5, 0))

# ---------- écriture ----------
def ecrire(chemin, f, X, sq, clips):
    """sq = squelette : noms, parents, rotations du monde au repos. clips = [(nom, durée, {os: (t, quat)}, hanches (t, xyz), formes (t, poids))]"""
    noms, P = X['noms'], X['P']; bl = bytearray(); bv, ac = [], []; J = {'asset': {'version': '2.0', 'generator': "Fabrique de L'école de Riko (Blender)"}, 'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp']}
    def vue(b, cible=None, pasv=None):
        while len(bl) % 4: bl.append(0)
        d = {'buffer': 0, 'byteOffset': len(bl), 'byteLength': len(b)}
        if cible: d['target'] = cible
        if pasv: d['byteStride'] = pasv
        bl.extend(b); bv.append(d); return len(bv)-1
    CT = {'int8': 5120, 'uint8': 5121, 'int16': 5122, 'uint16': 5123, 'uint32': 5125, 'float32': 5126}
    def acc(a, ty, cible=None, nz=False, mm=False):
        a = np.ascontiguousarray(a); d = {'componentType': CT[a.dtype.name], 'count': len(a), 'type': ty}
        if nz: d['normalized'] = True
        if mm: d['min'] = np.atleast_1d(a.min(0)).tolist(); d['max'] = np.atleast_1d(a.max(0)).tolist()
        pv = a.nbytes//max(len(a), 1); b = a
        if cible == 34962 and pv % 4: q = (-pv % 4)//a.itemsize; b = np.concatenate([a, np.zeros((len(a), q), a.dtype)], 1); pv = b.nbytes//len(b)
        d['bufferView'] = vue(b.tobytes(), cible, pv if cible == 34962 else None); ac.append(d); return len(ac)-1
    ims = []; hd=bool(f.get('cinema_hd') and f['famille']=='vege')
    if hd:
        J['extensionsUsed']=['KHR_mesh_quantization','KHR_materials_clearcoat','KHR_materials_sheen','KHR_materials_specular'];J['extensionsRequired']=['KHR_mesh_quantization']
        J['asset']['generator']='Fabrique de L’école de Riko (profil cinéma HD)';J['asset']['extras']={'lipTone':'v2','revision':f.get('cinema_revision','v4'),'detail':f.get('cinema_detail','')}
        if f.get('cinema_v7'):
            stats=dict(f.get('botanique_mesh_stats',{}))
            if f.get('_akenes') is not None:stats['akenes']=len(f['_akenes'][0])
            if stats:J['asset']['extras']['detailsBotaniques']=stats
    images=[(X['img'],86),(X['rel'],80),(X['oeil'],92)];v6=X.get('mr') is not None;v7=bool(f.get('cinema_v7'))
    if v6:images.append((X['mr'],90))
    if v7:
        from macrotexture import leaf_maps
        images.extend((im,95) for im in leaf_maps())
    for i,(im,q) in enumerate(images):
        o=io.BytesIO()
        if hd:
            fmt='JPEG' if i==0 else 'PNG'; Image.fromarray(im).save(o,fmt,**({'quality':97 if v7 else 95,'subsampling':0} if i==0 else {}));mime='image/jpeg' if i==0 else 'image/png'
        else:Image.fromarray(im).save(o,'WEBP',quality=q);mime='image/webp'
        ims.append({'bufferView':vue(o.getvalue()),'mimeType':mime,**({'name':('AO_Rugosite_Botanique_Metal0' if v7 else 'Rugosite_Botanique_Metal0')} if v6 and i==3 else {'name':['Feuille_Albedo_Neutre','Feuille_Normal_Veines','Feuille_Rugosite'][i-4]} if v7 and i>=4 else {})})
    J['images']=ims;J['samplers']=[{'magFilter':9729,'minFilter':9987}];J['textures']=[({'sampler':0,'source':i} if hd else {'sampler':0,'extensions':{'EXT_texture_webp':{'source':i}}}) for i in range(len(images))];ru=f.get('rugosite',.78)
    J['materials'] = [{'name': 'Corps', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': ru}, 'normalTexture': {'index': 1, 'scale': f.get('relief', .8)}},
        {'name': 'Details', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .72}}, {'name': 'Visage', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .85}}, {'name': 'Yeux', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 2}, 'metallicFactor': 0, 'roughnessFactor': .27}}, {'name': 'Brillant', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .42}}]
    matids={}
    if hd:
        # Matériaux glTF réels, partagent l'atlas d'origine. SSS est réglé dans le .blend
        # des plans cinéma (non standard glTF), jamais annoncé comme export glTF SSS.
        def pbr(name,roughness,tex=False,extensions=None,normal=.7):
            p={'metallicFactor':0,'roughnessFactor':roughness};m={'name':name,'pbrMetallicRoughness':p}
            if tex:p['baseColorTexture']={'index':0};m['normalTexture']={'index':1,'scale':normal}
            if extensions:m['extensions']=extensions
            J['materials'].append(m);return len(J['materials'])-1
        clear=lambda factor,r:{'KHR_materials_clearcoat':{'clearcoatFactor':factor,'clearcoatRoughnessFactor':r},'KHR_materials_specular':{'specularFactor':.60}}
        sheen={'KHR_materials_sheen':{'sheenColorFactor':[.37,.34,.28],'sheenRoughnessFactor':.72},'KHR_materials_specular':{'specularFactor':.28}}
        fruit_coat=clear(f.get('coat_v6',.17),.47 if v6 else .43);fruit_coat['KHR_materials_specular']['specularFactor']=f.get('spec_v6',.60)
        matids['C']={'fruit':pbr('Fruit_Cire_Vivante',ru if v6 else min(.63,max(.36,ru)),True,fruit_coat,f.get('relief',1.05) if v7 else 1.05 if v6 else .85),
                     'peau':pbr('Peau_Fruit_Douce',.57,True,clear(.07,.55),.55),
                     'tissu':pbr('Tissu_Coton_Tisse',.82,True,sheen,.75),
                     'cuir':pbr('Cuir_Semelle',.68,True,clear(.09,.57),.65)}
        if v6:
            p=J['materials'][matids['C']['fruit']]['pbrMetallicRoughness'];p['metallicRoughnessTexture']={'index':3};p['roughnessFactor']=1.
            J['materials'][matids['C']['fruit']]['extras']={'surfaceBotanique':f.get('botanique_surface'),'roughnessBase':ru,'revision':'v7' if v7 else 'v6','macroTexture':f.get('macro_surface'),'macroSourceSHA256':f.get('macro_source_sha256')}
            if v7:
                for j0 in matids['C'].values():
                    m0=J['materials'][j0];m0['pbrMetallicRoughness']['metallicRoughnessTexture']={'index':3};m0['pbrMetallicRoughness']['roughnessFactor']=1.;m0['occlusionTexture']={'index':3,'strength':.72}
        matids['D']={'feuille':pbr('Feuilles_Vivantes',.57,False,clear(.12,.49)),
                     'peau':pbr('Paupieres_Douces',.56,False,clear(.04,.60)),
                     'tissu':pbr('Tissu_Petales',.84,False,sheen),
                     'akenes':pbr('Akenes_Gold',.59,False,clear(.07,.55)),'detail':1}
        if v6:
            matids['D']['cuir']=pbr('Cuir_Accessoire_Brun',.69,False,clear(.05,.58));matids['D']['laiton']=pbr('Laiton_Patine',.35,False,clear(.08,.38));J['materials'][matids['D']['laiton']]['pbrMetallicRoughness']['metallicFactor']=.70;matids['D']['verre_fume']=pbr('Verre_Fume',.18,False,clear(.40,.16))
        if v7:
            matids['D']['fleurette']=pbr('Fleurettes_Botaniques',.81,False,clear(.005,.68));matids['D']['bractee']=pbr('Bractees_Ananas_Ligneuses',.79,False,clear(.006,.65))
            m0=J['materials'][matids['D']['feuille']];m0['pbrMetallicRoughness'].update(baseColorTexture={'index':4},metallicRoughnessTexture={'index':6},roughnessFactor=1.);m0['normalTexture']={'index':5,'scale':.82}
        J['materials'][3]['extensions']=clear(.30,.20);J['materials'][3]['pbrMetallicRoughness']['roughnessFactor']=.22
    # positions sur 16 bits, dans un repère commun remis à l'échelle par le squelette
    tous = np.concatenate([X[k][0] for k in 'CDBEN' if X.get(k)]); ce = (tous.max(0)+tous.min(0))/2; ec = float(np.abs(tous-ce).max()*1.3)
    R0 = {n: sq['R'].get(n, np.eye(3)) for n in noms}; par = dict(sq['parent']);
    for a in ('Oeil', 'Paupiere', 'Sourcil'):
        for b in 'GD': par[a+b] = 'Head'
    IB = []
    for n in noms: M = np.eye(4); M[:3, :3] = R0[n]; M[:3, 3] = P[n]; Q = np.eye(4); Q[:3, :3] *= ec; Q[:3, 3] = ce; IB.append((np.linalg.inv(M)@Q).T.ravel())
    ibm = acc(np.array(IB, np.float32).reshape(-1, 16), 'MAT4'); meshes = []; nm = {'C': 'Corps', 'D': 'Details', 'B': 'Visage', 'E': 'Yeux', 'N': 'Brillant'}; ordre = 'CDBE'+('N' if X.get('N') else '')
    for i, k in enumerate(ordre):
        p, n, t, c, u, j, w, m = X[k]; q = np.round((p-ce)/ec*32767).astype(np.int16); at = {'POSITION': acc(q, 'VEC3', 34962, True, True), 'NORMAL': acc(np.round(normales_export(p,n)*127).astype(np.int8), 'VEC3', 34962, True)}
        ww = np.floor(w*255).astype(int); reste = 255-ww.sum(1); ii = np.arange(len(ww)); priorite = np.argsort(-(w*255-ww), axis=1);
        for slot in range(4):
            rows=ii[reste>slot]; ww[rows,priorite[rows,slot]]+=1
        jj = np.where(ww>0,j,0); at['JOINTS_0'] = acc(jj.astype(np.uint8),'VEC4',34962); at['WEIGHTS_0'] = acc(ww.astype(np.uint8), 'VEC4', 34962, True)
        if k in 'CE': at['TEXCOORD_0'] = acc(np.round(np.clip(np.c_[u[:, 0], (1-u[:, 1]) if k == 'C' else u[:, 1]], 0, 1)*65535).astype(np.uint16), 'VEC2', 34962, True)
        else:
            at['COLOR_0'] = acc(np.round(np.c_[c, np.ones(len(c))].clip(0, 1)*255).astype(np.uint8), 'VEC4', 34962, True)
            if v7 and k=='D':at['TEXCOORD_0']=acc(np.round(np.clip(np.c_[u[:,0],1-u[:,1]],0,1)*65535).astype(np.uint16),'VEC2',34962,True)
        groups=X.get('styles',{}).get(k) if hd else None
        def prim(indices,mat):return {'attributes':at,'indices':acc(indices.astype(np.uint16 if len(p)<65535 else np.uint32).reshape(-1,1),'SCALAR',34963),'material':mat}
        if groups is not None:
            prs=[prim(t[groups==g],matids.get(k,{}).get(g,i)) for g in sorted(set(groups))]
        else:prs=[prim(t,i)]
        me={'name':nm[k],'primitives':prs}
        if k=='B':
            targets=[{'POSITION':acc(np.round(x/ec*32767).astype(np.int16),'VEC3',34962,True,True)} for x in m]
            for pr in prs:pr['targets']=targets
            me['weights']=[0]*len(MORPHS);me['extras']={'targetNames':MORPHS}
        meshes.append(me)
    J['meshes'] = meshes; N = []; ix = {n: i for i, n in enumerate(noms)}
    for n in noms:
        pa = par.get(n); d = {'name': n}; Rp = R0[pa] if pa in ix else np.eye(3); d['translation'] = (Rp.T@(P[n]-(P[pa] if pa in ix else 0))).round(6).tolist(); d['rotation'] = quat(Rp.T@R0[n]).round(6).tolist(); ch = [ix[k] for k in noms if par.get(k) == n]
        if ch: d['children'] = ch
        N.append(d)
    rac = len(N); N.append({'name': f['id'], 'children': [ix['Hips']]+[rac+1+i for i in range(len(ordre))]})
    for i, k in enumerate(ordre): N.append({'name': nm[k], 'mesh': i, 'skin': 0})
    N[rac]['extras'] = {'nom': f['nom'], 'espece': f['espece'], 'cartes': f.get('cartes', [])}
    if hd and 'source_carte' in f:N[rac]['extras'].update(sourceCartes=f['source_carte'],sourceNom=f.get('source_nom',f['nom']))
    J['nodes'] = N; J['skins'] = [{'joints': list(range(len(noms))), 'inverseBindMatrices': ibm, 'skeleton': ix['Hips']}]; J['scenes'] = [{'nodes': [rac]}]; J['scene'] = 0; A = []; temps = {}; va = bytearray(); iv = len(bv); bv.append(None)
    def an(a, ty, nz=False, mm=False):
        while len(va) % 4: va.append(0)
        d = {'bufferView': iv, 'byteOffset': len(va), 'componentType': CT[a.dtype.name], 'count': len(a), 'type': ty}
        if nz: d['normalized'] = True
        if mm: d['min'] = [float(a.min())]; d['max'] = [float(a.max())]
        va.extend(np.ascontiguousarray(a).tobytes()); ac.append(d); return len(ac)-1
    def tps(t):
        k = t.astype(np.float32).tobytes()
        if k not in temps: temps[k] = an(t.astype(np.float32).reshape(-1, 1), 'SCALAR', mm=True)
        return temps[k]
    for nom, d, os_, h, mo in clips:
        S, H = [], []
        def ajoute(t, a, nd, path): S.append({'input': tps(t), 'output': a}); H.append({'sampler': len(S)-1, 'target': {'node': nd, 'path': path}})
        for o, (t, q) in os_.items():
            if len(q) == 1 and abs(abs(np.dot(q[0], N[ix[o]]['rotation']))-1) < 2e-5: continue
            ajoute(t, an(np.round(q*32767).astype(np.int16), 'VEC4', True), ix[o], 'rotation')
        ajoute(h[0], an(h[1].astype(np.float32), 'VEC3'), ix['Hips'], 'translation')
        if mo is not None: ajoute(mo[0], an(mo[1].astype(np.float32).reshape(-1, 1), 'SCALAR'), rac+3, 'weights')
        A.append({'name': nom, 'samplers': S, 'channels': H})
    if hd and f.get('aliases_serie'):
        from copy import deepcopy
        aliases={'S_Tend':'Donne','S_Parle1':'Parle_Calme','S_Parle2':'Parle_Explique','S_Parle3':'Parle_Joyeux','S_Parle4':'Parle_Fort','Saluer':'Coucou','Hourra':'Crie_Hourra','Danser':'Danse_Pas','LeverLesBras':'Coucou_Deux_Mains','Applaudir':'Applaudit','DeuxPouces':'Pouce_Leve','PouceLeve':'Pouce_Leve','S_Ecoute':'Ecoute','S_Repos':'Repos','S_Marche':'Marche','S_Court':'Court','Coeur':'Amoureux','Non':'Non_Tete','Reflechir':'Reflechit','Surpris':'Surprise'}
        clips_names={a['name']:a for a in A}
        for alias,original in aliases.items():
            if alias not in clips_names and original in clips_names:
                clip=deepcopy(clips_names[original]);clip['name']=alias;A.append(clip)
    while len(bl) % 4: bl.append(0)
    bv[iv] = {'buffer': 0, 'byteOffset': len(bl), 'byteLength': len(va)}; bl.extend(va)
    J['animations'] = A; J['bufferViews'] = bv; J['accessors'] = ac; J['buffers'] = [{'byteLength': len(bl)}]; b = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); b += b' '*(-len(b) % 4)
    while len(bl) % 4: bl.append(0)
    open(chemin, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(b)+len(bl))+struct.pack('<I4s', len(b), b'JSON')+b+struct.pack('<I4s', len(bl), b'BIN\0')+bytes(bl)); return 28+len(b)+len(bl)

def quat(R):
    from scipy.spatial.transform import Rotation; return Rotation.from_matrix(R).as_quat()
