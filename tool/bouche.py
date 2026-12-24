"""Fabrique le visage mobile de Renardeau : python3 tool/bouche.py  → assets/3d/bouche.json

Le modèle officiel (assets/3d/renardeau.glb) a la bouche sculptée fermée. Il n'est PAS modifié : ce script le lit et
écrit à côté une pièce que la scène pose dessus (jeux-src/bouche.js) :
  - `visage` : les triangles du museau, affinés et ouverts le long du pli des lèvres (même texture, mêmes os) ;
  - `interieur` et `langue` : ce qu'on voit quand la bouche s'ouvre ;
  - `front` : les sourcils et la peau autour ; `paupieres` : quatre volets posés devant les yeux, derrière les verres.
Chaque pièce a ses formes (« morphs »), à doser de 0 à 1 :
  - bouche : ouvert (a), rond (o, ou), etire (é, i), sourire, triste, moue (de travers), joues (gonflées) ;
    la langue a aussi `langue` : tirée ;
  - sourcils : hausse, fronce, peine ; paupières : hautG, hautD (cligner), basG, basD (yeux rieurs). G : sa gauche.
Unités de travail : le modèle mesure 1,2 de haut, x à sa gauche, y vers l'arrière, z vers le haut. Demande numpy et Pillow.
"""
import base64
import heapq
import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image

RACINE = Path(__file__).resolve().parent.parent
FORMES = ['ouvert', 'rond', 'etire', 'sourire', 'triste', 'moue', 'joues']
TYPES = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
TAILLES = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
E = .6                               # demi-hauteur du modèle
DECAL = np.array([.0075, 0, .6])


def lire(chemin):
    b = chemin.read_bytes()
    n = struct.unpack('<I', b[12:16])[0]
    j, bin_ = json.loads(b[20:20 + n]), b[28 + n:]

    def acces(i):
        a = j['accessors'][i]
        v = j['bufferViews'][a['bufferView']]
        t, k = np.dtype(TYPES[a['componentType']]), TAILLES[a['type']]
        pas = v.get('byteStride') or t.itemsize * k
        deb = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        brut = np.frombuffer(bin_, 'u1', count=pas * (a['count'] - 1) + t.itemsize * k, offset=deb)
        x = np.lib.stride_tricks.as_strided(brut, (a['count'], t.itemsize * k), (pas, 1)).copy().view(t)
        if a.get('normalized'):
            x = np.maximum(x / np.iinfo(t).max, -1)
        return x.astype('f8')
    p = j['meshes'][0]['primitives'][0]
    couleur = j['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']
    tex = j['textures'][couleur]
    source = tex['source'] if 'source' in tex else next(iter(tex['extensions'].values()))['source']
    v = j['bufferViews'][j['images'][source]['bufferView']]
    image = np.asarray(Image.open(io.BytesIO(bin_[v.get('byteOffset', 0):][:v['byteLength']])).convert('L'), 'f8') / 255
    return {k: acces(i) for k, i in p['attributes'].items()}, acces(p['indices']).astype(int).reshape(-1, 3), image


