"""Toutes les espèces des cartes (133 animaux, 127 plantes) puis une variante par carte : 1 438 personnages.
`fiche(numero, 'animal'|'vege')` rend la fiche d'une carte ; sa couleur, sa tenue et ses yeux changent d'une carte à l'autre."""
import colorsys, json, os, re, unicodedata, zlib
from fiches import *
from fiches import F as MODELES
from personnage import tube, sphere, feuille
from accessoires import MATIERE, CORPS
A, L = {}, {}   # animaux, plantes
def poser(x, p, n, t, c, os, v=None): x['D'].plus(p, n, t, (lin(H(c))*(1 if v is None else v[:, None])).clip(0, 1), os)
def tube_os(pts, r0, r1, c, os='Head', n=20, sym=False, haut=True):
    """Corne, bois, antenne, trompe : une courbe épaisse ; repère du sommet de la tête (haut) ou du monde."""
    def g(x):
        o = np.array(x['f']['tete'][:3])+x['f'].get('sommet', (0, .15, 0)) if haut else np.zeros(3)
        for s in ((1, -1) if sym else (1,)): q = courbe(np.array(pts, float), n)*[s, 1, 1]+o; p, m, t = tube(q, np.linspace(r0, r1, n), 9); poser(x, p, m, t, c, os); p, m, t = sphere(q[-1], r1, 10, 8); poser(x, p, m, t, c, os)
    return g
def antennes(c='2b2320', bout=None, l=.13, r=.0055):
    def g(x):
        tube_os([(.045, -.01, .03), (.06, l*.6, .05), (.10, l, .075)], r, r*.8, c, sym=True)(x)
        for s in (1, -1): boule(np.array(x['f']['tete'][:3])+x['f'].get('sommet', (0, .15, 0))+[s*.10, l, .075], .015, bout or c, 'Head')(x)
    return g
def voiles(l, os='Spine2', y=.46, z=-.10):
    """Ailes d'insecte, nageoires : (direction, longueur, largeur, couleur[, dy]) à gauche et à droite."""
    def g(x):
        for d, L_, W, c, *r in l:
            for s in (1, -1):
                p, n, t, v = feuille((s*.03, y+(r[0] if r else 0), z), (s*d[0], d[1], d[2]), (0, .1, -1), L_, W, .12, 0, 14, 9, .9); poser(x, p, n, t, c, os, v); poser(x, p-n*.002, -n, t[:, ::-1], c, os, v*.92)
    return g
def eventail(n, L_, W, c1, c2, y=.27, z=-.12, ouv=1.25, mont=.9, courb=.1, oeil=None, os='Tail1'):
    def g(x):
        for i, a in enumerate(np.linspace(-ouv, ouv, n)):
            d = (np.sin(a), np.cos(a)*mont, -.35); l = L_*(1-.12*abs(a)); p, m, t, v = feuille((0, y, z), d, (0, .3, 1), l, W, courb, 0, 12, 7, .8); poser(x, p, m, t, c1 if i % 2 else c2, os, v); poser(x, p-m*.002, -m, t[:, ::-1], c1 if i % 2 else c2, os, v*.8)
            if oeil: q = np.array([0, y, z])+norme(np.array(d))*l*.80; boule(q+[0, 0, .012], (.022, .026, .008), oeil[0], os)(x); boule(q+[0, 0, .019], (.011, .013, .006), oeil[1], os)(x)
    return g
def criniere(c, n=16, L_=.075):
    def g(x):
        f = x['f']; o = np.array(f['tete'][:3]); a = np.linspace(.35, 2.6, n)
        for i, k in enumerate(a):
            q = o+np.array([0, np.cos(k-.35)*f['tete'][4]*.98, .05*np.cos(k)-np.sin(k-.35)*f['tete'][5]*.98]); d = norme(np.array([.5*np.sin(i*2.1), np.cos(k-.35)*.8, -.6*np.sin(k)+.35*np.cos(k)]))
            for s in (-1, 1): p, m, t, v = feuille(q+[s*.012, 0, 0], d+[s*.35, 0, 0], (0, .2, 1), L_*(.8+.4*np.sin(i*1.3)**2), .05, .6, 0, 9, 6, .8); poser(x, p, m, t, c, 'Head', v); poser(x, p-m*.002, -m, t[:, ::-1], c, 'Head', v*.8)
    return g
def bois(c='8a6440', h=.17, br=2):
    def g(x):
        tube_os([(.05, -.02, -.01), (.10, h*.45, -.02), (.12, h, .0)], .014, .007, c, sym=True)(x)
        for i in range(br): y = h*(.38+.30*i); tube_os([(.09+.015*i, y, -.02), (.15+.01*i, y+.03, .015), (.165+.01*i, y+.075, .025)], .010, .005, c, sym=True, n=12)(x)
    return g
def cornes(c='7a6a5a', h=.11, e=.05, arr=.0, r=.018): return tube_os([(.06, -.02, 0), (.06+e*.8, h*.55, -arr*.5), (.06+e, h, -arr)], r, r*.35, c, sym=True)
def crete(c, n=5, L_=.06, W=.05, y=0, av=.05): return feuilles([(0, y-.02-.004*i*i, av-.035*i, (0, 1, .1-.22*i), L_*(1-.10*abs(i-1)), W, .15) for i in range(n)]+[(0.003, y-.02-.004*i*i, av-.035*i, (0, 1, .1-.22*i), L_*(1-.10*abs(i-1)), W, -.15) for i in range(n)], c, c)
def tache(c, xy, r, zone_='tete', av=True):
    def m(C, p, n, z, k):
        for x0, y0 in xy: C = mel(C, H(c), (z == zone_)*(p[:, 2] > 0 if av else 1)*pas(r*1.1, r*.8, np.hypot(np.abs(p[:, 0])-x0, p[:, 1]-y0)))
        return C
    return m
def raies(c, fr=70, f=.9, zones=('tronc', 'dos', 'poil', 'tete', 'queue', 'jambe'), seuil=.35, vert=False):
    def m(C, p, n, z, k):
        r = np.sin((p[:, 0] if vert else p[:, 1])*fr+np.abs(p[:, 0])*22+bruit(p*9)*3); q = np.isin(z, zones)*~((z == 'tete') & (p[:, 2] > k['f']['tete'][2]+.06) & (p[:, 1] < k['f']['yeux'][1]+.04)); return mel(C, H(c), f*q*pas(seuil-.12, seuil+.12, r))
    return m
def mouchete(c, e=16, s=.62, f=.9, zones=('tronc', 'dos', 'poil', 'aile', 'queue'), face=False):
    def m(C, p, n, z, k): return mel(C, H(c), f*(np.isin(z, zones) | (face & (z == 'tete')))*pas(s, s+.06, bruit(p*e+7)))
    return m
def pois(c, pts, r=.028, zone_='dos'):
    P = np.array(pts, float)
    def m(C, p, n, z, k): d = np.min(np.linalg.norm(p[:, None]-P[None], axis=-1), 1); return mel(C, H(c), (z == zone_)*pas(r*1.08, r*.92, d))
    return m
def calotte(c, haut=.02, f=1.):
    def m(C, p, n, z, k): ey = k['f']['yeux'][1]; return mel(C, H(c), f*(z == 'tete')*pas(ey+haut, ey+haut+.012, p[:, 1]+.05*np.clip(-p[:, 2], -.1, .3)))
    return m
def nuque(c):
    def m(C, p, n, z, k): return mel(C, H(c), (z == 'tete')*pas(.02, -.01, p[:, 2]-k['f']['tete'][2]))
    return m
def bavette(c, bas=.40, haut=.62, l=.10):
    def m(C, p, n, z, k): return mel(C, H(c), (z == 'tronc')*(p[:, 2] > 0)*pas(bas-.01, bas+.01, p[:, 1])*pas(l*1.1, l*.9, np.abs(p[:, 0])))
    return m
def visage(c, r=1.25):
    def m(C, p, n, z, k): f = k['f']; return mel(C, H(c), np.isin(z, ['tete', 'museau'])*(p[:, 2] > f['tete'][2])*pas(r, r*.9, np.hypot(p[:, 0]/.105, (p[:, 1]-f['tete'][1]+.02)/.10)))
    return m
def oeil_noir(c='2b2628', r=.052, dx=.012, dy=-.004):
    def m(C, p, n, z, k): ex, ey, re = k['f']['yeux']; return mel(C, H(c), np.isin(z, ['tete', 'museau'])*(p[:, 2] > k['f']['tete'][2]-.02)*pas(r*1.12, r*.96, np.hypot((np.abs(p[:, 0])-ex-dx)*.9, p[:, 1]-ey-dy)))
    return m
def bande(c, l=.022):   # bande claire au milieu du front et du museau
    def m(C, p, n, z, k): return mel(C, H(c), np.isin(z, ['tete', 'museau'])*(p[:, 2] > 0)*pas(l*1.15, l*.85, np.abs(p[:, 0])))
    return m
def bandes(c, x=.075, l=.026):
    def m(C, p, n, z, k): return mel(C, H(c), np.isin(z, ['tete'])*pas(l*1.15, l*.85, np.abs(np.abs(p[:, 0])-x)))
    return m
def teint(zones):
    def m(C, p, n, z, k):
        for nom, c in zones.items(): q = z == nom; C[q] = (H(c)*(.82+.36*bruit(p*28))[:, None])[q]
        return C
    return m
def suite(*f):
    def m(C, p, n, z, k):
        for g in f: C = g(C, p, n, z, k)
        return C
    return m
def ecailles(c, e=130):
    def m(C, p, n, z, k): r = np.abs(np.sin(p[:, 0]*e+p[:, 1]*e))*np.abs(np.sin(p[:, 0]*e-p[:, 1]*e)); return mel(C, H(c), .35*pas(.2, .0, r)*np.isin(z, ['tronc', 'poil', 'dos', 'queue']))
    return m

Qt = courbe([(0, .27, -.10), (.01, .20, -.18), (.03, .13, -.26), (.05, .08, -.34)], 9); Qk = courbe([(0, .22, -.09), (.02, .12, -.20), (.06, .05, -.30), (.14, .035, -.36)], 9)
QU = dict(
    ecureuil=(Qe, [.030, .080, .108, .112, .092, .050], .05, 2.1), touffe=(Qr, [.040, .062, .066, .040], .03, 1.7), chat=(Qc, .034, .028, 1.1), souris=(Qs, .013, .005, 0), loutre=(Qk, .050, .018, .9), kangourou=(Qk, .062, .026, .9), vache=(Qt, [.012, .010, .010, .030], .02, 1.2), lezard=(Qk, .055, .010, 0), loup=(Qt, [.035, .060, .058, .026], .03, 1.6))
OR = dict(ronde=(.120, .840, .065, .042, .06), petite=(.122, .835, .042, .028, .05), souris=(.120, .815, .125, .078, .13), pointue=(.098, .845, .100, .050, .10), biche=(.115, .815, .085, .038, .10), longue=(.062, .855, .235, .044, .21), ane=(.075, .860, .170, .040, .16), elephant=(.150, .800, .16, .115, .12))
def M(e, base, clair, sombre=None, o='ronde', q=None, m=None, det=(), plus=None, **k):
    """Mammifère."""
    vs = []; p = dict(zones=k.pop('zones', None), pied=k.pop('pied', None), main=k.pop('mains', None), oreille=k.pop('oreille', 'e8a4a0'), joue=k.pop('joue', 'e89a88')); z = dict(p['zones'] or {}); pz = dict(k.pop('pz', {}))
    if p['pied']: z['pied'] = p['pied']
    if o:
        x, y, h, l, b = OR[o]; dy = k.get('tete', (0, .755))[1]-.755; sx = k.get('tete', (0, 0, 0, .184))[3]/.184; e_ = k.pop('oe', 1); vs.append(oreilles({'petite': 'ronde', 'souris': 'ronde', 'biche': 'longue', 'ane': 'longue', 'elephant': 'ronde'}.get(o, o), x*sx, y+dy, h*e_, l*e_)); k.setdefault('oreilles_os', (x*sx, y+dy, b*e_))
    if q == 'pompon': vs.append(lambda P: [Vol('e', (0, .26, -.145), (.045, .045, .042), 'Tail1', .01, 'pompon')]); pz['pompon'] = 1.6; k['queue_os'] = ((0, .25, -.13), (0, .26, -.15), (0, .27, -.17))
    elif q == 'courte': vs.append(lambda P: [Vol('c', (0, .28, -.11), (0, .27, -.17), 'Tail1', .02, 'queue', .026, .016)]); k['queue_os'] = ((0, .28, -.10), (0, .275, -.14), (0, .27, -.17)); pz.setdefault('queue', .8)
    elif q: Q, a, b, pq = QU[q]; vs.append(queue(Q, a, b, .03)); k['queue_os'] = tiers(Q); pz.setdefault('queue', pq)
    if plus: vs.append(plus)
    A[e] = animal(slug(e), e, e, [], couleur=pelage(base, clair, sombre, m, oreille=p['oreille'], main=p['main'], zones=z, joue=p['joue']), plus=ensemble(*vs) if vs else (lambda P: []), poil_zone=pz, details=list(det), **{'sommet': (0, k.get('tete', (0, 0, 0, 0, .163))[4]-.005, 0), **k})
    A[e].setdefault('c_sourcil', sombre or '3a2a22')
