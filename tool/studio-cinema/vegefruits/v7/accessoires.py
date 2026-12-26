"""Les accessoires des personnages : chaque matière de l'école a le sien (toque pour la cuisine, casque pour la sécurité…).
Ce sont des morceaux rigides attachés à un os : ils suivent toutes les animations sans rien changer aux gestes."""
import numpy as np
from corps import *
from personnage import tube, sphere, grille, normales, feuille
from fiches import contour, boule, lunettes, foulard
H = hexa
def pose(x, k, p, n, t, c, os='Head', v=None): x[k].plus(p, n, t, (lin(H(c))*(1 if v is None else np.asarray(v)[:, None])).clip(0, 1), os)
def surface(x, d, o=None, loin=.6):
    """Le point de la peau dans la direction d, depuis le centre de la tête (ou le point o)."""
    o = np.array(x['f']['tete'][:3], float) if o is None else np.array(o, float); d = norme(np.array(d, float)); u = np.linspace(0, loin, 160); k = champ(x['V'], o+d*u[:, None]); q = np.nonzero(k < 0)[0]; return o+d*(u[q[-1]] if len(q) else 0)
def repere(x, cote=0., avant=0., enfonce=.02):
    """Un repère posé sur la tête : penché de `cote` (radians) vers la gauche du personnage et de `avant`."""
    R = rz(-cote)@rx(avant); q = surface(x, R@[0, 1, 0]); return q-R@[0, enfonce, 0], R
def tour(x, k, q, R, prof, c, e=1., n=36, os='Head', ondes=0, amp=0., oz=1.):
    """Un profil [(rayon, hauteur)] tourné autour de l'axe : chapeaux, casques, pieds, globes."""
    P = np.array(prof, float)*e; m = len(P); a = np.linspace(0, 2*np.pi, n, False); A = np.repeat(a, m); r = np.tile(P[:, 0], n)*(1+amp*np.cos(A*ondes)); p = np.stack([np.sin(A)*r, np.tile(P[:, 1], n), np.cos(A)*r*oz], -1); t = grille(n, m, True); w = normales(p, t)
    if m > 2 and (w*(p-[0, P[:, 1].mean(), 0])).sum() < 0: t, w = t[:, ::-1], -w
    pose(x, k, p@R.T+q, w@R.T, t, c, os)
