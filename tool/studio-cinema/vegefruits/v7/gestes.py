"""Plus de 120 gestes, calculés pour chaque personnage : mains et pieds visent un point (bouche, hanche, sol…)."""
from math import sqrt
import numpy as np
from corps import rx, ry, rz, champ, gradient, pas
from personnage import quat, MORPHS
IPS = 12

_SIX = np.concatenate([np.eye(3), -np.eye(3)])*.004
def croix(a, b): return np.array([a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]])
def long(v): return sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])
def norme(v): return v/(long(v)+1e-9)

class Rig:
    def __init__(s, f, X, sq):
        s.f, s.P, s.noms, s.V = f, X['P'], X['noms'], [v for v in X['V'] if v.os in ('Head', 'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck')]; P = s.P; s.R0 = {n: sq['R'].get(n, np.eye(3)) for n in s.noms}; s.par = dict(sq['parent'])
        for a in ('Oeil', 'Paupiere', 'Sourcil'):
            for b in 'GD': s.par[a+b] = 'Head'
        s.A = long(P['LeftForeArm']-P['LeftArm'])+long(P['LeftHand']-P['LeftForeArm']); s.J = long(P['LeftLeg']-P['LeftUpLeg'])+long(P['LeftFoot']-P['LeftLeg'])
        x, y, z, a, b, c = f['tete']; bx, by, bw = f['bouche']; ex, ey, re = f['yeux']; e = P['LeftArm']; A = s.A; h = P['Hips']; av = z+c*.9; v = f.get('ventre', (.075, .1, .07)); S = lambda *k: e+A*np.array(k)
        s.L = dict(repos=S(.42, -.86, .16), hanche=np.array([v[0]*1.05, h[1]+.05, .03]), coeur=np.array([.035, P['Spine2'][1], v[2]+.05]), ventre=np.array([.05, h[1]+.06, v[2]+.05]), bouche=np.array([bw*.9, by-.005, av+.03]), menton=np.array([.02, by-bw*1.3, av+.02]), joue=np.array([a*.95, by+.02, z+c*.55]),
            yeux=np.array([ex, ey, av+.035]), front=np.array([a*.45, ey+re*1.6, av+.01]), oreille=np.array([a*1.25, ey+.02, z]), tete=np.array([a*.75, y+b*.85, z+.03]), devant=S(-.1, -.12, .97), dedans=S(-.55, -.25, .82), haut=S(.72, .72, .12), ciel=S(.45, .92, .1), cote=S(.99, .02, .08), offre=S(.42, -.32, .78), paume=S(.72, -.22, .62), bas=S(.25, -.95, .3), dos=S(.15, -.72, -.45), porte=S(-.32, -.38, .80), vole=S(.98, .25, -.05), sol=S(.05, -1.4, .55), tambour=S(-.1, -.55, .72), croise=S(-1.0, -.35, .55))
    def pose(s, p, dedans=True):
        P, R0, par = s.P, s.R0, s.par; g = lambda k: p.get(k, 0.); D, Q = {}, {}
        D['Hips'] = ry(g('ry'))@rx(g('rx'))@rz(g('rz')); Q['Hips'] = P['Hips']+np.array([g('hx'), g('hy'), g('hz')])*s.J
        Rl = rx(g('lean')/3)@rz(-g('side')/3)@ry(g('twist')/3); E = {'Spine': Rl, 'Spine1': Rl, 'Spine2': Rl, 'Neck': rx(g('tp')*.3)@ry(g('ty')*.3)@rz(-g('tr')*.3), 'Head': ry(g('ty')*.7)@rx(g('tp')*.7)@rz(-g('tr')*.7)}
        for c, k, sg in (('Left', 'el', 1), ('Right', 'er', -1)): E[c+'Ear1'] = rx(-g(k))@rz(-sg*g('ec')); E[c+'Ear2'] = rx(-g(k)*.8)
        for i in range(1, 4): E[f'Tail{i}'] = ry(g('qx'))@rx(g('qy'))
        E['Jaw'] = rx(g('o')*.3)
        for c, k in (('G', 'cl'), ('D', 'cr')): E['Paupiere'+c] = rx(np.clip(g(k)+g('cc'), -.3, 1.05)*(s.f.get('paupiere', .95)+1.28)); E['Oeil'+c] = ry(g('gx')*.38*s.f.get('gaze_scale',1.0))@rx(-g('gy')*.32*s.f.get('gaze_scale',1.0))
        for c, sg in (('G', 1), ('D', -1)): E['Sourcil'+c] = rz(sg*(g('fr')*.45-g('tt')*.45))
        def suit(n):
            a = par.get(n); D[n] = D[a]@E.get(n, np.eye(3)); Q[n] = Q[a]+D[a]@(P[n]-P[a])
            if n[:7] == 'Sourcil': Q[n] = Q[n]+D[a]@np.array([0, (g('b')*.42-g('fr')*.22)*s.f['yeux'][2], 0])
        def cadre(d, pole): d = norme(d); k = norme(croix(d, pole)); return np.stack([d, croix(k, d), k], 1)
        def deux(a, m, e, but, pole, pb):
            A = Q[a]; l1, l2 = long(P[m]-P[a]), long(P[e]-P[m]); v = but-A; r = long(v); r2 = np.clip(r, abs(l1-l2)+.004, (l1+l2)*.997); u = v/(r+1e-9)
            c = np.clip((l1*l1+r2*r2-l2*l2)/(2*l1*r2), -1, 1); w = norme(pole-u*(pole@u)); M = A+l1*(u*c+w*np.sqrt(1-c*c)); B = A+u*r2
            D[a] = cadre(M-A, w)@cadre(P[m]-P[a], pb).T; Q[m] = M; D[m] = cadre(B-M, w)@cadre(P[e]-P[m], pb).T; Q[e] = B
        for n in s.noms:
            if n in Q or 'Arm' in n or 'Hand' in n or 'Leg' in n or 'Foot' in n or 'Toe' in n: continue
            suit(n)
        for c, sg, k in (('Left', 1, 'L'), ('Right', -1, 'R')):
            m = np.array([sg, 1, 1]); b = p.get(k+'H'); b = s.L['repos'] if b is None else b; b = (b+s.A*np.array([g(k+'x'), g(k+'y'), g(k+'z')]))*m
            ref = P['Hips']; loc = b
            if dedans:   # la main ne rentre ni dans la tête ni dans le ventre
                r = s.f.get('main', .034)*1.05
                for _ in range(3):
                    d = champ(s.V, loc[None])[0]
                    if d >= r: break
                    q = champ(s.V, loc+_SIX); loc = loc+norme(q[:3]-q[3:])*(r-d)
            hd = p.get('_tete', 0); T = 'Spine2'; but = Q[T]+D[T]@(loc-P[T])
            if hd: but = but*(1-hd)+hd*(Q['Head']+D['Head']@(loc-P['Head']))
            pole = D['Spine2']@(np.array([.62, -.62+g(k+'c'), -.55])*m); D[c+'Shoulder'] = D['Spine2']; Q[c+'Shoulder'] = Q['Spine2']+D['Spine2']@(P[c+'Shoulder']-P['Spine2']); Q[c+'Arm'] = Q['Spine2']+D['Spine2']@(P[c+'Arm']-P['Spine2'])
            deux(c+'Arm', c+'ForeArm', c+'Hand', but, pole, np.array([.1*sg, .1, -1.])); ax = norme(P[c+'Hand']-P[c+'ForeArm']); from_ = lambda v, a: _axe(v, a)
            D[c+'Hand'] = D[c+'ForeArm']@from_(ax, sg*g(k+'r'))@from_(norme(croix(ax, [0, 0, 1])), -sg*0+g(k+'w'))@from_(np.array([0, 0, 1.]), -sg*g(k+'v'))
            for n in ('Index', 'Middle', 'Ring', 'Thumb'):
                pl = g(k+'d')+(g(k+'i') if n == 'Index' else g(k+'p') if n == 'Thumb' else 0); u = norme(P[f'{c}Hand{n}2']-P[f'{c}Hand{n}1']); h = norme(croix(ax, [0, 0, 1.])) if n != 'Thumb' else ax*sg
                aa = np.array([0, 0, -sg*1.]) if n != 'Thumb' else np.array([0, 0, -sg*.6])
                for i, q in ((1, 1.05), (2, 1.15)): N = f'{c}Hand{n}{i}'; a = par[N]; D[N] = D[a]@from_(aa, pl*q); Q[N] = Q[a]+D[a]@(P[N]-P[a])
            H = Q['Hips']; Q[c+'UpLeg'] = H+D['Hips']@(P[c+'UpLeg']-P['Hips']); off = np.array([sg*g(k+'fx'), g(k+'fy'), g(k+'fz')])*s.J; rl = p.get('_libre', 0)
            fix = P[c+'Foot']+off; sui = H+D['Hips']@(P[c+'Foot']+off-P['Hips']); but = fix*(1-rl)+sui*rl; Ry = ry(g('ry')) if not p.get('_pieds') else np.eye(3);
            if not rl: but = Ry@(P[c+'Foot']+off)+np.array([g('gxx'), 0, g('gzz')])
            pp = g(k+'fp'); but = but+np.array([0, max(0, np.sin(max(pp, 0)))*.06, 0]); base = D['Hips'] if rl else Ry
            deux(c+'UpLeg', c+'Leg', c+'Foot', but, base@np.array([sg*(.18+g('ge')), .05, 1.]), np.array([.05*sg, .05, 1.])); D[c+'Foot'] = base@ry(sg*g(k+'fo'))@rx(pp); D[c+'ToeBase'] = D[c+'Foot']@rx(-max(pp, 0)*.6); Q[c+'ToeBase'] = Q[c+'Foot']+D[c+'Foot']@(P[c+'ToeBase']-P[c+'Foot'])
        W = {n: D[n]@R0[n] for n in s.noms if n in D}; loc = {n: (W[par[n]].T@W[n] if par.get(n) in W else W[n]) for n in W}
        mo = [g('o')+0., g('u'), g('s'), g('t'), g('l')]; tr = {n: Q[n] for n in s.noms if n[:7] == 'Sourcil'}
        return loc, Q['Hips'], np.clip(mo, -.4, 1.3)