def O(e, base, cl, aile=None, bec='e0a030', l=.055, lb=.017, m=None, det=(), patte='d8a050', q=None, **k):
    """Oiseau : ailes à la place des bras, bec, serres."""
    a = teint({'aile': aile or base}); mm = suite(*( [a]+([m] if m else []) )); z = dict(aigrette=k.pop('huppe', aile or base)); t = k.pop('tete', (0, .735, .01, .165, .152, .145)); vs = [queue([(0, .25, -.08), (0, .13, -.17)] if not q else q, .050, .030, z='aile')]
    if k.pop('aigrettes', 0): vs.append(oreilles('aigrette', .030, .870, .10, .022))
    y = k.pop('yeux', (.076, .762, .050)); A[e] = animal(slug(e), e, e, [], **{**dict(ailes=1, serres=1, tete=t, yeux=y, bouche=(0, .705, lb), bec=bec, bec_l=l, nez=None, museau=None, joues=.35, cou=.085, ventre=(.132, .152, .118), couleur=pelage(base, cl, None, mm, pied=patte, zones=z), sourcils=0, plume=1, poil=(.034, .018), n_poils=4800, leve=.16, queue_os=((0, .24, -.10), (0, .18, -.14), (0, .13, -.17)), plus=ensemble(*vs), poil_zone=dict(aigrette=1.), details=list(det), sommet=(0, t[4]-.005, 0)), **k})
def I(e, base, clair, m=None, det=(), plus=None, membre='2b2320', dos=None, **k):
    """Insecte et compagnie : peau lisse, antennes."""
    zones = dict(pied=membre, dos=dos or base); A[e] = animal(slug(e), e, e, [], **{**dict(lisse=1, tete=(0, .735, .015, .178, .165, .155), yeux=(.080, .765, .064), bouche=(0, .668, .040), nez=None, museau=None, joues=.5, jambe=.034, bras=.027, pied=(.034, .030, .054), ventre=(.118, .150, .112), couleur=pelage(base, clair, None, m, main=membre, zones=zones, joue='ff9a88'), plus=ensemble(*([plus] if plus else [])), details=list(det), c_sourcil='2b2320', rugosite=.42, relief=.35, sommet=(0, .160, 0), zone_bras='membre', zone_jambe='membre'), **k})
    A[e]['couleur'] = pelage(base, clair, None, m, main=membre, zones=dict(zones, membre=membre), joue='ff9a88')
def R(e, base, clair, sombre=None, m=None, det=(), plus=None, q='lezard', **k):
    """Reptile, poisson, amphibien : peau lisse."""
    vs = ([queue(QU[q][0], QU[q][1], QU[q][2], .03)] if q else [])+([plus] if plus else []); 
    if q: k.setdefault('queue_os', tiers(QU[q][0]))
    A[e] = animal(slug(e), e, e, [], **{**dict(lisse=1, tete=(0, .740, .015, .180, .150, .158), yeux=(.092, .800, .058), bouche=(0, .680, .062), nez=None, museau=(-.050, .110, .100, .055, .070), couleur=pelage(base, clair, sombre, m, main=k.pop('mains', None), zones=dict(dict(pied=k.pop('pieds', base)), **k.pop('zones', {})), joue='ff9a88'), plus=ensemble(*vs) if vs else (lambda P: []), details=list(det), c_sourcil=sombre or '2b2320', rugosite=.40, relief=.5, sommet=(0, .145, 0)), **k})
def slug(t): return re.sub('[^a-z0-9]+', '-', unicodedata.normalize('NFD', t.replace('œ', 'oe').replace('Œ', 'oe')).encode('ascii', 'ignore').decode().lower()).strip('-')
dosrond = lambda r=(.150, .190, .110), y=.44, z=-.060: lambda P: [Vol('e', (0, y, z), r, 'Spine1', .012, 'dos')]
long_ = (-.062, .135, .072, .052, .090); large = (.150, .160, .132)