def bloc(x, k, q, R, d, c, os='Head'):
    """Une boîte aux arêtes nettes."""
    d = np.array(d, float)/2; P, N, T_ = [], [], []
    for a in range(3):
        for s in (1, -1):
            u, v = np.eye(3)[(a+1) % 3], np.eye(3)[(a+2) % 3]; b = np.eye(3)[a]*s; i = len(P); P += [(b+u*g*1+v*h)*d for g, h in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; N += [b]*4; T_ += [(i, i+1, i+2), (i, i+2, i+3)] if s > 0 else [(i, i+2, i+1), (i, i+3, i+2)]
    pose(x, k, np.array(P)@R.T+q, np.array(N)@R.T, np.array(T_), c, os)
def fil(x, k, pts, r, c, os='Head', nv=8): p, n, t = tube(np.array(pts, float), r, nv); pose(x, k, p, n, t, c, os)
def bille(x, k, q, r, c, os='Head', R=None): p, n, t = sphere(np.array(q, float), r, 16, 11, R); pose(x, k, p, n, t, c, os)
def devant(x, X, y, e=.006): return surface(x, (0, 0, 1), (X, y, 0), .4)+[0, 0, e]
def etoile(x, k, q, R, r, c, ep=.010, os='Head'):
    a = np.linspace(0, 2*np.pi, 10, False); w = np.where(np.arange(10) % 2, r*.46, r); B = np.stack([np.sin(a)*w, np.cos(a)*w, 0*a], -1); p = np.concatenate([B, [[0, 0, ep], [0, 0, -ep]]]); t = np.array([f for i in range(10) for f in ((10, (i+1) % 10, i), (11, i, (i+1) % 10))]); p = p[t].reshape(-1, 3); t = np.arange(len(p)).reshape(-1, 3); n = normales(p, t); pose(x, k, p@R.T+q, n@R.T, t, c, os); pose(x, k, p@R.T+q, -n@R.T, t[:, ::-1], c, os)
# --- chapeaux : (repère, taille, couleur)
def h_toque(x, q, R, e, c): tour(x, 'D', q, R, [(.078, -.01), (.082, .0), (.080, .055), (.074, .058)], 'fbf7ee', e); tour(x, 'D', q, R, [(.074, .050), (.104, .072), (.116, .105), (.098, .137), (.050, .152), (0, .154)], 'ffffff', e, 48, ondes=9, amp=.045)
def h_beret(x, q, R, e, c): tour(x, 'D', q, R, [(.080, -.004), (.086, .010), (.122, .026), (.128, .042), (.100, .062), (.045, .072), (0, .073)], c, e); fil(x, 'D', [q+R@np.array(v)*e for v in ((0, .068, 0), (.004, .092, 0), (.012, .104, 0))], .0065*e, c)
def h_couronne(x, q, R, e, c):
    a = np.linspace(0, 2*np.pi, 61); z = np.abs(((a*7/np.pi) % 2)-1); u = np.stack([np.sin(a), 0*a, np.cos(a)], -1)
    for s, r in ((1, .086), (-1, .080)): b = np.stack([u*r+[0, -.012, 0], u*(r+.006)+np.array([0, 1, 0])*(.030+.048*z)[:, None]], 1).reshape(-1, 3)*e; t = grille(61, 2); n = np.repeat(u*s, 2, 0); g = normales(b, t); t = t if (g*n).sum() > 0 else t[:, ::-1]; pose(x, 'B', b@R.T+q, n@R.T, t, 'f0b92e', v=None if s > 0 else np.full(len(b), .7))
    for i in range(7): w = (2*i+1)*np.pi/7; d = np.array([np.sin(w), 0, np.cos(w)]); bille(x, 'B', q+R@(d*.093+[0, .080, 0])*e, .010*e, 'fff1b8'); w -= np.pi/7; bille(x, 'B', q+R@(np.array([np.sin(w), 0, np.cos(w)])*.087+[0, .010, 0])*e, .011*e, (c, 'e0503c', '3c7ad8')[i % 3])
def h_melon(x, q, R, e, c, k='3a3442'): tour(x, 'D', q, R, [(.074, .006), (.124, -.006), (.134, .004), (.128, .010), (.084, .010), (.083, .050), (.066, .083), (.034, .100), (0, .104)], k, e); tour(x, 'D', q, R, [(.0845, .010), (.0865, .012), (.0862, .030), (.084, .032)], c, e)
def h_haut(x, q, R, e, c): tour(x, 'D', q, R, [(.070, .006), (.118, -.002), (.126, .006), (.120, .011), (.077, .011), (.072, .060), (.080, .128), (.074, .133), (0, .131)], '3a3442', e); tour(x, 'D', q, R, [(.077, .010), (.0800, .012), (.0775, .036), (.074, .038)], c, e)
def h_paille(x, q, R, e, c, k='c9a063'): tour(x, 'D', q, R, [(.080, .004), (.160, -.016), (.176, -.010), (.166, -.004), (.088, .012), (.084, .050), (.064, .076), (.030, .078), (0, .070)], k, e, oz=1.0); tour(x, 'D', q, R, [(.0885, .012), (.0905, .014), (.0885, .033), (.086, .035)], c, e)
def h_casquette(x, q, R, e, c):
    tour(x, 'D', q, R, [(.094, -.014), (.096, .008), (.088, .044), (.062, .070), (.028, .081), (0, .083)], c, e); bille(x, 'D', q+R@np.array([0, .083, 0])*e, .010*e, 'ffffff')
    a = np.linspace(-1.15, 1.15, 25); v = np.linspace(0, 1, 6); A, V_ = np.meshgrid(a, v, indexing='ij'); r = .092+.078*V_*np.cos(A*.98)**.6; p = np.stack([np.sin(A)*r*1.02, -.008-.020*V_**2+.012*np.cos(A), np.cos(A)*r], -1).reshape(-1, 3)*e; t = grille(25, 6); n = normales(p, t)
    if n[:, 1].sum() < 0: t, n = t[:, ::-1], -n
    pose(x, 'D', p@R.T+q, n@R.T, t, c, v=np.full(len(p), .82)); pose(x, 'D', (p-n*.005*e)@R.T+q, -n@R.T, t[:, ::-1], c, v=np.full(len(p), .6))
def h_bonnet(x, q, R, e, c):
    tour(x, 'D', q, R, [(.090, -.022), (.098, -.018), (.099, .012), (.092, .017)], clair_(c), e, 48, ondes=16, amp=.02); tour(x, 'D', q, R, [(.090, .010), (.088, .040), (.066, .078), (.028, .099), (0, .103)], c, e, 48, ondes=16, amp=.018)
    r = np.random.default_rng(3)
    for d in norme(r.normal(size=(26, 3))): bille(x, 'D', q+R@(np.array([0, .118, 0])+d*.019)*e, .012*e, 'fff6ea')
def h_mage(x, q, R, e, c):
    tour(x, 'D', q, R, [(.076, .006), (.142, -.012), (.150, -.004), (.142, .001), (.084, .012), (.066, .070), (.038, .150), (.010, .222), (0, .232)], c, e); tour(x, 'D', q, R, [(.0845, .010), (.088, .013), (.0835, .034), (.079, .036)], 'f0b92e', e)
    for a, y, r in ((.5, .075, .017), (-.7, .105, .014), (2.4, .085, .016), (-2.2, .060, .017), (.1, .150, .012)): d = np.array([np.sin(a), 0, np.cos(a)]); w = .085-.36*(y-.012)*.98; etoile(x, 'B', q+R@(d*(w+.006)+[0, y, 0])*e, R@ry(a), r*e, 'ffdf6b', .005*e)
def h_diplome(x, q, R, e, c): tour(x, 'D', q, R, [(.086, -.012), (.090, .0), (.080, .046), (0, .048)], '34385a', e); S = R@ry(.55); bloc(x, 'D', q+R@np.array([0, .054, 0])*e, S, np.array([.210, .010, .210])*e, '3b4068'); bille(x, 'B', q+R@np.array([0, .062, 0])*e, .009*e, 'f0b92e'); b = q+S@np.array([.100, .060, .100])*e; fil(x, 'D', [q+R@np.array([0, .062, 0])*e, b, b-R@np.array([0, .050, 0])*e], .0035*e, 'f0b92e'); bille(x, 'D', b-R@np.array([0, .058, 0])*e, np.array([.008, .016, .008])*e, 'f0b92e')
def h_velo(x, q, R, e, c):
    tour(x, 'B', q, R, [(.112, -.030), (.118, -.020), (.114, .018), (.088, .052), (.048, .071), (0, .076)], c, e, oz=1.14)
    for s in (-.052, 0, .052): v = np.linspace(-.9, .9, 14); fil(x, 'D', [q+R@np.array([s*np.cos(w)**.4, .013+.064*np.cos(w)**.9*(1-6*s*s*10), .122*np.sin(w)])*e for w in v], np.full(14, .0075*e), 'fffaf0')
def h_antenne(x, q, R, e, c): tour(x, 'B', q, R, [(.040, -.006), (.042, .012), (.026, .024), (0, .026)], '9fb0c4', e); fil(x, 'D', [q+R@np.array([0, y, 0])*e for y in (.02, .05, .095)], .0055*e, '7a8ba0'); bille(x, 'B', q+R@np.array([0, .108, 0])*e, .021*e, c); tour(x, 'B', q, R, [(.006, .050), (.026, .054), (.026, .058), (.006, .062)], c, e)
def h_etoile(x, q, R, e, c): fil(x, 'D', [q+R@np.array([0, y, .02])*e for y in (.0, .03, .055)], .006*e, 'f0b92e'); etoile(x, 'B', q+R@np.array([0, .095, .022])*e, R, .058*e, 'ffd23f', .020*e); [etoile(x, 'B', q+R@np.array([s*.070, .045, .03])*e, R@rz(-s*.35), .030*e, 'ffe79a', .011*e) for s in (1, -1)]
def clair_(c, k=.5): return ''.join(f'{int(255*(v*(1-k)+k)):02x}' for v in H(c))
def chapeau(h):
    def d(c, haut):   # haut : la tête porte déjà des feuilles, des cornes ou une crête → petit chapeau sur le côté
        def g(x):
            veg = x['f']['famille'] == 'vege'; larg = float(np.clip(x['f']['tete'][3]/.184, .72, 1.12)); q, R = repere(x, .46 if haut or veg else .10, -.02 if haut or veg else -.06, .020 if not (haut or veg) else .014); h(x, q, R, larg*(.86 if haut or veg else .98), c)
        return g
    return d
# --- autour de la tête
def a_casque(micro=False):
    def d(c, haut):
        def g(x):
            t = x['f']['tete']; G, D_ = (surface(x, (s, .02, -.05)) for s in (1, -1)); a = np.linspace(0, np.pi, 26); y0 = (G[1]+D_[1])/2; w = (G[0]-D_[0])/2+.006; top = surface(x, (0, 1, -.08))[1]+.012; P = np.stack([np.cos(a)*w, y0+np.sin(a)**.8*(top-y0), np.full(26, G[2])], -1); fil(x, 'D', P, np.full(26, .0125), c)
            for q, s in ((G, 1), (D_, -1)): S = rz(-s*np.pi/2); tour(x, 'D', q+[s*-.006, 0, 0], S, [(.050, -.004), (.056, .008), (.050, .024), (0, .026)], '3a3442', .92, 28); tour(x, 'B', q+[s*.012, 0, 0], S, [(.040, .006), (.040, .014), (.030, .021), (0, .022)], c, .92, 28)
            if micro: b = surface(x, (.62, -.42, .75)); fil(x, 'D', [G+[.012, -.02, .02], (G+b)/2+[.030, -.02, .02], b+[.012, -.004, .014]], .005, '3a3442'); bille(x, 'D', b+[.010, -.004, .018], .013, '3a3442')
        return g
    return d
def a_bandeau(c, haut):
    def g(x):
        f = x['f']; y = f['yeux'][1]+f['yeux'][2]*1.55
        for dy, k in ((-.009, c), (0, 'ffffff'), (.009, c)): Q = contour(x, y+dy, f['tete'][2], .010, 48); fil(x, 'D', Q, np.full(len(Q), .0075), k)
    return g
def a_fleurs(c, haut):
    def g(x):
        f = x['f']; y = f['yeux'][1]+f['yeux'][2]*1.75; Q = contour(x, y, f['tete'][2], .006, 40); fil(x, 'D', Q, np.full(len(Q), .006), '4f8a3a')
        for i in range(0, 39, 3):
            q = Q[i]; d = norme(q-np.array([0, y-.02, f['tete'][2]])); u = norme(np.cross(d, [0, 1, .01])); w = np.cross(d, u); k = (c, 'fff6fb', 'ffd98a', 'f4a6c4')[i//3 % 4]
            for a in np.linspace(0, 2*np.pi, 5, False): e = u*np.cos(a)+w*np.sin(a); p, n, t, v = feuille(q+d*.004, e+d*.3, d, .026, .025, .25, 0, 5, 4, .75); pose(x, 'D', p, n, t, k, v=np.minimum(v, 1.02))
            bille(x, 'D', q+d*.009, .0075, 'f5c542' if k != 'ffd98a' else 'c8703a')
    return g
def cote(f_):
    def d(c, haut):
        def g(x): q = surface(x, (.80, .60, .42)); f_(x, q, norme(q-np.array(x['f']['tete'][:3])), c)
        return g
    return d
def c_crayon(x, q, d, c):
    b = norme(np.array([-.10, .42, .90])); o = q+d*.012; A = [o-b*.115, o+b*.105]; fil(x, 'D', A, .0165, 'f2b632'); fil(x, 'D', [A[1], A[1]+b*.034], np.array([.0165, .005]), 'f3d9b0'); bille(x, 'D', A[1]+b*.034, .0064, '3a3442'); fil(x, 'D', [A[0]-b*.010, A[0]], .0175, 'b9c0c8'); bille(x, 'D', A[0]-b*.016, .0180, 'f08a9a')
def c_plume(x, q, d, c):
    for s in (1, -1): p, n, t, v = feuille(q+d*.012, (.25, 1, -.55), (s*1., 0, .35), .225, .062, .30, .015, 14, 7, .7); pose(x, 'D', p, n, t, c, v=v)
    fil(x, 'D', [q+d*.012+np.array([.25, 1, -.55])*u for u in (-.03, .05, .13)], np.array([.005, .0045, .002]), 'fff6e8')
def c_fleur(x, q, d, c):
    u = norme(np.cross(d, [0, 1, .01])); w = np.cross(d, u); o = q+d*.012
    for r, L_, k in ((0, .084, c), (.6, .058, clair_(c, .35))):
        for a in np.linspace(0, 2*np.pi, 6, False)+r: e = u*np.cos(a)+w*np.sin(a); p, n, t, v = feuille(o+d*r*.012, e+d*(.25+r*.6), d, L_, L_*.95, .3, .1, 8, 6, .75); pose(x, 'D', p, n, t, k, v=np.minimum(v, 1.03))
    bille(x, 'D', o+d*.018, .019, 'f5c542')
def c_pinceau(x, q, d, c): b = norme(np.array([-.05, .75, .60])); o = q+d*.012; fil(x, 'D', [o-b*.08, o+b*.06], np.array([.005, .0085]), '9a6a3f'); fil(x, 'B', [o+b*.06, o+b*.082], .0095, 'c9ced4'); fil(x, 'D', [o+b*.080, o+b*.098, o+b*.126], np.array([.010, .012, .002]), c)
# --- sur le corps
def corps_(f_):
    def d(c, haut):
        def g(x): veg = x['f']['famille'] == 'vege'; f_(x, c, .395 if veg else .485, .72 if veg else 1.)
        return g
    return d
def t_noeud(x, c, y, e):
    q = devant(x, 0, y+(.045 if e < 1 else .062), .014)
    for s in (1, -1): tour(x, 'D', q, rz(-s*np.pi/2)@ry(0), [(.007, .004), (.022, .030), (.030, .056), (.022, .062), (0, .058)], c, e, 20, 'Spine2', oz=.55)
    bille(x, 'D', q+[0, 0, .004], np.array([.012, .014, .012])*e, clair_(c, .35), 'Spine2')
def cordon(x, y, e, k, L=.055):
    r = .046 if e < 1 else .080; h = .438 if e < 1 else .565; q = devant(x, 0, y-L*.3, .010); a = np.linspace(.55, 2*np.pi-.55, 30); P = [q+[0, .004, 0]]+[np.array([np.sin(w)*r, h+.004-.010*np.cos(w), np.cos(w)*r*.95+(.008 if e >= 1 else .004)]) for w in a]+[q+[0, .004, 0]]; fil(x, 'D', P, np.full(len(P), .0045), k, 'Spine2'); return q
def t_montre(x, c, y, e): q = cordon(x, y, e, 'c9973f'); S = rx(np.pi/2); tour(x, 'B', q-[0, .02*e, .004], S, [(.040, 0), (.044, .006), (.040, .014), (.034, .015)], 'e2ab3a', e, 30, 'Spine2'); tour(x, 'B', q-[0, .02*e, .004], S, [(.0355, .010), (.0355, .013), (0, .0135)], 'fffaf0', e, 30, 'Spine2'); o = q+np.array([0, -.02, .0125])*e; fil(x, 'D', [o, o+np.array([0, .022, 0])*e], .0028*e, '3a3442', 'Spine2'); fil(x, 'D', [o, o+np.array([.015, -.006, 0])*e], .0028*e, 'e0503c', 'Spine2')
def t_coeur(x, c, y, e):
    q = cordon(x, y, e, clair_(c)); a = np.linspace(0, 2*np.pi, 34, False); X = 16*np.sin(a)**3; Y = 13*np.cos(a)-5*np.cos(2*a)-2*np.cos(3*a)-np.cos(4*a); B = np.stack([X, Y, 0*a], -1)*.0023*e
    for s in (1, -1): p = np.concatenate([B, B*.62+[0, 0, .013*s*e], [[0, .002, .016*s*e]]]); m = 34; t = np.array([f for i in range(m) for j in ((i+1) % m,) for f in ((i, j, m+i), (j, m+j, m+i), (m+i, m+j, 2*m))]); n = normales(p, t); t, n = (t, n) if n[-1, 2]*s > 0 else (t[:, ::-1], -n); pose(x, 'B', p+q-[0, .022*e, -.006], n, t, 'e8486a', 'Spine2')
def t_equerre(x, c, y, e):
    q = cordon(x, y, e, clair_(c)); T_ = [(-.040, -.030, 0), (.040, -.030, 0), (-.040, .045, 0)]; o = q+np.array([.008, -.028, .010])*e; fil(x, 'B', [o+np.array(v)*e for v in T_+T_[:2]], .0085*e, c, 'Spine2', 6)
def t_echarpe(x, c, y, e, K=('2f55a8', 'fffaf0', 'd8403a')):
    a = np.linspace(0, 2*np.pi, 60); m = y-.055*e; P = []
    for w in a: d = np.array([np.sin(w), 0, np.cos(w)]); P.append(surface(x, d, (0, m+.115*e*np.sin(w), 0), .3)+d*.007)
    P = np.array(P); r = np.hypot(P[:, 0], P[:, 2]); l = np.minimum(r, np.median(r)*1.22); P[:, [0, 2]] *= (l/r)[:, None]
    for i, k in enumerate(K): fil(x, 'D', P+[0, (i-1)*.017*e, 0], np.full(60, .0098*e), k, 'Spine2')
def t_sac(x, c, y, e):
    y0, e0 = y, e; e = e*1.35
    b = surface(x, (0, 0, -1), (0, y-.02, 0), .4); q = b+[0, -.02*e, -.030*e]; p, n, t = sphere(q, np.array([.078, .092, .048])*e, 26, 18); pose(x, 'D', p, n, t, c, 'Spine2'); p, n, t = sphere(q+np.array([0, -.026, -.030])*e, np.array([.054, .044, .030])*e, 20, 14); pose(x, 'D', p, n, t, clair_(c, .4), 'Spine2'); bille(x, 'B', q+np.array([0, -.010, -.060])*e, .008*e, 'f0b92e', 'Spine2'); fil(x, 'D', [q+np.array([-.074, .098, .012])*e, q+np.array([.074, .098, .012])*e], .021*e, 'e9d3a4', 'Spine2')
    y, e = y0, e0; ht = .560 if e >= 1 else .436
    for s in (1, -1):
        X = s*.055*e; Y = np.linspace(y-.085*e, ht-.022*e, 9); Z = [[min(abs(surface(x, (0, 0, g), (X, v, 0), .3)[2]), .135*e)*g+g*.007 for v in Y] for g in (1, -1)]; Q = [(X, v, z) for v, z in zip(Y, Z[0])]+[(X, ht, Z[0][-1]*.55), (X, ht+.006*e, 0), (X, ht, Z[1][-1]*.55)]+[(X, v, z) for v, z in zip(Y[::-1], Z[1][::-1])]; fil(x, 'D', Q, np.full(len(Q), .0095*e), clair_(c, .25), 'Spine2')
def t_foulard(x, c, y, e): (foulard(c) if e >= 1 else foulard(c, .438, .042))(x)
def a_lunettes(c, haut): return lunettes('5a4a42', clair_(c, .45))
MATIERE = dict(citoyennete=corps_(t_echarpe), monde=corps_(t_sac), temps=corps_(t_montre), histoire=chapeau(h_couronne), anglais=chapeau(h_melon), francais=cote(c_plume), maths=cote(c_crayon), geometrie=corps_(t_equerre), espagnol=cote(c_fleur), biologie=a_fleurs, chimie=a_lunettes, emc=corps_(t_coeur), cultures=chapeau(h_bonnet), langues=a_casque(True), art=chapeau(h_beret), musique=a_casque(), techno=chapeau(h_casquette), geographie=chapeau(h_paille), terre=chapeau(h_etoile), sport=a_bandeau, logique=corps_(t_noeud), apprendre=chapeau(h_diplome), securite=chapeau(h_velo), argent=chapeau(h_haut), cuisine=chapeau(h_toque), contes=chapeau(h_mage), ia=chapeau(h_antenne))
CORPS = {'citoyennete', 'monde', 'temps', 'geometrie', 'emc', 'logique'}   # ceux-là remplacent la cape ou le foulard
