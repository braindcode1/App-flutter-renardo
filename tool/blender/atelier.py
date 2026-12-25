"""Atelier des grands décors : formes rondes, couleurs dans les sommets (aucune image), dégradé et ombre douce cuits. Tout est fabriqué ici, rien d'importé.
Repère du jeu : x à droite, y en haut, z vers l'avant ; mètres ; origine au centre du pied. Un seul maillage, matière « Peint » ; ce qui brille est dans la matière « lueur ».
Un fichier de modèles définit des fonctions f(d) rangées dans un dictionnaire {nom: f} et appelle lancer(modeles) :
  python <fichier>.py <dossier de sortie> [nom…]   (module bpy), puis compresser.mjs <sortie> assets/3d/aventure"""
import sys, math, random, colorsys
from pathlib import Path
import bpy, bmesh
from mathutils import Vector, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree

V, sin, cos, pi, tau = Vector, math.sin, math.cos, math.pi, math.tau
lin = lambda c: tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)
hexa = lambda h: lin([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def ton(c, k):
    """Une couleur plus claire (k > 0) ou plus foncée (k < 0)."""
    r = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]; r = [x + (1 - x) * k if k > 0 else x * (1 + k) for x in r]; return '#' + ''.join(f'{round(x * 255):02x}' for x in r)
def rond(n, r, r2=None, d=0): return [(sin(tau * i / n + d) * r, cos(tau * i / n + d) * (r2 or r)) for i in range(n)]
def etoile(r, k=.5, n=5): return [(sin(pi * i / n) * r * (k if i % 2 else 1), cos(pi * i / n) * r * (k if i % 2 else 1)) for i in range(2 * n)]
def coeur(r, n=18): return [(16 * sin(t) ** 3 * r / 16, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) * r / 16) for t in (tau * i / n for i in range(n))]
def ogive(l, h, n=6): return [(-l / 2, 0), (l / 2, 0)] + [(cos(pi * i / n) * l / 2, h - l / 2 + sin(pi * i / n) * l / 2) for i in range(n + 1)]
BOIS, BOISF, BOISC, OR, CREME, PIERRE, VERT, LUM = '#a9713f', '#754a2a', '#d3a066', '#f6bd3a', '#fff3dc', '#b9b2a8', '#5fae4a', '#ffdf8c'