for f in MODELES: (A if f['famille'] == 'animal' else L)[f['espece']] = dict(f)
# ----- mammifères -----
M('Biche', 'b9783f', 'f3dfc2', '7c4a26', 'biche', 'courte', mouchete('f0dcbc', 30, .74, .7, ('dos', 'poil', 'tronc')), nez=(.715, .022, '2a1c1c'), museau=long_, ventre=(.120, .150, .108), pied='4a3328')
M('Martre', '7a4a2c', 'f2dca4', '4e2c1a', 'petite', 'touffe', bavette('f4dfa8', .47, .7, .08), ventre=(.112, .150, .102))
M('Blaireau', '8d8c90', '2f2c30', '4c4a50', 'petite', 'courte', suite(teint({'museau': 'f4efe6'}), lambda C, p, n, z, k: mel(C, H('f4efe6'), (z == 'tete').astype(float)*(p[:, 2] > -.02)), bandes('262327', .078, .032)), mains='2f2c30', pied='2f2c30', ventre=large, c_sourcil='f4efe6')
M('Marcassin', 'a8743f', 'ecd2a4', '6a4322', 'petite', 'courte', raies('f0d8a8', 70, .85, ('dos', 'poil', 'tronc'), .45, True), nez=(.712, .034, 'd68f84'), museau=(-.052, .140, .062, .050, .085), moustaches=0, pied='4a3328')
M('Hermine', 'f6f3ee', 'ffffff', 'd8d2c8', 'petite', 'touffe', lambda C, p, n, z, k: mel(C, H('2b2628'), (z == 'queue')*pas(.30, .33, p[:, 1])*1.), ventre=(.108, .150, .098), c_sourcil='6a625c')
M('Ours', '8a5a34', 'dcb68a', '5c3a20', 'ronde', 'courte', ventre=(.165, .170, .145), tete=(0, .755, .01, .192, .168, .165), nez=(.720, .028, '2a1c1c'), cou=.085)
M('Chauve-souris', '5c4a5e', 'a58ca0', '3a2c3c', 'pointue', None, det=[voiles([((1, .55, -.15), .34, .24, '4a3850'), ((1, -.10, -.15), .28, .20, '564460')])], oe=1.35, nez=(.714, .018, 'd98a94'), ventre=(.112, .140, .102))
M('Cerf', '9c6438', 'ecd0a6', '64401f', 'biche', 'courte', det=[bois()], museau=long_, nez=(.715, .024, '2a1c1c'), pied='4a3328')
M('Loir', 'a59a90', 'f6eee2', '6c625a', 'ronde', 'ecureuil', oeil_noir('4a4240', .046), ventre=(.140, .155, .122))
M('Loup', '8a8f9a', 'f1eee8', '565b68', 'pointue', 'loup', museau=long_, nez=(.715, .024, '24202a'), c_sourcil='3c404c', iris=IRIS['or_'], oe=1.1)
M('Mulot', 'b98350', 'f8ecd8', '7d5530', 'souris', 'souris', tete=(0, .735, .01, .155, .140, .140), yeux=(.068, .775, .056), bouche=(0, .675, .034), nez=(.713, .017, 'e08a8c'), museau=(-.040, .115, .052, .040, .058), ventre=(.112, .138, .105), zones=dict(queue='d8a48c'), mains='eac0a8', pied='eac0a8')
M('Sanglier', '5b4a40', '8f7a68', '382c26', 'pointue', 'courte', det=[criniere('33271f', 12, .06), tube_os([(.045, -.255, .165), (.062, -.235, .185), (.066, -.200, .180)], .008, .004, 'f6efdc', sym=True)], nez=(.712, .036, 'b98078'), museau=(-.052, .145, .064, .052, .090), moustaches=0, ventre=large, oe=.8)
M('Chevreuil', 'c08048', 'f5e6cf', '83522a', 'biche', 'pompon', det=[bois('7a5a3c', .11, 1)], museau=long_, nez=(.715, .022, '2a1c1c'), pied='3f2c22')
M('Lièvre', 'b08a5c', 'f3e8d4', '6f5434', 'longue', 'pompon', oe=1.12, incisives=1, nez=(.717, .015, 'b0705c'), pied=None, iris=IRIS['or_'], ventre=(.116, .152, .106))
M('Chamois', 'a2713f', 'f3e3c4', '553720', 'biche', 'courte', bandes('4a2f1c', .078, .018), det=[tube_os([(.045, -.02, .02), (.055, .08, .02), (.060, .125, -.01), (.062, .115, -.045)], .012, .005, '2e2622', sym=True)], museau=long_, nez=(.715, .022, '2a1c1c'), pied='2e2622')
M('Chèvre', 'f2ece2', 'ffffff', 'b9ab98', 'biche', 'courte', det=[cornes('9a8a72', .13, .05, .07, .016), feuilles([(0, -.265, .115, (0, -1, .25), .085, .045, .2)], 'e6dccc', 'f6f0e6')], museau=long_, nez=(.715, .020, 'd9988e'), pied='4a4038', iris=IRIS['or_'], c_sourcil='8a7a66')
M('Élan', '6b4630', 'a98560', '412a1c', 'biche', 'courte', det=[voiles([((1, .75, .05), .20, .13, 'b08a5c')], 'Head', .885, -.01), tube_os([(.05, -.02, 0), (.12, .06, 0)], .013, .013, 'b08a5c', sym=True)], museau=(-.066, .140, .086, .060, .095), nez=(.705, .034, '2a1c1c'), ventre=large, pied='33241b')
M('Wallaby', 'a8785a', 'f2e2cf', '6e4a36', 'biche', 'kangourou', oe=1.15, nez=(.715, .020, '2e2224'), museau=long_, ventre=(.128, .165, .118), mains='5a3e30')
M('Kangourou', '9a7258', 'f0dfca', '664634', 'ane', 'kangourou', oe=1.05, nez=(.715, .022, '2e2224'), museau=long_, ventre=(.130, .165, .120), mains='5a3a26')
M('Girafon', 'f0c25c', 'fff0cc', 'b07a2a', 'biche', 'vache', mouchete('a4602a', 11, .50, .95, ('dos', 'poil', 'tronc')), det=[tube_os([(.045, -.02, 0), (.05, .06, 0)], .010, .012, '7a4a26', sym=True)], museau=long_, nez=(.712, .018, '6a4a3a'), pied='6a4326', cou=.060, tete=(0, .775, .01, .165, .152, .150))
M('Loutre', '7a5236', 'e2c6a2', '4a3020', 'petite', 'loutre', nez=(.722, .028, '2a1c1c'), museau=(-.052, .118, .092, .058, .062), ventre=(.128, .165, .116))
M('Belette', '80573c', 'fdf6ea', '553622', 'petite', 'loutre', bavette('fdf6ea', .3, .7, .07), ventre=(.105, .150, .096), tete=(0, .750, .01, .165, .145, .148), nez=(.718, .018, 'c77a72'))
M('Lynx', 'c99a62', 'f8ecd8', '7c5a34', 'pointue', 'courte', mouchete('5e4028', 24, .66, .85), det=[tube_os([(.115, -.02, .0), (.125, .045, -.005)], .007, .002, '2b2320', sym=True)], iris=IRIS['or_'], nez=(.715, .020, 'c97a72'), museau=(-.05, .118, .086, .055, .06))
M('Éléphanteau', '9aa3b0', 'c3cad4', '6d7684', 'elephant', 'souris', det=[tube_os([(0, -.03, .165), (.01, -.09, .235), (.04, -.19, .265), (.10, -.225, .275)], .036, .020, '98a1ae')], lisse=1, sommet=(0, 0, 0), oreille='d9a8b4', nez=None, yeux=(.092, .790, .050), ventre=(.158, .165, .140), jambe=.060, rugosite=.62, pied='8d96a4', c_sourcil='59616e')
A['Éléphanteau']['sommet'] = (0, 0, 0); A['Éléphant'] = dict(A['Éléphanteau'], espece='Éléphant', details=A['Éléphanteau']['details']+[tube_os([(.055, -.09, .15), (.075, -.135, .21), (.080, -.105, .265)], .013, .005, 'fbf4e2', sym=True)])
M('Lama', 'e8d2ae', 'fff6e6', 'b2946a', 'ane', 'courte', oe=.62, museau=long_, nez=(.712, .018, '5a4038'), poil=(.034, .006), incisives=1, tete=(0, .775, .01, .165, .152, .150), pied='6a5140')
M('Lapereau', 'd8b48c', 'fff4e4', 'a07e58', 'longue', 'pompon', oe=.72, incisives=1, nez=(.717, .015, 'e08a8c'), ventre=(.112, .138, .104))
M('Saint-bernard', 'b8642e', 'fbf5ea', '6e3718', 'ronde', 'loup', suite(bande('fbf5ea', .045), bavette('fbf5ea', .2, .7, .1)), oe=1.35, nez=(.718, .030, '231c1e'), museau=(-.056, .125, .098, .062, .070), ventre=large, pied='fbf5ea', mains='fbf5ea')
M('Bison', '6a4630', '8d674a', '38241a', 'petite', 'vache', det=[cornes('2e2624', .09, .06, 0, .017), criniere('38241a', 18, .10)], museau=(-.06, .135, .086, .058, .080), nez=(.710, .034, '221a1c'), ventre=large, poil=(.032, .006), pied='2a201c')
M('Chamelon', 'e2b878', 'f8e6c4', 'a87c44', 'petite', 'vache', plus=lambda P: [Vol('e', (0, .50, -.10), (.075, .085, .080), 'Spine2', .04, 'dos')], museau=(-.06, .135, .084, .058, .080), nez=(.708, .020, '7a5a40'), tete=(0, .775, .01, .168, .152, .150), pied='8a6a44')
A['Dromadaire'] = dict(A['Chamelon'], espece='Dromadaire', ventre=(.140, .165, .125))
M('Marmotte', 'a67c4e', 'e8cf9c', '654828', 'petite', 'touffe', incisives=1, ventre=(.160, .172, .138), nez=(.720, .024, '2e2224'))
M('Hamster', 'e0a458', 'fffaf0', 'a8702c', 'ronde', 'pompon', suite(bande('fffaf0', .024), bavette('fffaf0', .2, .7, .1)), joues=.95, ventre=(.150, .150, .130), nez=(.718, .016, 'e58c8c'), oe=.9)
M('Zèbre', 'f6f4f0', 'ffffff', 'b8b4b0', 'biche', 'vache', raies('26232a', 78, .96, seuil=.1), det=[criniere('26232a', 16, .07)], museau=long_, nez=(.708, .034, '2e2a32'), pied='26232a')
M('Poulain', '9a5a30', 'e6c49c', '4c2a16', 'biche', 'vache', bande('fbf3e6', .020), det=[criniere('4a2814', 18, .10), eventail(5, .26, .07, '4a2814', '5e3820', .29, -.11, .35, -1., .3)], museau=(-.064, .142, .078, .056, .090), nez=(.704, .018, '3a2622'), pied='33241c')
M('Faon', 'c98a50', 'f8ead2', '8a5a30', 'biche', 'pompon', mouchete('fff4de', 30, .68, .95, ('dos', 'poil', 'tronc')), oe=1.1, museau=long_, nez=(.715, .020, '3a2622'), ventre=(.108, .140, .100), pied='5a3e2c')
M('Taurillon', '6e4630', 'c8a07c', '40261a', 'biche', 'vache', det=[cornes('e8dcc0', .085, .07, 0, .017), anneau(.62, .001, .001, 'c89a3c', 'Neck')], museau=(-.06, .135, .092, .058, .078), nez=(.706, .044, 'd9988e'), ventre=large, moustaches=0, pied='2a201c')
M('Suricate', 'd0a674', 'f6e8cc', '8c6a40', 'petite', 'chat', suite(oeil_noir('4a3628', .046), raies('9a744a', 90, .45, ('dos', 'poil'), .5)), ventre=(.104, .160, .094), nez=(.715, .020, '3a2a28'), tete=(0, .760, .01, .160, .142, .148))
M('Âne', '8f8a8c', 'f2ece4', '55525a', 'ane', 'vache', visage('f2ece4', .8), det=[criniere('46434a', 14, .06)], museau=(-.064, .142, .080, .056, .088), nez=(.704, .018, '4a4246'), pied='38353c')
M('Renne', '8b6c52', 'efe2ce', '55402e', 'biche', 'pompon', det=[bois('a98a64', .19, 3)], museau=(-.062, .138, .082, .056, .086), nez=(.708, .034, 'c8413a'), poil=(.030, .005), pied='38291f')
M('Panda', 'f8f5ee', 'ffffff', 'cfc8bc', 'ronde', 'pompon', suite(oeil_noir('24212a', .056, .010, -.010), teint({'poil': '2a262e', 'oreille': '2a262e'}), lambda C, p, n, z, k: mel(C, H('2a262e'), (z == 'tronc')*pas(.47, .49, p[:, 1])*1.)), oreille='3a343c', mains='2a262e', pied='2a262e', ventre=(.165, .170, .145), c_sourcil='24212a')
M('Gazelle', 'cf9150', 'fff6e8', '7c4e24', 'biche', 'courte', bandes('6a4022', .078, .012), det=[cornes('4a3a30', .19, .035, .05, .013)], museau=long_, nez=(.714, .020, '2e2224'), ventre=(.106, .148, .098), pied='38291f')
M('Capybara', 'a8703e', 'c99a68', '6e4522', 'petite', None, museau=(-.050, .135, .100, .070, .085), nez=(.728, .036, '4a3028'), ventre=large, incisives=1)
M('Teckel', '9a4f26', 'd98f52', '5c2c14', 'ronde', 'chat', oe=1.45, museau=(-.058, .148, .066, .048, .100), nez=(.716, .026, '221a1c'), ventre=(.118, .170, .108))
M('Mangouste', '9c8468', 'd8c4a4', '5c4a38', 'petite', 'loup', museau=(-.050, .132, .062, .046, .080), nez=(.713, .020, 'a8665c'), ventre=(.108, .155, .098), iris=IRIS['or_'])
M('Tigre blanc', 'f4f1ec', 'ffffff', 'b8b2aa', 'ronde', 'chat', raies('2a262c', 74, .94, seuil=.42), iris=IRIS['bleu'], nez=(.716, .026, 'e08e94'), museau=(-.052, .120, .096, .060, .064), ventre=(.142, .162, .124))
M('Rat', '8b8590', 'e0d8d6', '59545e', 'souris', 'souris', oe=.85, tete=(0, .740, .01, .160, .144, .146), museau=(-.045, .130, .056, .044, .076), nez=(.710, .018, 'e08a8c'), zones=dict(queue='dba0a0'), mains='e6b3b0', pied='e6b3b0', incisives=1)
A['Rat des moissons'] = None
M('Rat des moissons', 'd9954a', 'fff4e0', 'a0652a', 'souris', 'souris', oe=.7, tete=(0, .735, .01, .152, .138, .140), yeux=(.066, .775, .054), bouche=(0, .675, .034), nez=(.713, .016, 'e08a8c'), museau=(-.040, .115, .052, .040, .058), ventre=(.104, .132, .098), zones=dict(queue='dba68c'), mains='eac0a8', pied='eac0a8')
M('Baleineau', '4a7fb0', 'e6f1f8', '2f5a86', None, None, lisse=1, det=[eventail(2, .16, .13, '4a7fb0', '4a7fb0', .26, -.14, .9, .2, .2), tube_os([(.0, -.01, 0), (.0, .05, 0), (.035, .085, 0)], .007, .009, 'a9dcf6'), tube_os([(.0, -.01, 0), (.0, .05, 0), (-.035, .085, 0)], .007, .009, 'a9dcf6')], tete=(0, .735, .01, .205, .165, .170), nez=None, museau=(-.055, .100, .125, .060, .080), bouche=(0, .678, .066), yeux=(.100, .770, .050), ventre=(.160, .165, .140), rugosite=.35, pied='3f719f')
M('Dauphin', '6fa0c4', 'eff6fa', '47749a', None, None, lisse=1, det=[eventail(2, .16, .11, '6fa0c4', '6fa0c4', .26, -.14, .9, .2, .2), feuilles([(0, -.03, -.09, (0, .8, -.7), .12, .08, .3)], '5f90b4', '5f90b4')], nez=None, museau=(-.045, .165, .054, .034, .100), bouche=(0, .690, .040), yeux=(.092, .775, .052), rugosite=.32, pied='5f90b4')

