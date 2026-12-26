"""Fiches des personnages : 10 premières cartes « animaux » et « Végéfruités ». Une fiche = un personnage complet."""
import numpy as np
from corps import *
from personnage import tube, sphere, feuille, grille, normales, hexa, lin
H = hexa
def mel(a, b, t): return a*(1-t[:, None])+b*t[:, None]
def fibre(p, f=70, e=.16): return bruit(p*[f, f*e, f])*.6+bruit(p*[f*2.1, f*e*2, f*2.1]+5)*.4

# ---------- couleurs ----------
def pelage(base, clair, sombre=None, motif=None, oreille='e8a4a0', pied=None, main=None, zones=None, joue='e89a88'):
    b, c = H(base), H(clair); d = H(sombre) if sombre else b*.62
    def fab(f, P):
        x0, y0, z0, a, bb, cc = f['tete']; bx, by, bw = f['bouche']; g = f.get('ventre', (.135, .15, .12)); hy = P['Hips'][1]; ex, ey, re = f['yeux']
        def col(p, n, z):
            t = fibre(p); C = np.tile(b, (len(p), 1)); C = mel(C, d, .35*pas(.45, .9, bruit(p*6+3))); tr = np.isin(z, ['tronc', 'poil'])
            v = pas(1.0, .62, np.hypot(p[:, 0]/(g[0]*.95), (p[:, 1]-hy-.09)/.21))*pas(-.02, .04, p[:, 2])*np.isin(z, ['tronc']); C = mel(C, c, v)   # ventre clair
            tt = np.isin(z, ['tete', 'museau']); m = pas(1.15, .75, np.hypot(p[:, 0]/(bw*1.95), (p[:, 1]-by-bw*.25)/(bw*1.35)))*pas(0, .05, p[:, 2]-z0)*tt; C = mel(C, c, m)
            for s in (1, -1): C = mel(C, c, .38*tt*pas(re*1.55, re*1.15, np.hypot(p[:, 0]-s*ex, p[:, 1]-ey))*(p[:, 2] > z0)); C = mel(C, H(joue), .33*tt*pas(.055, .01, np.hypot((p[:, 0]-s*a*.68), p[:, 1]-by-.018))*(p[:, 2] > z0))
            if motif: C = motif(C, p, n, z, dict(f=f, P=P, d=d, c=c, b=b))
            q = z == 'oreille_in'; C[q] = H(oreille)
            for nom, k in (('main', main), ('patte', pied or 'c98a3c'), ('griffe', '2b2320')):
                if k: C[z == nom] = H(k)
            for nom, k in (zones or {}).items(): C[z == nom] = H(k)
            return np.clip(C*(.84+.30*t[:, None]), 0, 1), t*5.0
        return col
    return fab
def peau(base, sombre=None, motif=None, habit='c9b2ea', habit2='f1e8ff', botte='a58bd8', revers='efe6ff', joue='ff8d8d', bas=None, grain=0):
    b = H(base); d = H(sombre) if sombre else b*.72; bas = H(bas) if bas else b
    def fab(f, P):
        x0, y0, z0, *_ = f['tete']; bx, by, bw = f['bouche']; ex, ey, re = f['yeux']; T = max(k[1]+k[4] for k in f['fruit']); B = min(k[1]-k[4] for k in f['fruit'])
        def col(p, n, z):
            # Couleur macro organique et microrelief mat/cireux selon la surface.
            t = bruit(p*9)*.6+bruit(p*22+3)*.4; u = np.clip((p[:, 1]-y0-B)/(T-B), 0, 1)
            C = np.tile(b, (len(p), 1)); C = mel(C, d, .32*pas(.45, 0, u)+.16*pas(.45, .85, t))
            C = mel(C, np.ones(3), .075*pas(.55, 1, u)); h = (t-.5)*.24
            m = np.isin(z, ['fruit']); fr = pas(-.02, .10, p[:, 2]-z0)
            if motif: C, h = motif(C, h, p, n, z, dict(f=f, y0=y0, u=u))
            if f.get('cinema_v6'):
                from botanique import pigment
                C,h=pigment(C,h,p,n,z,f)
                if f.get('cinema_v7'):
                    from macrotexture import appliquer
                    C,h=appliquer(C,h,p,n,z,f)
            # Fin détail de peau sans bruit plastique uniforme et sans effacer les motifs botaniques.
            micro = bruit(p*145+13); fin = bruit(p*64+3)
            C *= (1.0+m*(.018*(micro-.5)+.035*(fin-.5)))[:, None]
            h += m*(.10*(micro-.5)+.08*(fin-.5))
            for side in (1, -1):
                # Blush doux localisé, dérivé de la couleur propre à chaque espèce.
                centre_x = side*(ex+.38*re); centre_y = by+.24*(ey-by)
                d2 = ((p[:, 0]-centre_x)/(.72*re))**2+((p[:, 1]-centre_y)/(.48*re))**2
                C = mel(C, H(joue), (.075 if f.get('cinema_v7') else .24)*m*fr*np.exp(-1.3*d2))
            # Le nez reste de la couleur du fruit ; l'éclairage révèle sa vraie forme.
            ny=by+.48*(ey-by); nose=np.exp(-((p[:,0]-bx)/(.32*re))**2-((p[:,1]-ny)/(.27*re))**2)
            C = mel(C, H(joue), (.02 if f.get('cinema_v7') else .09)*m*fr*nose)
            C[np.isin(z, ['poil', 'main'])] = mel(np.tile(b, (len(p), 1)), d, .25*t)[np.isin(z, ['poil', 'main'])]
            w = .5+.5*np.sign(np.sin(p[:, 1]*230)*0+1); q = z == 'habit'; C[q] = (mel(np.tile(H(habit), (len(p), 1)), H(habit2), pas(.5, .8, bruit(p*30))*.35))[q]; C[z == 'botte'] = H(botte); C[z == 'revers'] = H(revers); C[z == 'bas'] = H('fbf4ea')
            s = z == 'botte'; sem = s & (p[:, 1] < .012); C[sem] = H(botte)*.55
            textile=np.isin(z, ['habit','revers','bas']); leath=s|np.isin(z,['revers'])
            u0=p[:,0]*470+p[:,2]*390; v0=p[:,1]*560
            weave=(np.sin(u0)*np.sin(v0))*.5; h+=textile*.035*weave; C*= (1+textile*.035*weave)[:,None]
            leather=bruit(p*105+7)-.5; h+=leath*.025*leather
            # Deux lignes de couture claires le long de la jonction tige/semelle.
            seam=np.exp(-((p[:,1]-.017)/.0027)**2)*s
            C=mel(C,H(revers),.28*seam*(.72+.28*np.sin(p[:,0]*360)**2))
            if f.get('cinema_hd'):
                chemise=z=='chemise';ourlet=z=='ourlet';sole=z=='semelle'
                C[chemise]=H(f.get('chemise','e9d8b8'))*(.94+.08*t[chemise,None]);C[ourlet]=H(habit2)*.96;C[sole]=H(f.get('semelle','92623b'))*(.88+.12*t[sole,None])
                cloth=np.isin(z,['habit','chemise','revers','ourlet','bas']); leath=np.isin(z,['botte','semelle'])
                u1=p[:,0]*390+p[:,2]*420;v1=p[:,1]*460
                grain_t=(.5+.5*np.sin(u1+np.sin(v1)*.26))*(.5+.5*np.sin(v1+np.sin(u1)*.22));grain_l=bruit(p*180+11)
                h+=cloth*(grain_t-.5)*(.24 if f.get('cinema_v7') else .12)+leath*(grain_l-.5)*(.29 if f.get('cinema_v7') else .16)
                C*= (1+cloth*.026*(grain_t-.5)+leath*.035*(grain_l-.5))[:,None]
                # Couture du col, variation fibre par fibre, cuir plus clair à l'extrémité.
                C=mel(C,H(revers),.12*cloth*pas(.38,.66,np.sin(p[:,1]*234)**2)*pas(.90,1,bruit(p*66)))
            if f.get('cinema_v6'):
                # Pigments moins saturés de plastique, même nuance sur les membres.
                bot=f.get('botanique_surface');q=np.isin(z,['fruit','main','poil']);fac=.96 if f.get('cinema_v7') else {'tomate':.84,'racine':.86,'courge':.83,'fraise':.86}.get(bot,.95);C[q]*=fac
            return np.clip(C*(.97+.06*t[:, None]), 0, 1), h
        return col
    return fab