class Piece:
    def __init__(s, nom): s.nom = nom; s.v = []; s.f = []; s.c = []; s.mat = []; s.m = [Matrix()]; s.h = random.Random(nom); s.brille = False; s.vif = set()
    # -- le repère courant : with d.en(x, y, z, ry, …): …
    def en(s, x=0, y=0, z=0, ry=0, rx=0, rz=0, k=1):
        e = Matrix.Scale(k, 4) if not isinstance(k, tuple) else Matrix.Diagonal((*k, 1)); s.m.append(s.m[-1] @ Matrix.Translation((x, y, z)) @ Euler([math.radians(a) for a in (rx, ry, rz)], 'ZXY').to_matrix().to_4x4() @ e); return s
    def __enter__(s): return s
    def __exit__(s, *_): s.m.pop()
    def lueur(s): return Lueur(s)
    def mets(s, v, f, c, g=.16):
        """Des sommets, des faces, une couleur (ou une par face) ; g = force du dégradé du bas vers le haut de la pièce."""
        d = len(s.v); w = [s.m[-1] @ Vector(q) for q in v]; s.v += w; a, b = min(q.y for q in w), max(q.y for q in w); e = max(b - a, 1e-6); c = [hexa(x) for x in c] if isinstance(c, list) else hexa(c); j = s.h.uniform(.97, 1.03)
        for i, q in enumerate(f):
            s.f.append([d + k for k in q]); k0 = c[i] if isinstance(c, list) else c; s.c.append([tuple(min(1, x * j * (1 - g + g * 1.5 * (w[k].y - a) / e)) for x in k0) for k in q]); s.mat.append(1 if s.brille else 0)
    # -- les formes
    def bloc(s, c, x, y, z, l, h, p, b=None, r=(0, 0, 0), haut=(1, 1), g=.16):
        """Boîte aux arêtes adoucies ; (x, z) au centre, y au-dessous ; haut = largeur et profondeur du dessus."""
        b = min(l, h, p) * .16 if b is None else b; v, I = [], {}
        for a in (-1, 1):
            for e in (-1, 1):
                for i in (-1, 1):
                    u, w = (haut if e > 0 else (1, 1)); L, P = l / 2 * u, p / 2 * w; I[a, e, i] = len(v)
                    v += [(a * L, e * (h / 2 - b), i * (P - b)), (a * (L - b), e * h / 2, i * (P - b)), (a * (L - b), e * (h / 2 - b), i * P)]
        if b <= 0:
            J = {k: n for n, k in enumerate(I)}; v = v[::3]; f = [tuple(J[q] for q in F) for F in self_faces]
        else:
            f = [tuple(I[q] + ax for q in F) for F, ax in zip(self_faces, (0, 0, 1, 1, 2, 2))]
            for i, j, k in ((0, 1, 2), (0, 2, 1), (1, 2, 0)):
                for a in (-1, 1):
                    for e in (-1, 1):
                        q = [0, 0, 0]; q[i], q[j] = a, e; m, n = list(q), list(q); m[k], n[k] = -1, 1; m, n = I[tuple(m)], I[tuple(n)]; f.append((m + i, n + i, n + j, m + j))
            f += [(k, k + 1, k + 2) for k in I.values()]
        with s.en(x, y + h / 2, z, r[1], r[0], r[2]): s.mets(v, f, c, g)
    def tour(s, c, x, y, z, profil, n=12, r=(0, 0, 0), k=(1, 1), g=.16, d=0):
        """Solide de révolution : [(rayon, hauteur)…] ; c peut être une liste : une couleur par étage. k = écrasement en x et z."""
        v, f, C = [], [], []; m = len(profil)
        for R, h in profil: v += [(sin(tau * i / n + d) * max(R, .001) * k[0], h, cos(tau * i / n + d) * max(R, .001) * k[1]) for i in range(n)]
        for j in range(m - 1): f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]; C += [c[j % len(c)] if isinstance(c, list) else c] * n
        if profil[0] != profil[-1]:
            for j, a in ((0, 0), (m - 1, -1)):
                if profil[a][0] > .002: f.append(tuple(j * n + i for i in range(n))); C.append((c[0] if j == 0 else c[(m - 2) % len(c)]) if isinstance(c, list) else c)
        with s.en(x, y, z, r[1], r[0], r[2]): s.mets(v, f, C, g)
    def tube(s, c, a, b, r1, r2=None, n=7, g=.1):
        """Une barre du point a au point b."""
        a, b = V(a), V(b); u = b - a; q = V((0, 1, 0)).rotation_difference(u).to_matrix(); r2 = r1 if r2 is None else r2; v = [a + q @ V((sin(tau * i / n) * r, h, cos(tau * i / n) * r)) for r, h in ((r1, 0), (r2, u.length)) for i in range(n)]
        s.mets(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n)), tuple(range(n, 2 * n))], c, g)
    def cable(s, c, pts, r, n=6, ferme=False, r2=None):
        """Un tuyau le long de points (r2 = rayon au bout)."""
        P = [V(p) for p in pts]; N = len(P); v = []; ref = V((0, 1, 0)) if any(abs((P[i + 1] - P[i]).normalized().y) < .9 for i in range(N - 1)) else V((1, 0, 0)); u = None
        for i, p in enumerate(P):
            t = ((P[(i + 1) % N] - P[i - 1]) if ferme else (P[min(i + 1, N - 1)] - P[max(i - 1, 0)])).normalized(); u = (ref if u is None else u); u = u - t * u.dot(t); u = u.normalized() if u.length > 1e-4 else t.orthogonal().normalized(); w = t.cross(u); q = r if r2 is None else r + (r2 - r) * i / (N - 1); v += [p + (u * cos(tau * k / n) + w * sin(tau * k / n)) * q for k in range(n)]
        f = [(i * n + k, i * n + (k + 1) % n, ((i + 1) % N) * n + (k + 1) % n, ((i + 1) % N) * n + k) for i in range(N if ferme else N - 1) for k in range(n)]
        s.mets(v, f + ([] if ferme else [tuple(range(n)), tuple(range((N - 1) * n, N * n))]), c, .1)
    def anneau(s, c, x, y, z, R, r, n=16, m=6, rot=(0, 0, 0), arc=1):
        with s.en(x, y, z, rot[1], rot[0], rot[2]): s.cable(c, [(sin(tau * arc * i / n) * R, cos(tau * arc * i / n) * R, 0) for i in range(n if arc == 1 else n + 1)], r, m, arc == 1)
    def boule(s, c, x, y, z, r, k=(1, 1, 1), n=10, g=.24, rot=(0, 0, 0)):
        k = (1, k, 1) if not isinstance(k, tuple) else k; m = max(4, n // 2 + (n > 10))
        with s.en(x, y, z, rot[1], rot[0], rot[2]): s.tour(c, 0, 0, 0, [(sin(pi * i / m) * r, -cos(pi * i / m) * r * k[1]) for i in range(m + 1)], n, k=(k[0], k[2]), g=g)
    def caillou(s, c, x, y, z, r, k=(1, .7, 1), force=.22, n=1, g=.3):
        """Un rocher (ou un bouquet de feuilles) : une boule bosselée."""
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n + 1, radius=1); o = V([s.h.uniform(-50, 50) for _ in range(3)]); v = [q.co * (1 + force * noise.noise(q.co * 1.4 + o) * 1.8) for q in bm.verts]; f = [[q.index for q in p.verts] for p in bm.faces]; bm.free(); s.mets([(x + q.x * r * k[0], y + q.z * r * k[1], z + q.y * r * k[2]) for q in v], f, c, g)
    def plaque(s, c, pts, ep, x=0, y=0, z=0, b=0, g=.1):
        """Un contour vu de face, épaisseur ep centrée sur z ; b = arête adoucie."""
        n = len(pts); cx, cy = sum(p[0] for p in pts) / n, sum(p[1] for p in pts) / n; R = max(math.hypot(p[0] - cx, p[1] - cy) for p in pts); q = [(cx + (a - cx) * (1 - b / R), cy + (e - cy) * (1 - b / R)) for a, e in pts] if b else pts; B = [(q, -ep / 2)] + ([(pts, -ep / 2 + b), (pts, ep / 2 - b)] if b else []) + [(q, ep / 2)]
        v = [(x + a, y + e, z + h) for P, h in B for a, e in P]; m = len(B); s.mets(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)] + [tuple(range(n)), tuple(range((m - 1) * n, m * n))], c, g)
    def nappe(s, c, f, nu, nv, ep=.05, g=.1):
        """Une surface courbe un peu épaisse : f(u, v) → point, u et v de 0 à 1 ; c peut être une fonction (iu, iv) → couleur."""
        G = [[V(f(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]; at = lambda i, j: G[min(max(i, 0), nu)][min(max(j, 0), nv)]; v = []
        for k in (-.5, .5):
            for i in range(nu + 1):
                for j in range(nv + 1): n = (at(i + 1, j) - at(i - 1, j)).cross(at(i, j + 1) - at(i, j - 1)); v.append(G[i][j] + (n.normalized() if n.length else n) * ep * k)
        o, w = (nu + 1) * (nv + 1), nv + 1; f, C = [], []; co = c if callable(c) else lambda i, j: c
        for i in range(nu):
            for j in range(nv): q = (i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j); f += [q, tuple(o + k for k in q)]; C += [co(i, j)] * 2
        for i in range(nu): f += [(i * w, (i + 1) * w, (i + 1) * w + o, i * w + o), (i * w + nv, (i + 1) * w + nv, (i + 1) * w + nv + o, i * w + nv + o)]; C += [co(i, 0), co(i, nv - 1)]
        for j in range(nv): f += [(j, j + 1, j + 1 + o, j + o), (nu * w + j, nu * w + j + 1, nu * w + j + 1 + o, nu * w + j + o)]; C += [co(0, j), co(nu - 1, j)]
        s.mets(v, f, C, g)
    # -- les choses de tous les jours
    def nuage(s, x, y, z, k=1, c='#ffffff', n=8): [s.boule(c, x + a * k, y + b * k, z + e * k, r * k, (1, .74, 1), n) for a, b, e, r in ((-1.05, 0, 0, .7), (-.2, .3, -.1, 1), (.85, .1, .1, .8), (.2, -.12, .45, .7))]
    def buisson(s, x, z, r=.5, c=VERT, y=0): s.caillou(c, x, y + r * .55, z, r, (1, .85, 1), .16); s.caillou(ton(c, -.12), x + r * .7, y + r * .35, z + r * .15, r * .62, (1, .85, 1), .16); s.caillou(ton(c, .1), x - r * .6, y + r * .4, z + r * .3, r * .58, (1, .85, 1), .16)
    def fleur(s, x, z, h=.4, c='#ff7fa8', y=0, n=5):
        s.tube('#4f9a3f', (x, y, z), (x, y + h, z), .02, n=3)
        with s.en(x, y + h, z, s.h.uniform(0, 70), -70): s.plaque(c, [(sin(pi * i / n) * h * (.3 if i % 2 else .17), cos(pi * i / n) * h * (.3 if i % 2 else .17)) for i in range(2 * n)], h * .07); s.boule('#ffd64a', 0, 0, h * .05, h * .1, n=5)
    def arbre(s, x, z, h=4, c=VERT, y=0, n=5): 
        s.tour(BOISF, x, y, z, [(h * .08, 0), (h * .045, h * .1), (h * .035, h * .5)], 7); R = h * .25; s.caillou(c, x, y + h * .78, z, R * 1.05, (1, .9, 1), .14)
        for i in range(n): a = tau * i / n; s.caillou(ton(c, [-.14, .06, -.05][i % 3]), x + sin(a) * R * .75, y + h * .58 + (i % 2) * R * .3, z + cos(a) * R * .75, R * .72, (1, .85, 1), .16)
    def sapin(s, x, z, h=4, c='#3f8f57', y=0): s.tour(BOISF, x, y, z, [(h * .05, 0), (h * .04, h * .25)], 6); [s.tour(ton(c, .08 * i), x, y + h * (.17 + .22 * i), z, [(h * (.25 - .055 * i), 0), (h * (.24 - .055 * i), h * .04), (.01, h * .37)], 9, d=i) for i in range(3)]
    def porte(s, x, y, z, l=1.1, h=2, c='#c0603a', cadre=BOISF, ry=0, n=5, hublot=True):
        with s.en(x, y, z, ry): s.plaque(cadre, ogive(l * 1.28, h * 1.1, n), .2, b=.04); s.plaque(c, ogive(l, h, n), .3, b=.03); [s.bloc(ton(c, -.22), l * a, h * .1, .15, l * .05, h * .55, .03, 0) for a in (-.2, .2)]; s.boule(OR, l * .32, h * .45, .2, .07, n=6); hublot and s.plaque(LUM, rond(8, l * .17), .34, 0, h * .76)
    def fenetre(s, x, y, z, l=.8, h=1, cadre=CREME, ry=0, arc=True, c=LUM, bac=None, rx=0, simple=False):
        with s.en(x, y, z, ry, rx):
            q = ogive if arc else lambda l, h, *_: [(-l / 2, 0), (l / 2, 0), (l / 2, h), (-l / 2, h)]; s.plaque(cadre, [(a, b - .08) for a, b in q(l * 1.26, h * 1.2, 5)], .16, b=0 if simple else .03); s.plaque(c, q(l, h, 5), .22, g=.3)
            if simple: return
            s.bloc(cadre, 0, 0, .11, .06, h * .98, .05, 0); s.bloc(cadre, 0, h * .42, .11, l, .06, .05, 0); s.bloc(cadre, 0, -.14, .1, l * 1.4, .1, .24)
            if bac: s.bloc(BOIS, 0, -.32, .2, l * 1.2, .22, .26); [s.boule(b if i % 2 else VERT, l * (-.5 + i * .25), -.06, .22, .11, n=6) for i, b in enumerate([bac] * 5)]
    def toit(s, c, x, y, z, l, p, h, r=4, bord=None, creux=.12, ep=.16, pignon=None):
        """Toit à deux pans en rangs de tuiles (faîte dans le sens de z), un peu creusé ; pignon = (couleur, largeur, profondeur) du mur à prolonger jusqu'au toit."""
        with s.en(x, y, z):
            if pignon:
                C, L, Q = pignon; T = [min(1, L / l) * i / 4 for i in range(5)]; G = lambda t: h * (1 - t) - creux * h * sin(pi * min(t, 1)) - ep * .9; bas = min(G(T[-1]), 0) - .25; s.plaque(C, [(-l / 2 * T[-1], bas)] + [(-l / 2 * k, G(k)) for k in T[::-1]] + [(l / 2 * k, G(k)) for k in T[1:]] + [(l / 2 * T[-1], bas)], Q)
            for a in (-1, 1):
                for i in range(r):
                    t, u = i / r, (i + 1.12) / r; F = lambda t: (a * l / 2 * t, h * (1 - t) - creux * h * sin(pi * min(t, 1))); (x1, y1), (x2, y2) = F(t), F(u); s.plaque(ton(c, .07 * (i % 2) - .03), [(x1, y1), (x2, y2 + ep * .55), (x2, y2 - ep * .3), (x1, y1 - ep)], p + .06 * (i % 2), b=0)
            s.tour(bord or ton(c, -.2), 0, h + .02, -p / 2 - .06, [(.13, 0), (.13, p + .12)], 7, r=(90, 0, 0))
    def cone(s, c, x, y, z, r, h, rangs=4, n=14, d=0):
        """Toit pointu en rangs de tuiles."""
        P, C = [], []
        for i in range(rangs): t, u = i / rangs, (i + 1) / rangs; P += [(r * (1 - t) ** .9 + (.05 * r if i else 0), h * t), (r * max(0, 1 - u) ** .9, h * u)]; C += [ton(c, .08 * (i % 2)), ton(c, -.15)]
        s.tour([ton(c, -.25)] + C, x, y, z, [(r * .75, .02 * h)] + P, n, d=d)
    def drapeau(s, x, y, z, h=2, l=1.2, c='#ff6b6b', ry=0, m=OR): s.tube(m, (x, y, z), (x, y + h, z), h * .025, n=5); s.boule(m, x, y + h, z, h * .05, n=6); s.en(x, y, z, ry); s.nappe(c, lambda u, v: (u * l, h * .95 - (.12 + v * .76) * h * .42 * (1 - u * .85) - h * .2 * u, sin(u * 5) * l * .09), 5, 1, h * .02); s.m.pop()
    def lampion(s, x, y, z, r=.2, c=LUM):  # petite lampe suspendue
        s.tour('#4a4048', x, y + r * 1.1, z, [(r * .9, 0), (r * .2, r * .6)], 6); s.tour(c, x, y - r, z, [(r * .5, 0), (r * .85, r * .5), (r * .85, r * 1.5), (r * .5, r * 2.1)], 6, g=0)
    def texte(s, c, mot, h, ep, x, y, z, ry=0, rx=0, rz=0):
        """Des lettres en relief, centrées en x, posées sur y (la police de l'application)."""
        q = bpy.data.curves.new('t', 'FONT'); q.font = bpy.data.fonts.load(str(Path(__file__).parents[2] / 'assets/fonts/Baloo2-800.ttf'), check_existing=True); q.body = mot; q.size = h * 1.4; q.extrude = ep / 2; q.resolution_u = 1; q.align_x = 'CENTER'; q.offset = h * .02; o = bpy.data.objects.new('t', q); bpy.context.collection.objects.link(o); me = o.to_mesh(); v = [tuple(p.co) for p in me.vertices]; f = [tuple(p.vertices) for p in me.polygons]; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.verts.index_update(); v = [tuple(p.co) for p in bm.verts]; f = [tuple(p.index for p in e.verts) for e in bm.faces]; bm.free(); bpy.data.objects.remove(o)
        with s.en(x, y, z, ry, rx, rz): s.mets(v, f, c, .06)
    def glb(s, chemin, x=0, y=0, z=0, ry=0, k=1, eclat=1.0):
        """Un modèle déjà fait (couleurs dans les sommets ou les matières, sans image), ajouté à la pièce avec ses couleurs."""
        avant = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(chemin)); neufs = [o for o in bpy.data.objects if o not in avant]; bpy.context.view_layer.update()
        with s.en(x, y, z, ry, k=k):
            M = s.m[-1]
            for o in neufs:
                if o.type != 'MESH': continue
                me = o.data; ca = me.color_attributes[0] if len(me.color_attributes) else None; idx, cle = {}, []
                for v in me.vertices:
                    q = o.matrix_world @ v.co; c = (round(q.x, 4), round(q.y, 4), round(q.z, 4))
                    if c not in idx: idx[c] = len(s.v); s.v.append(M @ V((q.x, q.z, -q.y)))
                    cle.append(idx[c])
                for p in me.polygons:
                    f = [cle[i] for i in p.vertices]
                    if len(set(f)) < 3: continue
                    m = me.materials[p.material_index] if me.materials else None; b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if m and m.node_tree else None; base = b.inputs['Base Color'].default_value[:3] if b and not b.inputs['Base Color'].is_linked else (1, 1, 1); C = []
                    for l, vi in zip(p.loop_indices, p.vertices): q = (ca.data[l].color if ca.domain == 'CORNER' else ca.data[vi].color)[:3] if ca else (1, 1, 1); C.append(tuple(min(1, a * e * eclat) for a, e in zip(q, base)))
                    s.f.append(f); s.c.append(C); s.mat.append(1 if s.brille else 0)
        for o in neufs: bpy.data.objects.remove(o)
    # -- fin : le maillage, le lissé, l'ombre, la sortie
    def objet(s, force=.5, portee=None, sol=True, angle=48, rayons=32):
        me = bpy.data.meshes.new(s.nom); me.from_pydata([(q.x, -q.z, q.y) for q in s.v], [], s.f); a = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
        for p, c, m in zip(me.polygons, s.c, s.mat):
            p.material_index = m; p.use_smooth = True
            for i, q in zip(p.loop_indices, c): a.data[i].color = (*q, 1)
        me.color_attributes.active_color = a; mats = [bpy.data.materials.get(n) or matiere(n) for n in (('Peint', 'lueur') if any(s.mat) else ('Peint',))]; [me.materials.append(m) for m in mats]
        ob = bpy.data.objects.new(s.nom, me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=math.radians(angle)); m = ob.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 70; bpy.ops.object.modifier_apply(modifier='n'); ombre(ob, force, portee or max(.5, min(3, max(ob.dimensions) * .22)), sol, rayons); return ob


self_faces = [((-1, -1, -1), (-1, -1, 1), (-1, 1, 1), (-1, 1, -1)), ((1, -1, -1), (1, -1, 1), (1, 1, 1), (1, 1, -1)), ((-1, -1, -1), (1, -1, -1), (1, -1, 1), (-1, -1, 1)), ((-1, 1, -1), (1, 1, -1), (1, 1, 1), (-1, 1, 1)), ((-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1)), ((-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1))]


class Lueur:
    """with d.lueur(): … met les pièces dans la matière « lueur »."""
    def __init__(s, d): s.d = d
    def __enter__(s): s.d.brille = True; return s.d
    def __exit__(s, *_): s.d.brille = False


def matiere(n):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .35 if n == 'lueur' else .8
    if n == 'lueur': b.inputs['Emission Color'].default_value = (1, .62, .2, 1); b.inputs['Emission Strength'].default_value = .75
    q = m.node_tree.nodes.new('ShaderNodeVertexColor'); q.layer_name = 'Color'; m.node_tree.links.new(q.outputs[0], b.inputs['Base Color']); m.use_backface_culling = True; return m


def ombre(ob, force, portee, sol, nb):
    """Ombre douce dans la couleur des coins ; le sol (y = 0) assombrit un peu le pied."""
    me = ob.data; bm = bmesh.new(); bm.from_mesh(me); arbre = BVHTree.FromBMesh(bm); bm.free(); h = random.Random(4); R = []
    while len(R) < nb:
        v = V([h.uniform(-1, 1) for _ in range(3)])
        if .1 < v.length < 1: R.append(v.normalized())
    co, no, garde = me.color_attributes['Color'].data, me.corner_normals, {}; e = max(.004, portee * .01)
    for l in me.loops:
        n = no[l.index].vector; k = (l.vertex_index, round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if k not in garde:
            p = me.vertices[l.vertex_index].co + n * e; t = 0
            for r in R:
                r = r if r.dot(n) > 0 else -r; q = arbre.ray_cast(p, r, portee); t += (1 - q[3] / portee) if q[0] is not None else (.55 if sol and r.z < 0 and p.z / -r.z < portee * .6 else 0)
            garde[k] = 1 - force * t / nb
        a = garde[k]; c = co[l.index].color; co[l.index].color = (c[0] * a, c[1] * a, c[2] * a, 1) if l.vertex_index >= 0 else c


def ecrire(obs, chemin, **o):
    bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in obs]; bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.export_scene.gltf(filepath=str(chemin), use_selection=True, export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=False, **o)


def lancer(modeles):
    sortie = Path(sys.argv[1]); sortie.mkdir(exist_ok=True, parents=True)
    for n in sys.argv[2:] or modeles:
        bpy.ops.wm.read_factory_settings(use_empty=True); d = Piece(n); r = modeles[n](d)
        if r is None: r = d.objet(); ecrire([r], sortie / f'{n}.glb'); print(n, sum(len(p.vertices) - 2 for p in r.data.polygons), 'triangles')