# ----- oiseaux -----
O('Corbeau', '3a3a48', '54546a', '2a2a38', '2e2c34', .075, .020, patte='3a3840', iris=IRIS['bleu'])
O('Choucas', '4a4a58', '7a7a8c', '30303e', '2e2c34', .058, .018, m=nuque('9a9aac'), patte='3a3840', iris=('8aa0b0', 'e2eef4'))
O('Geai', 'c89a86', 'eed8ca', '3f78c4', '3a3438', .058, .018, m=mouchete('2a2a38', 34, .6, .7, ('aile',)), aigrettes=1, huppe='b98672')
O('Moineau', '9c6e48', 'e8dccc', '6e4628', '5a5048', .038, .018, m=suite(calotte('8a8580', .035), bavette('3a302c', .54, .7, .05)), patte='c98a78')
O('Rossignol', 'a4714a', 'f2e6d2', '84522e', '9a7a5a', .042, .014)
O('Pie', '2e2e3a', 'fbfaf6', '2f4a6a', '2a2830', .062, .017, m=bavette('2e2e3a', .52, .75, .16), patte='33303a', q=[(0, .25, -.08), (0, .06, -.24)])
O('Rouge-gorge', '8c7454', 'fbf2e4', '74603f', '5a4a3a', .038, .014, m=suite(visage('ea6a26', 1.35), bavette('ea6a26', .44, .7, .13)))
O('Faucon', '6e7484', 'f3e4cc', '4c5262', 'e0b03a', .040, .021, m=suite(mouchete('4a4038', 32, .62, .8, ('tronc',)), calotte('444a5a', .02)), iris=IRIS['brun'], sourcils=1, c_sourcil='30343f')
O('Cigogne', 'fbfaf6', 'ffffff', '2e2c34', 'e0482c', .150, .017, patte='e0482c')
O('Mésange', 'f2d23c', 'fbe36a', '5f8fc0', '3a3438', .032, .014, m=suite(calotte('2a3a5c', .012), tache('fbfaf4', [(.115, .715)], .048), bavette('2a3a5c', .2, .7, .018)))
O('Hirondelle', '2f4478', 'fbf4e8', '26386a', '2e2c34', .034, .017, m=visage('c2542c', .55), q=[(0, .25, -.08), (0, .06, -.22)])
O('Aigle', '6a4326', 'a87a4e', '4c2e1a', 'f0b428', .060, .026, m=lambda C, p, n, z, k: mel(C, H('fbf5ea'), (z == 'tete')*1.), iris=IRIS['or_'], sourcils=1, c_sourcil='5a3a20', ventre=(.150, .165, .128))
O('Cygne', 'fdfcf9', 'ffffff', 'f3f0ea', 'f08a2c', .070, .022, m=tache('2a2628', [(0, .735)], .026), patte='3a3840', cou=.060)
O('Martin-pêcheur', '1f86b8', 'f08a3c', '1672a4', '2e2c34', .110, .016, m=suite(tache('fdf8ee', [(.125, .715)], .036), tache('f08a3c', [(.105, .765)], .045)), patte='e0603c')
O('Mouette', 'fbfaf6', 'ffffff', 'aab4c2', 'f0b428', .064, .017, patte='f0a43a', iris=IRIS['or_'])
O('Colombe', 'fdfbf7', 'ffffff', 'f2eee8', 'e59a94', .038, .015, patte='e08a84')
O('Coucou', '8a94a4', 'eef0f2', '6c7686', 'e0b03a', .044, .015, m=raies('5c6472', 90, .7, ('tronc',), .4), iris=IRIS['or_'])
O('Héron', 'a4b0c0', 'f4f5f7', '76849a', 'e8a83c', .150, .016, m=bandes('2e3242', .085, .020), aigrettes=1, huppe='2e3242', patte='b89a5a', cou=.060)
O('Canard', '9a8a78', 'e6dccc', '7c6c5c', 'f0b030', .078, .032, m=suite(lambda C, p, n, z, k: mel(C, H('1f7a50'), (z == 'tete')*1.), bavette('8a4a2c', .46, .58, .2)), patte='f08a2c')
O('Merle', '2c2a32', '45424e', '24222a', 'f2a428', .050, .016, patte='6a4a3a')
O('Perroquet', '2fa84a', 'f2d43c', '2a6fc4', '3a3438', .046, .026, m=visage('e8392c', 1.1), patte='6a6468', iris=IRIS['or_'])
O('Ara', '1f7ac8', 'f4c22c', '1a62ac', '2e2c34', .052, .028, m=visage('fbf5ea', .95), patte='4a4448', q=[(0, .25, -.08), (0, .04, -.24)], iris=IRIS['or_'])
O('Perdrix', 'b08a64', 'e8d8c0', '84603c', 'd8432c', .034, .017, m=suite(visage('f6e2c4', .9), raies('7a3c28', 60, .7, ('tronc',), .5)), patte='d8604c')
O('Pinson', '8fa4b8', 'e2a084', '5e4636', '8a94a4', .036, .016, m=suite(calotte('6f8ca8', .02), mouchete('fbf7ee', 20, .72, .9, ('aile',))))
O('Pic-vert', '6fa03c', 'd8e6b4', '52822c', '4a4a54', .092, .014, m=suite(calotte('d8302a', .02), oeil_noir('2e2c34', .040)), patte='7a7a74')
O('Étourneau', '3f3a5c', '6a5f8a', '332f4c', 'e8c23c', .054, .014, m=mouchete('e8dcc4', 44, .66, .9, ('tronc', 'aile', 'tete')))
O('Toucan', '2a2830', 'fbfaf2', '24222a', 'f6a020', .150, .034, m=visage('fbf3d2', 1.0), patte='4a86b8', iris=IRIS['bleu'])
O('Coq', 'c85a22', 'e88f3c', '7a2e18', 'e8b43c', .042, .018, m=lambda C, p, n, z, k: mel(C, H('e8a43c'), (z == 'tete')*1.), det=[crete('d82a2a', 5, .075, .055), boule((.016, .655, .165), (.014, .028, .010), 'd82a2a', 'Head'), boule((-.016, .655, .165), (.014, .028, .010), 'd82a2a', 'Head'), eventail(7, .30, .07, '1f5a4a', '2e7a5c', .28, -.12, .6, .9, .9)])
O('Vautour fauve', 'b08a5c', 'd8bc94', '6a4c30', '5a544c', .064, .024, m=lambda C, p, n, z, k: mel(C, H('f0e4d4'), (z == 'tete')*1.), det=[anneau(.60, .085, .030, 'fbf5ea', 'Spine2')], sourcils=1, c_sourcil='7a6448', patte='8a847c', ventre=(.150, .165, .128))
O('Pingouin', '2e3040', 'fdfcf8', '282a38', '2e2c34', .052, .022, m=visage('fdfcf8', .9), patte='4a4650')
O('Manchot', '33384c', 'fdfcf8', '2a2e40', 'f0a030', .046, .016, m=suite(visage('fdfcf8', 1.0), tache('f6b83c', [(.128, .730)], .040)), patte='f0a030')
O('Alouette', 'b8936a', 'f4e8d2', '8e6a44', '8a745a', .040, .014, m=mouchete('6e4e30', 36, .64, .7, ('tronc', 'aile', 'tete')), aigrettes=1, huppe='9c7650')
O('Oie', 'f6f3ec', 'ffffff', 'e2dace', 'f09a34', .064, .028, patte='f09a34', cou=.062, ventre=(.150, .160, .130))
O('Pigeon', '8c98ac', 'b8c0cc', '6c788e', '4a4650', .040, .015, m=bavette('6a9a84', .54, .66, .2), patte='d86a60', iris=('b8542c', 'f0a05c'))
O('Tourterelle', 'd2b8a4', 'ecdccc', 'ac8c74', '5a5048', .036, .014, m=raies('2e2c34', 1, 0), det=[anneau(.605, .080, .008, '33303a', 'Neck')], patte='d86a60')
O('Grue', 'aab4c0', 'e8ecf0', '7c8898', '8a7a5a', .120, .015, m=suite(calotte('d23a34', .045), bandes('fbfaf6', .10, .03)), patte='4a4650', cou=.058)
O('Oison', 'f6dc6a', 'fff2b4', 'e8c84c', 'f09a4c', .054, .026, patte='f09a4c', ventre=(.120, .138, .110))
O('Paon', '1f5ab8', '2f86c4', '8a6a44', '8a8478', .044, .015, m=tache('fbfaf4', [(.080, .800), (.085, .725)], .026), aigrettes=1, huppe='2a7ac0', det=[eventail(11, .56, .13, '2f8a5a', '3fa06a', .26, -.13, 1.35, .95, .05, ('d8a83c', '1f4ab8'))])
O('Pélican', 'fbf8f2', 'ffffff', 'e6e0d4', 'f2b03c', .150, .030, det=[boule((0, .672, .190), (.028, .030, .055), 'f6c86a', 'Head')], patte='e8923c')
O('Buse', '8a5c38', 'eedcbc', '6a4426', 'e8b43c', .042, .021, m=mouchete('6a4426', 26, .58, .85, ('tronc',)), sourcils=1, c_sourcil='4c301c', iris=IRIS['or_'])
O('Oiseau kiwi', '8a6444', 'a8825c', '7a5638', 'd8c0a0', .150, .011, patte='b8a080', ventre=(.155, .160, .138), poil=(.036, .006), plume=0)
O('Flamant rose', 'f48ca4', 'fbc0cc', 'e86a8a', 'fbf0ec', .070, .024, det=[boule((0, .672, .200), (.018, .016, .022), '2e2830', 'Head')], patte='f07a94', cou=.056)
O('Harfang des neiges', 'fbf9f4', 'ffffff', 'ece8e0', '3a363c', .044, .017, m=mouchete('6a6468', 40, .70, .8, ('tronc', 'aile')), iris=IRIS['or_'], tete=(0, .735, .01, .176, .160, .145), patte='f3efe6', ventre=(.148, .165, .125))
O('Arlequin plongeur', '4a6488', '8a6a5c', '34486a', '7a8090', .050, .024, m=suite(tache('fdfcf6', [(0, .745), (.135, .765)], .030), bavette('b0583a', .28, .42, .2)), patte='8a7a6a')
A['Chouette effraie'] = dict(A['Chouette'], espece='Chouette effraie', bec='f0d8c0', couleur=pelage('dba860', 'fffaf0', '9a7440', m_hibou('fffdf6', 'c89a5c', 'c8a070'), pied='e8d0b4'))

# ----- petites bêtes -----
P7 = [(0, .55, -.16), (.085, .52, -.13), (-.085, .52, -.13), (.095, .40, -.14), (-.095, .40, -.14), (.045, .30, -.14), (-.045, .30, -.14)]
I('Coccinelle', '2e2a30', '4a444c', suite(visage('f8d8b8', 1.3), pois('1f1c22', P7, .034), lambda C, p, n, z, k: mel(C, H('1f1c22'), (z == 'dos')*pas(.007, .004, np.abs(p[:, 0])))), [antennes()], dosrond((.165, .195, .115)), dos='e0261f')
I('Fourmi', '8a3a22', 'c06a44', visage('f0b890', 1.25), [antennes('5a2414', l=.15)], lambda P: [Vol('e', (0, .30, -.13), (.105, .110, .125), 'Hips', .02, 'dos')], '5a2414', '74301c')
I('Papillon', '4a3a5c', 'e8c8a8', visage('fbdcc0', 1.3), [antennes('3a2c4a', 'f2a83c', .15), voiles([((1, .75, -.2), .40, .32, 'f28a2c'), ((1, -.45, -.2), .30, .27, 'f8b84c')]), voiles([((1, .75, -.2), .22, .16, 'ffd87a'), ((1, -.45, -.2), .16, .14, 'ffe6a0')], z=-.094)], membre='3a2c4a')
I('Escargot', 'e8c49a', 'fbe8cc', lambda C, p, n, z, k: mel(C, H('8a4e28'), (z == 'dos')*pas(.2, .6, np.sin(np.hypot(p[:, 1]-.46, p[:, 2]+.15)*110+np.arctan2(p[:, 1]-.46, p[:, 2]+.15)))), [antennes('dcae82', 'c89468', .11, .009)], lambda P: [Vol('e', (0, .46, -.15), (.095, .165, .165), 'Spine1', .01, 'dos')], 'dcae82', 'd8904c', pied=(.040, .030, .066))
I('Abeille', 'f6b822', 'fbe08a', raies('33281e', 62, .96, ('tronc', 'dos'), .1), [antennes(), voiles([((1, .7, -.35), .26, .15, 'e4f2fa'), ((1, .1, -.35), .19, .12, 'd6eaf6')])], lambda P: [Vol('e', (0, .30, -.10), (.110, .120, .110), 'Hips', .03, 'tronc')])
I('Luciole', '5a4030', '8a6a4c', suite(visage('f4d2a8', 1.25), lambda C, p, n, z, k: mel(C, H('d8ff5a'), (z == 'lueur')*1.)), [antennes(), voiles([((1, .5, -.35), .25, .14, '7a5a3c')]), boule((0, .285, -.15), (.085, .080, .075), 'dcff4a', 'Hips')])
I('Scarabée', '1f4a42', '3a7a68', suite(visage('e8c8a0', 1.2), lambda C, p, n, z, k: mel(C, H('0f2a28'), (z == 'dos')*pas(.007, .004, np.abs(p[:, 0])))), [tube_os([(0, -.02, .06), (0, .06, .10), (0, .13, .08)], .016, .008, '1a3a34')], dosrond((.165, .200, .115)), '1a3a34', '1f7a62')
I('Chenille', '8cc84a', 'd8ee9a', raies('5a9a2c', 60, .6, ('tronc', 'dos'), .3), [antennes('5a8a2c', 'f2a83c')], lambda P: [Vol('e', (0, .24, -.13), (.095, .090, .090), 'Tail1', .02, 'dos'), Vol('e', (.02, .16, -.24), (.085, .080, .080), 'Tail2', .02, 'dos'), Vol('e', (.07, .10, -.33), (.070, .066, .066), 'Tail3', .02, 'dos')], 'e8803c', queue_os=((0, .24, -.13), (.02, .16, -.24), (.07, .10, -.33)))
I('Grillon', '5a4030', 'a88058', visage('d8ac7c', 1.25), [antennes('38261c', l=.20, r=.004), voiles([((.45, -.8, -.5), .27, .11, '6e5038')])], membre='4a3224')
A['Cigale'] = dict(A['Grillon'], espece='Cigale', couleur=pelage('8a7a4a', 'd8cc9c', None, visage('e0d0a0', 1.25), main='6a5c38', zones=dict(pied='6a5c38', membre='6a5c38'), joue='ff9a88'), details=[antennes('4a4028', l=.07), voiles([((.55, -.75, -.5), .34, .15, 'd8e4d8')])])
I('Araignée', '5c4a78', '8a78a8', visage('d8c4e8', 1.2), [tube_os([(.09, .46, -.06), (.24, .60, -.10), (.33, .40, -.06), (.37, .25, .0)], .014, .009, '4a3a64', 'Spine1', sym=True, haut=False), tube_os([(.09, .40, -.07), (.24, .44, -.16), (.31, .25, -.16), (.33, .10, -.14)], .014, .009, '4a3a64', 'Spine', sym=True, haut=False)], lambda P: [Vol('e', (0, .34, -.13), (.130, .130, .120), 'Hips', .03, 'dos')], '4a3a64', '4a3a68')
I('Cloporte', '7a7c88', 'a8aab4', lambda C, p, n, z, k: mel(C, H('565862'), .8*(z == 'dos')*pas(.6, .9, np.sin(p[:, 1]*105))), [antennes('565862')], dosrond((.160, .205, .115)), '5e606c', '8a8c98')
I('Libellule', '2a9aa8', '8adce0', raies('1f6a78', 70, .6, ('tronc', 'queue'), .4), [antennes('1f5a66', l=.07), voiles([((1, .35, -.25), .40, .12, 'cdeef4'), ((1, -.05, -.25), .36, .11, 'b8e4ee')])], queue(QU['lezard'][0], .032, .012, .02), '1f6a78', queue_os=tiers(Qk), yeux=(.094, .775, .074))
I('Mouche', '4a5260', '7a8494', visage('c4ccd4', 1.2), [antennes(l=.06), voiles([((.75, -.35, -.5), .28, .16, 'dbe8f0')])], yeux=(.098, .775, .078), iris=('8a1f1f', 'e0605a'))