# ---------- détails posés sur le corps ----------
def feuilles(liste, c1='4f9a3a', c2='8ccf5a'):
    """liste : (x, y, z, direction, longueur, largeur, courbe[, onde]) dans le repère du sommet du fruit."""
    def g(x):
        f = x['f']; a, b = lin(H(c1)), lin(H(c2)); o = np.array([f['tete'][0], f['tete'][1], f['tete'][2]])+f.get('sommet', (0, .25, 0))
        for i, l in enumerate(liste):
            # Maillage plus fin pour les contours courbes et la nervure centrale.
            nu,nv=(40,21) if f.get('cinema_v7') else (22,13)
            p, n, t, v = feuille(o+np.array(l[:3]), l[3], (0, 1, 0.02), l[4], l[5], l[6], l[7] if len(l) > 7 else 0, nu=nu, nv=nv)
            U,Vv=np.meshgrid(np.linspace(0,1,nu),np.linspace(-1,1,nv),indexing='ij')
            u,vv=U.ravel(),Vv.ravel(); u=np.tile(u,2); vv=np.tile(vv,2)
            base=a*(1-.18*(i%3))+b*.18*(i%3)
            # Pigmentation de feuille, nervures obliques ramifiées puis veinule centrale.
            decol=.12*pas(.55,1,u)+.10*pas(.75,1,np.abs(vv))
            C=mel(np.tile(base,(len(p),1)),b,decol)
            sidevein=np.exp(-((np.sin(np.pi*(u*5.7-np.abs(vv)*.46)))/.20)**2)*pas(.08,.2,u)*pas(.98,.75,u)*pas(.04,.18,np.abs(vv))
            mid=np.exp(-(vv/.105)**2)*pas(1,.80,u)
            C=mel(C,b,.19*sidevein+.30*mid); C*=np.where(np.arange(len(p))<len(p)//2,1.05,.86)[:,None]
            if f.get('cinema_v6'):
                # Contours légèrement dentelés, variation chlorophyllienne, dos moins saturé.
                m=(bruit(p*32+17)-.5);micro=(bruit(p*120+4)-.5);C*= (1+.20*m+.07*micro)[:,None]
                edge=pas(.48,1,np.abs(vv))*pas(.04,.18,u)*pas(.99,.88,u);d=p-o;dir_=norme(l[3]);side_=norme(np.cross(dir_,[0,1,.02]));
                if np.linalg.norm(side_)>.6:p+=side_[None,:]*((np.sign(vv)*edge*(.0017*np.sin(u*48+i)+.0011*np.sin(u*81+i*.6)))[:,None])
                C=mel(C,a*.67,edge*.14);C=mel(C,b*.83,.13*mid+.09*sidevein);C*=.72
            if f.get('cinema_v7'):
                # Fermeture des bords entre les deux faces, normales recalculées
                # après modelage asymétrique de la feuille (pas de bord papier ouvert).
                K=nu*nv;top=t[:len(t)//2];old=n[:K].copy();nt=normales(p[:K],top);nt=np.where((nt*old).sum(1)[:,None]<0,-nt,nt);n=np.vstack([nt,-nt]);side=[]
                for col in (0,nv-1):
                    for row in range(nu-1):
                        a0=row*nv+col;b0=(row+1)*nv+col;side.extend([(a0,b0,a0+K),(b0,b0+K,a0+K)] if col==0 else [(a0,a0+K,b0),(b0,a0+K,b0+K)])
                t=np.vstack([t,np.array(side,int)])
            x['D'].plus(p, n, t, C.clip(0,1), 'Head',mat='feuille',uv=np.c_[(vv+1)*.5,u] if f.get('cinema_v7') else None)
            if f.get('cinema_hd'):
                # Nervure centrale et embranchements suivent exactement le maillage bombé.
                Q=p[:nu*nv].reshape(nu,nv,3);N=n[:nu*nv].reshape(nu,nv,3);mid=nv//2
                line=Q[1:-1,mid]+N[1:-1,mid]*.0011
                pp,nn,tt=tube(line,np.linspace(max(.0007,l[5]*.018),.00035,len(line)),7)
                x['D'].plus(pp,nn,tt,(a*.38+b*.62).clip(0,1),'Head',mat='feuille')
                for row in (np.linspace(5,nu-6,7,dtype=int) if f.get('cinema_v7') else (4,8,12,16)):
                    for side in (-1,1):
                        cols=np.arange(mid,mid+side*(mid-1),side); rows=np.clip(row+np.arange(len(cols))//2,0,nu-2)
                        q=Q[rows,cols]+N[rows,cols]*.0006
                        pp,nn,tt=tube(q,np.linspace(.00062,.00022,len(q)),5)
                        x['D'].plus(pp,nn,tt,(a*.68+b*.32).clip(0,1),'Head',mat='feuille')
    return g
def fanes_carotte(liste, c1='427d2c', c2='95c15c'):
    """Feuilles composées de carotte, avec rachis courbe et folioles en paires.
    Les ailes ont des lobes et une nervure, et restent liées à Head."""
    def g(x):
        o=np.array(x['f']['tete'][:3])+x['f'].get('sommet',(0,.20,0)); a,b=lin(H(c1)),lin(H(c2));v6=x['f'].get('cinema_v6',False);a=a*(.78 if v6 else 1);b=b*(.68 if v6 else 1)
        for i,k in enumerate(liste):
            base=o+np.array(k[:3]); d=norme(k[3]); length=k[4]*(1.18 if v6 else 1); width=k[5]*(1.03 if v6 else 1); curve=k[6]+(.20+.10*np.sin(i*2.7) if v6 else 0)
            right=norme(np.cross(d,[0,.08,1.]))
            if np.linalg.norm(right)<.8:right=norme(np.cross(d,[1,0,0]))
            normal=norme(np.cross(right,d)); ts=np.linspace(0,1,16)
            stalk=base+ts[:,None]*length*d-curve*length*ts[:,None]**2*np.array([0,1,0])
            p,n,t=tube(stalk,np.linspace(.0044,.0011,len(ts)),7)
            x['D'].plus(p,n,t,a*.96,'Head')
            for j,u in enumerate((.19,.32,.45,.58,.71,.83,.92) if v6 else (.22,.39,.56,.73,.87)):
                c=base+u*length*d-curve*length*u*u*np.array([0,1,0]); l=width*(.72+.35*np.sin(np.pi*u))*(1-.46*u)
                for side in (-1,1):
                    dr=norme(right*side*(.8+.12*np.sin(j))+d*(.66-.18*u));
                    # Une foliole principale allongée et deux lobes, comme de vraies fanes.
                    for frac,sz,turn in (((0,.78,0),(.22,.58,-.52),(.47,.42,.46)) if v6 else ((0,1,0),(.22,.62,-.42))):
                        leafbase=c+dr*l*frac; direction=norme(dr+d*turn)
                        p,n,t,v=feuille(leafbase,direction,normal,l*sz,l*.34*sz,.23,.045,10,5,.65)
                        C=mel(np.tile(a,(len(p),1)),b,.22+.22*np.clip(v,.0,1));
                        if v6:C*= (1+.15*(bruit(p*65+i*3)-.5))[:,None]
                        UV=None
                        if x['f'].get('cinema_v7'):
                            U,Vv=np.meshgrid(np.linspace(0,1,10),np.linspace(0,1,5),indexing='ij');UV=np.tile(np.c_[Vv.ravel(),U.ravel()],(2,1))
                        x['D'].plus(p,n,t,C.clip(0,1),'Head',mat='feuille',uv=UV)
            p,n,t,v=feuille(stalk[-3],d,normal,length*.17,width*.27,.15,.035,14,7,.65)
            UV=None
            if x['f'].get('cinema_v7'):
                U,Vv=np.meshgrid(np.linspace(0,1,14),np.linspace(0,1,7),indexing='ij');UV=np.tile(np.c_[Vv.ravel(),U.ravel()],(2,1))
            x['D'].plus(p,n,t,(a*.75+b*.25)*v[:,None],'Head',mat='feuille',uv=UV)
    return g

def couronne(n, L, W, courbe=.9, mont=.5, r=.02, c1='4f9a3a', c2='8ccf5a', dec=0, onde=0): return feuilles([(r*np.sin(a), 0, r*np.cos(a), (np.sin(a), mont+.25*np.sin(i*2.3), np.cos(a)), L*(.85+.3*np.sin(i*1.7)**2), W, courbe, onde) for i, a in enumerate(np.linspace(0, 2*np.pi, n, False)+dec)], c1, c2)
def tige(pts, r0, r1, c='7a5230', os='Head'):
    def g(x):
        f = x['f']; o = np.array(f['tete'][:3])+f.get('sommet', (0, .25, 0)); P = np.array(pts, float); u = np.linspace(0, len(P)-1, 22); Q = np.stack([np.interp(u, range(len(P)), P[:, i]) for i in range(3)], -1)
        from scipy.ndimage import gaussian_filter1d; Q = gaussian_filter1d(Q, 2.2, axis=0, mode='nearest')
        if f.get('cinema_v7'):
            from personnage import tube_transport
            p,n,t=tube_transport(o+Q,np.linspace(r0,r1,22),14)
        else:p,n,t=tube(o+Q,np.linspace(r0,r1,22),10)
        if f.get('cinema_v6'):
            col=lin(H(c))*(.76+.18*bruit(p*[95,12,95]+4)+.065*np.cos(np.arange(len(p))*2.1))[:,None];x['D'].plus(p,n,t,col.clip(0,1),os,mat='feuille')
        else:x['D'].plus(p, n, t, lin(H(c))*(1+.2*np.sin(np.arange(len(p))*2.1))[:, None], os)
        p, n, t = sphere(o+Q[-1], r1*1.05, 10, 8);x['D'].plus(p,n,t,lin(H(c))*(.92 if f.get('cinema_v6') else 1.15),os,mat='feuille' if f.get('cinema_v6') else 'detail')
    return g
def fleurs(liste, os='Head', c='fff6fb', coeur='f5c542', repere=True):
    def g(x):
        f = x['f']; o = np.array(f['tete'][:3])+f.get('sommet', (0, .25, 0)) if repere else np.zeros(3)
        for k in liste:
            q = o+np.array(k[:3]); d = norme(np.array(k[3])); r = k[4]; cc = lin(H(k[5] if len(k) > 5 else c)); u = norme(np.cross(d, [0.1, .3, .9])); w = np.cross(d, u); T = k[6] if len(k) > 6 else os
            for a in np.linspace(0, 2*np.pi, 5, False): e = u*np.cos(a)+w*np.sin(a); p, n, t, v = feuille(q, e+d*.25, d, r, r*.95, .25, 0, 6, 5, .75); x['D'].plus(p, n, t, (cc*np.minimum(v, 1.02)[:, None]).clip(0, 1), T)
            p, n, t = sphere(q+d*r*.12, r*.26, 10, 8); x['D'].plus(p, n, t, lin(H(coeur)), T)
    return g
def robe(c='c9b2ea', c2='f3eaff', y=.310, L=.125, r=.066, R=.135, n=9, forme='jupe', os='Hips'):
    def g(x):
        a = np.linspace(0, 2*np.pi, 91); v = np.linspace(0, 1, 9); A, Vv = np.meshgrid(a, v, indexing='ij'); on = np.cos(A*n); rr = r+(R-r)*Vv**.75*(1+.075*on*Vv); yy = y-L*Vv*(1+(.20*np.abs(np.cos(A*n/2)) if forme == 'petale' else .04*on)*Vv)
        p = np.stack([np.sin(A)*rr, yy, np.cos(A)*rr*.94], -1).reshape(-1, 3); t = grille(91, 9); nn = normales(p, t)
        if (nn*(p*[1, 0, 1])).sum() < 0: t = t[:, ::-1]; nn = -nn
        k = np.clip(.85+.13*(on.ravel()+1)/2+.09*Vv.ravel(), 0, 1.08); bord = (Vv.ravel() > .86); C = np.where(bord[:, None], lin(H(c2)), lin(H(c)))*k[:, None]; fibre=.016*np.sin(A.ravel()*80)*np.sin(Vv.ravel()*95); C*= (1+fibre)[:,None]; N = x['noms']; m = len(p)
        g_ = (np.abs(p[:, 0])/(R)*.5)*Vv.ravel(); j = np.zeros((m, 4), int); w = np.zeros((m, 4)); j[:, 0] = N.index('Hips'); j[:, 1] = N.index('LeftUpLeg'); j[:, 2] = N.index('RightUpLeg'); av = .42*Vv.ravel()*pas(-.6, .8, p[:, 2]/R); w[:, 1] = av*pas(-.3, .7, p[:, 0]/R); w[:, 2] = av*pas(-.3, .7, -p[:, 0]/R); w[:, 0] = 1-w[:, 1]-w[:, 2]
        if forme=='petale':
            lower=p*np.array([.94,1,.94])+[0,-.021,0]; lower_c=(C*.60+lin(H(c2))*.40).clip(0,1)
            x['D'].plus(lower,nn,t,lower_c,j=j,w=w,mat='tissu'); x['D'].plus(lower-nn*.0018,-nn,t[:,::-1],lower_c*.72,j=j,w=w,mat='tissu')
        x['D'].plus(p, nn, t, C.clip(0, 1), j=j, w=w,mat='tissu'); x['D'].plus(p-nn*.002, -nn, t[:, ::-1], (C*.6).clip(0, 1), j=j, w=w,mat='tissu')
        if forme=='petale':
            if x['f'].get('cinema_hd'):
                for i,ang in enumerate(np.linspace(0,2*np.pi,n,False)):
                    direction=np.array([np.sin(ang)*.57,-1,np.cos(ang)*.57]);base=np.array([np.sin(ang)*r,y+.008,np.cos(ang)*r*.94]);normal=np.array([np.sin(ang),.05,np.cos(ang)])
                    pp,nn,tt,vv=feuille(base,direction,normal,L*.92,2*np.pi*R/n*.85,-.12,.025,18,11,.72)
                    x['D'].plus(pp,nn,tt,(lin(H(c))*(.82+.24*vv[:,None])).clip(0,1),'Hips',mat='tissu')
            edge=np.arange(8,len(p),9); P0=p[edge]; pn,n0,t0=tube(P0,.0020,6)
            x['D'].plus(pn,n0,t0,lin(H(c2))*.80,j=np.repeat(j[edge],6,0),w=np.repeat(w[edge],6,0),mat='tissu')
            zz,_=x['face'](0,y+.055)
            if zz is not None:fleurs([(0,y+.055,zz+.006,(0,.22,1),.025,c2,'Spine1')],repere=False)(x)
    g.tenue = 1
    return g
def anneau(y, r, rp, c, os, z=1., n=0):
    def g(x):
        a = np.linspace(0, 2*np.pi, 41); P = np.stack([np.sin(a)*r, y+n*np.cos(a), np.cos(a)*r*z], -1); p, m, t = tube(P, rp, 8); x['D'].plus(p, m, t, lin(H(c)), os)
    g.tenue = 1
    return g
def foulard(c, y=.565, r=.082):
    def g(x):
        for k, (dy, rr, rp) in enumerate(((0, r, .021), (.018, r*.93, .019), (-.016, r*1.06, .017))): anneau(y+dy, rr, rp, c, 'Neck' if k == 1 else 'Spine2', .95, -.012)(x)
        for s, L in ((.35, .12), (-.15, .10)): p, n, t, v = feuille((.0, y-.012, r*1.02+.026), (s, -1, .30), (0, .3, 1), L, .07, .05, 0, 10, 7, .8); x['D'].plus(p, n, t, (lin(H(c))*v[:, None]).clip(0, 1), 'Spine2')
    g.tenue = 1
    return g
def cape(c='4f7a45', y=.42, L=.13, r=.055, R=.13, n=7, os='Spine2', ouvert=.55, broche='f2c14e'):
    def g(x):
        a = np.linspace(ouvert, 2*np.pi-ouvert, 71); v = np.linspace(0, 1, 9); A, Vv = np.meshgrid(a, v, indexing='ij'); on = np.cos(A*n); rr = r+(R-r)*Vv**.7*(1+.05*on*Vv); p = np.stack([np.sin(A)*rr, y-L*Vv*(1+.10*np.abs(np.cos(A*n/2))*Vv), np.cos(A)*rr], -1).reshape(-1, 3); t = grille(71, 9); nn = normales(p, t)
        if (nn*(p*[1, 0, 1])).sum() < 0: t = t[:, ::-1]; nn = -nn
        C = lin(H(c))*(.8+.25*(on.ravel()+1)/2)[:, None]; x['D'].plus(p, nn, t, C.clip(0, 1), os); x['D'].plus(p-nn*.002, -nn, t[:, ::-1], C*.6, os)
        if broche: p, m, t = sphere((0, y-.004, r*1.10), (.014, .014, .007), 14, 10); x['B'].plus(p, m, t, lin(H(broche)), os)
    g.tenue = 1
    return g
def salopette_vege(c='5d8066', coutures='d6bd90'):
    """Bretelles et poche réelle en relief, redessinées sur la surface du torse."""
    def g(x):
        def suivre(pts,d=.004):
            q=[]
            for xx,yy in pts:
                zz,_=x['face'](xx,yy)
                if zz is not None:q.append([xx,yy,zz+d])
            return np.array(q)
        for side in (-1,1):
            q=suivre([(side*(.028+.014*t),.350+.075*t) for t in np.linspace(0,1,12)])
            if len(q)>3:
                if x['f'].get('cinema_v6'):
                    U=np.stack([q+[d,0,.0015*(1-(d/.008)**2)] for d in np.linspace(-.008,.008,7)],1).reshape(-1,3);tt=grille(len(q),7);nn=normales(U,tt)
                    if nn[:,2].mean()<0:tt=tt[:,::-1];nn=-nn
                    cv=lin(H(c))*(.91+.14*bruit(U*95+4))[:,None];x['D'].plus(U,nn,tt,cv,'Spine2',mat='tissu');x['D'].plus(U-nn*.001,-nn,tt[:,::-1],cv*.75,'Spine2',mat='tissu')
                    for d in (-.006,.006):
                        pp,nn,tt=tube(q+[d,0,.003],.0011,6);x['D'].plus(pp,nn,tt,lin(H(coutures))*.76,'Spine2',mat='tissu')
                else:p,n,t=tube(q,.007,8);x['D'].plus(p,n,t,lin(H(c)), 'Spine2')
                p,n,t=sphere(q[2]+[0,0,.006],(.008,.008,.004),14,10);x['B'].plus(p,n,t,lin(H('c9a14e')),'Spine2')
        q=suivre([(-.027,.357),(-.027,.316),(-.016,.303),(0,.298),(.016,.303),(.027,.316),(.027,.357),(-.027,.357)],.0018)
        if len(q)>3:
            p,n,t=tube(q,.00175,6);x['D'].plus(p,n,t,lin(H(coutures))*.78,'Spine1',mat='tissu' if x['f'].get('cinema_v6') else 'detail')
            if x['f'].get('cinema_v6'):
                P=[]
                for a in np.linspace(-.025,.025,19):
                    for v in np.linspace(0,1,15):
                        y=.351-v*(.049-.008*(a/.025)**2);z,_=x['face'](a,y);P.append((a,y,(z if z is not None else .055)+.003+.004*np.sin(np.pi*v)*np.cos(a/.026)))
                P=np.array(P);t=grille(19,15);nn=normales(P,t)
                if nn[:,2].mean()<0:t=t[:,::-1];nn=-nn
                cv=lin(H(c))*(.83+.19*bruit(P*100+11))[:,None];x['D'].plus(P,nn,t,cv,'Spine1',mat='tissu')
    g.tenue=1
    return g

def boule(c, r, k, os, brillant=True, abs_=True):
    def g(x): p, n, t = sphere(np.array(c, float), r, 18, 12); x['B' if brillant else 'D'].plus(p, n, t, lin(H(k)), os)
    return g
def contour(x, y, z0, e=.006, n=40, a0=0., a1=2*np.pi):
    a = np.linspace(a0, a1, n); d = np.stack([np.sin(a), 0*a, np.cos(a)], -1); lo, hi = np.zeros(n), np.full(n, .5)
    for _ in range(18): m = (lo+hi)/2; k = champ(x['V'], np.array([0, y, z0])+d*m[:, None]) < e; lo = np.where(k, m, lo); hi = np.where(k, hi, m)
    return np.array([0, y, z0])+d*lo[:, None]
def lunettes(c='7a4a2a', verre='625b85'):
    def g(x):
        f = x['f']; y = f['yeux'][1]+f['yeux'][2]*1.95; r = .044; F = x['face']; a = np.linspace(0, 2*np.pi, 25)
        if f.get('cinema_v6'):
            y=f['yeux'][1]+f['yeux'][2]*2.05;r=.044;a=np.linspace(0,2*np.pi,65);centres=[]
            for side in (-1,1):
                z,_=F(side*.062,y);q=np.array([side*.062,y,(z if z is not None else f['tete'][5]*.65)+.012]);R=ry(side*.25)@rx(-.34);centres.append(q)
                ring=np.stack([np.cos(a)*r,np.sin(a)*r,0*a],-1)@R.T+q
                pp,nn,tt=tube(ring,.0082,12);cv=lin(H('ae8449'))*(.84+.16*bruit(pp*120+4))[:,None];x['D'].plus(pp,nn,tt,cv,'Head',mat='laiton')
                for rr,depth,cc in ((.93,.004,'d5b06a'),(1.05,-.004,'85633c')):
                    pp,nn,tt=tube(q+(ring-q)*rr+[0,0,depth],.0018,9);x['D'].plus(pp,nn,tt,lin(H(cc)),'Head',mat='laiton')
                pp,nn,tt=sphere(q+(R@[0,0,.005]),(r*.86,r*.86,.008),44,22,R);cv=mel(np.tile(lin(H('322d25')),(len(pp),1)),lin(H('8d8269')),.72*pas(y-r,y+r,pp[:,1]));x['D'].plus(pp,nn,tt,cv,'Head',mat='verre_fume')
            cp=np.array(centres);pp,nn,tt=tube(np.vstack([cp[0]+[r*.82,0,0],(cp[0]+cp[1])/2+[0,.005,.006],cp[1]-[r*.82,0,0]]),.0042,9);x['D'].plus(pp,nn,tt,lin(H(c)),'Head',mat='cuir')
            for yoff in (-.009,.009):
                P=contour(x,y+yoff,f['tete'][2],.004,75,.48,2*np.pi-.48);pp,nn,tt=tube(P,.0022,7);x['D'].plus(pp,nn,tt,lin(H('956d43')),'Head',mat='cuir')
            P=contour(x,y,f['tete'][2],.0035,75,.48,2*np.pi-.48);U=np.stack([P+[0,d,0] for d in np.linspace(-.009,.009,5)],1).reshape(-1,3);tt=grille(75,5);nn=normales(U,tt);x['D'].plus(U,nn,tt,lin(H(c)),'Head',mat='cuir');x['D'].plus(U,-nn,tt[:,::-1],lin(H(c))*.8,'Head',mat='cuir')
            return
        for s in (1, -1):
            z, _ = F(s*.062, y); q = np.array([s*.062, y, z+.012]); R = ry(s*.28)@rx(-.42); P = np.stack([np.cos(a)*r, np.sin(a)*r, 0*a], -1)@R.T+q; p, n, t = tube(P, .011, 8); x['B'].plus(p, n, t, lin(H('c9973f')), 'Head'); p, n, t = sphere(q, (r*.91, r*.91, .012), 30, 18, R); x['B'].plus(p, n, t, lin(H(verre))*(.74+.26*pas(y-r,y+r,p[:,1]))[:,None], 'Head')
            pp,nn,tt=tube(q+(P-q)*.84+[0,0,.003],.0025,8); x['B'].plus(pp,nn,tt,lin(H('d8ac62')),'Head')
        Q = contour(x, y, f['tete'][2], .008, 40, .55, 2*np.pi-.55)
        p, n, t = tube(Q, .012, 8); x['D'].plus(p, n, t, lin(H(c)), 'Head')
    g.tenue = 1
    return g
def piquants(c1='6a4a34', c2='e6cfa8', n=520, L=.062):
    def g(x):
        f, pos, nr = x['f'], x['pos'], x['nr']; r = np.random.default_rng(5); z = zone(x['V'], pos); zt = f['tete'][2]; k = np.where((z == 'dos') | ((z == 'tete') & (pos[:, 2] < zt+.035) & (pos[:, 1] > f['tete'][1]-.06)) | ((z == 'tronc') & (pos[:, 2] < -.035)))[0]; k = r.choice(k, n)
        a, b = lin(H(c1)), lin(H(c2))
        for i in k: d = norme(nr[i]+[0, -.10, -.55]+r.normal(0, .12, 3)); l = L*(.75+.5*r.random()); P = pos[i]-nr[i]*.006+d*l*np.linspace(0, 1, 5)[:, None]; p, m, t = tube(P, [.0056, .0052, .0040, .0024, .0004], 5); v = np.repeat([0, .1, .45, 1, .7], 5)[:, None]; x['D'].plus(p, m, t, a*(1-v)+b*v, j=np.repeat(x['j'][i:i+1], len(p), 0), w=np.repeat(x['w'][i:i+1], len(p), 0))
    return g

# ---------- oreilles et queues ----------
def oreilles(genre, x=.105, y=.90, h=.09, l=.045, z=-.01):
    def v(P):
        r = []
        for c, s in (('Left', 1), ('Right', -1)):
            a = np.array([s*x, y, z])
            if genre == 'ronde': r += [Vol('e', a+[0, h*.5, 0], (l, h*.62, .016), c+'Ear1', .02, 'oreille', rot=rz(-s*.35)@ry(s*.25)), Vol('e', a+[s*.002, h*.5, .011], (l*.74, h*.46, .009), c+'Ear1', .003, 'oreille_in', rot=rz(-s*.35)@ry(s*.25))]
            elif genre == 'longue':
                b = np.array([s*(x+l*1.1), y+h, z-.02]); m = (a+b)/2; w = norme(b-a); R = np.stack([norme(np.cross(w, [0, 0, 1])), w, [0, 0, 1]], 1); r += [Vol('e', (a+m)/2+[0, .01, 0], (l*.86, h*.40, .020), c+'Ear1', .03, 'oreille', rot=R), Vol('e', m+[0, h*.12, 0], (l, h*.52, .018), c+'Ear2', .03, 'oreille', rot=R), Vol('e', m+[0, h*.08, .013], (l*.60, h*.46, .010), c+'Ear2', .003, 'oreille_in', rot=R)]
            elif genre == 'aigrette': b = a+np.array([s*h*.55, h*.95, -.01]); r.append(Vol('c', a+[-s*.02, -.03, .01], b, c+'Ear1', .035, 'aigrette', l, l*.12))
            else: b = a+np.array([s*h*.22, h, -.004]); r += [Vol('c', a+[-s*l*.12, -.012, 0], b, c+'Ear1', .025, 'oreille', l, l*.16), Vol('c', a+[-s*l*.05, .006, l*.72], b+[0, -h*.18, l*.10], c+'Ear1', .006, 'oreille_in', l*.55, l*.12)]
        return r
    return v
def queue(pts, r0, r1, k=.02, z='queue'):
    P_ = np.array(pts, float)
    def v(P):
        r = []; n = len(P_)
        for i in range(n-1): u, w = i/(n-1), (i+1)/(n-1); f = lambda t: np.interp(t, np.linspace(0, 1, len(r0)), r0) if np.ndim(r0) else r0+(r1-r0)*t; r.append(Vol('c', P_[i], P_[i+1], f'Tail{min(3, 1+int(u*3))}', k if i else .03, z, f(u), f(w)))
        return r
    return v
def ensemble(*a): return lambda P: [v for g in a for v in g(P)]
def courbe(pts, n=9):
    P = np.array(pts, float); u = np.linspace(0, len(P)-1, 60); from scipy.interpolate import CubicSpline; Q = CubicSpline(range(len(P)), P)(u); return Q[np.linspace(0, 59, n).astype(int)]
def tiers(Q): return tuple(tuple(Q[int(i*(len(Q)-1)/3)]) for i in range(3))

# ---------- motifs ----------
def m_queue_claire(C, p, n, z, k): q = z == 'queue'; t = pas(.3, .75, bruit(p*14)); C[q] = mel(C, k['c'], .22*t)[q]; return C
def m_castor(C, p, n, z, k):
    q = z == 'queue'; e = np.abs(np.sin(p[:, 0]*120+p[:, 1]*120))*np.abs(np.sin(p[:, 0]*120-p[:, 1]*120)); C[q] = (H('5a3b28')*(.75+.5*e[:, None]))[q]; return C
def salopette(c='3f5f86', haut=.50, bretelles=True):
    def m(C, p, n, z, k):
        t = np.isin(z, ['tronc', 'poil']) & (p[:, 1] < .5); v = (z == 'tronc') & ((p[:, 1] < .375) | ((p[:, 1] < haut) & (np.abs(p[:, 0]) < .075) & (p[:, 2] > 0)) | (bretelles & (p[:, 1] >= .375) & (np.abs(np.abs(p[:, 0])-.072) < .016))) | ((z == 'jambe')); j = H(c)*(.85+.25*bruit(p*120))[:, None]; C[v] = j[v]
        poche = v & (np.abs(p[:, 0]) < .042) & (np.abs(p[:, 1]-.435) < .030) & (p[:, 2] > 0); b = poche & ((np.abs(p[:, 0]) > .037) | (np.abs(p[:, 1]-.435) > .025)); C[b] = H('e8c88a'); return C
    return m
def m_chat(C, p, n, z, k):
    r = np.sin(p[:, 1]*95+np.abs(p[:, 0])*28+bruit(p*12)*4); corps_ = ~np.isin(z, ['museau', 'main', 'patte', 'oreille_in']) & ((p[:, 2] < .06) | (z == 'poil') | (z == 'queue')); C[corps_] = mel(C, H('4c4a56'), .75*pas(.25, .75, r))[corps_]
    f = k['f']; t = (z == 'tete') & (p[:, 1] > f['yeux'][1]+.03); C[t] = mel(C, H('4c4a56'), .75*pas(.2, .7, np.cos(p[:, 0]*150)))[t]; q = np.isin(z, ['main', 'pied']); C[q] = H('f2ece4'); return C
def m_raton(C, p, n, z, k):
    f = k['f']; ex, ey, re = f['yeux']; t = np.isin(z, ['tete', 'museau']) & (p[:, 2] > f['tete'][2]-.02)
    for s in (1, -1): d = np.hypot((p[:, 0]-s*(ex+.018))/1.55, p[:, 1]-ey+.006-(np.abs(p[:, 0])-ex)*-.35); C = mel(C, H('f3eee6'), t*pas(.090, .074, d)); C = mel(C, H('2f2b30'), t*pas(.064, .056, d))
    C = mel(C, H('3a353a'), .8*t*pas(.020, .010, np.abs(p[:, 0]))*pas(ey-.02, ey+.02, p[:, 1])); q = z == 'queue'; u = np.hypot(p[:, 0]-0, p[:, 2]+.1)+p[:, 1]*.55; C[q] = mel(np.tile(H('a8a3a6'), (len(p), 1)), H('2f2b30'), pas(-.1, .25, np.sin(u*78)))[q]; g = np.isin(z, ['main', 'pied']); C[g] = H('2f2b30'); return C
def m_hibou(masque, bord, raies):
    def m(C, p, n, z, k):
        f = k['f']; ex, ey, re = f['yeux']; t = np.isin(z, ['tete']) & (p[:, 2] > f['tete'][2]); d = np.minimum(np.hypot(p[:, 0]-ex*1.02, p[:, 1]-ey+.012), np.hypot(p[:, 0]+ex*1.02, p[:, 1]-ey+.012)); r = .5+.5*np.sin(d*330); C = mel(C, H(masque), t*pas(.108, .092, d)); C = mel(C, H(bord), .35*t*pas(.092, .03, d)*r); C = mel(C, H(bord), .9*t*np.exp(-((d-.100)/.007)**2)); C = mel(C, H(bord), .6*t*pas(.02, .006, np.abs(p[:, 0]))*(p[:, 1] > ey))
        v = np.isin(z, ['tronc']) & (p[:, 2] > 0); s = pas(.55, .75, np.sin(p[:, 0]*150)*.5+.5)*pas(.35, .7, bruit(p*[40, 14, 40])); C = mel(C, H(raies), .75*v*s); a = z == 'aile'; e = .5+.5*np.sin(p[:, 1]*120+bruit(p*20)*3); C[a] = mel(mel(np.tile(k['b'], (len(p), 1)), H(raies), .75*pas(.4, .8, e)), k['c'], .55*pas(.86, .97, e))[a]; return C
    return m
def m_taupe(C, p, n, z, k): return C
def m_souris(C, p, n, z, k): v = (z == 'tronc') & (np.abs(p[:, 0]) < .115) & (p[:, 1] > .33) & ((np.abs(p[:, 0]) > .040+.10*np.maximum(0, .45-p[:, 1])) | (p[:, 2] < 0)); C[v] = (H('6d7344')*(.8+.35*bruit(p*110))[:, None])[v]; return C
def m_fraise(C, h, p, n, z, k):
    if k['f'].get('cinema_hd'):
        from cinema_vege import texture_akenes
        a=texture_akenes(C,h,p,z,k['f'])
        if a is not None:return a
    # Akènes ovoïdes légèrement irréguliers, chacun dans une petite fossette.
    q = z == 'fruit'; o = np.array(k['f']['tete'][:3]); d = p-o
    th = np.arctan2(d[:,0],d[:,2]); radius=np.maximum(np.hypot(d[:,0],d[:,2]),.028)
    row=np.round(d[:,1]/.033); col=np.round(th*radius/.036+.5*(row%2))-.5*(row%2)
    jitter_x=.0024*np.sin(row*7.7+col*5.3); jitter_y=.0026*np.sin(col*4.9+row*2.9)
    tx=th*radius-col*.036-jitter_x; ty=d[:,1]-row*.033-jitter_y
    g=np.sqrt((tx/.65)**2+ty**2); pit=np.exp(-(g/.0085)**2)*q
    seed=pas(.0050,.0034,g)*q; rim=np.exp(-((g-.0074)/.0020)**2)*q
    C*= (1-.27*pit)[:,None]; C=mel(C,H('f7b466'),.12*rim); C=mel(C,H('edc45b'),.97*seed)
    return C,h-1.10*pit+.65*seed+.095*rim

def m_lisse(e=.3):
    def m(C, h, p, n, z, k):
        q=z=='fruit'; micro=bruit(p*85); large=bruit(p*22)
        return mel(C, np.ones(3), q*e*(.09*pas(.55,.9,large)+.07*pas(.72,.93,micro))), h+q*(micro-.5)*.055
    return m

def m_citron(C, h, p, n, z, k):
    q=z=='fruit'; b=bruit(p*112); fine=bruit(p*215+3)
    pore=pas(.64,.86,b)*q
    C=mel(C,H('d9a400'),.11*pore); C*= (1+q*.016*(fine-.5))[:,None]
    return C,h-.42*pore+.08*q*(fine-.5)

def m_carotte(C, h, p, n, z, k):
    q=z=='fruit'; a=np.arctan2(p[:,0],p[:,2]); waves=p[:,1]*133+np.sin(a*3)*1.2+bruit(p*[8,16,8])*.8
    groove=pas(.86,.99,.5+.5*np.sin(waves))*pas(.37,.69,bruit(p*[9,34,9]))*q
    fibre=(bruit(p*[155,16,155])-.5)*q
    C=mel(C,H('b95119'),.32*groove); C*= (1+.025*fibre)[:,None]
    return C,h-.20*groove+.07*fibre

def m_pomme(C, h, p, n, z, k):
    q=z=='fruit'; s=pas(.60,.85,bruit(np.c_[np.arctan2(p[:,0],p[:,2])*14,p[:,1]*7,0*p[:,0]]))
    C=mel(C,H('f3b04a'),.22*q*s*pas(.35,.9,k['u'])); lent=pas(.81,.94,bruit(p*112))*q
    return mel(C,H('fbe3b0'),.26*lent),h-.075*lent
def m_poire(C, h, p, n, z, k): q = z == 'fruit'; return mel(C, H('8a7a2a'), .45*q*pas(.76, .84, bruit(p*95))), h
def m_chataigne(C, h, p, n, z, k): q = z == 'fruit'; a = np.arctan2(p[:, 0], p[:, 2]); s = bruit(np.c_[a*16, p[:, 1]*3, 0*a]); C = mel(C, H('5a2a14'), .4*q*pas(.5, .8, s)); return mel(C, H('d9b48a'), q*.85*pas(.93, .985, k['u'])), h+q*s
def m_myrtille(C, h, p, n, z, k): q = z == 'fruit'; return mel(C, H('a9b8ee'), .34*q*pas(.45, .85, bruit(p*7)*.6+bruit(p*18)*.4)), h
def m_cerise(C, h, p, n, z, k): return C, h

IRIS = dict(brun=('5a3216', 'b8773a'), vert=('14532a', '7fc45a'), bleu=('1f3f86', '7fa8ee'), violet=('4a1f6e', 'b27be0'), or_=('b87306', 'ffc93a'), noisette=('6b3f1c', 'd8a257'), prune=('5a1440', 'c4608f'))
def animal(id, nom, espece, cartes, **k): return dict(dict(id=id, nom=nom, espece=espece, cartes=cartes, famille='animal', tete=(0, .755, .01, .184, .163, .158), yeux=(.074, .785, .057), bouche=(0, .678, .044), nez=(.722, .022, '3a2420'), museau=(-.056, .118, .080, .055, .066), iris=IRIS['brun'], zone_pied='pied'), **k)
def vege(id, nom, espece, cartes, **k): return dict(dict(id=id, nom=nom, espece=espece, cartes=cartes, famille='vege', tete=(0, .665, .005, .205, .215, .185), fruit=[(0, 0, 0, .205, .215, .185)], yeux=(.085, .660, .070), bouche=(0, .572, .050), iris=IRIS['vert'], main=.027, zone_pied='botte', sommet=(0, .20, 0), rugosite=.54, relief=.64, paupiere=.89, sourcil=1.18, oeil_creux=.78, bouche_ouverte=.26, cils=(.36,.66)), **k)
Qe = courbe([(0, .27, -.09), (.03, .27, -.20), (.10, .46, -.27), (.15, .70, -.24), (.21, .86, -.27), (.29, .80, -.30)], 10)
Qr = courbe([(0, .26, -.09), (.03, .22, -.18), (.08, .24, -.27), (.13, .34, -.30)], 8); Qc = courbe([(0, .27, -.09), (.02, .24, -.19), (.05, .34, -.26), (.04, .47, -.25), (.07, .55, -.28)], 10); Qs = courbe([(0, .24, -.10), (.02, .12, -.20), (.10, .07, -.28), (.19, .11, -.30), (.23, .20, -.28)], 11)
F = [
 animal('hulotte', 'Hulotte', 'Chouette', [1], ailes=1, serres=1, tete=(0, .735, .01, .178, .162, .145), yeux=(.076, .765, .062), bouche=(0, .705, .017), bec='e0b24a', bec_l=.050, nez=None, museau=None, joues=.35, cou=.10, ventre=(.150, .165, .125), couleur=pelage('9c6a40', 'efdcbc', '5f3a22', m_hibou('f3e4cb', '6b4226', '6b4226'), pied='d8b27a'), sourcils=0, plume=1, poil=(.036, .019), n_poils=5200, leve=.16, queue_os=((0, .24, -.10), (0, .18, -.14), (0, .13, -.17)), plus=queue([(0, .25, -.08), (0, .13, -.17)], .055, .035, z='aile')),
 animal('boulon', 'Boulon', 'Castor', [2], ventre=(.155, .160, .135), incisives=1, zone_jambe='jambe', jambe=.054, iris=IRIS['brun'], oreilles_os=(.125, .85, .05), couleur=pelage('9a5f34', 'd9a878', '5e3820', lambda C, p, n, z, k: salopette()(m_castor(C, p, n, z, k), p, n, z, k), main='7c4a28', zones=dict(pied='5a3b28')), poil_zone=dict(jambe=0, queue=0, pied=0), sans_poil=lambda p, z: np.where((z == 'tronc') & (p[:, 1] < .50), 0, 1), queue_os=((0, .20, -.11), (0, .15, -.19), (0, .13, -.27)), plus=ensemble(oreilles('ronde', .118, .845, .045, .030), lambda P: [Vol('c', (0, .20, -.10), (0, .15, -.17), 'Tail1', .03, 'poil', .045, .035), Vol('e', (0, .145, -.25), (.080, .020, .115), 'Tail2', .02, 'queue', rot=rx(.25))]), details=[boule((.072, .488, .080), .010, 'e2b44a', 'Spine2'), boule((-.072, .488, .080), .010, 'e2b44a', 'Spine2')]),
 animal('trinoisette', 'Trinoisette', 'Écureuil gris', [3], c_sourcil='45424c', couleur=pelage('8f8d92', 'f2ece4', '5e5c66', m_queue_claire, main='77757c', zones=dict(pied='77757c')), ventre=(.118, .145, .108), oreilles_os=(.100, .87, .09), queue_os=tiers(Qe), plus=ensemble(oreilles('pointue', .098, .862, .096, .044), queue(Qe, [.030, .080, .108, .112, .092, .050], .05, .03)), poil=(.026, .0042), poil_zone=dict(queue=2.1)),
 animal('pistache', 'Pistache', 'Souris', [4], c_sourcil='4a4340', couleur=pelage('958a86', 'e9ddd4', '6a605e', m_souris, oreille='eba9a4', main='e6b3a4', zones=dict(queue='d99c90', pied='e6b3a4')), tete=(0, .735, .01, .152, .138, .140), yeux=(.066, .775, .054), bouche=(0, .675, .034), nez=(.713, .017, 'e07f86'), museau=(-.040, .115, .052, .040, .058), ventre=(.112, .138, .105), oreilles_os=(.135, .835, .13), queue_os=tiers(Qs), poil_zone=dict(queue=0, pied=0, oreille=.3), sans_poil=lambda p, z: np.where((z == 'tronc') & (p[:, 1] > .33) & (np.abs(p[:, 0]) > .04), 0, 1), plus=ensemble(oreilles('ronde', .120, .815, .130, .082), queue(Qs, .013, .005, .008)), jambe=.042),
 animal('moustache', 'Moustache', 'Chat gris', [5], c_sourcil='4c4a56', couleur=pelage('9b98a4', 'f2ece6', '6d6a78', m_chat, main='f2ece4', oreille='e7a6a6'), iris=('8a6a12', 'f0c84a'), ventre=(.115, .145, .105), nez=(.715, .016, 'd98088'), queue_os=tiers(Qc), plus=ensemble(oreilles('pointue', .095, .835, .125, .058), queue(Qc, .034, .028, .02)), poil=(.020, .0040), poil_zone=dict(queue=1.1)),
 animal('meprise', 'Méprise', 'Raton laveur', [6], c_sourcil='2f2b30', couleur=pelage('8b8688', 'd9d3cf', '5a5558', m_raton, main='2f2b30'), ventre=(.130, .152, .115), queue_os=tiers(Qr), plus=ensemble(oreilles('ronde', .118, .838, .070, .040), queue(Qr, [.040, .062, .066, .040], .03, .03)), poil_zone=dict(queue=1.7)),
 animal('quidonc', 'Quidonc', 'Hibou', [7], ailes=1, serres=1, tete=(0, .735, .01, .172, .152, .142), yeux=(.075, .765, .060), bouche=(0, .705, .017), bec='4a4038', bec_l=.052, nez=None, museau=None, joues=.35, cou=.095, iris=IRIS['or_'], ventre=(.142, .160, .120), couleur=pelage('7d5232', 'e6c99c', '4a2e1c', m_hibou('ead2ac', '3f281a', '3f281a'), pied='d8b27a', zones=dict(aigrette='4a2e1c')), sourcils=1, c_sourcil='3f281a', plume=1, poil=(.036, .019), n_poils=5200, leve=.16, oreilles_os=(.10, .86, .10), queue_os=((0, .24, -.10), (0, .18, -.14), (0, .13, -.17)), plus=ensemble(oreilles('aigrette', .100, .850, .115, .034), queue([(0, .25, -.08), (0, .13, -.17)], .055, .035, z='aile')), poil_zone=dict(aigrette=1.0)),
 animal('clairette', 'Clairette', 'Lapin', [8], c_sourcil='45424c', couleur=pelage('8f8a90', 'f0eae4', '615c66', None, oreille='eba79c', main='8a858c', zones=dict(pied='ece6e0')), ventre=(.130, .155, .118), nez=(.717, .015, 'dd8488'), pied=(.044, .036, .086), oreilles_os=(.060, .872, .22), queue_os=((0, .25, -.13), (0, .26, -.15), (0, .27, -.17)), plus=ensemble(oreilles('longue', .062, .855, .245, .044), lambda P: [Vol('e', (0, .26, -.145), (.045, .045, .042), 'Tail1', .01, 'pompon')]), poil_zone=dict(pompon=1.6), details=[foulard('4e7a3f')], incisives=1, iris=IRIS['noisette']),
 animal('trois-pistes', 'Trois-Pistes', 'Hérisson', [9], couleur=pelage('d2a878', 'f3e0c4', '9a7048', lambda C, p, n, z, k: mel(C, H('6a4a34'), ((p[:, 2] < k['f']['tete'][2]+.03) & (z == 'tete') & (p[:, 1] > .70) | (z == 'dos')).astype(float)), main='c0925f', zones=dict(dos='5e4230', pied='a87c50')), tete=(0, .715, .015, .160, .142, .145), yeux=(.068, .752, .055), bouche=(0, .655, .036), nez=(.695, .022, '2a1c1c'), museau=(-.042, .120, .052, .040, .062), ventre=(.140, .155, .122), oreilles_os=(.125, .80, .05), plus=ensemble(oreilles('ronde', .125, .795, .045, .030, .02), lambda P: [Vol('e', (0, .44, -.060), (.150, .200, .110), 'Spine1', .05, 'dos')]), poil_zone=dict(dos=0), details=[piquants()], n_poils=4200, moustaches=0),
 animal('chutt', 'Chutt', 'Taupe', [10], couleur=pelage('4d4346', '7a6a68', '2e2729', None, main='e0a493', zones=dict(pied='e0a493'), joue='b87a78'), tete=(0, .715, .015, .160, .150, .148), yeux=(.064, .765, .044), bouche=(0, .650, .036), nez=(.700, .024, 'e88f92'), museau=(-.040, .125, .054, .042, .070), ventre=(.150, .165, .130), main=.046, bras=.042, cou=.085, joues=.6, poil=(.016, .0046), n_poils=8500, plus=lambda P: [], poil_zone=dict(pied=0), details=[cape('4f7a45', y=.600, L=.30, r=.090, R=.215, n=8, ouvert=.75)], c_moustache='b8a8a4', c_sourcil='241c1e'),
 vege('fraisie', 'Fraisie', 'Fraise', [1], short=1, levre='5a0c14', fruit=[(0, .035, 0, .212, .180, .190), (0, -.085, .004, .150, .135, .140, .12)], couleur=peau('e02a32', 'a5121f', m_fraise, habit='7d8f55', habit2='98a86c', botte='7a4a30', revers='fbf4ea'), sommet=(0, .205, 0), details=[salopette_vege('647c47','d6bd90'), couronne(8, .155, .080, .85, .35), tige([(0, 0, 0), (.005, .03, 0), (.02, .055, -.005)], .012, .009, '6fae45'), lunettes(), anneau(.312, .066, .009, '6b4226', 'Hips'), foulard('e58aa8', .438, .042), boule((0, .312, .068), (.013, .012, .007), 'f2c14e', 'Hips')], iris=('1f5a4a', '9ccf6a')),
 vege('carotine', 'Carotine', 'Carotte', [2], short=1, tete=(0, .655, .005, .178, .235, .165), fruit=[(0, .075, 0, .178, .145, .165), (0, -.055, .002, .145, .165, .138, .14)], yeux=(.076, .665, .063), couleur=peau('f07c1e', 'c4560f', m_carotte, habit='5f8f7a', habit2='78a892', botte='b59ade', revers='f3ecff', joue='ff9a78'), sommet=(0, .205, 0), details=[salopette_vege('3f7769','d5bc8d'), fanes_carotte([(.035*np.sin(a), -.01, .035*np.cos(a), (np.sin(a)*m, 1.0, np.cos(a)*m), l, .090, c_, .16) for a, m, l, c_ in [(i*2.39, .38+.55*(i % 3)/2, .24+.06*np.sin(i*2.), .13+.17*(i % 2)) for i in range(8)]], '3f8a34', '7fc455'), fleurs([(.10, .0, .11, (.5, .4, .8), .026, 'cbb2f2'), (-.09, .015, .11, (-.4, .5, .8), .022)]), boule((.035, .400, .055), .009, 'e2b44a', 'Spine2'), boule((-.035, .400, .055), .009, 'e2b44a', 'Spine2')], iris=IRIS['noisette']),
 vege('pisette', 'Pisette', 'Petit pois', [3], fruit=[(0, 0, 0, .205, .198, .188)], couleur=peau('7cc23a', '4f9423', m_lisse(), habit='cdb6ee', habit2='f3ecff', botte='ab92de'), sommet=(0, .185, 0), details=[feuilles([(0, .012, .0, (np.sin(a), .10, np.cos(a)), l, .15, .75) for a, l in ((.4, .20), (1.9, .21), (3.2, .20), (4.5, .22), (5.5, .19))], '4d9a33', '8fd05a'), tige([(0, 0, 0), (0, .05, 0), (-.02, .10, 0), (-.065, .125, .01), (-.09, .09, .02), (-.065, .065, .025), (-.05, .085, .025)], .012, .006, '6fb543'), fleurs([(-.075, .015, .125, (-.4, .5, .8), .036), (-.125, -.015, .10, (-.7, .4, .6), .028, 'b79af0'), (-.03, .03, .135, (-.1, .6, .8), .022, 'd9c6ff')]), robe('cdb6ee', 'f6f0ff', R=.140, n=10), feuilles([(.045*np.sin(a), -.405, .045*np.cos(a), (np.sin(a), -.45, np.cos(a)), .055, .042, .3) for a in np.linspace(0, 6.28, 8, False)], '5fa83c', '8fd05a')]),
 vege('citronella', 'Citronella', 'Citron', [4], tete=(0, .665, .005, .200, .225, .180), fruit=[(0, -.005, 0, .200, .200, .180), (0, .175, 0, .055, .060, .052, .13)], couleur=peau('ffd21f', 'e09a00', m_citron, habit='a9cfa6', habit2='d6ecd0', botte='6f9fa6', revers='dff0ea', joue='ffa06a'), sommet=(0, .225, 0), details=[tige([(0, -.01, 0), (0, .02, 0)], .012, .010, '7a9a3a'), feuilles([(0, .01, 0, (.8, .55, .25), .17, .085, .45), (0, .01, 0, (-.75, .4, .1), .12, .065, .5)]), fleurs([(.055, -.005, .055, (.3, .5, .8), .036), (.085, -.045, .085, (.6, .3, .8), .024)]), robe('a9cfa6', 'e6f5e0', R=.135, n=8, forme='petale')], iris=IRIS['vert']),
 vege('myrtillou', 'Myrtillou', 'Myrtille', [5], fruit=[(0, 0, 0, .210, .195, .192)], couleur=peau('4a62c4', '2c3a8e', m_myrtille, habit='c4b0ee', habit2='efe8ff', botte='a996e2', joue='f08bc0'), sommet=(0, .175, 0), details=[couronne(6, .075, .062, -.5, .85, .035, '2f3f94', '5b70cf'), fleurs([(.085, .0, .11, (.5, .5, .8), .034), (.13, -.03, .085, (.8, .3, .6), .026, 'c9b2ff')]), robe('c4b0ee', 'f3ecff', R=.142, n=9, forme='petale')], iris=IRIS['bleu']),
 vege('aubergina', 'Aubergina', 'Aubergine', [6], tete=(0, .665, .005, .165, .245, .155), fruit=[(0, -.045, .004, .172, .160, .160), (0, .095, 0, .125, .150, .118, .16)], yeux=(.074, .655, .062), bouche=(0, .568, .044), couleur=peau('5b2a80', '36154f', m_lisse(.15), habit='c9b6ee', habit2='f3ecff', botte='c3ace9', joue='e07ac0'), sommet=(0, .232, 0), details=[couronne(7, .148, .084, .78, .15, .022, '557d35', '90ae62'), tige([(0, -.01, 0), (.01, .04, 0), (.035, .085, 0)], .018, .014, '6fa648'), fleurs([(.07, -.055, .095, (.5, .4, .8), .026)]), robe('d6c6f4', 'f6f0ff', R=.142, n=7, forme='petale')], iris=IRIS['violet']),
 vege('cerisette', 'Cerisette', 'Cerise', [7], levre='4a0612', fruit=[(.040, .01, 0, .180, .190, .185), (-.040, .01, 0, .180, .190, .185, .10)], couleur=peau('c4122f', '7a0a1f', m_cerise, habit='c4a6ea', habit2='efe4ff', botte='c0a6ea', joue='ff7f98'), sommet=(0, .175, 0), rugosite=.26, details=[tige([(0, 0, 0), (.01, .10, 0), (.05, .19, -.01), (.12, .245, -.02)], .011, .013, '6d9a3a'), feuilles([(.05, .17, -.01, (-.85, .25, .25), .19, .10, .35)]), fleurs([(-.07, .012, .10, (-.4, .6, .7), .040, 'ffe3ee')]), robe('b993e4', 'ecdcff', R=.145, n=11)], iris=IRIS['prune']),
 vege('pommeline', 'Pommeline', 'Pomme', [8], levre='4a0a10', fruit=[(.050, .008, 0, .170, .190, .182), (-.050, .008, 0, .170, .190, .182, .08), (0, -.06, 0, .165, .135, .165, .10)], couleur=peau('d8262a', '96121d', m_pomme, habit='8fae5a', habit2='c6d996', botte='8a5a38', revers='e9d9b8'), sommet=(0, .170, 0), rugosite=.32, details=[tige([(0, -.02, 0), (.005, .05, 0), (.03, .09, 0)], .011, .014, '6a4326'), feuilles([(0, .02, 0, (.8, .55, .2), .16, .085, .5)]), fleurs([(-.055, .012, .085, (-.3, .6, .8), .036)]), robe('8fae5a', 'd3e4a8', R=.135, n=7, forme='petale'), cape('6f9a48', .436, .10, .050, .118, 7)], iris=IRIS['vert']),
 vege('poirella', 'Poirella', 'Poire', [9], tete=(0, .660, .005, .190, .240, .175), fruit=[(0, -.060, 0, .192, .160, .176), (0, .100, 0, .118, .130, .112, .17)], yeux=(.080, .632, .065), bouche=(0, .545, .046), couleur=peau('b9cc3c', '7f9a22', m_poire, habit='a7b86a', habit2='d9e3ac', botte='7a4f38', revers='cdb6ee', joue='ff9f7f'), sommet=(0, .215, 0), details=[tige([(0, -.01, 0), (.005, .04, 0), (-.012, .08, 0)], .010, .012, '6a4326'), feuilles([(0, .035, 0, (.85, .5, .2), .15, .075, .45)]), fleurs([(.045, -.01, .06, (.4, .5, .8), .026)]), robe('cdbbe8', 'f1e8ff', R=.130, n=10), cape('7f9a4a', .430, .11, .050, .125, 8, broche='cdb6ee')], iris=('1f6a5a', '8fd0a0')),
 vege('chataigna', 'Chataigna', 'Châtaigne', [10], fruit=[(0, -.02, 0, .218, .165, .185), (0, .085, 0, .120, .095, .105, .17), (0, .150, 0, .030, .055, .028, .08)], couleur=peau('8a4320', '4e2210', m_chataigne, habit='8fa65a', habit2='c9d79a', botte='6f4028', revers='b88a5c', joue='f0805a'), sommet=(0, .19, 0), rugosite=.30, details=[robe('e7b3c4', 'f9dfe7', R=.140, n=7, forme='petale'), cape('7f9a48', .436, .12, .050, .130, 7), fleurs([(0, .430, .072, (0, .2, 1), .024, 'ffe3ee', 'Spine2')], 'Spine2', repere=False)], iris=IRIS['noisette']),
]
FICHES = {f['id']: f for f in F}