def _axe(v, a): v = norme(v); K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K

def evalue(rig, c, t):
    """Valeurs à l'instant t : étapes adoucies, puis oscillations."""
    p = {}; ks = {}; d = c['d']
    for tk, k in c['k']:
        for n, v in k.items():
            if n == 'H': ks.setdefault('LH', []).append((tk, v)); ks.setdefault('RH', []).append((tk, v))
            elif n == 'F':
                for a in 'LR': ks.setdefault(a+'d', []).append((tk, v))
            else: ks.setdefault(n, []).append((tk, v))
    for n, l in ks.items():
        val = lambda v: (rig.L[v] if isinstance(v, str) else v); a = l[0]; b = l[-1]
        if t <= a[0]: p[n] = val(a[1]); continue
        if t >= b[0]: p[n] = val(b[1]); continue
        for u, w in zip(l, l[1:]):
            if u[0] <= t <= w[0]: q = pas(u[0], w[0]+1e-9, t); p[n] = val(u[1])*(1-q)+val(w[1])*q; break
    for o in c.get('o', ()):
        n, am, cy, ph = o[:4]; a, b = o[4] if len(o) > 4 else (0, d); env = pas(a, a+.15, t)*pas(b, b-.15, t) if len(o) > 4 else 1; v = np.sin(2*np.pi*(cy*(t-a)/(b-a)+ph))
        if len(o) > 5: v = abs(v) if o[5] == 'abs' else max(v, 0)
        for m in ((n,) if n[0] != '&' else ('L'+n[1:], 'R'+n[1:])): p[m] = p.get(m, 0.)+am*v*env
    for x in c.get('clin', (d*.62,) if d > 1.2 else ()): p['cc'] = p.get('cc', 0.)+max(0, 1-abs(t-x)/.13)
    return p