# ----- reptiles, amphibiens, poissons -----
R('Salamandre', '26242a', '3c3840', None, mouchete('f8c820', 13, .57, 1., ('tronc', 'poil', 'queue', 'tete'), True), pieds='26242a')
R('Tortue', '8aa84a', 'dce6a4', '5c7a2c', lambda C, p, n, z, k: mel(C, H('4a3a1c'), .9*(z == 'dos')*pas(.12, .03, np.abs(np.sin(p[:, 0]*26))*np.abs(np.sin(p[:, 1]*24+.6)))), plus=dosrond((.175, .205, .125), .43, -.07), zones=dict(dos='8a6a34'), q=None, ventre=(.140, .155, .118), pieds='7a9840')
R('Grenouille', '5cb83c', 'e8f6b8', '3a8a24', q=None, plus=lambda P: [Vol('e', (s*.092, .868, .045), (.060, .058, .058), 'Head', .03, 'tete') for s in (1, -1)], yeux=(.092, .872, .056), bouche=(0, .705, .088), tete=(0, .735, .015, .195, .140, .160), ventre=(.142, .150, .124), sourcils=0, iris=IRIS['or_'], sommet=(0, .12, 0))
A['Crapaud'] = dict(A['Grenouille'], espece='Crapaud', couleur=pelage('94784c', 'e6d6ac', '5e4a2a', mouchete('6a5230', 24, .58, .8, ('tronc', 'poil', 'tete'), True), zones=dict(pied='846a42')), ventre=(.158, .160, .136))
R('Caméléon', '4cb85c', 'f0e68a', '2a8a3e', raies('f2b83c', 55, .7, seuil=.5), [crete('2f9a4a', 4, .08, .07, 0, .0)], plus=queue(courbe([(0, .24, -.09), (.03, .13, -.20), (.10, .10, -.29), (.17, .17, -.31), (.15, .24, -.28), (.10, .22, -.27)], 11), .036, .012, .01), q=None, queue_os=((0, .24, -.09), (.05, .12, -.23), (.12, .11, -.30)), yeux=(.096, .800, .062))
R('Lézard', '7aa83c', 'e8eeb0', '4c7a22', ecailles('4a7a26'), [crete('5c8a2c', 5, .05, .05, 0, .02)])
R('Vipère', '9a8458', 'e2d6b0', '5c4a2c', suite(ecailles('5c4a2c'), raies('4c3820', 46, .8, seuil=.4)), plus=queue(courbe([(0, .20, -.08), (.06, .08, -.20), (.22, .05, -.22), (.30, .05, -.05), (.22, .05, .10)], 11), .060, .016, .03), q=None, queue_os=((0, .2, -.08), (.12, .06, -.21), (.29, .05, -.08)), iris=IRIS['or_'])
nage = lambda c, c2: [eventail(4, .17, .10, c, c2, .24, -.13, .75, .5, .15), feuilles([(0, -.03, -.05*i, (0, 1, -.35), .11-.02*i, .10, .1) for i in range(3)]+[(.003, -.03, -.05*i, (0, 1, -.35), .11-.02*i, .10, -.1) for i in range(3)], c, c2), voiles([((1, -.25, -.2), .13, .10, c)], y=.42, z=-.03)]
for nom_, b_, c_, s_, m_ in (('Saumon', 'f08a6c', 'fde6d8', 'b8584a', mouchete('6a3a3a', 34, .70, .7, ('tronc', 'tete'), True)), ('Truite', '8a9a5c', 'f4ead0', '5a6a38', mouchete('c0392c', 30, .70, .8, ('tronc', 'tete'), True)), ('Carpe', 'e8902c', 'fdeccb', 'a85a14', mouchete('fbf6ec', 9, .58, .95, ('tronc', 'tete', 'poil'), True)), ('Anguille', '4a5a4c', 'c8d0a8', '2c382e', None)):
    R(nom_, b_, c_, s_, suite(ecailles(s_), m_) if m_ else ecailles(s_), nage(b_, s_) if nom_ != 'Anguille' else [crete(s_, 6, .05, .05, 0, .03)], q=None if nom_ != 'Anguille' else 'kangourou', museau=(-.045, .105, .085, .052, .066), yeux=(.098, .775, .058), rugosite=.30)
R('Crabe', 'e0432a', 'f8a07a', 'a8281a', q=None, det=[tube_os([(.10, .34, .0), (.22, .28, -.02), (.27, .14, 0)], .014, .008, 'c8361f', 'Hips', sym=True, haut=False), boule((.330, .425, .02), (.050, .042, .030), 'e8553a', 'LeftHand'), boule((-.330, .425, .02), (.050, .042, .030), 'e8553a', 'RightHand')], ventre=(.165, .135, .125), main=.040)
R("Bernard-l'ermite", 'e8703c', 'fbd2ac', 'b04a20', lambda C, p, n, z, k: mel(C, H('c89a6a'), (z == 'dos')*pas(.3, .7, np.sin(p[:, 1]*70+p[:, 2]*45))), [antennes('c8562a', l=.14)], lambda P: [Vol('e', (0, .42, -.13), (.135, .155, .125), 'Spine1', .012, 'dos'), Vol('e', (.02, .56, -.21), (.080, .090, .080), 'Spine1', .04, 'dos'), Vol('e', (.035, .66, -.26), (.040, .055, .042), 'Spine1', .04, 'dos')], q=None, zones=dict(dos='f4e2c4'))
R('Hippocampe', 'f2b03c', 'fdeab4', 'c07a1c', raies('d88a24', 80, .6, ('tronc', 'queue', 'poil'), .4), [crete('e88a2c', 6, .06, .05, 0, .06), voiles([((.6, .1, -1), .13, .11, 'f8cf74')])], plus=queue(courbe([(0, .22, -.07), (0, .11, -.15), (.02, .07, -.26), (.05, .15, -.31), (.05, .20, -.26)], 10), .044, .010, .01), q=None, queue_os=((0, .22, -.07), (.01, .09, -.18), (.03, .09, -.28)), museau=(-.045, .150, .040, .036, .090), bouche=(0, .690, .026))

# ----- plantes -----
def V(e, base, sombre=None, forme='rond', m=None, haut=(), rug=.42, **k):
    b = FORMES[forme]; s = b.get('sommet', (0, .19, 0)); L[e] = vege(slug(e), e, e, [], **{**b, **dict(couleur=(base, sombre, m, k.pop('joue', 'ff8d8d')), details=list(haut), sommet=s, rugosite=rug), **k})
FORMES = dict(
    rond={}, plat=dict(tete=(0, .650, .005, .218, .180, .190), fruit=[(0, 0, 0, .220, .172, .192)], sommet=(0, .160, 0), bouche=(0, .568, .050), yeux=(.088, .650, .068)),
    ovale=dict(tete=(0, .665, .005, .185, .230, .172), fruit=[(0, 0, 0, .185, .222, .172)], sommet=(0, .212, 0), yeux=(.080, .660, .066)),
    long=dict(tete=(0, .680, .005, .150, .262, .145), fruit=[(0, -.070, 0, .148, .170, .142), (0, .085, 0, .140, .165, .134, .14)], sommet=(0, .240, 0), yeux=(.068, .665, .058), bouche=(0, .582, .040)),
    racine=dict(tete=(0, .655, .005, .178, .235, .165), fruit=[(0, .075, 0, .178, .145, .165), (0, -.055, .002, .145, .165, .138, .14)], yeux=(.076, .665, .063), sommet=(0, .205, 0)),
    poire=dict(tete=(0, .660, .005, .190, .240, .175), fruit=[(0, -.060, 0, .192, .160, .176), (0, .100, 0, .118, .130, .112, .17)], yeux=(.080, .632, .065), bouche=(0, .545, .046), sommet=(0, .215, 0)),
    coeur=dict(fruit=[(.050, .008, 0, .165, .188, .180), (-.050, .008, 0, .165, .188, .180, .08), (0, -.06, 0, .160, .140, .160, .10)], sommet=(0, .168, 0)),
    pointu=dict(tete=(0, .660, .005, .200, .225, .180), fruit=[(0, -.030, 0, .200, .170, .180), (0, .120, 0, .090, .110, .085, .18)], sommet=(0, .220, 0), yeux=(.083, .640, .068), bouche=(0, .555, .048)),
    courbe_=dict(tete=(0, .680, .005, .140, .250, .140), fruit=[(.02, -.105, 0, .125, .125, .125), (0, 0, .004, .138, .130, .136, .12), (.018, .105, 0, .120, .125, .118, .12), (.060, .190, 0, .080, .090, .078, .10)], sommet=(.075, .270, 0), yeux=(.064, .690, .056), bouche=(0, .608, .038)),
    bulbe=dict(fruit=[(0, -.010, 0, .212, .180, .188), (0, .130, 0, .090, .110, .085, .16)], sommet=(0, .225, 0)),
    cotes=dict(tete=(0, .655, .005, .222, .180, .196), fruit=[(.150*np.sin(a), 0, .120*np.cos(a), .098, .172, .092, .020) for a in np.linspace(0, 2*np.pi, 8, False)]+[(0, 0, .02, .170, .160, .150, .03)], sommet=(0, .155, 0), bouche=(0, .572, .054), yeux=(.090, .655, .070)),
    grappe=dict(tete=(0, .665, .005, .205, .225, .185), fruit=[(0, 0, .010, .150, .165, .150)]+[(.150*np.cos(e)*np.sin(a), .185*np.sin(e), .130*np.cos(e)*np.cos(a), .062, .062, .060, .010) for e in (-.95, -.45, .05, .55, 1.05) for a in np.linspace(0, 2*np.pi, 9 if abs(e) < .7 else 6, False)+e*3 if not (np.cos(a) > .55 and -.7 < e < .3)], sommet=(0, .215, 0)),
    cosse=dict(tete=(0, .685, .005, .118, .268, .120), fruit=[(0, -.135, 0, .108, .110, .108), (0, -.02, .006, .122, .120, .122, .06), (0, .100, 0, .108, .105, .106, .06), (0, .200, 0, .070, .085, .068, .08)], sommet=(0, .280, 0), yeux=(.056, .680, .052), bouche=(0, .600, .034)),
    chapeau=dict(tete=(0, .650, .005, .165, .185, .155), fruit=[(0, -.040, 0, .158, .150, .150), (0, .135, 0, .245, .105, .225, .02)], sommet=(0, .235, 0), yeux=(.070, .632, .058), bouche=(0, .555, .042)),
    fleur=dict(tete=(0, .665, .005, .170, .170, .150), fruit=[(0, 0, .02, .165, .165, .130)], sommet=(0, .155, 0), yeux=(.073, .668, .062), bouche=(0, .588, .044)))
