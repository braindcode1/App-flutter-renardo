"""L'ourlet côtelé du pull, qui couvre dans le dos l'endroit où passait la queue du modèle d'origine : à lancer une fois après
application.py et avatar/accessoires.py. Il est commun aux 28 élèves (ajouté à la fin de assets/3d/eleves/commun.bin) et prend la
couleur du pull choisi, comme les poignets (matière « Tissu »)."""
import glob, json, os, struct, numpy as np
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/3d/eleves/')
TY = {5121: 'u1', 5120: 'i1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; K = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def lire(f): b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
C = bytearray(open(S + 'commun.bin', 'rb').read()); g, suite = lire(S + 'sofia.bin'); debut = len(suite) + os.path.getsize(S + 'pull-0.bin')
assert not g['asset']['extras'].get('ourlet'), 'ourlet déjà posé'
def vue(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = np.dtype(TY[a['componentType']]); k = K[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0) - debut
    assert o >= 0, 'cette donnée doit être dans commun.bin'
    return np.ndarray((a['count'], k), t, C, o, (v.get('byteStride', t.itemsize * k), t.itemsize)), ({5120: 127, 5121: 255, 5122: 32767, 5123: 65535}[a['componentType']] if a.get('normalized') else 1)
q = g['meshes'][0]['primitives'][0]; at = q['attributes']; (VP, fp), (VU, fu), (VJ, _), (VW, fw) = (vue(at[n]) for n in ('POSITION', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'))
P = VP[:, :3] / fp; J = VJ.copy(); W = VW / fw
from PIL import Image; import io
im = np.asarray(Image.open(io.BytesIO(open(S + 'pull-3.bin', 'rb').read())).convert('RGB')).astype(int); h = len(im); U = VU[:, :2] / fu
c = im[(U[:, 1] * h).astype(int).clip(0, h - 1), (U[:, 0] * h).astype(int).clip(0, h - 1)]; pull = c[:, 0] > c[:, 2] + 60
# le contour du bas du pull, sans l'endroit abîmé, en une courbe douce
CX, CZ = .0, .12; th = np.arctan2(P[:, 0] - CX, P[:, 2] - CZ); r = np.hypot(P[:, 0] - CX, P[:, 2] - CZ); F = lambda t: np.stack([np.ones_like(t)] + [f(k * t) for k in (1, 2, 3, 4) for f in (np.sin, np.cos)], 1)
def contour(a, b):
    z = pull & (P[:, 1] > a) & (P[:, 1] < b) & (r < .36); t = np.linspace(-np.pi, np.pi, 73)[:-1]; R = []; X = []
    for x in t:
        d = np.angle(np.exp(1j * (th[z] - x)))
        m = abs(d) < .1
        if m.sum() > 3: X.append(x); R.append(np.percentile(r[z][m], 92))
    X, R = np.array(X), np.array(R); k = np.linalg.solve(F(X).T @ F(X) + .02 * np.diag([0, 0, 0, 1, 1, 4, 4, 9, 9]), F(X).T @ R); print(a, b, z.sum(), len(X), 'rayon', R.min().round(3), R.max().round(3)); return k
Kb, Kh = contour(-.30, -.245), contour(-.25, -.20); na, prof = 288, [(-.338, -.06), (-.35, -.03), (-.352, -.012), (-.345, .002), (-.33, .007), (-.31, .008), (-.285, .008), (-.262, .007), (-.25, .003), (-.243, -.008), (-.241, -.03)]
t = np.arange(na) / na * 2 * np.pi - np.pi; cote = .0045 * np.cos(t * 72); G = []
for y, e in prof: k = np.clip((y + .29) / .06, 0, 1); G.append(np.stack([CX + np.sin(t) * (R := F(t) @ (Kb * (1 - k) + Kh * k) + e + cote * (-.34 < y < -.255)), np.full(na, y), CZ + np.cos(t) * R], 1))
Q = np.concatenate(G); I = np.arange(len(prof) * na).reshape(len(prof), na); a, b = I[:-1], I[1:]; d = lambda x: np.roll(x, -1, 1); X = np.concatenate([np.stack([a, d(a), b], -1).reshape(-1, 3), np.stack([d(a), d(b), b], -1).reshape(-1, 3)])
f = np.cross(Q[X[:, 1]] - Q[X[:, 0]], Q[X[:, 2]] - Q[X[:, 0]]); N = np.zeros_like(Q); [np.add.at(N, X[:, i], f) for i in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None]
s = np.sign((N[na * 4:na * 5] * np.stack([np.sin(t), 0 * t, np.cos(t)], 1)).sum()); X = X if s > 0 else X[:, ::-1]; N *= s
# les os : ceux du pull juste à côté
B = np.where(pull & (abs(P[:, 1] + .27) < .07) & (r < .36))[0]; pr = np.array([B[np.argmin(((P[B] - x) ** 2).sum(1))] for x in Q]); Jo, We = J[pr].astype('u1'), np.round(W[pr] * 65535).astype('<u2')
dense = np.zeros((len(Q), 256)); [np.add.at(dense, (np.arange(len(Q)), Jo[:, i]), W[pr][:, i]) for i in range(4)]; D = dense.reshape(len(prof), na, 256).mean(0)
for _ in range(20): D = (np.roll(D, 1, 0) + D + np.roll(D, -1, 0)) / 3
o = np.argsort(-D, 1)[:, :4]; w = np.take_along_axis(D, o, 1); w /= w.sum(1)[:, None]; Jo = np.tile(o, (len(prof), 1)).astype('u1'); We = np.tile(np.round(w * 65535), (len(prof), 1)).astype('<u2')
# les points sombres près de la couture reprennent la couleur du pull
z = (P[:, 2] < .02) & (abs(P[:, 0]) < .25) & (P[:, 1] > -.27) & (P[:, 1] < -.1); mal = z & ~pull; bon = VU[np.where(z & pull & (P[:, 1] > -.2))[0][0]].copy(); VU[mal] = bon; print('sommets repeints', mal.sum())
while len(C) % 4: C.append(0)
base = len(C); parts = []
def ajout(x): o = len(C); C.extend(x.tobytes()); C.extend(b'\0' * (-len(C) % 4)); parts.append((o - base, x.nbytes))
for x in (Q.astype('<f4'), N.astype('<f4'), Jo, We, X.astype('<u2')): ajout(x)
for chemin in sorted(glob.glob(S + '*.bin')):
    nom = os.path.basename(chemin)[:-4]
    if nom in ('commun', 'accessoires') or nom.startswith('pull-'): continue
    g, suite = lire(chemin); o = len(suite) + os.path.getsize(S + 'pull-0.bin') + base; v, k = len(g['bufferViews']), len(g['accessors']); assert g['buffers'][0]['byteLength'] <= o, nom
    g['bufferViews'] += [{'buffer': 0, 'byteOffset': o + x, 'byteLength': l, 'target': 34963 if i == 4 else 34962} for i, (x, l) in enumerate(parts)]
    n = len(Q); g['accessors'] += [{'bufferView': v, 'componentType': 5126, 'count': n, 'type': 'VEC3', 'min': Q.min(0).tolist(), 'max': Q.max(0).tolist()}, {'bufferView': v + 1, 'componentType': 5126, 'count': n, 'type': 'VEC3'}, {'bufferView': v + 2, 'componentType': 5121, 'count': n, 'type': 'VEC4'}, {'bufferView': v + 3, 'componentType': 5123, 'normalized': True, 'count': n, 'type': 'VEC4'}, {'bufferView': v + 4, 'componentType': 5123, 'count': X.size, 'type': 'SCALAR'}]
    p = {'attributes': dict(POSITION=k, NORMAL=k + 1, JOINTS_0=k + 2, WEIGHTS_0=k + 3), 'indices': k + 4, 'material': next(i for i, m in enumerate(g['materials']) if m['name'] == 'Tissu')}
    if g['meshes'][0]['primitives'][0].get('targets'): raise SystemExit('formes sur le corps')
    g['meshes'][0]['primitives'].append(p); g['buffers'][0]['byteLength'] = o + len(C) - base; g['asset'].setdefault('extras', {})['ourlet'] = 1
    j = json.dumps(g, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4); L = g['buffers'][0]['byteLength']; assert L % 4 == 0
    open(chemin, 'wb').write(b'glTF' + struct.pack('<III', 2, 28 + len(j) + L, len(j)) + b'JSON' + j + struct.pack('<I', L) + b'BIN\0' + suite)
open(S + 'commun.bin', 'wb').write(C); print('ourlet', len(X), 'triangles')