def G(d, k, o=(), **q): return dict(d=d, k=[(0, k)] if isinstance(k, dict) else k, o=o, **q)
def parle(n, a=.55): return (('o', a*.5, n, 0, ), ('o', a*.35, n*1.7//1+1, .3), ('u', a*.25, n*.6//1+1, .1))
vie = (('hy', .012, 1, 0), ('lean', .02, 1, .25), ('qx', .12, 1, 0), ('ec', .03, 2, .3))
def marche(d, pas_, lev, bras, bond, **q):
    k = q.pop('k', {}); return dict(d=d, k=[(0, dict(H='repos', o=.05, **k))], o=[('Lfz', pas_, 1, .25), ('Rfz', pas_, 1, .75), ('Lfy', lev, 1, 0, (0, d), 'pos') if 0 else ('Lfy', lev, 1, 0), ('Rfy', lev, 1, .5), ('Lfp', -.35, 1, .15), ('Rfp', -.35, 1, .65), ('Lz', bras, 1, .75), ('Rz', bras, 1, .25), ('hy', bond, 2, .05), ('twist', .12, 1, .25), ('rz', .04, 1, 0), ('qx', .2, 1, .1), ('&w', .0, 1, 0)], **q)

C = {
# --- vie de tous les jours
'Repos': G(3, dict(H='repos', s=.3), vie), 'Repos_Joyeux': G(2, dict(H='repos', s=.9, b=.3), (('hy', .03, 2, 0), ('side', .08, 1, 0), ('tr', .1, 1, .1), ('qx', .3, 2, 0))),
'Repos_Mains_Hanches': G(3, dict(H='hanche', s=.6, Lc=.5, Rc=.5), vie), 'Repos_Mains_Dos': G(3, dict(H='dos', s=.5), vie+(('side', .06, 1, 0),)),
'Respire_Fort': G(4, [(0, dict(H='repos', lean=.05)), (1.6, dict(H='cote', lean=-.18, tp=-.2, cc=.9, hy=.03)), (3.6, dict(H='repos', lean=.08, cc=.2, u=.5)), (4, dict(lean=.05, u=0, cc=0))]),
'Regarde_Autour': G(4, [(0, dict(H='repos', ty=0, gx=0)), (.8, dict(ty=.7, gx=.8, twist=.2)), (1.7, dict(ty=.7, gx=.8, twist=.2)), (2.5, dict(ty=-.7, gx=-.8, twist=-.2)), (3.4, dict(ty=-.7, gx=-.8, twist=-.2)), (4, dict(ty=0, gx=0, twist=0))], clin=(1.3, 2.2)),
'Attend_Pied': G(2, dict(H='hanche', tr=.12, gx=.6, gy=.4, s=-.1, Lc=.5, Rc=.5), (('Rfp', -.22, 4, 0), ('hy', .008, 1, 0))),
'Baille': G(3.2, [(0, dict(LH='repos', RH='repos', o=0)), (1, dict(RH='bouche', o=1, u=.4, cc=.95, tp=-.3, lean=-.1, _tete=1)), (2.2, dict(RH='bouche', o=1, cc=1, tp=-.3, lean=-.1)), (3.2, dict(RH='repos', o=0, u=0, cc=.2, tp=.05, lean=0))], clin=()),
'S_etire': G(3.4, [(0, dict(H='repos')), (1.2, dict(H='ciel', hy=.05, tp=-.3, cc=.9, s=.6, lean=-.1, Lfp=.5, Rfp=.5)), (2, dict(H='ciel', side=.25, cc=.9)), (2.6, dict(H='ciel', side=-.2, hy=.05, cc=.6, Lfp=.5, Rfp=.5)), (3.4, dict(H='repos', hy=0, side=0, cc=0, tp=0, Lfp=0, Rfp=0, lean=0))], clin=()),
'Somnole': G(3.6, [(0, dict(H='repos', tp=.1, cc=.55)), (2, dict(tp=.55, cc=1, lean=.15, hy=-.04)), (2.25, dict(tp=-.1, cc=.1, b=.8, lean=0, hy=0)), (3.6, dict(tp=.1, cc=.55, b=0))], clin=()),
'Frissonne': G(1.6, dict(LH='croise', RH='croise', hy=-.05, lean=.15, tp=.15, t=.3, l=.4, fr=.2), (('hx', .012, 12, 0), ('tr', .03, 13, .2), ('l', .2, 10, 0))),
'A_Chaud': G(2.4, dict(LH='repos', RH='front', u=.35, tp=.05, cc=.35, b=.4, _tete=1), (('Rx', .3, 4, 0), ('Rz', .12, 4, .25), ('lean', .05, 2, 0))),
'Eternue': G(2.2, [(0, dict(H='repos', tp=0)), (.9, dict(tp=-.45, cc=.8, o=.6, lean=-.2, RH='repos')), (1.1, dict(tp=.5, cc=1, o=.9, lean=.4, RH='bouche', hy=-.05)), (1.5, dict(tp=.4, cc=1, o=.1, lean=.3)), (2.2, dict(tp=0, cc=0, o=0, lean=0, RH='repos', hy=0, s=.3))], clin=()),
# --- saluer
'Coucou': G(2.4, [(0, dict(LH='repos', RH='repos', s=.6)), (.4, dict(RH='haut', s=1, b=.5, tr=-.12, Rc=-.2)), (2, dict(RH='haut', s=1, b=.5, tr=-.12, Rc=-.2)), (2.4, dict(RH='repos', s=.6, tr=0, b=0))], (('Rx', .17, 4, 0, (.35, 2.05)), ('Rv', .35, 4, .1, (.35, 2.05)), ('side', .05, 2, 0))),
'Coucou_Deux_Mains': G(2, dict(H='haut', s=1.1, b=.6, o=.25), (('&x', .16, 4, 0), ('&v', .3, 4, .1), ('hy', .05, 4, 0), ('side', .1, 2, 0))),
'Coucou_Timide': G(2.4, dict(LH='dos', RH='joue', s=.6, tp=.15, tr=.2, gy=.3, ge=0, Lfo=-.3, Rfo=-.3), (('Rv', .3, 5, 0), ('Rx', .06, 5, 0), ('side', .05, 1, 0))),
'Au_Revoir': G(3, dict(LH='repos', RH='ciel', s=.8, tr=-.1), (('Rx', .25, 3, 0), ('Rv', .3, 3, .1), ('hy', .02, 3, 0))),
'Reverence': G(2.6, [(0, dict(LH='repos', RH='repos')), (1.1, dict(LH='coeur', RH='cote', lean=.75, tp=.35, hy=-.08, cc=.8, s=.7)), (1.6, dict(LH='coeur', RH='cote', lean=.75, tp=.35, hy=-.08, cc=.8, s=.7)), (2.6, dict(LH='repos', RH='repos', lean=0, tp=0, hy=0, cc=0, s=.7))], clin=()),
'Bisou': G(2.4, [(0, dict(LH='hanche', RH='repos', s=.4)), (.6, dict(RH='bouche', u=.6, s=0, _tete=1)), (1.1, dict(RH='bouche', u=.7, cc=.6)), (1.7, dict(RH='devant', u=.1, s=1, cc=0, _tete=0, Rw=-.4)), (2.4, dict(RH='repos', s=.4, u=0, Rw=0))], clin=()),
'Tope_La': G(1.4, [(0, dict(LH='repos', RH='repos', s=.7)), (.35, dict(RH='tete', twist=-.25, lean=-.08)), (.6, dict(RH='devant', Ry=.45, twist=.3, lean=.15, o=.5, s=1)), (.9, dict(RH='devant', Ry=.45, twist=.3, lean=.15, s=1, o=.3)), (1.4, dict(RH='repos', twist=0, lean=0, Ry=0, o=0, s=.7))]),
'Salut_Capitaine': G(2, [(0, dict(LH='repos', RH='repos')), (.4, dict(RH='front', hy=.02, tp=-.08, s=.5, b=.3, _tete=1)), (1.5, dict(RH='front', hy=.02, tp=-.08, s=.5, _tete=1)), (2, dict(RH='repos', hy=0, tp=0, _tete=1))]),
# --- parler
'Parle_Calme': G(4, [(0, dict(LH='repos', RH='repos', s=.2)), (1, dict(RH='paume')), (2, dict(RH='offre', LH='repos', tr=.08)), (3, dict(LH='paume', RH='repos', tr=-.08)), (4, dict(LH='repos', RH='repos', tr=0))], parle(9)+(('tp', .05, 3, 0),)),
'Parle_Joyeux': G(3.2, [(0, dict(H='offre', s=.6, b=.4)), (.8, dict(LH='paume', RH='haut')), (1.6, dict(H='paume', b=.8)), (2.4, dict(LH='haut', RH='paume')), (3.2, dict(H='offre', b=.4))], parle(8, .8)+(('hy', .03, 4, 0), ('tr', .1, 2, 0), ('qx', .3, 3, 0))),
'Parle_Explique': G(4, [(0, dict(LH='hanche', RH='offre', s=.2)), (.7, dict(RH='devant', Ry=.35, Rd=.9, Ri=-.9)), (1.5, dict(RH='devant', Ry=.35)), (2.3, dict(RH='paume', Ry=0, Rd=0, Ri=0, tr=.1)), (3.2, dict(LH='paume', RH='paume')), (4, dict(LH='hanche', RH='offre', tr=0))], parle(9)+(('tp', .06, 4, 0),)),
'Parle_Secret': G(3, dict(RH='bouche', LH='repos', lean=.3, tp=.05, ty=.3, gx=.5, cc=.25, s=.4, Rx=.35, _tete=1), parle(7, .4)+(('lean', .03, 2, 0),)),
'Parle_Fort': G(2.4, dict(LH='joue', RH='joue', Lz=.45, Rz=.45, lean=.12, tp=-.15, b=.6, o=.35, _tete=1), parle(4, 1.1)+(('lean', .06, 4, 0),)),
'Parle_Question': G(2.6, [(0, dict(H='repos')), (.7, dict(H='paume', b=.9, tr=.22, Ly=.15, Ry=.15)), (2, dict(H='paume', b=.9, tr=.22, Ly=.15, Ry=.15)), (2.6, dict(H='repos', b=0, tr=0, Ly=0, Ry=0))], parle(5, .5)),
'Raconte': G(5, [(0, dict(H='offre', s=.5)), (1, dict(H='dedans', lean=.12, b=.2)), (2.1, dict(H='cote', lean=-.08, b=.9, tp=-.1)), (3.2, dict(LH='coeur', RH='haut', ty=-.25)), (4.1, dict(LH='haut', RH='coeur', ty=.25)), (5, dict(H='offre', ty=0, b=0, lean=0, tp=0))], parle(11, .6)),
'Chante': G(3.2, dict(LH='coeur', RH='paume', o=.45, u=.2, tp=-.15, cc=.45, s=.3), (('o', .35, 4, 0), ('u', .3, 3, .2), ('side', .14, 1, 0), ('tr', .12, 1, .1), ('Ry', .2, 2, 0)), clin=()),
'Crie_Hourra': G(1.8, [(0, dict(H='repos', hy=-.12, lean=.1)), (.4, dict(H='ciel', hy=.08, o=1, s=1, tp=-.25, b=.7, lean=-.05)), (1.4, dict(H='ciel', hy=.02, o=1, s=1, tp=-.25)), (1.8, dict(H='repos', hy=-.12, o=.2, tp=0, lean=.1))], (('&x', .12, 5, 0),)),
# --- émotions
'Rire': G(1.6, dict(LH='ventre', RH='ventre', s=1, o=.6, cc=.75, tp=-.12), (('hy', .03, 6, 0), ('lean', .06, 6, .2), ('o', .2, 6, 0)), clin=()),
'Fou_Rire': G(2.4, [(0, dict(H='ventre', s=1, o=.7, cc=1, lean=.2, tp=.1)), (1.2, dict(H='ventre', lean=-.25, tp=-.4, o=1)), (2.4, dict(H='ventre', lean=.2, tp=.1, o=.7))], (('hy', .04, 9, 0), ('tr', .12, 3, 0)), clin=()),
'Fier': G(3, [(0, dict(H='hanche', Lc=.5, Rc=.5, s=.5)), (.8, dict(H='hanche', lean=-.18, tp=-.18, cc=.4, s=1, hy=.02)), (2.4, dict(lean=-.18, tp=-.18, cc=.4, s=1, hy=.02)), (3, dict(lean=0, tp=0, cc=0, s=.5, hy=0))], (('qx', .25, 3, 0),), clin=()),
'Triste': G(3.6, dict(H='bas', tp=.38, lean=.2, t=.9, tt=1, cc=.35, gy=-.5, hy=-.04, el=.7, er=.7, qy=-.2), (('lean', .03, 1, 0), ('tr', .05, 1, .2))),
'Pleure': G(2.4, dict(H='yeux', tp=.35, lean=.22, t=1, tt=1, cc=.9, hy=-.05, el=.8, er=.8, o=.2, _tete=1), (('hy', .02, 7, 0), ('&x', .07, 5, 0), ('lean', .04, 7, .2)), clin=()),
'Colere': G(2, dict(H='hanche', Lc=.6, Rc=.6, fr=1, t=.7, l=.3, tp=.12, lean=.12, Ld=1, Rd=1, el=.5, er=.5), (('hx', .01, 9, 0), ('Rfp', -.25, 4, 0), ('tr', .05, 4, 0))),
'Boude': G(3, dict(LH='croise', RH='croise', Rz=.12, Lz=-.02, fr=.8, t=.8, ty=.55, tp=-.1, gx=.4, cc=.35), (('hy', .01, 1, 0), ('ty', .05, 1, 0))),
'Peur': G(1.8, dict(H='joue', o=.5, l=.5, b=1, tt=.6, lean=-.18, hy=-.12, el=.9, er=.9, cl=-.25, cr=-.25, _tete=1), (('hx', .014, 14, 0), ('tr', .03, 11, .2))),
'Surprise': G(1.8, [(0, dict(H='repos')), (.25, dict(H='paume', Ly=.5, Ry=.5, hy=.1, u=1, b=1, cl=-.25, cr=-.25, lean=-.15, ec=.2)), (.5, dict(H='paume', Ly=.5, Ry=.5, hy=0, u=1, b=1, lean=-.12)), (1.4, dict(H='paume', Ly=.4, Ry=.4, u=.9, b=1, cl=-.25, cr=-.25)), (1.8, dict(H='repos', Ly=0, Ry=0, u=0, b=0, cl=0, cr=0, lean=0, ec=0))], clin=()),
'Emerveille': G(3, [(0, dict(H='repos', s=.4)), (.8, dict(H='joue', b=1, cl=-.2, cr=-.2, o=.55, s=.9, tp=-.18, gy=.5, _tete=1)), (2.5, dict(H='joue', b=1, o=.55, s=.9, tp=-.18, gy=.5, cl=-.2, cr=-.2)), (3, dict(H='repos', b=0, o=0, s=.4, tp=0, gy=0, cl=0, cr=0))], (('side', .06, 2, 0),)),
'Timide': G(3, dict(LH='ventre', RH='ventre', tp=.25, tr=.2, gx=-.5, gy=-.2, s=.6, Lfo=-.5, Rfo=-.5, el=.4, er=.4), (('ry', .16, 1, 0), ('&x', .04, 4, 0))),
'Amoureux': G(2.6, dict(H='coeur', s=1, cc=.35, tr=.2, tp=-.08, b=.4), (('side', .12, 1, 0), ('hy', .03, 2, 0), ('&z', .10, 4, 0))),
'Degout': G(2, dict(H='devant', Ly=.15, Ry=.15, Lx=.3, Rx=.3, lean=-.2, ty=.4, t=.8, l=.3, cc=.4, fr=.4), (('tr', .06, 3, 0), ('&x', .05, 3, 0))),
'Soulage': G(2.6, [(0, dict(LH='repos', RH='front', b=.6, _tete=1)), (1, dict(RH='front', cc=.9, u=.5, Rx=.3, tp=.1)), (1.8, dict(RH='repos', cc=.6, u=.2, lean=.12, hy=-.03)), (2.6, dict(RH='repos', cc=0, u=0, s=.7, lean=0, hy=0, tp=0))], clin=()),
'Fatigue': G(3.4, dict(H='bas', lean=.32, tp=.22, cc=.6, hy=-.08, u=.3, el=.5, er=.5), (('lean', .06, 2, 0), ('u', .15, 2, 0), ('tr', .06, 1, 0))),
'Confus': G(2.8, dict(LH='hanche', RH='tete', tr=.25, fr=.3, b=.3, gx=-.5, gy=.5, t=.3, _tete=1), (('Rx', .08, 6, 0), ('tr', .05, 1, 0))),
'Courageux': G(2, [(0, dict(H='repos')), (.5, dict(LH='hanche', RH='coeur', Rd=1, lean=-.12, tp=-.1, fr=.35, s=.7)), (1.6, dict(LH='hanche', RH='coeur', Rd=1, lean=-.12, tp=-.1, fr=.35, s=.7)), (2, dict(H='repos', Rd=0, lean=0, tp=0, fr=0, s=.3))]),
# --- penser, répondre
'Reflechit': G(3.4, dict(LH='ventre', RH='menton', tr=.14, gx=.5, gy=.6, b=.3, Rd=.5, _tete=1), (('tr', .04, 1, 0), ('Ry', .03, 5, 0))),
'Idee': G(2.2, [(0, dict(LH='repos', RH='menton', gy=.4)), (.6, dict(RH='menton', gy=.4)), (.85, dict(RH='ciel', Rd=1, Ri=-1, hy=.08, b=1, o=.6, s=1, gy=0)), (1.7, dict(RH='ciel', Rd=1, Ri=-1, hy=0, b=.8, o=.4, s=1)), (2.2, dict(RH='menton', Rd=0, Ri=0, b=0, o=0, s=.3, gy=.4))]),
'Cherche': G(3.6, [(0, dict(LH='hanche', RH='front', lean=.15, ty=0, _tete=1)), (1, dict(ty=.6, gx=.6, twist=.2)), (2.6, dict(ty=-.6, gx=-.6, twist=-.2)), (3.6, dict(ty=0, gx=0, twist=0))]),
'Ecoute': G(3, dict(LH='repos', RH='oreille', tr=-.22, ty=.2, gx=.4, b=.4, er=-.2, _tete=1), (('tr', .04, 2, 0),)),
'Compte_Doigts': G(3.2, dict(LH='offre', RH='dedans', tp=.22, gy=-.4, Rd=.9, Ri=-.9, s=.3), (('Ry', .10, 5, 0), ('Rx', .06, 5, .25), ('tp', .05, 5, 0), ('o', .25, 5, 0))),
'Ne_Sait_Pas': G(2.2, [(0, dict(H='repos')), (.5, dict(H='paume', Ly=.2, Ry=.2, tr=.25, b=.9, t=.4, hy=.02, Lw=-.6, Rw=-.6)), (1.6, dict(H='paume', Ly=.2, Ry=.2, tr=.25, b=.9, t=.4, hy=.02)), (2.2, dict(H='repos', Ly=0, Ry=0, tr=0, b=0, t=0, hy=0, Lw=0, Rw=0))]),
'Observe_Loupe': G(3, dict(LH='hanche', RH='yeux', Rz=.35, lean=.35, tp=.12, b=.4, Rd=.8, _tete=1), (('Rx', .08, 1, 0), ('twist', .12, 1, 0))),
'Oui_Tete': G(1.4, dict(H='repos', s=.7), (('tp', .24, 3, 0), ('hy', .01, 3, 0))), 'Non_Tete': G(1.5, dict(H='repos', t=.2), (('ty', .42, 3, 0),)),
'Non_Doigt': G(2, dict(LH='hanche', RH='devant', Ry=.55, Rx=.2, Rd=1, Ri=-1, fr=.2, s=.2), (('Rv', .4, 4, 0), ('Rx', .06, 4, 0), ('ty', .18, 4, 0))),
'Pouce_Leve': G(2, [(0, dict(LH='hanche', RH='repos')), (.4, dict(RH='devant', Ry=.12, Rd=1.1, Rp=-1.6, Rr=-1.2, s=1, b=.5, tr=.12, cr=.9)), (1.5, dict(RH='devant', Ry=.12, Rd=1.1, Rp=-1.6, Rr=-1.2, s=1, b=.5, tr=.12, cr=0)), (2, dict(RH='repos', Ry=0, Rd=0, Rp=0, Rr=0, s=.4, b=0, tr=0))], clin=()),
# --- montrer
'Montre_Devant': G(1.8, [(0, dict(LH='repos', RH='repos')), (.4, dict(RH='devant', Rd=1, Ri=-1, lean=.08, s=.6)), (1.4, dict(RH='devant', Rd=1, Ri=-1, lean=.08, s=.6)), (1.8, dict(RH='repos', Rd=0, Ri=0, lean=0))]),
'Montre_Gauche': G(2, [(0, dict(H='repos')), (.4, dict(LH='cote', Ly=.2, Ld=1, Li=-1, ty=.5, gx=.6, twist=.2, s=.7)), (1.6, dict(LH='cote', Ly=.2, Ld=1, Li=-1, ty=.5, gx=.6, twist=.2, s=.7)), (2, dict(H='repos', Ly=0, Ld=0, Li=0, ty=0, gx=0, twist=0))]),
'Montre_Droite': G(2, [(0, dict(H='repos')), (.4, dict(RH='cote', Ry=.2, Rd=1, Ri=-1, ty=-.5, gx=-.6, twist=-.2, s=.7)), (1.6, dict(RH='cote', Ry=.2, Rd=1, Ri=-1, ty=-.5, gx=-.6, twist=-.2, s=.7)), (2, dict(H='repos', Ry=0, Rd=0, Ri=0, ty=0, gx=0, twist=0))]),
'Montre_Haut': G(2, [(0, dict(LH='repos', RH='repos')), (.4, dict(RH='ciel', Rd=1, Ri=-1, tp=-.35, gy=.7, b=.6, o=.3)), (1.6, dict(RH='ciel', Rd=1, Ri=-1, tp=-.35, gy=.7, b=.6, o=.3)), (2, dict(RH='repos', Rd=0, Ri=0, tp=0, gy=0, b=0, o=0))]),
'Montre_Bas': G(2, [(0, dict(LH='repos', RH='repos')), (.4, dict(LH='hanche', RH='bas', Rz=.45, Rd=1, Ri=-1, tp=.35, gy=-.6, lean=.2)), (1.6, dict(LH='hanche', RH='bas', Rz=.45, Rd=1, Ri=-1, tp=.35, gy=-.6, lean=.2)), (2, dict(LH='repos', RH='repos', Rz=0, Rd=0, Ri=0, tp=0, gy=0, lean=0))]),
'Presente_Gauche': G(2.4, [(0, dict(H='repos', s=.5)), (.6, dict(LH='paume', RH='dedans', ry=.2, ty=.3, s=1, side=.1)), (1.9, dict(LH='paume', RH='dedans', ry=.2, ty=.3, s=1, side=.1)), (2.4, dict(H='repos', ry=0, ty=0, s=.5, side=0))]),
'Presente_Droite': G(2.4, [(0, dict(H='repos', s=.5)), (.6, dict(RH='paume', LH='dedans', ry=-.2, ty=-.3, s=1, side=-.1)), (1.9, dict(RH='paume', LH='dedans', ry=-.2, ty=-.3, s=1, side=-.1)), (2.4, dict(H='repos', ry=0, ty=0, s=.5, side=0))]),
# --- mains occupées
'Applaudit': G(1.6, dict(H='porte', Ly=.2, Ry=.2, Lx=.2, Rx=.2, s=1, o=.3, b=.4), (('&x', .24, 6, 0), ('hy', .02, 6, 0), ('tr', .08, 2, 0))),
'Prend_Sol': G(2.4, [(0, dict(H='repos')), (.9, dict(H='sol', hy=-.45, lean=.75, tp=-.1, gy=-.5)), (1.2, dict(H='sol', hy=-.45, lean=.75, tp=-.1, F=.7)), (2.1, dict(H='porte', hy=0, lean=0, tp=.1, F=.7, s=.6)), (2.4, dict(H='porte', F=.7, gy=0))]),
'Pose_Sol': G(2.2, [(0, dict(H='porte', F=.7)), (1, dict(H='sol', hy=-.45, lean=.75, tp=-.1, F=.7)), (1.3, dict(H='sol', hy=-.45, lean=.75, F=0)), (2.2, dict(H='repos', hy=0, lean=0, tp=0, s=.6))]),
'Donne': G(2, [(0, dict(H='porte', s=.5)), (.7, dict(H='devant', Lx=-.12, Rx=-.12, lean=.15, s=1, tp=.05)), (1.4, dict(H='devant', Lx=-.12, Rx=-.12, lean=.15, s=1)), (2, dict(H='porte', lean=0, s=.5, tp=0, Lx=0, Rx=0))]),
'Recoit': G(2, [(0, dict(H='offre', s=.6, b=.5)), (.8, dict(H='devant', b=.9, o=.3, lean=.1)), (1.5, dict(H='coeur', s=1, o=0, cc=.6, lean=0)), (2, dict(H='coeur', s=1, cc=.2))], clin=()),
'Porte': G(2.4, dict(H='porte', F=.5, s=.4), vie), 'Lance': G(1.6, [(0, dict(LH='offre', RH='repos')), (.5, dict(LH='devant', RH='oreille', Rz=-.5, twist=-.5, lean=-.15, Lfz=.35)), (.75, dict(LH='repos', RH='devant', Ry=.3, twist=.45, lean=.3, Lfz=.35, o=.4)), (1.6, dict(LH='offre', RH='repos', Ry=0, Rz=0, twist=0, lean=0, Lfz=0, o=0))]),
'Attrape': G(1.4, [(0, dict(H='offre', b=.4)), (.5, dict(H='haut', Lx=-.5, Rx=-.5, Lz=.4, Rz=.4, hy=.08, gy=.6, o=.4)), (.8, dict(H='coeur', hy=-.08, gy=0, s=1, o=.2)), (1.4, dict(H='offre', hy=0, Lx=0, Rx=0, Lz=0, Rz=0, s=.5, o=0))]),
'Pousse': G(2, dict(H='devant', lean=.42, Lfz=.4, Rfz=-.4, fr=.4, l=.4, hy=-.10, Rfp=.35), (('lean', .06, 2, 0), ('hz', .06, 2, .2), ('l', .2, 2, 0))),
'Tire': G(2, dict(H='devant', Ly=-.15, Ry=-.15, F=1, lean=-.35, tp=.15, Lfz=.45, Rfz=-.25, fr=.4, l=.4, hy=-.14, cc=.4), (('lean', .08, 2, 0), ('hz', -.06, 2, .2)), clin=()),
'Frappe_Porte': G(1.6, dict(LH='repos', RH='devant', Ry=.35, Rd=1, s=.3), (('Rz', -.16, 4, 0), ('ty', .05, 1, 0))),
'Ecrit': G(3, dict(LH='porte', RH='porte', Ly=-.1, tp=.3, gy=-.6, Rd=.8, Rx=-.05), (('Rx', .12, 3, 0), ('Ry', .04, 14, 0), ('ty', .06, 3, 0))),
'Ecrit_Tableau': G(3, dict(LH='hanche', RH='haut', Rz=.55, Rx=-.35, Rd=.8, ty=-.1, tp=-.15), (('Rx', .28, 2, 0), ('Ry', .07, 12, 0))),
'Lit': G(4, dict(H='porte', Ly=.05, Ry=.05, tp=.28, gy=-.5, F=.4, s=.3), (('gx', .5, 4, 0), ('ty', .06, 4, 0), ('hy', .008, 1, 0))),
'Dessine': G(3, dict(LH='porte', RH='dedans', tp=.25, tr=.15, gy=-.5, Rd=.7, s=.5), (('Rx', .15, 4, 0), ('Ry', .10, 4, .25))),
'Mange': G(2.4, [(0, dict(LH='ventre', RH='offre', s=.5)), (.7, dict(RH='bouche', o=.9, s=.4, _tete=1)), (1, dict(RH='bouche', o=.05, s=.6)), (1.4, dict(RH='offre', s=.8, cc=.5)), (2.4, dict(RH='offre', s=.5, cc=0))], (('l', .3, 5, 0, (1, 2.3)), ('tp', .05, 5, 0, (1, 2.3))), clin=()),
'Boit': G(2.6, [(0, dict(LH='repos', RH='offre', Rd=.8)), (.7, dict(RH='bouche', u=.6, _tete=1, Rd=.8)), (1.6, dict(RH='bouche', u=.6, tp=-.35, cc=.8)), (2.1, dict(RH='offre', tp=0, u=0, s=1, cc=0)), (2.6, dict(RH='offre', s=.5))], clin=()),
'Melange': G(2, dict(LH='porte', RH='porte', Ry=.12, F=.8, tp=.2, gy=-.4, s=.6), (('Rx', .18, 3, 0), ('Rz', .16, 3, .25), ('side', .06, 3, 0))),
'Cueille': G(2.2, [(0, dict(LH='porte', RH='repos')), (.7, dict(RH='haut', Rz=.35, Lfp=.4, Rfp=.4, hy=.04, tp=-.25, gy=.6)), (1, dict(RH='haut', Rz=.35, Rd=.9, hy=.04, Lfp=.4, Rfp=.4, tp=-.25)), (1.6, dict(RH='porte', Rd=.8, hy=0, tp=.15, gy=-.2, s=.9, Lfp=0, Rfp=0)), (2.2, dict(RH='repos', Rd=0, tp=0, gy=0, Rz=0, s=.4))]),
'Arrose': G(3, dict(LH='ventre', RH='devant', Ry=-.05, Rd=1, lean=.18, tp=.22, gy=-.4, s=.6), (('Rx', .28, 1, 0), ('twist', .15, 1, 0), ('Rv', .1, 2, 0))),
'Plante': G(2.4, dict(H='sol', hy=-.5, lean=.65, tp=-.05, gy=-.4, s=.5, ge=.3), (('&y', .12, 4, 0), ('&z', .06, 4, .25))),
'Tambour': G(1.6, dict(H='tambour', F=1, s=.9, o=.2, b=.3), (('Ly', .22, 4, 0), ('Ry', .22, 4, .5), ('hy', .03, 4, 0), ('tr', .08, 2, 0))),
'Guitare': G(2, dict(LH='cote', Lx=-.15, Lz=.35, RH='ventre', Ld=.7, Rd=.5, s=.8, tr=.1, tp=.08), (('Ry', .16, 6, 0), ('side', .08, 2, 0), ('Lx', .08, 1, 0), ('hy', .02, 4, 0))),
'Flute': G(2.6, dict(LH='bouche', RH='bouche', Rx=.45, Lx=.1, Lz=.15, Rz=.15, u=.5, cc=.6, F=.4, _tete=1), (('side', .1, 1, 0), ('tr', .08, 1, .2), ('Rd', .3, 6, 0)), clin=()),
'Chef_Orchestre': G(2.4, dict(H='paume', Rd=.8, Ri=-.6, b=.4, s=.6), (('&y', .32, 3, 0), ('&x', .18, 6, 0), ('tp', .08, 3, 0), ('lean', .05, 3, 0)), clin=(1.1,)),
'Caresse': G(2.4, dict(LH='repos', RH='devant', Ry=-.25, lean=.22, tp=.2, gy=-.4, s=.9, cc=.25), (('Rz', .16, 2, 0), ('Rx', .10, 2, .25))),
'Calin': G(3, [(0, dict(H='cote', s=1, Lz=.3, Rz=.3)), (1, dict(LH='dedans', RH='dedans', Lx=-.2, Rx=-.2, s=1, cc=1, tr=.2, lean=.12)), (2.5, dict(LH='dedans', RH='dedans', Lx=-.2, Rx=-.2, s=1, cc=1, tr=.2, lean=.12)), (3, dict(H='cote', s=1, cc=0, tr=0, lean=0, Lx=0, Rx=0))], clin=()),
# --- se déplacer (sur place : la scène fait avancer le personnage)
'Marche': marche(1.0, .30, .13, .42, .025), 'Marche_Joyeuse': marche(.9, .32, .22, .6, .06, k=dict(s=1, b=.4, lean=-.05)), 'Marche_Triste': marche(1.6, .18, .05, .15, .012, k=dict(t=.7, tt=.8, tp=.35, lean=.22, cc=.3, el=.6, er=.6)),
'Marche_Pointe_Pieds': dict(d=1.6, k=[(0, dict(H='offre', Ly=.25, Ry=.25, lean=.15, hy=.03, gx=0, u=.3, b=.4))], o=[('Lfz', .22, 1, .25), ('Rfz', .22, 1, .75), ('Lfy', .22, 1, 0), ('Rfy', .22, 1, .5), ('Lfp', .3, 1, .2), ('Rfp', .3, 1, .7), ('ty', .3, 1, 0), ('hy', .02, 2, 0)]),
'Court': dict(d=.6, k=[(0, dict(H='offre', lean=.28, tp=-.12, s=.6, o=.2, hy=.0))], o=[('Lfz', .52, 1, .25), ('Rfz', .52, 1, .75), ('Lfy', .32, 1, 0), ('Rfy', .32, 1, .5), ('Lfp', -.6, 1, .1), ('Rfp', -.6, 1, .6), ('Lz', .55, 1, .75), ('Rz', .55, 1, .25), ('hy', .07, 2, .1), ('twist', .2, 1, .25), ('el', .3, 2, 0), ('er', .3, 2, 0)]),
'Recule': marche(1.2, -.24, .10, .2, .02, k=dict(b=.6, u=.3, lean=-.12)), 'Pas_De_Cote': dict(d=1, k=[(0, dict(H='hanche', s=.6))], o=[('Lfx', .22, 1, 0), ('Rfx', .22, 1, .5), ('Lfy', .12, 1, .1), ('Rfy', .12, 1, .6), ('hy', .04, 2, 0), ('side', .1, 1, 0)]),
'Saut': G(1.2, [(0, dict(H='repos')), (.3, dict(H='dos', hy=-.32, lean=.3)), (.55, dict(H='haut', hy=.75, Lfy=.62, Rfy=.62, lean=0, s=1, o=.4, Lfp=.5, Rfp=.5)), (.85, dict(H='cote', hy=-.25, Lfy=0, Rfy=0, lean=.2, o=.1, Lfp=0, Rfp=0)), (1.2, dict(H='repos', hy=0, lean=0, s=.5, o=0))], clin=()),
'Saut_De_Joie': G(1, [(0, dict(H='ciel', hy=-.15, s=1, o=.7)), (.45, dict(H='ciel', hy=.65, Lfy=.75, Rfy=.60, Lfz=-.25, Rfz=-.35, s=1, o=1, Lfp=.6, Rfp=.6)), (.85, dict(H='haut', hy=-.2, Lfy=0, Rfy=0, Lfz=0, Rfz=0, Lfp=0, Rfp=0)), (1, dict(H='ciel', hy=-.15, o=.7))], clin=()),
'Saut_Etoile': G(1.1, [(0, dict(H='repos', hy=-.2)), (.45, dict(H='haut', hy=.6, Lfy=.55, Rfy=.55, Lfx=.42, Rfx=.42, s=1, o=.9)), (.9, dict(H='repos', hy=-.2, Lfy=0, Rfy=0, Lfx=0, Rfx=0)), (1.1, dict(H='repos', hy=-.2, o=0, s=.5))], clin=()),
'Cloche_Pied': dict(d=.8, k=[(0, dict(H='cote', Rfy=.38, Rfz=-.28, Rfp=.6, s=.8, side=-.06))], o=[('hy', .14, 1, 0, (0, .8), 'abs'), ('Lfy', .16, 1, 0, (0, .8), 'abs'), ('&y', .15, 1, .25)]),
'Tourne_Sur_Soi': G(1.6, [(0, dict(H='cote', ry=0, s=1)), (1.6, dict(H='cote', ry=2*np.pi))], (('hy', .05, 4, 0), ('Lfy', .10, 4, 0), ('Rfy', .10, 4, .5)), clin=()),
'Grimpe': dict(d=1.2, k=[(0, dict(H='haut', Lx=-.35, Rx=-.35, Lz=.45, Rz=.45, tp=-.25, gy=.5, fr=.2, F=.8, Lfz=.3, Rfz=.3))], o=[('Ly', .32, 1, 0), ('Ry', .32, 1, .5), ('Lfy', .3, 1, .5), ('Rfy', .3, 1, 0), ('hy', .05, 2, 0), ('side', .1, 1, 0)]),
'Nage': dict(d=1.4, k=[(0, dict(H='cote', rx=1.15, hy=.35, tp=-.75, _libre=1, s=.6, Lfp=.8, Rfp=.8))], o=[('Lz', .55, 1, 0), ('Rz', .55, 1, .5), ('Ly', .5, 1, .25), ('Ry', .5, 1, .75), ('Lfz', .22, 3, 0), ('Rfz', .22, 3, .5), ('hy', .05, 1, 0), ('twist', .2, 1, 0)]),
'Vole': dict(d=.8, k=[(0, dict(H='vole', rx=.55, hy=1.1, tp=-.45, _libre=1, s=.7, Lfz=-.30, Rfz=-.30, Lfp=.8, Rfp=.8, Lfy=.10, Rfy=.10))], o=[('&y', .85, 2, 0), ('hy', .10, 2, .5), ('Lfz', .05, 2, 0), ('qy', .12, 2, 0)]),
'Vole_Sur_Place': dict(d=.8, k=[(0, dict(H='vole', rx=.12, hy=.9, _libre=1, s=.7, Lfz=-.12, Rfz=-.12, Lfp=.6, Rfp=.6))], o=[('&y', .85, 2, 0), ('hy', .12, 2, .5), ('qy', .12, 2, 0)]),
'Plane': dict(d=3, k=[(0, dict(H='vole', rx=.95, hy=1.1, tp=-.75, _libre=1, s=.9, Lfz=-.3, Rfz=-.3, Lfp=.9, Rfp=.9))], o=[('rz', .22, 1, 0), ('&y', .10, 2, 0), ('hy', .08, 1, .2)]),
'Glisse': G(1.6, dict(H='cote', Lfz=.42, Rfz=-.40, hy=-.18, s=1, o=.6, lean=.1, twist=.3), (('&y', .25, 3, 0), ('side', .1, 2, 0), ('hy', .03, 3, 0))),
'Trebuche': G(1.8, [(0, dict(H='repos')), (.35, dict(H='devant', lean=.6, Lfz=.5, u=.8, b=1, hy=-.05)), (.7, dict(H='haut', lean=-.3, Lfz=0, Rfy=.3, Rfz=.3, u=.8)), (1.1, dict(H='cote', lean=.2, Rfy=0, Rfz=0, o=.3, l=.4)), (1.8, dict(H='repos', lean=0, u=0, b=0, hy=0, o=0, l=0, s=.6))]),
# --- assis, couché
'S_assoit': G(1.4, [(0, dict(H='repos')), (.9, dict(H='bas', hy=-.62, Lfz=.85, Rfz=.85, lean=.3, Lfp=-.6, Rfp=-.6)), (1.4, dict(H='bas', hy=-.66, Lfz=.85, Rfz=.85, lean=0, Lfp=-.6, Rfp=-.6, s=.6))]),
'Assis': G(3, dict(H='bas', hy=-.66, Lfz=.85, Rfz=.85, Lfp=-.6, Rfp=-.6, s=.5), (('lean', .02, 1, 0), ('Lfp', .10, 2, 0), ('Rfp', .10, 2, .5), ('qx', .2, 1, 0))),
'Assis_Parle': G(3, [(0, dict(H='offre', hy=-.66, Lfz=.85, Rfz=.85, Lfp=-.6, Rfp=-.6)), (1, dict(LH='bas', RH='paume')), (2, dict(LH='paume', RH='bas')), (3, dict(H='offre'))], parle(8)),
'Assis_Lit': G(4, dict(H='porte', hy=-.66, Lfz=.85, Rfz=.85, Lfp=-.6, Rfp=-.6, tp=.28, gy=-.5, F=.4, s=.4), (('gx', .5, 4, 0), ('ty', .06, 4, 0))),
'Assis_Rit': G(1.6, dict(H='ventre', hy=-.66, Lfz=.85, Rfz=.85, Lfp=-.6, Rfp=-.6, s=1, o=.7, cc=.9), (('lean', .10, 5, 0), ('Lfy', .10, 5, 0), ('Rfy', .10, 5, .5), ('tp', .08, 5, 0)), clin=()),
'Se_Leve': G(1.4, [(0, dict(H='bas', hy=-.66, Lfz=.85, Rfz=.85, Lfp=-.6, Rfp=-.6)), (.6, dict(H='devant', hy=-.45, lean=.5, Lfz=.2, Rfz=.2, Lfp=0, Rfp=0)), (1.4, dict(H='repos', hy=0, lean=0, Lfz=0, Rfz=0, s=.6))]),
'Dort_Couche': G(4, dict(H='ventre', rx=-1.45, hy=-.62, _libre=1, cc=1, s=.3, tr=.1), (('lean', .03, 1, 0), ('u', .15, 1, .2)), clin=()),
# --- danse et sport
'Danse_Pas': dict(d=1.2, k=[(0, dict(H='offre', s=1))], o=[('Lfx', .18, 1, 0), ('Rfx', .18, 1, .5), ('Lfy', .14, 2, 0), ('Rfy', .14, 2, .5), ('hy', .07, 4, 0), ('Ly', .3, 2, 0), ('Ry', .3, 2, .5), ('side', .16, 1, 0), ('tr', .14, 1, .1), ('qx', .3, 2, 0)]),
'Danse_Twist': dict(d=1, k=[(0, dict(H='offre', F=.8, hy=-.14, s=1, ge=.2))], o=[('ry', .42, 2, 0), ('twist', -.7, 2, 0), ('Lx', .3, 2, 0), ('Rx', -.3, 2, 0), ('hy', .05, 4, 0)]),
'Danse_Bras_En_Lair': dict(d=1, k=[(0, dict(H='ciel', s=1, o=.3))], o=[('&x', .25, 2, 0), ('side', .24, 1, 0), ('hy', .07, 2, 0), ('hx', .10, 1, 0), ('tr', .15, 1, 0)]),
'Danse_Robot': G(2, [(0, dict(LH='offre', RH='bas', ty=.4)), (.4, dict(LH='offre', RH='bas', ty=.4)), (.5, dict(LH='bas', RH='offre', ty=-.4, side=.1)), (.95, dict(LH='bas', RH='offre', ty=-.4)), (1.05, dict(LH='haut', RH='haut', ty=0, side=0, u=.5)), (1.45, dict(LH='haut', RH='haut', u=.5)), (1.55, dict(LH='offre', RH='bas', ty=.4, u=0)), (2, dict(LH='offre', RH='bas', ty=.4))], clin=()),
'Danse_Hanches': dict(d=1, k=[(0, dict(H='hanche', Lc=.5, Rc=.5, s=1, b=.3))], o=[('hx', .13, 2, 0), ('rz', .16, 2, 0), ('side', .18, 2, 0), ('tr', .10, 2, .2), ('hy', .03, 4, 0), ('qx', .4, 2, 0)]),
'Danse_Vague': dict(d=1.6, k=[(0, dict(H='cote', s=1, cc=.2))], o=[('Ly', .45, 1, 0), ('Ry', .45, 1, .5), ('side', .2, 1, .1), ('Lw', .4, 1, .1), ('Rw', .4, 1, .6), ('hy', .04, 2, 0)]),
'Danse_Hop': dict(d=.8, k=[(0, dict(H='hanche', Lc=.5, Rc=.5, s=1, o=.2))], o=[('hy', .12, 1, 0, (0, .8), 'abs'), ('Lfz', .32, 1, 0), ('Lfy', .22, 1, 0), ('Rfz', .32, 1, .5), ('Rfy', .22, 1, .5), ('tr', .14, 1, 0)]),
'Victoire_Poing': G(1.6, [(0, dict(LH='hanche', RH='coeur', Rd=1, hy=-.12)), (.35, dict(RH='ciel', Rd=1, hy=.12, s=1, o=.9, tp=-.2, b=.5)), (1.1, dict(RH='ciel', Rd=1, hy=0, s=1, o=.7, tp=-.2)), (1.6, dict(LH='hanche', RH='coeur', Rd=1, hy=-.12, o=0, tp=0))]),
'Flexions': G(1.6, [(0, dict(H='repos')), (.8, dict(H='devant', hy=-.48, lean=.3, tp=-.15, ge=.3, l=.3)), (1.6, dict(H='repos', hy=0, lean=0, tp=0, l=0))]),
'Etirement_Cote': G(2.4, [(0, dict(LH='hanche', RH='ciel', side=.35, Lfx=.2, Rfx=.2, s=.5)), (1.0, dict(LH='hanche', RH='ciel', side=.4)), (1.3, dict(LH='ciel', RH='hanche', side=-.35)), (2.2, dict(LH='ciel', RH='hanche', side=-.4)), (2.4, dict(LH='hanche', RH='ciel', side=.35))]),
'Yoga_Arbre': G(3.4, dict(H='ciel', Lx=-.35, Rx=-.35, Rfy=.42, Rfx=-.12, Rfo=1.0, ge=.5, cc=.9, s=.6), (('side', .04, 2, 0), ('rz', .03, 1, 0)), clin=()),
'Tir_Ballon': G(1.4, [(0, dict(H='offre')), (.4, dict(LH='devant', RH='dos', Rfz=-.55, Rfy=.22, lean=.12, twist=.2)), (.62, dict(LH='cote', RH='devant', Rfz=.75, Rfy=.42, lean=-.18, twist=-.2, o=.5, s=.8)), (1.4, dict(H='offre', Rfz=0, Rfy=0, lean=0, twist=0, o=0))]),
'Jongle': dict(d=1.2, k=[(0, dict(H='offre', gy=.6, tp=-.12, b=.3, s=.6))], o=[('Ly', .2, 2, 0), ('Ry', .2, 2, .5), ('Lx', .1, 2, .25), ('Rx', .1, 2, .75), ('gx', .4, 2, 0), ('hy', .02, 4, 0)]),
'Corde_A_Sauter': dict(d=.7, k=[(0, dict(H='cote', Ly=-.45, Ry=-.45, F=1, s=.8, o=.2))], o=[('hy', .22, 1, 0, (0, .7), 'abs'), ('Lfy', .24, 1, 0, (0, .7), 'abs'), ('Rfy', .24, 1, 0, (0, .7), 'abs'), ('&z', .14, 1, 0), ('&y', .14, 1, .25)]),
# --- super-pouvoirs et Ultra (les lueurs et les éclats sont ajoutés par la scène)
'Pouvoir_Charge': G(2.4, dict(H='hanche', Ld=1, Rd=1, Lx=.15, Rx=.15, hy=-.22, lean=.06, Lfx=.25, Rfx=.25, ge=.25, fr=.7, l=.6, o=.2), (('hx', .010, 26, 0), ('hy', .02, 9, 0), ('l', .25, 6, 0), ('ec', .1, 9, 0)), clin=()),
'Pouvoir_Terre': G(2, [(0, dict(H='hanche', Ld=1, Rd=1)), (.5, dict(H='ciel', F=1, hy=.10, tp=-.2, fr=.4, Rfy=.35)), (.75, dict(H='sol', F=1, hy=-.5, lean=.6, Rfy=0, o=.8, fr=.6, Lfx=.2, Rfx=.2)), (1.4, dict(H='sol', F=1, hy=-.48, lean=.55, o=.3)), (2, dict(H='hanche', hy=0, lean=0, Ld=1, Rd=1, o=0, tp=0, fr=0, s=.8))], clin=()),
'Pouvoir_Feu': G(2, [(0, dict(LH='hanche', RH='hanche', Ld=1, Rd=1)), (.6, dict(LH='offre', RH='dos', twist=-.5, lean=.05, Rd=.6, fr=.6, hy=-.15, Lfz=.3)), (.85, dict(LH='hanche', RH='devant', Ry=.12, twist=.4, lean=.25, Rd=-.2, Rw=-1.1, o=.9, hy=-.1, Lfz=.4)), (1.5, dict(LH='hanche', RH='devant', Ry=.12, twist=.4, lean=.25, Rw=-1.1, o=.7, Rd=-.2, hy=-.1, Lfz=.4)), (2, dict(H='hanche', twist=0, lean=0, hy=0, Lfz=0, o=0, fr=0, Rw=0, s=.8))], (('Rx', .03, 12, 0),), clin=()),
'Pouvoir_Eau': G(2.4, [(0, dict(LH='offre', RH='bas')), (.6, dict(LH='haut', RH='offre', twist=.3, side=.15, cc=.5)), (1.2, dict(LH='offre', RH='haut', twist=-.3, side=-.15, cc=.3)), (1.7, dict(H='devant', Lx=-.05, Rx=-.05, Lw=-.8, Rw=-.8, lean=.2, s=.8, o=.5, twist=0, side=0, cc=0)), (2.4, dict(LH='offre', RH='bas', lean=0, o=0, Lw=0, Rw=0, s=.6))], (('hy', .04, 2, 0),), clin=()),
'Pouvoir_Air': G(2.2, [(0, dict(H='bas')), (.6, dict(H='croise', Lz=.2, Rz=.2, cc=.7, tp=.2, hy=-.12)), (1, dict(H='cote', Ly=.35, Ry=.35, hy=.45, Lfy=.4, Rfy=.4, o=.5, s=.9, cc=0, tp=-.2, Lfp=.5, Rfp=.5)), (1.7, dict(H='cote', Ly=.45, Ry=.45, hy=.5, Lfy=.44, Rfy=.44, s=1, Lfp=.5, Rfp=.5)), (2.2, dict(H='bas', hy=0, Lfy=0, Rfy=0, Lfp=0, Rfp=0, tp=0, o=0))], (('ec', .15, 4, 0), ('rz', .05, 2, 0)), clin=()),
'Pouvoir_Nature': G(2.4, [(0, dict(H='coeur', cc=1, tp=.2)), (.8, dict(H='coeur', cc=1, tp=.25, hy=-.15)), (1.5, dict(H='paume', Ly=.55, Ry=.55, cc=0, tp=-.2, hy=.03, s=1, o=.4, b=.7)), (2, dict(H='paume', Ly=.55, Ry=.55, s=1, b=.7, tp=-.2)), (2.4, dict(H='coeur', cc=1, tp=.2, hy=0, o=0, b=0))], (('side', .06, 1, 0),), clin=()),
'Pouvoir_Materiel': G(2, [(0, dict(H='porte', F=.6)), (.5, dict(LH='porte', RH='tete', F=1, twist=-.25)), (.7, dict(LH='porte', RH='porte', F=1, twist=.15, lean=.15, o=.4)), (1.1, dict(LH='porte', RH='tete', twist=-.25, lean=0, o=0)), (1.3, dict(LH='porte', RH='porte', twist=.15, lean=.15, o=.4)), (2, dict(H='porte', twist=0, lean=0, o=0, s=1, F=.6))], clin=()),
'Pouvoir_Lumiere': G(2.6, [(0, dict(H='coeur', tp=.15, cc=.9)), (1, dict(H='ciel', tp=-.35, cc=0, gy=.7, hy=.35, Lfy=.3, Rfy=.3, Lfp=.6, Rfp=.6, s=1, o=.5, b=.8)), (2, dict(H='ciel', tp=-.35, gy=.7, hy=.38, Lfy=.33, Rfy=.33, Lfp=.6, Rfp=.6, s=1, o=.5, b=.8)), (2.6, dict(H='coeur', tp=.15, cc=.9, hy=0, Lfy=0, Rfy=0, Lfp=0, Rfp=0, gy=0, o=0, b=0))], clin=()),
'Ultra_Transformation': G(3.6, [(0, dict(H='hanche', Ld=1, Rd=1, tp=.3, cc=1)), (1.2, dict(H='croise', Lz=.25, Rz=.25, Ld=1, Rd=1, hy=-.30, lean=.35, tp=.3, cc=1, Lfx=.2, Rfx=.2, fr=.8)), (1.75, dict(H='haut', Ly=.05, Ry=.05, Ld=-.2, Rd=-.2, hy=.35, Lfy=.25, Rfy=.25, lean=-.25, tp=-.35, cc=0, o=1, b=.2, fr=.5, Lfp=.6, Rfp=.6)), (2.8, dict(H='haut', hy=.42, Lfy=.32, Rfy=.32, lean=-.22, tp=-.3, o=.9, Lfp=.6, Rfp=.6)), (3.6, dict(H='hanche', Ld=1, Rd=1, hy=0, Lfy=0, Rfy=0, Lfp=0, Rfp=0, lean=-.12, tp=-.1, o=0, s=.9, fr=.3))], (('hx', .012, 40, 0),), clin=()),
'Ultra_Pose': G(3, dict(LH='hanche', RH='devant', Ry=.25, Rd=-.2, Ld=1, Rw=-1.1, lean=-.06, twist=.25, Lfx=.25, Rfx=.2, ge=.2, hy=-.10, s=.8, fr=.35), (('hy', .02, 3, 0), ('ec', .08, 4, 0), ('qx', .3, 2, 0))),
'Ultra_Attaque': G(2.2, [(0, dict(H='hanche', twist=-.5, Ld=.6, Rd=.6, hy=-.15, Lfz=.3)), (.8, dict(LH='ventre', RH='ventre', Lx=-.1, Rx=.55, twist=-.7, hy=-.24, fr=.8, l=.5, Lfz=.45, Rfz=-.25)), (1.05, dict(H='devant', Lx=-.12, Rx=-.12, Lw=-1, Rw=-1, twist=.05, lean=.3, o=1, hy=-.15, Lfz=.5, Rfz=-.35)), (1.8, dict(H='devant', Lx=-.12, Rx=-.12, Lw=-1, Rw=-1, twist=0, lean=.26, o=1, hy=-.15, Lfz=.5, Rfz=-.35)), (2.2, dict(H='hanche', twist=-.5, lean=0, o=0, Lw=0, Rw=0, hy=-.15, Lfz=.3, Rfz=0, fr=0))], (('hx', .01, 24, 0),), clin=()),
'Ultra_Vol': dict(d=1.2, k=[(0, dict(LH='hanche', RH='ciel', Rd=1, rx=.75, hy=1.1, tp=-.6, _libre=1, s=.8, fr=.3, Lfz=-.3, Rfz=-.42, Lfp=.8, Rfp=.8))], o=[('hy', .06, 1, 0), ('rz', .08, 1, .2), ('el', .3, 3, 0), ('er', .3, 3, 0)]),
'Bouclier': G(2, [(0, dict(H='repos')), (.35, dict(H='devant', Lx=.18, Rx=.18, Ly=.28, Ry=.28, Lw=-1, Rw=-1, hy=-.18, lean=.12, Lfz=.3, Rfz=-.3, fr=.5, l=.4)), (1.6, dict(H='devant', Lx=.18, Rx=.18, Ly=.28, Ry=.28, Lw=-1, Rw=-1, hy=-.18, lean=.12, Lfz=.3, Rfz=-.3, fr=.5, l=.4)), (2, dict(H='repos', hy=0, lean=0, Lw=0, Rw=0, Lfz=0, Rfz=0, fr=0, l=0))], (('hz', -.03, 5, 0),)),
'Tire_Une_Carte': G(2, [(0, dict(LH='porte', RH='porte', F=.5, tp=.2, gy=-.4)), (.6, dict(LH='porte', RH='porte', Rx=-.1, tp=.2, gy=-.4)), (.95, dict(RH='ciel', Rx=.2, tp=-.15, gy=.5, twist=-.25, o=.6, s=1, b=.6, F=.5)), (1.5, dict(RH='ciel', Rx=.2, tp=-.15, gy=.5, twist=-.25, o=.3, s=1)), (2, dict(LH='porte', RH='porte', Rx=0, tp=.2, gy=-.4, twist=0, o=0, b=0))]),
'Pose_Une_Carte': G(1.6, [(0, dict(LH='porte', RH='ciel', Rd=.5, s=.6, fr=.2)), (.45, dict(LH='porte', RH='devant', Ry=-.35, lean=.35, hy=-.12, o=.8, twist=.3, Rd=.3)), (1.1, dict(LH='porte', RH='devant', Ry=-.35, lean=.35, hy=-.12, o=.3, twist=.3)), (1.6, dict(LH='porte', RH='ciel', lean=0, hy=0, twist=0, o=0, Rd=.5))]),
'Traverse_Portail': G(1.8, [(0, dict(H='repos', lean=0)), (.5, dict(H='dos', lean=.4, hy=-.2, fr=.2)), (1, dict(H='ciel', hy=.8, Lfy=.7, Rfy=.6, Lfz=.3, Rfz=-.5, lean=.2, o=.9, s=1, b=.6)), (1.8, dict(H='ciel', hy=.9, Lfy=.8, Rfy=.7, Lfz=.3, Rfz=-.5, ry=1.2, o=.9, s=1))], clin=()),
}

def simplifier(t, q, tol):
    """Garde seulement les instants utiles."""
    if np.abs(q-q[0]).max() < tol: return t[:1], q[:1]
    g = [0]; i = 0; n = len(t)
    while i < n-1:
        j = i+1
        while j+1 < n:
            u = ((t[i+1:j+1]-t[i])/(t[j+1]-t[i]))[:, None]; e = q[i]*(1-u)+q[j+1]*u
            if e.shape[1] == 4: e = e/np.linalg.norm(e, axis=1, keepdims=True)
            if np.abs(e-q[i+1:j+1]).max() > tol: break
            j += 1
        g.append(j); i = j
    return t[g], q[g]
def continu(q):
    q = q.copy()
    for i in range(1, len(q)):
        if (q[i]*q[i-1]).sum() < 0: q[i] *= -1
    return q
CAPTURE = {'Agree_Gesture': 'Capture_Approuve', 'Bubble_Dance': 'Capture_Danse_Bulle', 'Clapping_Run': 'Capture_Court_Applaudit', 'Confused_Scratch': 'Capture_Se_Gratte', 'Hop_with_Arms_Raised': 'Capture_Saute_Bras_Leves', 'Idle_11': 'Capture_Repos', 'Listening_Gesture': 'Capture_Ecoute', 'Motivational_Cheer': 'Capture_Encourage', 'Running': 'Capture_Court', 'Talk_with_Hands_Open': 'Capture_Parle_Mains', 'Talk_with_Left_Hand_Raised': 'Capture_Parle_Gauche', 'Talk_with_Right_Hand_Open': 'Capture_Parle_Droite', 'Victory_Cheer': 'Capture_Victoire', 'Walking': 'Capture_Marche', 'Wave_One_Hand': 'Capture_Coucou'}
def tout(f, X, sq):
    r = Rig(f, X, sq); res = []; L = np.eye(5)
    def face_de(T, d):
        q = {n: [] for n in ('PaupiereG', 'PaupiereD')}
        for t in T: a = max([0]+[1-abs(t-x)/.13 for x in np.arange(d*.45, d, 3.1)]); R = quat(rx(a*(f.get('paupiere', .95)+1.28))); q['PaupiereG'].append(R); q['PaupiereD'].append(R)
        return q
    for nom, c in C.items():
        n = max(2, int(round(c['d']*IPS))+1); T = np.linspace(0, c['d'], n); os_, H, M = {}, [], []
        for t in T:
            l, h, m = r.pose(evalue(r, c, t))
            for k, v in l.items(): os_.setdefault(k, []).append(v)
            H.append(h); M.append(m)
        res.append((nom, c['d'], {k: simplifier(T, continu(quat(np.array(v))), .0045 if 'Hand' not in k else .012) for k, v in os_.items()}, simplifier(T, np.array(H), .0008), etale(*simplifier(T, np.array(M), .02))))
    ech = X['P']['Hips'][1]/56.
    for nom, d, o, h in sq['clips']:
        if nom not in CAPTURE: continue
        T = np.linspace(0, d, int(d*IPS)+1); q = {}
        for k, (t, v) in o.items(): v = continu(v); w = np.stack([np.interp(T, t, v[:, i]) for i in range(4)], -1); q[k] = simplifier(T, w/np.linalg.norm(w, axis=1, keepdims=True), .009 if 'Hand' not in k else .03)
        for k, v in face_de(T, d).items(): q[k] = simplifier(T, np.array(v), .01)
        H = X['P']['Hips']+np.stack([np.interp(T, h[0], h[1][:, i]) for i in range(3)], -1)*ech; m = np.zeros((len(T), 5)); m[:, 2] = .5
        if 'Parle' in CAPTURE[nom]: m[:, 0] = np.clip(.3+.35*np.sin(T*15)+.2*np.sin(T*23+1), 0, 1)
        res.append((CAPTURE[nom], d, q, simplifier(T, H, .002), etale(*simplifier(T, m, .02))))
    return res
def etale(t, m): return t, m