f1, f2 = '4f9a3a', '8ccf5a'
F2 = lambda l=.16, w=.085, c1=f1, c2=f2: feuilles([(0, .01, 0, (.8, .55, .2), l, w, .5), (0, .01, 0, (-.75, .45, .1), l*.8, w*.8, .5)], c1, c2)
F1 = lambda l=.16, w=.085, c1=f1, c2=f2: feuilles([(0, .01, 0, (.8, .55, .2), l, w, .5)], c1, c2)
TI = lambda c='6a4326', h=.07, r=.012: tige([(0, -.02, 0), (.005, h*.5, 0), (.02, h, 0)], r, r*1.15, c)
ETO = lambda n=6, l=.10, w=.055, c1=f1, c2=f2: couronne(n, l, w, 1.0, .3, .015, c1, c2)
TOUF = lambda n=9, l=.22, w=.08, c1='3f8a34', c2='7fc455', e=.55, o=.1: feuilles([(.03*np.sin(a), -.01, .03*np.cos(a), (np.sin(a)*(e*.4+e*(i % 3)/3), 1.0, np.cos(a)*(e*.4+e*(i % 3)/3)), l*(.85+.25*np.sin(i*2.)**2), w, .15+.25*(i % 2), o*.3) for i, a in enumerate(np.arange(n)*2.4)], c1, c2)
def petales(n, l, w, c1, c2, y=0., z=-.045, rangs=1, r=.115, arr=.25, d0=0.):
    def g(x):
        o = np.array(x['f']['tete'][:3])+[0, y, z]; a_, b_ = lin(H(c1)), lin(H(c2))
        for k in range(rangs):
            for i, a in enumerate(np.linspace(0, 2*np.pi, n, False)+k*np.pi/n+d0):
                d = np.array([np.sin(a), np.cos(a), .10-arr*k]); p, m, t, v = feuille(o+d*[r, r, .02]-[0, 0, .018*k], d, (0, 0, 1), l*(1+.10*k), w, .25, 0, 12, 7, .75); u = np.clip(np.linalg.norm(p-o, axis=1)/(r+l), 0, 1)[:, None]; C = (a_*(1-u)+b_*u)*v[:, None]; x['D'].plus(p, m, t, C.clip(0, 1), 'Head'); x['D'].plus(p-m*.002, -m, t[:, ::-1], (C*.8).clip(0, 1), 'Head')
    return g
def feuillage(n, l, w, c1, c2, rangs=2, y=.02, onde=.2):   # feuilles de chou autour de la tête, visage dégagé
    def g(x):
        o = np.array(x['f']['tete'][:3]); R_ = x['f']['tete'][3:]; a_, b_ = lin(H(c1)), lin(H(c2))
        for k in range(rangs):
            for i, a in enumerate(np.linspace(1.2-.08*k, 2*np.pi-1.2+.08*k, n)):
                q = o+np.array([np.sin(a)*R_[0]*(.90+.05*k), y-.15, np.cos(a)*R_[2]*(.90+.05*k)]); d = np.array([np.sin(a)*(.30+.30*k), 1., np.cos(a)*(.30+.30*k)]); p, m, t, v = feuille(q, d, (np.sin(a), .1, np.cos(a)), l*(1-.10*k), w*1.15, .30-.30*k, onde*.25, 18, 9, .8); u = np.clip((p[:, 1]-q[1])/l, 0, 1)[:, None]; C = (a_*(1-u)+b_*u)*v[:, None]
                x['D'].plus(p, m, t, C.clip(0, 1), 'Head'); x['D'].plus(p-m*.002, -m, t[:, ::-1], (C*.82).clip(0, 1), 'Head')
    return g
fr = lambda z: z == 'fruit'
def mr(c, n=8, f=.8, s=.55, on=1.5):   # bandes verticales
    def m(C, h, p, n_, z, k): a = np.arctan2(p[:, 0], p[:, 2]); return mel(C, H(c), f*fr(z)*pas(s-.1, s+.1, .5+.5*np.cos(a*n+np.sin(p[:, 1]*38)*on*.4))), h
    return m
def mp(c, e=80, s=.76, f=.55, r=0):   # points
    def m(C, h, p, n, z, k): b = bruit(p*e); return mel(C, H(c), f*fr(z)*pas(s, s+.06, b)), h-r*fr(z)*b
    return m
def mh(c, bas=.55, haut=.95, f=.85):   # dégradé vers le haut
    def m(C, h, p, n, z, k): return mel(C, H(c), f*fr(z)*pas(bas, haut, k['u'])), h
    return m
def mb(c, bas=.40, haut=.08, f=.85):
    def m(C, h, p, n, z, k): return mel(C, H(c), f*fr(z)*pas(bas, haut, k['u'])), h
    return m
def ma(c, n=16, f=.6, r=5):   # anneaux
    def m(C, h, p, n_, z, k): s = pas(.72, .95, .5+.5*np.sin(k['u']*n*6.28+bruit(p*12)*1.5)); return mel(C, H(c), f*fr(z)*s), h-r*fr(z)*s
    return m
def me(c, e=44, f=.8, r=9):   # écailles, peau d'ananas, litchi
    def m(C, h, p, n, z, k): a = np.arctan2(p[:, 0], p[:, 2])*.18; s = np.abs(np.sin((a+p[:, 1])*e))*np.abs(np.sin((a-p[:, 1])*e)); return mel(C, H(c), f*fr(z)*pas(.28, .05, s)), h+r*fr(z)*np.sqrt(s)
    return m
def mt(c, dy=.05, f=1.):   # chapeau d'une autre couleur
    def m(C, h, p, n, z, k): return mel(C, H(c), f*fr(z)*pas(k['y0']+dy-.006, k['y0']+dy+.006, p[:, 1])), h
    return m
def ms(*l):
    def m(C, h, p, n, z, k):
        for g in l: C, h = g(C, h, p, n, z, k)
        return C, h
    return m
def mn(c='8a5a34', f=.6, r=7):   # coque ridée
    def m(C, h, p, n, z, k): b = bruit(p*26+np.sin(p*40)*.4); s = pas(.45, .52, b)*pas(.60, .53, b); return mel(C, H(c), f*fr(z)*s), h-r*fr(z)*s
    return m