def doux(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def haut_du_visage(A, T, os_):
    """Les sourcils (peints sur le front : on fait glisser la peau) et les paupières (des volets devant les yeux)."""
    q = A['POSITION']
    P = np.stack([q[:, 0], -q[:, 2], q[:, 1]], 1) * E + DECAL
    c = P[T].mean(1)
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
    # le front, sans la mèche (plus en avant) ni les lunettes : ce qui suit une surface lisse, ajustée en deux passes
    large = (abs(c[:, 0]) < .2) & (c[:, 2] > .955) & (c[:, 2] < 1.1) & (c[:, 1] < -.03) & (n[:, 1] < -.2)

    def base(x, z):
        x, z = x / .2, (z - 1.02) / .08
        return np.stack([x ** i * z ** k for i in range(5) for k in range(4) if i + k < 5], -1)
    zone = large & (c[:, 1] > -.23)
    for seuil in (.03, .02):
        lisse = np.linalg.lstsq(base(c[zone, 0], c[zone, 2]), c[zone, 1], rcond=None)[0]
        zone = large & (abs(c[:, 1] - base(c[:, 0], c[:, 2]) @ lisse) < seuil)
    # les bords en relief des sourcils viennent avec : tout ce qui est près de la peau, quelle que soit son orientation
    zone = (abs(c[:, 0]) < .2) & (c[:, 2] > .955) & (c[:, 2] < 1.1) & (abs(c[:, 1] - base(c[:, 0], c[:, 2]) @ lisse) < .03)
    pts, inv = np.unique(T[zone], return_inverse=True)
    index = inv.reshape(-1, 3)
    p = P[pts]
    # rien ne bouge au bord de la pièce (les arêtes qui la relient au reste du modèle)
    cle = np.unique(np.round(P, 5), axis=0, return_inverse=True)[1].ravel()

    def bords(tris):
        a = np.sort(cle[tris][:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), 1)
        return a[:, 0] * len(P) + a[:, 1]
    couture = np.intersect1d(bords(T[zone]), bords(T[~zone]))
    fixe = np.isin(cle[pts], np.concatenate([couture // len(P), couture % len(P)]))
    print(len(pts), 'points de front,', int(fixe.sum()), 'au bord')
    loin = np.sqrt(((p[:, None] - p[fixe][None]) ** 2).sum(2).min(1))
    tenue = doux(loin, 0, .02)
    # la courbe de chaque sourcil, du nez vers la tempe
    k = np.linspace(0, 1, 12)
    courbe = np.stack([.083 + .07 * k, 1.018 + .012 * np.sin(k * 2.2) - .05 * k ** 2], 1)
    d2 = np.sqrt(((np.stack([abs(p[:, 0]), p[:, 2]], 1)[:, None] - courbe[None]) ** 2).sum(2))
    w = (1 - doux(d2.min(1), .016, .055)) * tenue
    s = np.clip((abs(p[:, 0]) - .083) / .07, 0, 1)      # 0 côté nez, 1 côté tempe
    dz = np.stack([.026 + 0 * s, -.03 * (1 - s) + .012 * s, .026 * (1 - s) - .018 * s]) * w
    dx = np.stack([0 * s, -.014 * (1 - s), -.006 * (1 - s)]) * np.sign(p[:, 0]) * w
    dy = np.stack([(base(p[:, 0] + a, p[:, 2] + b) - base(p[:, 0], p[:, 2])) @ lisse for a, b in zip(dx, dz)])  # on glisse sur la peau
    formes = np.stack([dx, dy, dz], -1)
    front = {'triangles': np.flatnonzero(zone).tolist(), 'points': pts, 'index': index, 'formes': formes}

    # ——— les paupières : la surface des yeux, lue de face, puis des volets un peu devant
    devant = (abs(c[:, 2] - .88) < .1) & (abs(c[:, 0]) < .19) & (c[:, 1] < -.13) & (c[:, 1] > -.236) & (n[:, 1] < -.2)
    a, b, d = np.moveaxis(P[T[devant]], 1, 0)
    aire = (b[:, 0] - a[:, 0]) * (d[:, 2] - a[:, 2]) - (d[:, 0] - a[:, 0]) * (b[:, 2] - a[:, 2])

    def surface(x, z):
        """La profondeur du point le plus en avant, vu de face en (x, z)."""
        X, Z = np.ravel(x)[:, None], np.ravel(z)[:, None]
        v = ((X - a[:, 0]) * (d[:, 2] - a[:, 2]) - (d[:, 0] - a[:, 0]) * (Z - a[:, 2])) / aire
        w = ((b[:, 0] - a[:, 0]) * (Z - a[:, 2]) - (X - a[:, 0]) * (b[:, 2] - a[:, 2])) / aire
        y = np.where((v >= -.01) & (w >= -.01) & (v + w <= 1.01), a[:, 1] + v * (b[:, 1] - a[:, 1]) + w * (d[:, 1] - a[:, 1]), 0)
        voisin = ((X - c[devant][:, 0]) ** 2 + (Z - c[devant][:, 2]) ** 2).argmin(1)
        return np.where(y.min(1) < 0, y.min(1), c[devant][voisin, 1]).reshape(np.shape(x))
    pos, morphs, tri, coul, norm, poids = [], [], [], [], [], []
    yeux = np.unique(T[devant])
    peau, trait = np.array([.94, .155, .012]), np.array([.012, .006, .008])
    m, rangs = 25, 12
    for i, (x0, z0) in enumerate(((.1035, .8785), (-.1015, .879))):       # sa gauche, puis sa droite
        for bas in (0, 1):
            u = np.linspace(-1, 1, m)
            x = x0 + .0585 * u
            h = .0575 * np.sqrt(np.clip(1 - u ** 2, 0, 1))
            depart, arrivee = (z0 - h, z0 + h) if bas else (z0 + h, z0 - h)
            v = np.append(np.linspace(0, 1, rangs - 2), [1, 1])[:, None]     # deux derniers rangs : le trait de cils
            X = np.tile(x, (rangs, 1))
            Z1 = depart + v * (arrivee - depart)
            Z0 = np.tile(depart, (rangs, 1))
            bord = np.zeros((rangs, 1)); bord[-1] = 1
            ep = .012 * np.sqrt(np.clip(1 - u ** 4, 0, 1)) * (1 if bas else -1)
            Z1 = Z1 + bord * ep * (.4 if bas else 1)
            Y1, Y0 = surface(X, Z1) - .006 - .004 * bord, surface(X, Z0) - .006
            # le chemin entre ouvert et fermé reste devant l'œil bombé
            manque = max(float((Y0 + a * (Y1 - Y0) - surface(X, Z0 + a * (Z1 - Z0)) + .006).max()) for a in np.linspace(.05, .95, 10))
            Y0 = Y0 - max(manque, 0)
            Y1 = Y1 - max(manque, 0) * .6
            base = sum(len(q) for q in pos)
            # les mêmes os que l'œil juste derrière
            g = np.exp(-((X.ravel()[:, None] - P[yeux, 0]) ** 2 + (Z1.ravel()[:, None] - P[yeux, 2]) ** 2) / (2 * .012 ** 2)) + 1e-30
            poids.append(g @ os_[yeux] / g.sum(1)[:, None])
            pos.append(np.stack([X, Y0, Z0], -1).reshape(-1, 3))
            morphs.append((i + 2 * bas, np.stack([X * 0, Y1 - Y0, Z1 - Z0], -1).reshape(-1, 3)))
            coul.append(np.where((np.arange(rangs) >= rangs - 2)[:, None, None], trait, peau * (1 - .12 * v[..., None])).repeat(m, 1).reshape(-1, 3))
            norm.append(np.stack([.35 * (X - x0) / .0585, X * 0 - 1, .35 * (Z1 - z0) / .0575], -1).reshape(-1, 3))
            volet = [(base + r * m + k, base + (r + 1) * m + k, base + r * m + k + 1) for r in range(rangs - 1) for k in range(m - 1)] + [(base + r * m + k + 1, base + (r + 1) * m + k, base + (r + 1) * m + k + 1) for r in range(rangs - 1) for k in range(m - 1)]
            tri += [t[::-1] for t in volet] if bas else volet
    total = sum(len(q) for q in pos)
    f, deb = np.zeros((4, total, 3)), 0
    for g, d in morphs:
        f[g, deb:deb + len(d)] = d
        deb += len(d)
    norm = np.concatenate(norm)
    return front, {'position': np.concatenate(pos), 'poids': np.concatenate(poids), 'formes': f, 'index': tri, 'couleur': np.concatenate(coul), 'normal': norm / np.linalg.norm(norm, axis=1)[:, None]}


def main():
    A, T, image = lire(RACINE / 'tool/riko/renardeau-origine.glb')
    nb_sommets, nb_indices = len(A['POSITION']), T.size
    q = A['POSITION']
    P = tout = np.stack([q[:, 0], -q[:, 2], q[:, 1]], 1) * E + DECAL

    # ——— le pli des lèvres : le chemin d'arêtes le plus creux d'un coin à l'autre
    _, w = np.unique(np.round(P, 5), axis=0, return_inverse=True)
    w = w.ravel()
    c = P[T].mean(1)
    pres = (abs(c[:, 0]) < .1) & (c[:, 1] < -.19) & (c[:, 2] > .74) & (c[:, 2] < .81)
    N = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    aretes = {}
    for t in np.flatnonzero(pres):
        for a, b in ((0, 1), (1, 2), (2, 0)):
            aretes.setdefault(tuple(sorted((w[T[t, a]], w[T[t, b]]))), []).append(t)
    pos = np.zeros((w.max() + 1, 3))
    pos[w] = P
    voisins = {}
    for (a, b), ts in aretes.items():
        if len(ts) != 2 or a == b:
            continue
        creux = float((c[ts[1]] - c[ts[0]]) @ N[ts[0]])  # positif : arête creuse
        angle = 1 - float(N[ts[0]] @ N[ts[1]])
        cout = np.linalg.norm(pos[a] - pos[b]) * (.05 if creux > 0 and angle > .5 else .5 if creux > 0 else 4)
        voisins.setdefault(a, []).append((b, cout))
        voisins.setdefault(b, []).append((a, cout))
    coin = [min(voisins, key=lambda v: np.linalg.norm(pos[v] - np.array(k))) for k in ((-.0665, -.246, .789), (.0665, -.244, .789))]
    dist, avant, tas = {coin[0]: 0}, {}, [(0, coin[0])]
    while tas:
        d, v = heapq.heappop(tas)
        if v == coin[1]:
            break
        for u, k in voisins[v]:
            if d + k < dist.get(u, 9e9):
                dist[u], avant[u] = d + k, v
                heapq.heappush(tas, (d + k, u))
    chaine = [coin[1]]
    while chaine[-1] != coin[0]:
        chaine.append(avant[chaine[-1]])
    chaine = chaine[::-1]
    print('pli :', len(chaine), 'points,', np.round(pos[chaine], 3).tolist())

    # ——— le museau, affiné (chaque triangle en quatre)
    zone = (abs(c[:, 0]) < .19) & (c[:, 1] < -.07) & (c[:, 2] > .685) & (c[:, 2] < .84)
    tris = T[zone]
    att = {k: v.copy() for k, v in A.items()}
    att['P'] = P
    # poids sur les 45 et quelques os, pour pouvoir faire des moyennes
    os = int(A['JOINTS_0'].max()) + 1
    W = np.zeros((nb_sommets, os))
    for k in range(4):
        np.add.at(W, (np.arange(nb_sommets), A['JOINTS_0'][:, k].astype(int)), A['WEIGHTS_0'][:, k])
    att['W'] = os_officiels = W
    del att['JOINTS_0'], att['WEIGHTS_0'], att['POSITION']
    garde, inv = np.unique(tris, return_inverse=True)
    tris = inv.reshape(-1, 3)
    att = {k: v[garde] for k, v in att.items()}
    soude = w[garde]
    pli = [(a, b) for a, b in zip(chaine, chaine[1:])]
    for _ in range(1):
        milieux, nouveaux, n = {}, [], len(soude)

        def milieu(a, b):
            k = (min(a, b), max(a, b))
            if k not in milieux:
                milieux[k] = n + len(nouveaux)
                nouveaux.append(k)
            return milieux[k]
        suite = []
        for a, b, d in tris:
            x, y, z = milieu(a, b), milieu(b, d), milieu(d, a)
            suite += [(a, x, z), (x, b, y), (z, y, d), (x, y, z)]
        tris = np.array(suite)
        ab = np.array(nouveaux)
        att = {k: np.concatenate([v, (v[ab[:, 0]] + v[ab[:, 1]]) / 2]) for k, v in att.items()}
        # les milieux soudés : même paire de sommets soudés, même point
        base = max(soude.max(), max(max(p) for p in pli)) + 1
        cles, noms = {}, []
        for a, b in ab:
            k = tuple(sorted((soude[a], soude[b])))
            noms.append(cles.setdefault(k, base + len(cles)))
        soude = np.concatenate([soude, noms])
        pli = [e for a, b in pli for m in [cles[tuple(sorted((a, b)))]] for e in ((a, m), (m, b))]
    P = att['P']
    ordre = [pli[0][0]] + [b for _, b in pli]
    ou = {s: i for i, s in enumerate(soude)}
    C = np.array([P[ou[s]] for s in ordre])
    # la courbe du pli, lissée (le modèle est taillé à gros traits), sert seulement aux déformations
    cx, demi = (C[0, 0] + C[-1, 0]) / 2, (C[-1, 0] - C[0, 0]) / 2

    # ——— de quel côté du pli est chaque triangle
    coupe = {tuple(sorted(e)) for e in pli}
    cote = np.zeros(len(tris), int)
    parA = {}
    for t, s in enumerate(tris):
        for a, b in ((0, 1), (1, 2), (2, 0)):
            parA.setdefault(tuple(sorted((soude[s[a]], soude[s[b]]))), []).append(t)
    cen = P[tris].mean(1)
    u = (cen[:, 0] - cx) / demi
    pile = []
    for e in coupe:
        ts = parA[e]
        assert len(ts) == 2, e
        haut, bas = sorted(ts, key=lambda t: -(cen[t, 2] - 1.0 * cen[t, 1]))  # au-dessus et devant : lèvre du haut
        cote[haut], cote[bas] = 1, -1
        pile += [haut, bas]
    while pile:
        t = pile.pop()
        for a, b in ((0, 1), (1, 2), (2, 0)):
            k = tuple(sorted((soude[tris[t, a]], soude[tris[t, b]])))
            if k in coupe:
                continue
            for v in parA[k]:
                if cote[v] == 0 and abs(u[v]) < .97:
                    cote[v] = cote[t]
                    pile.append(v)
    zc = np.interp(cen[:, 0], C[:, 0], C[:, 2])
    cote[cote == 0] = np.where(cen[cote == 0, 2] > zc[cote == 0], 1, -1)

    # ——— on découd le pli : chaque point (sauf les coins) existe en haut et en bas
    interieurs = set(ordre[1:-1])
    double, src = {}, list(range(len(soude)))
    for t in np.flatnonzero(cote < 0):
        for k in range(3):
            s = tris[t, k]
            if soude[s] in interieurs:
                if s not in double:
                    double[s] = len(src)
                    src.append(s)
                tris[t, k] = double[s]
    src = np.array(src)
    att = {k: v[src] for k, v in att.items()}
    soude = soude[src]
    P = att['P']
    sens = np.zeros(len(P), int)
    for t, s in enumerate(tris):
        for v in s:
            if sens[v] == 0 or cote[t] < 0:
                sens[v] = cote[t]

    # ——— les formes
    def champs(p, bas):
        """Déplacements d'un point du museau pour les quatre formes ; `bas` : il est sous le pli."""
        x, y, z = p[:, 0], p[:, 1], p[:, 2]
        z0 = np.interp(x, C[:, 0], C[:, 2])
        u = (x - cx) / demi
        dz = np.where(bas, np.maximum(z0 - z, 0), np.maximum(z - z0, 0))
        # l'ouverture : nulle aux coins, large au menton, et rien derrière les joues
        large = 1 + np.where(bas, dz / .05, dz / .2)
        a = np.clip(1 - (u / large) ** 2, 0, 1) ** .75
        avant = 1 - doux(y, -.2, -.1)
        chute = np.where(bas, 1 - .62 * doux(dz, 0, .055), 1 - doux(dz, 0, .026)) * a * avant
        # autour de la bouche : plein sur la ligne des lèvres, nul à 3 cm au-dessus et 5 cm sur les côtés et dessous
        lx = np.maximum(abs(x - cx) - demi, 0)
        aut = (1 - doux(np.hypot(lx / .045, dz / np.where(bas, .05, .026)), 0, 1)) * avant
        coins = np.exp(-((abs(u) - 1) / .42) ** 2) * aut
        D = np.zeros((len(FORMES), len(p), 3))
        D[0, :, 2] = np.where(bas, -.043, .005) * chute
        D[0, :, 1] = np.where(bas, .006, 0) * chute
        D[0, :, 0] = -(x - cx) * .10 * aut
        D[1, :, 0] = -(x - cx) * .50 * aut
        D[1, :, 1] = -.012 * aut * np.clip(1 - u ** 2, 0, 1)
        D[1, :, 2] = np.where(bas, -.012, .004) * chute - .008 * coins
        D[2, :, 0] = (x - cx) * .14 * aut
        D[2, :, 2] = np.where(bas, -.009, .003) * chute + .003 * coins
        D[3, :, 0] = np.sign(x - cx) * .007 * coins
        D[3, :, 2] = .012 * coins
        D[3, :, 1] = .004 * coins
        D[4, :, 2] = np.where(bas, .009, .010) * aut * np.clip(1 - u ** 2, 0, 1) - .026 * coins
        D[4, :, 0] = -np.sign(x - cx) * .004 * coins
        # la bouche part d'un côté, un coin monte
        D[5, :, 0] = .028 * aut
        D[5, :, 2] = (.013 * np.exp(-((u - 1) / .6) ** 2) - .012 * np.exp(-((u + 1) / .6) ** 2)) * aut
        # deux boules de part et d'autre de la bouche pincée
        boule = np.exp(-(((abs(x - cx) - .075) / .04) ** 2 + ((z - .755) / .034) ** 2)) * avant
        D[6, :, 0] = np.sign(x - cx) * .024 * boule - (x - cx) * .25 * aut * (1 - boule)
        D[6, :, 1] = -.038 * boule
        return D
    D = champs(P, sens < 0)
    # les points soudés d'un même côté bougent ensemble
    cle = soude * 2 + (sens < 0)
    _, g = np.unique(cle, return_inverse=True)
    g = g.ravel()
    nb = np.bincount(g)
    for f in range(len(FORMES)):
        for k in range(3):
            D[f, :, k] = (np.bincount(g, D[f, :, k]) / nb)[g]
    comptes = {}
    for s in tris:
        for a, b in ((0, 1), (1, 2), (2, 0)):
            k = tuple(sorted((soude[s[a]], soude[s[b]])))
            comptes[k] = comptes.get(k, 0) + 1
    bords = {v for k, n in comptes.items() if n == 1 for v in k}
    hors = np.array([s in bords and s not in ordre for s in soude])
    # rien ne bouge au bord de la pièce : elle reste jointe au reste du modèle
    loin = np.sqrt(((P[:, None] - P[hors][None]) ** 2).sum(2).min(1))
    D *= doux(loin, 0, .022)[None, :, None]
    # les lunettes non plus : elles sont noires, d'un seul tenant avec les joues (la truffe, au milieu, est à part)
    uv = att['TEXCOORD_0']
    h, l = image.shape
    ton = image[(uv[:, 1] % 1 * h).astype(int) % h, (uv[:, 0] % 1 * l).astype(int) % l]
    lunettes = P[(ton < .2) & (abs(P[:, 0]) > .05)]
    print(len(lunettes), 'points de lunettes, z min', lunettes[:, 2].min().round(3))
    loin = np.sqrt(((P[:, None] - lunettes[None]) ** 2).sum(2).min(1))
    D *= doux(loin, .002, .02)[None, :, None]

    # ——— l'intérieur : un fond qui relie la lèvre du haut à celle du bas
    M = len(ordre)
    hautI = np.array([np.flatnonzero((soude == s) & ((sens >= 0) | (s in (ordre[0], ordre[-1]))))[0] for s in ordre])
    basI = np.array([np.flatnonzero((soude == s) & ((sens < 0) | (s in (ordre[0], ordre[-1]))))[0] for s in ordre])
    K = 9
    ip, idd, ic, iw = [], [], [], []
    amp = np.sqrt(np.clip(1 - ((C[:, 0] - cx) / demi) ** 2, 0, 1))
    clair, sombre = np.array([.52, .13, .16]), np.array([.13, .02, .035])
    for r in range(K):
        v = r / (K - 1)
        prof = np.sin(np.pi * v)
        pt = C.copy()
        pt[:, 1] += (.001 + .045 * prof) * amp
        m = doux(v, 0, 1)
        d = D[:, hautI] * (1 - m) + D[:, basI] * m
        ip.append(pt); idd.append(d); ic.append(np.tile(clair + (sombre - clair) * prof ** .6, (M, 1))); iw.append(att['W'][hautI])
    it = [(r * M + i, r * M + i + 1, (r + 1) * M + i) for r in range(K - 1) for i in range(M - 1)] + [(r * M + i + 1, (r + 1) * M + i + 1, (r + 1) * M + i) for r in range(K - 1) for i in range(M - 1)]

    # ——— la langue : un galet rose posé sur la lèvre du bas, caché dans le museau quand la bouche est fermée
    milieu_ = C[len(C) // 2]
    lp, ln = [], []
    for i in range(11):
        for k in range(20):
            th, ph = np.pi * i / 10, 2 * np.pi * k / 20
            n = np.array([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)])
            creux = -.0025 * np.exp(-(n[0] / .18) ** 2) * max(n[2], 0)
            lp.append(np.array([cx, milieu_[1] + .026, milieu_[2] - .0125]) + n * np.array([.034, .021, .010]) + [0, 0, creux]); ln.append(n)
    lt = [(i * 20 + k, (i + 1) * 20 + k, i * 20 + (k + 1) % 20) for i in range(10) for k in range(20)] + [(i * 20 + (k + 1) % 20, (i + 1) * 20 + k, (i + 1) * 20 + (k + 1) % 20) for i in range(10) for k in range(20)]
    lp = np.array(lp)
    centre = basI[len(basI) // 2]
    ld = np.repeat(D[:, centre][:, None], len(lp), 1)
    ld[0, :, 2] *= .86
    ld[1, :, 0] = -(lp[:, 0] - cx) * .45
    ld[2:, :, 0] = 0
    # tirée : la pointe sort et retombe sur le menton
    avant_ = np.clip(.5 - np.array(ln)[:, 1] / 2, 0, 1)
    tiree = np.stack([-(lp[:, 0] - cx) * .15 * avant_, -.058 * avant_, np.where(avant_ < .55, .019 * doux(avant_, 0, .5), .019 - .062 * np.clip(avant_ - .55, 0, 1) / .45)], 1)
    ld = np.concatenate([ld, tiree[None]])
    front, paupieres = haut_du_visage(A, T, W)

    # ——— écriture
    def b64(x, t):
        return base64.b64encode(np.ascontiguousarray(x).astype(t).tobytes()).decode()

    def q16(x):
        m = float(np.abs(x).max()) or 1.
        return {'max': m, 'b64': b64(np.round(x / m * 32767), '<i2')}

    def geo(p):  # vers les unités du modèle officiel
        p = (p - DECAL) / E
        return np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)

    def vec(d):
        return np.stack([d[..., 0], d[..., 2], -d[..., 1]], -1) / E

    def peau(poids):
        o = np.argsort(-poids, 1)[:, :4]
        v = np.take_along_axis(poids, o, 1)
        return {'os': b64(o, 'u1'), 'poids': b64(np.round(v / v.sum(1, keepdims=True) * 65535), '<u2')}

    def piece(p, d, tri, poids, noms=FORMES, **plus):
        return {'position': q16(geo(p)), 'formes': {n: q16(vec(x)) for n, x in zip(noms, d)}, 'index': b64(np.array(tri), '<u2'), **peau(poids), **plus}

    def peau_officielle(pts):  # la même texture, les mêmes reliefs que le modèle
        no = A['NORMAL'][pts] / np.linalg.norm(A['NORMAL'][pts], axis=1)[:, None]
        ta = A['TANGENT'][pts].copy()
        ta[:, :3] /= np.linalg.norm(ta[:, :3], axis=1)[:, None]
        ta[:, 3] = np.sign(ta[:, 3])
        return {'normal': q16(no), 'tangent': q16(ta), 'uv': q16(A['TEXCOORD_0'][pts])}

    norm = att['NORMAL'] / np.linalg.norm(att['NORMAL'], axis=1)[:, None]
    tan = att['TANGENT'].copy()
    tan[:, :3] /= np.linalg.norm(tan[:, :3], axis=1)[:, None]
    tan[:, 3] = np.sign(tan[:, 3])
    tete = np.tile(att['W'][hautI[M // 2]], (len(lp), 1))
    P_ = tout[front['points']]
    sortie = {
        'source': {'sommets': nb_sommets, 'indices': int(nb_indices)},
        'retirer': np.flatnonzero(zone).tolist() + front['triangles'],
        'visage': piece(P, D, tris, att['W'], normal=q16(norm), tangent=q16(tan), uv=q16(att['TEXCOORD_0'])),
        'interieur': piece(np.concatenate(ip), np.concatenate(idd, 1), it, np.concatenate(iw), couleur=q16(np.concatenate(ic))),
        'langue': piece(lp, ld, lt, tete, [*FORMES, 'langue'], normal=q16(vec(np.array(ln)) * E)),
        'front': piece(P_, front['formes'], front['index'], os_officiels[front['points']], ['hausse', 'fronce', 'peine'], **peau_officielle(front['points'])),
        'paupieres': piece(paupieres['position'], paupieres['formes'], paupieres['index'], paupieres['poids'], ['hautG', 'hautD', 'basG', 'basD'], normal=q16(vec(paupieres['normal']) * E), couleur=q16(paupieres['couleur'])),
    }
    f = RACINE / 'assets/3d/bouche.json'
    f.write_text(json.dumps(sortie, separators=(',', ':')))
    print(f'{f.name} : {f.stat().st_size // 1024} Ko, visage {len(P)} points, {len(tris)} triangles')


if __name__ == '__main__':
    main()
