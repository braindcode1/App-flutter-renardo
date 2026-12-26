"""Fabrique de personnages 3D (animaux et Végéfruités) avec Blender : une fiche -> un corps complet.

Le corps est un volume lisse (champ de distance), maillé puis allégé et déplié dans Blender ; la couleur est
calculée point par point. Le squelette garde l'orientation des os des professeurs : leurs gestes marchent ici aussi.
"""
import numpy as np
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes

def hexa(c): return np.array([int(c[i:i+2], 16)/255 for i in (0, 2, 4)])
def lin(c): c = np.asarray(c, float); return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def norme(v): v = np.asarray(v, float); return v/(np.linalg.norm(v, axis=-1, keepdims=True)+1e-9)
def pas(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
_bruit = np.random.default_rng(7).random((32, 32, 32))
def bruit(p): return map_coordinates(_bruit, np.moveaxis(np.asarray(p, float), -1, 0), order=1, mode='grid-wrap')

# ---------- volumes ----------
class Vol:
    """genre 'e' ellipsoïde (c, r, rot) ou 'c' cône arrondi (a, b, ra, rb) ; os, fondu k, zone de couleur."""
    def __init__(s, g, a, b, os, k=.03, z='poil', ra=0, rb=0, rot=None):
        s.g, s.a, s.b, s.os, s.k, s.z, s.ra, s.rb, s.rot = g, np.array(a, float), np.array(b, float), os, k, z, ra, rb, rot
    def d(s, P):
        if s.g == 'e':
            q = P-s.a
            if s.rot is not None: q = q@s.rot
            k0 = np.sqrt(((q/s.b)**2).sum(-1)); k1 = np.sqrt(((q/s.b**2)**2).sum(-1))
            return np.where(k0 < .35, (k0-1)*s.b.min(), k0*(k0-1)/(k1+1e-9))
        ab = s.b-s.a; t = np.clip(((P-s.a)@ab)/(ab@ab), 0, 1)
        return np.linalg.norm(P-s.a-t[..., None]*ab, axis=-1)-(s.ra+(s.rb-s.ra)*t)
def rx(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def champ(vols, P):
    d = None
    for v in vols:
        e = v.d(P)
        if d is None: d = e; continue
        if v.k < 1e-4: d = np.minimum(d, e); continue
        h = np.maximum(v.k-np.abs(d-e), 0)/v.k; d = np.minimum(d, e)-h*h*v.k*.25
    return d
def gradient(vols, P, e=.004):
    return norme(np.stack([champ(vols, P+e*u)-champ(vols, P-e*u) for u in np.eye(3)], -1))

# ---------- squelette ----------
def positions(f):
    """Emplacements des os selon la famille du personnage (y vers le haut, z vers l'avant, 1 = environ la taille)."""
    veg = f['famille'] == 'vege'
    if veg: hy, cou, ep, ea, br, av, cu, ge, ch = .255, .462, .060, .418, .100, .094, .050, .140, .042
    else:   hy, cou, ep, ea, br, av, cu, ge, ch = .285, .575, .105, .535, .125, .115, .072, .150, .042
    P = {'Hips': (0, hy, 0), 'Spine': (0, hy+(cou-hy)*.25, 0), 'Spine1': (0, hy+(cou-hy)*.5, 0), 'Spine2': (0, hy+(cou-hy)*.75, 0),
         'Neck': (0, cou, 0), 'Head': (0, cou+.03, 0), 'HeadTop_End': (0, f['tete'][1]+f['tete'][4], 0)}
    P['Jaw'] = (0, f['tete'][1]-.04, .05)
    for c, s in (('Left', 1), ('Right', -1)):
        a = np.array([s*ep, ea, 0]); P[c+'Shoulder'] = (s*.025, ea, 0); P[c+'Arm'] = a
        e = a+br*norme([s*.78, -.62, 0]); P[c+'ForeArm'] = e; h = e+av*norme([s*.82, -.56, .1]); P[c+'Hand'] = h
        g = np.array(h); l = f.get('main', .034)
        for n, o in (('Index', (.72, -.55, .42)), ('Middle', (.8, -.6, .02)), ('Ring', (.78, -.5, -.4)), ('Thumb', (.12, -.35, .93))):
            u = norme([s*o[0], o[1], o[2]]); m = l*(1.0 if n != 'Thumb' else .62); P[f'{c}Hand{n}1'] = g+u*m; P[f'{c}Hand{n}2'] = g+u*(m+l*.55)
        P[c+'UpLeg'] = (s*cu, hy-.02, 0); P[c+'Leg'] = (s*(cu+.012), ge, .008); P[c+'Foot'] = (s*(cu+.018), ch, 0); P[c+'ToeBase'] = (s*(cu+.03), .02, .07)
        o = f.get('oreilles_os', (.10, .87, .16)); P[c+'Ear1'] = (s*o[0], o[1], -.01); P[c+'Ear2'] = (s*(o[0]+.02), o[1]+o[2]*.5, -.01)
    q = f.get('queue_os', ((0, hy+.0, -.10), (0, hy+.02, -.18), (0, hy+.05, -.26)))
    for i in range(3): P[f'Tail{i+1}'] = q[i]
    return {k: np.array(v, float) for k, v in P.items()}

def membres(f, P):
    """Bras, mains, jambes et pieds, communs à tous."""
    V = []; veg = f['famille'] == 'vege'; rb = f.get('bras', .026 if veg else .036); rj = f.get('jambe', .030 if veg else .050); l = f.get('main', .034)
    zb, zp = f.get('zone_bras', 'poil'), f.get('zone_pied', 'poil')
    for c in ('Left', 'Right'):
        a, e, h = P[c+'Arm'], P[c+'ForeArm'], P[c+'Hand']; s = np.sign(a[0])
        if not f.get('ailes'):
            V += [Vol('c', a, e, c+'Arm', .035, zb, rb*1.1, rb), Vol('c', e, h, c+'ForeArm', .02, zb, rb, rb*.82)]
            if veg and f.get('cinema_hd') and f.get('manches',True):
                # Manches courtes, poignets de tissu et peau séparée par zones.
                d=e-a; end=a+d*.43; sleeve=rb*1.40
                V += [Vol('c',a-d*.035,end,c+'Arm',.012,'chemise',sleeve,sleeve*.96),
                      Vol('c',end-d*.015,end+d*.07,c+'Arm',.006,'revers',sleeve*1.035,sleeve*1.00)]
            u = norme(h-e); V.append(Vol('e', h+u*l*.45, (l*.8, l*.62, l*.8), c+'Hand', .015, 'main', rot=np.stack([u, norme(np.cross([0, 0, 1], u)), [0, 0, 1]], 1)))
            for n in ('Index', 'Middle', 'Ring', 'Thumb'):
                g1, g2 = P[f'{c}Hand{n}1'], P[f'{c}Hand{n}2']; r = l*(.36 if n != 'Thumb' else .38); w = norme(g2-g1)
                V += [Vol('c', g1-w*l*.25, g2, f'{c}Hand{n}1', .010, 'main', r, r*.95), Vol('c', g2, g2+w*l*.28, f'{c}Hand{n}2', .004, 'main', r*.95, r*.8)]
        else:
            for i in range(7):   # aile : grandes plumes en éventail le long du bras
                t = i/6; b = a*(1-t)+h*t+np.array([0, 0, -.012]); w = norme([s*(.35+.5*t), -1+.35*t, -.10]); L = .13+.05*np.sin(t*3.1)
                V.append(Vol('c', b, b+w*L*(.75+.25*t), c+('Arm' if t < .5 else 'ForeArm' if t < .9 else 'Hand'), .012, 'aile', .030, .013))
        k, m, q, t = P[c+'UpLeg'], P[c+'Leg'], P[c+'Foot'], P[c+'ToeBase']
        if f.get('serres'):
            V += [Vol('c', k, m, c+'UpLeg', .05, 'poil', .062, .036), Vol('c', m, q, c+'Leg', .012, 'patte', .019, .015)]
            for o in (-.036, 0, .036): V.append(Vol('c', q+np.array([0, -.018, .01]), q+np.array([o, -.026, .082-abs(o)*.5]), c+'ToeBase', .012, 'patte', .016, .012)); V.append(Vol('c', q+np.array([o, -.026, .082-abs(o)*.5]), q+np.array([o*1.15, -.034, .108-abs(o)*.6]), c+'ToeBase', .004, 'griffe', .010, .003))
        else:
            V += [Vol('c', k, m, c+'UpLeg', .05, 'habit' if f.get('short') else f.get('zone_jambe', 'poil'), rj*(1.45 if f.get('short') else 1.25), rj*(1.35 if f.get('short') else 1)), Vol('c', m, q, c+'Leg', .02, f.get('zone_jambe', 'poil'), rj, rj*.85)]
            if veg and f.get('cinema_hd') and f.get('short'):
                d=norme(k-m); V.append(Vol('c',m+d*.012,m+d*.035,c+'Leg',.007,'ourlet',rj*1.41,rj*1.43))
            p = f.get('pied', (.040, .034, .066))
            V.append(Vol('e', q+np.array([s*.004, p[1]-.042, p[2]*.55]), p, c+'Foot', .02, zp))
            if zp == 'botte':
                V += [Vol('c', q+np.array([0, .005, 0]), q+np.array([0, .048, -.002]), c+'Foot', .012, 'botte', .040, .041), Vol('e', q+np.array([0, .056, -.002]), (.046, .013, .046), c+'Foot', .003, 'revers')]
                if veg and f.get('cinema_hd'):
                    cx=q[0]+s*.005
                    V += [Vol('e',(cx,.006,.035),(.046,.008,.075),'LeftFoot' if s>0 else 'RightFoot',.003,'semelle'),
                          Vol('e',(cx,.013,-.012),(.040,.012,.030),c+'Foot',.005,'semelle'),
                          Vol('e',(cx,.038,.071),(.036,.024,.037),c+'Foot',.008,'botte')]
            elif not veg:
                for o in (-.022, 0, .022): V.append(Vol('e', q+np.array([s*.004+o, p[1]-.050, p[2]*1.35-abs(o)*.35]), (.015, .017, .020), c+'ToeBase', .010, zp))
    return V

def corps(f):
    P = positions(f); V = []; veg = f['famille'] == 'vege'; x, y, z, rx_, ry_, rz_ = f['tete']
    if veg:
        V += [Vol('c', P['Hips']+[0, -.01, 0], P['Spine1'], 'Hips', .03, 'habit', .062, .054), Vol('c', P['Spine1'], P['Spine2']+[0, .02, 0], 'Spine2', .03, 'habit', .054, .046), Vol('c', P['Spine2'], P['Head'], 'Neck', .02, 'poil', .032, .032)]
        if f.get('cinema_hd'):
            # Véritable volume d'habit plus étoffé, col et épaules humanisés.
            adulte=1.16 if f.get('chef_adulte') else 1.
            V += [Vol('e',P['Hips']+[0,.02,.006],(.075*adulte,.070,.062*adulte),'Hips',.027,'habit'),
                  Vol('e',P['Spine1']+[0,.025,.002],(.070*adulte,.075,.057*adulte),'Spine1',.030,'habit'),
                  Vol('e',P['Spine2']+[0,.024,0],(.076*adulte,.056,.054*adulte),'Spine2',.022,'chemise'),
                  Vol('c',P['Neck']+[0,-.026,0],P['Neck']+[0,-.010,0],'Neck',.006,'revers',.044,.043)]
        if f.get('forme_botanique'):
            from botanique import FruitOrganique
            V.append(FruitOrganique(f,f['forme_botanique']))
        elif f.get('forme_specifique'):
            from botanique_especes import AnatomieSpecifique
            V.append(AnatomieSpecifique(f,f['forme_specifique']))
        else:
            for b in f['fruit']: V.append(Vol('e', (x+b[0], y+b[1], z+b[2]), b[3:6], 'Head', b[6] if len(b) > 6 else .012, 'fruit', rot=rz(b[7]) if len(b) > 7 else None))
        # Sculpture faciale intégrée à la peau du fruit. La profondeur est calculée
        # sur le champ réel (racines, fruits en grappes ou aplatis), et non sur
        # une sphère générique. Ces volumes restent attachés à Head.
        if f.get('relief_visage', True):
            fruits = [v for v in V if v.z == 'fruit']
            ex, ey, re = f['yeux']; bx, by, bw = f['bouche']
            def devant(xx, yy):
                zs = np.linspace(z+rz_*2.0, z-rz_*1.1, 120)
                points = np.column_stack((np.full_like(zs, xx), np.full_like(zs, yy), zs))
                inside = champ(fruits, points) <= 0
                hits = np.where(inside)[0]
                if not hits.size or hits[0] == 0: return None
                k = hits[0]; a, b = zs[k], zs[k-1]
                for _ in range(10):
                    m = (a+b)*.5
                    if champ(fruits, np.array([[xx, yy, m]]))[0] <= 0: a = m
                    else: b = m
                return (a+b)*.5
            ny = by+.48*(ey-by); nz = devant(bx, ny)
            if nz is not None:
                # Petit nez doux. L'arête et les ailes sont unies au corps,
                # aucune sphère séparée ni truffe sombre de mammifère.
                if f.get('cinema_v7'):
                    # Profil botanique expressif : pas de bosses humanoïdes ;
                    # arête micro-sculptée de quelques millimètres seulement.
                    if not f.get('sans_nez_botanique'):V += [Vol('e',(bx,ny+.025*re,nz-.075*re),(.15*re,.11*re,.105*re),'Head',.105*re,'fruit')]
                else:V += [Vol('e', (bx, ny+.07*re, nz-.15*re), (.33*re, .25*re, .31*re), 'Head', .17*re, 'fruit')]
                for side in (() if f.get('cinema_v7') else (-1,1)):
                    xx = bx+side*.21*re; zz = devant(xx, ny-.10*re)
                    if zz is not None: V.append(Vol('e', (xx, ny-.10*re, zz-.17*re), (.16*re, .11*re, .20*re), 'Head', .13*re, 'fruit'))
            # Pommettes douces et légèrement bombées, sous et à l'extérieur des yeux.
            for side in (() if f.get('cinema_v7') else (-1,1)):
                xx, yy = bx+side*(ex+.37*re), by+.25*(ey-by); zz = devant(xx, yy)
                if zz is not None:
                    V.append(Vol('e', (xx, yy, zz-.41*re), (.60*re, .50*re, .49*re), 'Head', .24*re, 'fruit'))
    else:
        g = f.get('ventre', (.135, .150, .120)); hy = P['Hips'][1]
        V += [Vol('e', (0, hy+.035, .008), g, 'Hips', .06, 'tronc'), Vol('e', (0, hy+.13, .004), (g[0]*.92, g[1]*.80, g[2]*.90), 'Spine1', .08, 'tronc'),
              Vol('e', (0, P['Spine2'][1]+.02, 0), (g[0]*.80, .085, g[2]*.76), 'Spine2', .06, 'tronc'), Vol('c', P['Spine2']+[0, .03, 0], P['Head']+[0, .02, 0], 'Neck', .05, 'tronc', f.get('cou', .062), f.get('cou', .062))]
        V += [Vol('e', (x, y, z), (rx_, ry_, rz_), 'Head', .06, 'tete')]
        j = f.get('joues', .5)
        if j:
            for s in (1, -1): V.append(Vol('e', (s*rx_*.48, y-ry_*.38, z+rz_*.30), (rx_*.56*j*1.5, ry_*.46*j*1.5, rz_*.62), 'Head', .06, 'tete'))
        m = f.get('museau')
        if m: V.append(Vol('e', (0, y+m[0], z+m[1]), m[2:5], 'Head', .05, 'museau'))
    V += membres(f, P)
    for v in f.get('plus', lambda P: [])(P): V.append(v)
    return V, P

# ---------- maillage ----------
def mailler(V, h=.0068, tris=15000):
    import bpy
    pts = np.concatenate([np.stack([v.a-max(v.b.max() if v.g == 'e' else v.ra, .01), v.a+max(v.b.max() if v.g == 'e' else v.ra, .01)]) for v in V]+[np.stack([v.b-v.rb-.01, v.b+v.rb+.01]) for v in V if v.g == 'c'])
    a, b = pts.min(0)-.05, pts.max(0)+.05; ax = [np.arange(a[i], b[i], h, dtype=np.float32) for i in range(3)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); D = np.concatenate([champ(V, G[i:i+16]) for i in range(0, len(G), 16)])
    v, t, _, _ = marching_cubes(D, 0, spacing=(h,)*3); v += a; t = t[:, ::-1] if np.einsum('i,i', np.cross(v[t[:, 1]]-v[t[:, 0]], v[t[:, 2]]-v[t[:, 0]]).mean(0)*0+1, np.ones(3)) < 0 else t
    n = np.cross(v[t[:, 1]]-v[t[:, 0]], v[t[:, 2]]-v[t[:, 0]]); g = gradient(V, v[t].mean(1)[:500])
    if (n[:500]*g).sum() < 0: t = t[:, ::-1]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    me = bpy.data.meshes.new('Corps'); me.from_pydata(v.tolist(), [], t.tolist()); ob = bpy.data.objects.new('Corps', me); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    m = ob.modifiers.new('allege', 'DECIMATE'); m.ratio = min(1, tris/len(t)); bpy.ops.object.modifier_apply(modifier='allege')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris()
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
    me = ob.data; n = len(me.vertices); co = np.zeros(n*3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    L = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', L); U = np.zeros(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv', U); U = U.reshape(-1, 2)
    cle, inv = np.unique(np.concatenate([L[:, None], np.round(U*8192)], 1), axis=0, return_inverse=True)
    pos = co[cle[:, 0].astype(int)]; d = champ(V, pos); nr = gradient(V, pos); pos = pos-nr*d[:, None]*.9
    return pos, nr, cle[:, 1:]/8192, inv.reshape(-1, 3)

def poids(V, P, noms, s=.013):
    os = sorted({v.os for v in V}); D = np.stack([np.min([v.d(P) for v in V if v.os == o], 0) for o in os], -1); w = np.exp(-(D-D.min(-1, keepdims=True))/s)
    if 'Head' in os:   # la tête reste rigide au-dessus du cou
        i = os.index('Head'); hors = np.array([o not in ('Head',) and 'Ear' not in o for o in os]); r = pas(.004, -.012, D[:, i])[:, None]; w = np.where(hors, w*(1-r), w)
    o4 = np.argsort(-w, -1)[:, :4]; w4 = np.take_along_axis(w, o4, -1); w4 /= w4.sum(-1, keepdims=True)
    return np.array([noms.index(o) for o in os])[o4], w4
def zone(V, P):
    D = np.stack([v.d(P) for v in V], -1); return np.array([v.z for v in V])[D.argmin(-1)]

def texture(V, pos, uv, tri, couleur, T=1024, chunk=0, roughness=None, occlusion=False):
    """Position de chaque point de la texture -> couleur et relief (poils, graines…)."""
    PM = np.zeros((T, T, 3),dtype=np.float32 if chunk else float); M = np.zeros((T, T), bool); q = np.c_[uv[:, 0], 1-uv[:, 1]]*T-.5
    for t in tri:
        a, b, c = q[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)-1).astype(int).clip(0); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)+1).astype(int).clip(0, T-1)
        X, Y = np.meshgrid(np.arange(x0, x1+1), np.arange(y0, y1+1)); dt = (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(dt) < 1e-9: continue
        u = ((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/dt; v = ((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/dt; e = 1.2/max(np.sqrt(abs(dt)), 1)
        k = (u > -e) & (v > -e) & (u+v < 1+e) & ~(M[y0:y1+1, x0:x1+1] & ((u < 0) | (v < 0) | (u+v > 1)))
        PM[y0:y1+1, x0:x1+1][k] = (pos[t[0]]*(1-u-v)[..., None]+pos[t[1]]*u[..., None]+pos[t[2]]*v[..., None])[k]; M[y0:y1+1, x0:x1+1] |= k
    p = PM[M]
    if chunk:
        # En HD, les espèces à nombreux lobes peuvent dépasser la RAM si on
        # empile les champs de tous les volumes pour un million de texels à la fois.
        # Même raster UV et mêmes fonctions de couleur, échantillonnées par blocs.
        col=np.zeros((len(p),3),dtype=np.float32);h=np.zeros(len(p),dtype=np.float32);rough=np.zeros(len(p),dtype=np.float32) if roughness else None;occ=np.zeros(len(p),dtype=np.float32) if occlusion else None
        for start in range(0,len(p),chunk):
            end=min(start+chunk,len(p));pp=p[start:end];nn=gradient(V,pp);zz=zone(V,pp);cc,hh=couleur(pp,nn,zz)
            ao=np.clip(.62+.38*np.clip(champ(V,pp+nn*.045)/.042,0,1),0,1)
            if occlusion:
                ao2=np.clip(.54+.46*np.clip(champ(V,pp+nn*.015)/.014,0,1),0,1);occ[start:end]=.58*ao+.42*ao2
            col[start:end]=cc if occlusion else cc*ao[:,None]**np.array([.8,1,1.05]);h[start:end]=hh
            if roughness:rough[start:end]=roughness(pp,nn,zz)
    else:
        n=gradient(V,p);z=zone(V,p);col,h=couleur(p,n,z)
        ao=np.clip(.62+.38*np.clip(champ(V,p+n*.045)/.042,0,1),0,1);col=col*ao[:,None]**np.array([.8,1,1.05])
    I = np.ones((T, T, 3),dtype=np.float32 if chunk else float)*col.mean(0); I[M] = col; H = np.full((T, T), h.mean(),dtype=np.float32 if chunk else float); H[M] = h
    from scipy.ndimage import distance_transform_edt
    ind = distance_transform_edt(~M, return_distances=False, return_indices=True); I = I[ind[0], ind[1]]; H = H[ind[0], ind[1]]
    gy,gx=np.gradient(H);N=np.stack([-gx,gy,np.full_like(gx,1.)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9;res=((I.clip(0, 1)*255).astype(np.uint8), ((N*.5+.5)*255).astype(np.uint8))
    if roughness:
        if not chunk:rough=roughness(p,n,z)
        R=np.full((T,T),rough.mean(),dtype=np.float32);R[M]=rough;R=R[ind[0],ind[1]];MR=np.zeros((T,T,3),dtype=np.uint8);MR[:,:,0]=255;MR[:,:,1]=(R.clip(0,1)*255).astype(np.uint8)
        if occlusion:
            if not chunk:occ=ao
            O=np.full((T,T),occ.mean(),dtype=np.float32);O[M]=occ;O=O[ind[0],ind[1]];MR[:,:,0]=(O.clip(0,1)*255).astype(np.uint8)
        return (*res,MR)
    return res