V('Pêche', 'fbb06a', 'ec7a58', 'coeur', mh('f0604c', .3, .95, .6), [TI(h=.04), F1()], .62); V('Abricot', 'f8a63c', 'e07c24', 'coeur', mp('d8602c', 70, .72, .5), [TI(h=.04), F1(.14, .08)], .58)
V('Oignon rose', 'd87ab0', 'a84a86', 'bulbe', mr('b0589a', 14, .45, .6), [TOUF(5, .16, .035, '8aa84a', 'c8d88a', .3)], .34); V('Framboise', 'e0385c', 'a81c3e', 'grappe', None, [ETO(7, .12, .06)], .40); V('Mûre', '4a2350', '2a1032', 'grappe', None, [ETO(7, .11, .055)], .28, joue='c86ab0')
V('Asperge', '8ab84a', '5e8a2c', 'long', mh('7a4a8c', .72, 1., .7), [couronne(7, .09, .06, -.3, 1.6, .02, '6a8a3c', '9a6aa8'), couronne(5, .07, .05, -.2, 2.4, .01, '7a9a44', 'a87ab4')]); V('Kiwi', '8a6a3c', '5e4624', 'ovale', mp('6a4e2a', 120, .55, .5, 3), [TI(h=.03)], .8); V('Artichaut', '7a9a5a', '56763c', 'rond', me('4c6a38', 26, .7, 6), [couronne(9, .13, .11, -.5, 1.2, .07, '6a8a4c', 'a88ab8'), couronne(6, .11, .09, -.5, 2., .03, '7a9a5a', 'b89ac8')], .6)
V('Radis', 'e8386c', 'b81c4a', 'racine', mb('fdf2f2', .26, .10), [TOUF(6, .22, .11, o=.18)], .36); V('Navet', 'f6eef2', 'd8c4d2', 'plat', mh('a84a98', .45, .75, .9), [TOUF(6, .22, .10, o=.18)], .42, joue='ff9ab0'); V('Panais', 'f0dcae', 'c8a868', 'racine', ma('c8a464', 9, .4), [TOUF(7, .22, .10, o=.15)], .6); V('Betterave', '9a2450', '6a1234', 'rond', ma('701838', 8, .3, 2), [TOUF(7, .24, .11, '7a2a48', '6aa84a', .5, .15)], .48); V('Chou-rave', 'a8d07a', '78a84a', 'plat', None, [TOUF(7, .24, .10, o=.12, e=.9)], .42)
V('Figue', '6a3a78', '40204e', 'pointu', mr('4a2458', 12, .4, .6), [TI('7a9a5a', .04, .014)], .46, joue='c87ab8'); V('Orange', 'f8941c', 'd86a0c', 'rond', m_citron, [TI('5a8a34', .02, .010), F2(.15, .08)], .46); V('Mandarine', 'fa8a1c', 'd8600c', 'plat', m_citron, [TI('5a8a34', .02, .010), F1(.14, .075)], .44); V('Clémentine', 'fb9a2c', 'e0700c', 'plat', m_citron, [F2(.13, .07)], .42); V('Kaki', 'f07a20', 'c85010', 'plat', None, [couronne(4, .11, .10, .9, .2, .02, '6a8a3c', '9ab45a')], .30); V('Citron vert', '9ad03c', '64a01c', 'ovale', m_citron, [F2(.14, .075)], .42); V('Coing', 'f0cc3c', 'c89a18', 'poire', mp('b8902c', 60, .7, .4), [TI(h=.05), F1()], .66)
V('Canneberge', 'c81e34', '8a0e20', 'ovale', m_lisse(.4), [TI('5a7a34', .04, .008), F2(.10, .05)], .24); V('Groseille', 'e0282c', 'a81018', 'rond', mr('ff8a7a', 10, .35, .7), [TI('6a5a34', .05, .008), couronne(4, .04, .03, .2, 1.2, .01, '5a4028', '8a6a44')], .20); V('Cassis', '33284c', '1c142e', 'rond', m_lisse(.4), [couronne(5, .06, .035, .1, 1.4, .012, '5a4434', '8a6e50'), F1(.13, .11)], .22, joue='a86ac8'); V('Raisin', '7a3a9a', '4c1c68', 'grappe', None, [tige([(0, -.02, 0), (.01, .04, 0), (.05, .08, 0)], .011, .012, '8a6a3c'), F1(.17, .15)], .30, joue='e07ac8'); V('Grain de raisin blanc', 'c8dc6a', '94b03c', 'ovale', m_lisse(.4), [TI('8a6a3c', .06, .009), F1(.14, .12)], .24)
V('Fruit du dragon', 'e8387c', 'b01c58', 'ovale', None, [couronne(6, .13, .06, -.2, 1.1, .05, 'e8508a', '9ad05a')]+[petales(7, .10, .055, 'e8387c', '9ad85a', -.02, -.05, 2, .165, .3)], .44); V('Noisette', 'b87838', '7c4a1c', 'pointu', mr('8a5424', 18, .35, .6), [petales(8, .10, .08, '8aa84a', 'b8cc78', -.09, -.06, 1, .13)], .42); V('Litchi', 'd84a58', 'a02838', 'rond', me('8a2030', 40, .5, 12), [TI('8a6a3c', .05), F1(.14, .06)], .6); V('Ramboutan', 'd8303c', '9a1c24', 'rond', me('8a2030', 36, .4, 8), [petales(16, .09, .02, 'd8303c', 'b8cc4a', 0, -.02, 3, .175, .35), couronne(9, .08, .02, .4, 1.2, .05, 'd8303c', 'b8cc4a')], .5)
V('Courge', 'f0a83c', 'c87818', 'poire', mr('e08a24', 8, .5, .5), [TI('7a8a4a', .07, .018), F1(.17, .14)], .5); V('Citrouille', 'f08020', 'b85208', 'cotes', None, [tige([(0, -.03, 0), (.01, .05, 0), (.05, .09, 0)], .026, .018, '6a8a3c'), F1(.17, .15), tige([(.02, .0, .02), (.08, .05, .05), (.12, .02, .08), (.10, -.02, .10), (.13, .0, .12)], .006, .004, '7aa84a')], .5); V('Pastèque', '5aa83c', '2c6a1e', 'rond', mr('1f5a24', 9, .85, .52, 3), [tige([(0, -.02, 0), (.01, .05, 0), (.05, .06, 0), (.04, .03, .02)], .010, .006, '6a8a3c'), F1(.14, .12)], .34); V('Melon', 'e8d898', 'b8b068', 'rond', mr('8aa05a', 9, .7, .72), [TI('7a8a4a', .05, .013), F1(.15, .13)], .62); V('Concombre', '4a9a3c', '2c6a24', 'long', ms(mr('6ab84a', 9, .4, .6), mp('d8e8a8', 60, .74, .5, 4)), [fleurs([(0, .01, 0, (0, 1, .3), .040, 'f8d23c')]), F1(.13, .11)], .40); V('Courgette', '5a8a34', '34601c', 'long', ms(mr('84b04a', 8, .45, .6), mp('c8d888', 90, .74, .4)), [TI('8aa85a', .05, .020), F1(.14, .12)], .38)
V('Ananas', 'f0b030', 'b87818', 'ovale', me('8a5a1c', 24, .75, 12), [TOUF(14, .24, .055, '3a7a3c', '84b85a', .75, 0)], .6); V('Céleri', 'c0dc8a', '8ab85a', 'long', mr('84b050', 12, .6, .5), [TOUF(10, .20, .10, o=.25)]); V('Fenouil', 'f0f4dc', 'c0d4a0', 'bulbe', mr('a8c884', 10, .5, .6), [TOUF(14, .26, .018, '5a9a3c', '94cc5a', .6)]); V('Endive', 'fbf6dc', 'e0dca0', 'pointu', mh('e8e878', .5, 1., .8), [couronne(6, .12, .08, -.4, 1.6, .035, 'f4f0c0', 'dce870')], joue='ffa890')
V('Chou', '9ccc6a', '6aa03c', 'rond', None, [feuillage(8, .30, .22, '6aa844', 'b4dc84')], .5); V('Chou rouge', '7a3a7c', '50204e', 'rond', None, [feuillage(8, .30, .22, '6a2a6c', 'b070b4')], .46, joue='e07ab8'); V('Laitue', 'c0e07a', '84b844', 'rond', None, [feuillage(9, .30, .24, '7ab844', 'd0ec8c', 3, .03, .35)], .5); V('Chou-fleur', 'fbf6e6', 'e0d6b8', 'grappe', mp('e8dcb8', 60, .6, .4, 4), [feuillage(7, .24, .16, '6aa044', 'a4cc78', 1, -.02)], .7, joue='ffa890'); V('Brocoli', '4a9a40', '2c6a28', 'grappe', mp('2f7a30', 70, .5, .4, 5), [TOUF(8, .07, .07, '3c8a38', '6ab84a', .9)], .7); V('Pak-choï', 'f4f6e4', 'ccdcaa', 'bulbe', None, [feuillage(8, .32, .16, 'c8dca0', '4a9a3c')], .46); V('Épinard', '5aa84a', '34782c', 'rond', None, [TOUF(9, .24, .13, '2f7a30', '6ab84c', .8, .1)], .46); V('Cresson', '7ac05a', '4a9034', 'rond', None, [TOUF(12, .17, .10, '4a9a3a', '94d86a', 1.1, 0)], .44)
V('Rhubarbe', 'e0506c', 'a82844', 'long', ms(mr('f4a0a8', 10, .5, .6), mh('9ac06a', .75, 1., .7)), [TOUF(6, .24, .20, '3f8a34', '84c05a', .8, .2)]); V('Poivron', 'e0302a', '9a1614', 'cotes', None, [tige([(0, -.03, 0), (.01, .04, 0), (.03, .07, 0)], .020, .016, '5a9a34')], .22); V('Mini-poivron', 'f8a81c', 'd07808', 'ovale', None, [TI('5a9a34', .06, .015)], .22); V('Piment', 'd8241c', '960e0c', 'courbe_', None, [couronne(5, .05, .04, .8, .3, .02, '4a8a30', '7ab84a'), TI('5a9a34', .08, .012)], .20)
V('Mirabelle', 'f8c83c', 'd89818', 'ovale', mp('e87a4c', 60, .72, .5), [TI(h=.06, r=.008), F1(.12, .07)], .40); V('Quetsche', '5a4a9a', '34286a', 'ovale', m_myrtille, [TI(h=.06, r=.008), F1(.13, .07)], .5, joue='c88ae0'); V('Prune', '8a3a78', '561c4a', 'coeur', m_myrtille, [TI(h=.06, r=.009), F1()], .40, joue='e08ac8'); V('Olive', '8a9a3c', '5a6a1c', 'ovale', mp('c8d08a', 80, .76, .4), [TI('7a6a3c', .04, .008), F2(.16, .045, '6a8a5a', 'a8bc8a')], .26); V('Datte', '8a4a20', '54280c', 'ovale', mr('6a3410', 9, .5, .55), [couronne(6, .035, .04, .8, .2, .01, 'd8b070', 'f0d8a0')], .30); V('Tamarin', '9a6a3c', '6a4420', 'cosse', mp('7a5028', 50, .5, .4, 3), [TI(h=.05), F2(.12, .05)], .7)
V('Pomme de terre', 'dcb47a', 'a87c44', 'ovale', mp('8a5e30', 22, .74, .6, 3), [F1(.10, .07)], .74); V('Patate douce', 'd8784c', '9a4424', 'racine', mp('8a3a1c', 26, .70, .5, 4), [F2(.14, .12)], .66); V('Topinambour', 'c89a6c', '8f6438', 'bulbe', ma('8a6034', 6, .4, 4), [fleurs([(0, .02, .03, (0, .8, .6), .055, 'f8d03c')])], .72); V('Igname', '9a6e4a', '644428', 'racine', mp('5a3c22', 60, .5, .45, 5), [F2(.15, .13)], .8); V('Gingembre', 'e0bc80', 'ac8444', 'racine', ma('b08848', 8, .5, 4), [TOUF(5, .20, .045, e=.3)], .66, fruit=[(0, .05, 0, .170, .140, .155), (0, -.075, .002, .135, .135, .130, .10), (.150, .110, -.02, .070, .060, .060, .06), (-.150, .02, -.03, .070, .058, .058, .06), (-.075, .195, -.02, .062, .075, .056, .06)])
V('Tournesol', '7a4a24', '4c2a12', 'fleur', me('4a2810', 60, .5, 8), [petales(16, .14, .07, 'f8b81c', 'ffdc4a', 0, -.045, 2, .150)], .7, joue='f08a4c'); V('Rose', 'f48aa8', 'd8587c', 'rond', None, [couronne(6, .10, .15, -.6, 1.3, .08, 'e85a84', 'f8a8c0'), couronne(5, .09, .12, -.7, 2.2, .045, 'e0486f', 'f490ac'), couronne(3, .07, .08, -.7, 4., .015, 'd83a62', 'f07a9a'), petales(8, .10, .15, 'e85a84', 'fbb4c8', 0, -.07, 2, .14)], .5); V('Coquelicot', '3a2a30', '221820', 'fleur', None, [petales(5, .20, .24, 'c81c1c', 'f04a34', 0, -.045, 2, .10)], .5, joue='f07a6a')
L['Coquelicot']['couleur'] = ('f2b890', 'd88a64', None, 'f07a6a'); V('Lavande', 'a88ae0', '7a5abc', 'long', me('6a4aac', 44, .5, 8), [couronne(7, .09, .055, -.3, 1.2, .05, '8a6ad0', 'c4a8f4'), couronne(6, .08, .05, -.3, 2., .03, '9a7adc', 'd0b8f8'), couronne(4, .07, .04, -.2, 4., .01, 'a88ae4', 'e0ccff')], .6); V('Tulipe', 'f0506a', 'c02c48', 'ovale', mr('f88a98', 6, .4, .6), [couronne(5, .13, .13, -.45, 1.7, .075, 'e8445e', 'ff9aa4')], .42); V('Marguerite', 'f8cc3c', 'd8a018', 'fleur', mp('d89a14', 90, .5, .5, 4), [petales(15, .15, .055, 'ffffff', 'fffdf4', 0, -.045, 2, .145)], .6); V('Camomille', 'f8d24c', 'dca420', 'fleur', mp('e0a420', 90, .5, .5, 4), [petales(12, .11, .06, 'ffffff', 'fbf6e6', 0, -.045, 1, .148), F2(.14, .035)], .6); V("Œillet d'Inde", 'f07a1c', 'b84a0c', 'fleur', mp('a83c10', 40, .55, .5, 4), [petales(12, .10, .09, 'b8381c', 'f8b02c', 0, -.045, 3, .13, .3)], .6); V('Edelweiss', 'f0dc8a', 'd0b458', 'fleur', mp('c8a84c', 60, .5, .5, 4), [petales(9, .17, .06, 'fbfaf4', 'eef0e8', 0, -.045, 2, .12)], .7); V('Jasmin', 'fbf4d8', 'e8d8a0', 'fleur', None, [petales(6, .17, .10, 'fffdf6', 'ffffff', 0, -.045, 1, .13), F2(.16, .07)], .5, joue='ffb0a0'); V('Lotus', 'fbd8e4', 'f0a4c0', 'fleur', None, [petales(9, .17, .09, 'fbd0de', 'f07aa8', .01, -.045, 3, .12, .25)], .46); V('Fleur de lune', 'eef0fb', 'c4c8ec', 'fleur', None, [petales(5, .18, .22, 'f6f4ff', 'cfd4fa', 0, -.045, 1, .11), F2(.16, .13)], .46, joue='d8a8f0'); V('Nénuphar', 'fbe48a', 'f0c04c', 'fleur', None, [petales(10, .15, .075, 'fdeaf2', 'f8b0cc', .01, -.045, 2, .13), petales(7, .18, .20, '3c8a4a', '6ab86a', -.06, -.10, 1, .12)], .5); V('Muguet', 'fdfcf4', 'dcdcc4', 'poire', None, [couronne(6, .055, .06, 1.3, -.6, .05, 'ffffff', 'f4f2e4'), F2(.26, .10, '3f8a3c', '74b45a')], .40, joue='ffb0a8')
V('Noix', 'c89a5e', '8f6630', 'rond', mn('7a5226', .7, 9), [F1(.15, .08)], .62); V('Noix de coco', '7a5030', '4a2e18', 'rond', mp('a87c50', 110, .55, .5, 6), [TOUF(5, .24, .05, '3f8a3c', '84c05a', 1.2, 0)], .85); V('Noix de cajou', 'e8c890', 'b8925a', 'courbe_', None, [couronne(4, .05, .06, .6, .6, .01, 'e85a2c', 'f8a03c')], .5); V('Noix de macadamia', 'a8703c', '70441c', 'rond', m_lisse(.4), [TI('7a8a4a', .04), F2(.14, .06)], .30); V('Pistache', 'e8d4a8', 'b89c68', 'ovale', mr('9ab84a', 1, .9, .92), [F2(.12, .08)], .5); V('Amande', 'c88a4c', '8f5a26', 'pointu', mr('9a6228', 16, .5, .55), [F2(.16, .05)], .6); V('Gland', 'c08a44', '84581c', 'ovale', ms(mt('6a4a28', .09), mp('4a3018', 60, .5, .0)), [TI(h=.05), F1(.17, .09, '7a9a3c', 'c8a84a')], .34); V('Truffe', '4a3a34', '2a201c', 'rond', me('1c1412', 34, .5, 14), [F1(.10, .07)], .85, joue='c87a6a')
V('Physalis', 'f8a42c', 'd8780c', 'rond', m_lisse(.4), [feuillage(7, .28, .19, 'e8a45c', 'f8d8a0', 1, .0, .1)], .28); V('Tomate', 'e83a24', 'ac1c10', 'plat', m_lisse(.5), [couronne(6, .12, .035, .9, .3, .015, '4a8a30', '7ab84a'), TI('5a9a34', .04)], .20); V('Lentille', '8a9a4c', '5a6a28', 'plat', mp('4a5a24', 70, .72, .5), [F2(.10, .06)], .46); V('Pois chiche', 'ecd09a', 'c09c5c', 'pointu', mp('c8a468', 40, .6, .4, 4), [F2(.12, .06)], .6); V('Haricot', '9a2c3c', '641420', 'courbe_', m_lisse(.4), [F2(.14, .10)], .26); V('Haricot vert', '5cae3c', '3a8024', 'cosse', None, [TI('7ab84a', .05, .010), F1(.14, .10)], .40); V('Petit pois en cosse', '7cc84c', '4c9a2c', 'cosse', mr('a8e07a', 2, .6, .8), [couronne(5, .06, .04, .8, .3, .01), tige([(0, .0, 0), (.02, .05, 0), (.06, .06, 0), (.05, .02, .02)], .006, .004, '7ab84a')], .40); V('Gombo', '6aa848', '447c2a', 'pointu', mr('4a842e', 8, .5, .55), [TI('8ab85a', .05, .018)], .5)
V('Ciboule', 'fbfaf0', 'd8e0c0', 'bulbe', mh('8ac05a', .6, 1.), [TOUF(6, .30, .030, '3f8a3c', '84c85a', .35, 0)], .36, joue='ffa8a0'); V('Poireau', 'f8f8ec', 'd4dcb8', 'long', mh('7ab05a', .55, .95), [TOUF(7, .28, .085, '2f6a4a', '6aa87a', .75, 0)], .42, joue='ffa8a0'); V('Maïs', 'f8cc34', 'd09c10', 'long', me('c08a10', 60, .7, 12), [feuillage(5, .30, .15, '5a9a3c', 'a4cc6a', 1, -.05, .05), TOUF(9, .14, .012, 'd8a05c', 'f0d090', .6)], .40); V('Épi de blé', 'f0c860', 'c09430', 'long', me('a87c20', 40, .7, 14), [TOUF(14, .22, .010, 'e0b04c', 'f8e0a0', .45)], .6); V('Pousse de bambou', 'd8c884', 'a08c4c', 'pointu', ma('7a9a4c', 7, .7, 5), [couronne(5, .12, .06, -.1, 2., .02, '6a9a4c', 'a8cc7a')], .5); V('Champignon', 'fbeed8', 'dcc49c', 'chapeau', mt('c8824a', .075), [], .6); V('Amanite', 'fdf8ee', 'e0d4bc', 'chapeau', ms(mt('d82a20', .075), lambda C, h, p, n, z, k: (mel(C, H('fffaf0'), fr(z)*(p[:, 1] > k['y0']+.09)*pas(.62, .68, bruit(p*17+2))), h)), [], .38)
V('Banane', 'f8d83c', 'd8a81c', 'courbe_', mh('7a8a2c', .90, 1., .7), [TI('6a5a24', .05, .020)], .42); V('Avocat', '4a7a34', '2c5220', 'poire', me('2a4a1c', 50, .4, 9), [TI('8a6a3c', .04), F1(.15, .07)], .56); V('Mangue', 'f8b02c', 'e0742c', 'ovale', ms(mh('e04a34', .5, 1., .7), mb('9ab43c', .35, .0, .6)), [TI(h=.04), F1(.18, .055)], .34); V('Papaye', 'f0a03c', 'c8742c', 'ovale', ms(mh('7a9a3c', .55, 1., .7)), [TI('7a8a4a', .04, .016), F1(.17, .14)], .42); V('Carambole', 'f4d83c', 'c8a818', 'cotes', None, [TI('8a8a3c', .04), F1(.14, .07)], .26); V('Grenade', 'd83a3c', '981c24', 'rond', mp('f0a060', 30, .62, .4), [couronne(6, .06, .045, -.2, 1.6, .028, 'c8302c', 'f0885c')], .36); V('Goyave', 'b8d07a', '84a04a', 'poire', mh('f8a0a0', .5, .0, .2), [couronne(5, .04, .035, .1, 1.4, .02, '7a6a3c', 'a89a5c'), F1(.15, .08)], .46)
V('Cabosse de cacao', 'b85a2c', '7a3414', 'ovale', mr('7a3414', 9, .6, .5), [TI(h=.05), F1(.18, .08)], .5); L['Fève de cacao'] = dict(L['Cabosse de cacao'], espece='Fève de cacao'); V('Fève de cacao', '7a4426', '482410', 'ovale', mn('58300f', .5, 4), [F1(.16, .07)], .5); V('Cardamome', '9ac06a', '6a9440', 'pointu', mr('6a9440', 9, .6, .5), [F2(.18, .055)], .5); V('Houblon', 'b0d06a', '7aa43c', 'pointu', me('6a9434', 26, .7, 7), [couronne(8, .11, .09, -.4, 1.0, .06, '8ab84a', 'd0e88a'), couronne(5, .09, .08, -.4, 2., .03, '9ac45a', 'dcee9c')], .56)
V('Jeune pousse', 'c0e48a', '8ac04c', 'rond', None, [tige([(0, -.02, 0), (0, .06, 0), (.01, .11, 0)], .012, .010, '8ac85a'), feuilles([(.01, .11, 0, (.8, .6, .1), .15, .10, .5), (.01, .11, 0, (-.8, .6, .1), .15, .10, .5)], '4aa03a', '9ce06a')], .42); V('Menthe', '8adcb0', '4aac7c', 'rond', None, [TOUF(9, .17, .11, '2a8a5a', '7ad8a0', 1., .2)], .46); V('Basilic', '7ac85a', '4a9834', 'rond', None, [TOUF(8, .18, .14, '3a8a30', '84cc54', 1., .05)], .40); V('Trèfle', '6ac060', '3f9040', 'rond', None, [tige([(0, -.02, 0), (0, .06, 0)], .010, .009, '5aa84a'), feuilles([(.0, .06, 0, (np.sin(a), .45, np.cos(a)), .13, .14, .4) for a in (0.4, 1.97, 3.54, 5.11)], '2f8a3a', '7ad070')], .44); V('Aloe vera', '7ab88a', '4a8a5c', 'rond', mp('e0f0d8', 60, .74, .5), [TOUF(10, .26, .075, '4a9a6a', 'a4d8a8', .95, 0)], .40); V('Fougère', '6aac4c', '3f7c2c', 'rond', None, [TOUF(11, .27, .075, '2f7a2c', '7ac050', 1.3, .35)], .5); V('Tilleul', 'd0dc84', '9cb04c', 'rond', None, [F2(.19, .16, '5a9a3c', 'a8d86a'), fleurs([(.04, .02, .06, (.3, .7, .7), .035, 'fbf0a8'), (-.05, .01, .05, (-.4, .7, .6), .03, 'fbf0a8')])], .46)

# ----- une carte = un personnage -----
RAC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
TONS = ['e0503c', '3c7ad8', '3aa860', 'f2a83c', '8a5ad0', 'e8709a', '2aa8b0', 'c87a3c', '5a68c8', 'b8c23c', 'd84a78', '4a9ad8', '7a5a48', 'f0c23c', '6ac0a0', 'a84ac0', 'e87a3c', '44689a', '8ab84a', 'c84a4a', '58a8e0', 'd8a0c8', '3f8a7a', 'f09a7a', '9a8ae0', 'b07a5a']
_cartes = _chap = None
_mat = {}
def cartes():
    global _cartes, _chap
    if _cartes is None:
        _cartes = json.load(open(os.path.join(RAC, 'assets/data/cartes.json'))); d = json.load(open(os.path.join(RAC, 'assets/data/ia-enfants.json'))); _chap = {str(a.get('num', a.get('n'))): a.get('chap', 0) for a in d['activites']}; m = {str(c['n']): c['matiere'] for c in d['chapitres']}; _mat.update({k: m.get(str(c)) for k, c in _chap.items()})
    return _cartes
def teinter(rgb, dh, ds, dv):
    """Tourne un peu la teinte (matrice), puis règle la force et la clarté."""
    c, s = np.cos(dh), np.sin(dh); g = np.full((3, 3), (1-c)/3)+np.array([[0, -1, 1], [1, 0, -1], [-1, 1, 0]])*s/np.sqrt(3)+np.eye(3)*c; r = np.asarray(rgb)@g.T; m = r.mean(-1, keepdims=True); return np.clip((m+(r-m)*ds)*dv, 0, 1)
def clair(h, k=.55): return ''.join(f'{int(255*(v*(1-k)+k)):02x}' for v in H(h))
def tenue_animal(i, c):
    c2 = clair(c, .6); rond = lambda x: boule((0, .520, .118), (.020, .020, .010), c2, 'Spine2')(x)
    return [[foulard(c)], [cape(c, y=.590, L=.27, r=.090, R=.205, n=8, ouvert=.80)], [anneau(.565, .084, .013, c, 'Spine2', .95, -.012), rond], [], [foulard(c), ], [cape(c, y=.585, L=.15, r=.090, R=.170, n=9, ouvert=.55, broche=c2)]][i % 6]
def tenue_vege(i, c):
    c2 = clair(c, .72); k = i % 6; f = ('jupe', 'petale')[i//6 % 2]
    if k < 3: return [robe(c, c2, R=.132+.004*(i % 4), n=(7, 9, 11)[k], forme=f)]+([cape(c, .436, .10, .050, .118, 7, broche=c2)] if k == 2 else []), {}
    return [[foulard(c, .438, .042)], [cape(c, .436, .13, .050, .130, 7, broche=c2)], [anneau(.312, .066, .009, c, 'Hips'), boule((0, .312, .068), (.013, .012, .007), 'f2c14e', 'Hips')]][k-3], dict(short=1)
def fiche(num, genre):
    k = cartes()[str(num)]; k = k if genre == 'animal' else k['vege']; e, nom = k['animal'], k['nom']; modele = next((f for f in MODELES if f['nom'] == nom and f['espece'] == e and int(num) in f['cartes']), None)
    if modele: return dict(modele)
    f = dict((A if genre == 'animal' else L)[e]); h = zlib.crc32(f'{genre}{num}{nom}'.encode()); r = np.random.default_rng(h); t = TONS[int(_chap.get(str(num), 0)) % len(TONS)]; dh, ds, dv = r.uniform(-.10, .10), r.uniform(.88, 1.16), r.uniform(.90, 1.10)
    f.update(id=slug(nom), nom=nom, cartes=[int(num)]); d = [g for g in f.get('details', ()) if not getattr(g, 'tenue', 0)]
    mat = _mat.get(str(num)); haut = any(not getattr(g, 'tenue', 0) for g in f.get('details', ())) or 'oreilles_haut' in f; acc = MATIERE.get(mat); c2 = TONS[h//13 % len(TONS)]
    if genre == 'animal': d += ([] if mat in CORPS else tenue_animal(h//7, t)); base = f['couleur']
    else:
        T_, sup = tenue_vege(h//7, t); d += [g for g in T_ if mat not in CORPS or g.__qualname__.startswith(('robe', 'boule')) or 'short' in sup and g.__qualname__.startswith('anneau')]; f.pop('short', 0); f.update(sup); c = f['couleur']; hab = dict(habit=clair(t, .35), habit2=clair(t, .7), botte=('7a4a30', clair(t, .2), '6a5a78', '4f6f7a')[h % 4], revers=clair(t, .8))
        if isinstance(c, tuple): base = peau(c[0], c[1], c[2], joue=c[3], **hab)
        else: base = c
    if acc: d.append(acc(c2, haut)); f['matiere'] = mat
    def couleur(f_, P):
        g = base(f_, P)
        def col(p, n, z): c, hh = g(p, n, z); q = ~np.isin(z, ['habit', 'botte', 'revers', 'bas']); c = np.array(c); c[q] = teinter(c[q], dh, ds, dv); return c, hh
        return col
    f['couleur'] = couleur; f['details'] = d; x, y, re = f['yeux']; f['yeux'] = (x, y, re*r.uniform(.96, 1.06))
    if genre == 'vege' or 'iris' not in f or f['iris'] == IRIS['brun']: f['iris'] = list(IRIS.values())[h % len(IRIS)]
    if 'ventre' in f: v = f['ventre']; q = r.uniform(.94, 1.07); f['ventre'] = (v[0]*q, v[1], v[2]*q)
    return f
def toutes():
    """(numéro, genre, identifiant de fichier) pour chaque carte ; un nom déjà pris reçoit le numéro."""
    vus, o = set(), []
    for n, k in cartes().items():
        for g, c in (('animal', k), ('vege', k.get('vege'))):
            if c and 'nom' in c: i = slug(c['nom']); i = i if i not in vus else f'{i}-{n}'; vus.add(i); o.append((n, g, i))
    return o
