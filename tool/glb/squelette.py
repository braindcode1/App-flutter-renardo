"""Squelette commun, pris sur un professeur : noms, parents, orientation des os, et ses 18 gestes capturés."""
import json, os, struct, numpy as np
from corps import norme
class Lire:
    CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
    def __init__(s, p):
        b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; s.j = json.loads(b[20:20+n]); s.b = b[28+n:]; m = s.j['buffers'][0]['byteLength']-len(s.b)
        if m > 0: s.b += open(os.path.join(os.path.dirname(p), 'gestes.bin'), 'rb').read()   # gestes communs, à la suite
    def acc(s, i):
        a = s.j['accessors'][i]; v = s.j['bufferViews'][a['bufferView']]; d = s.CT[a['componentType']]; c = s.NC[a['type']]; x = np.frombuffer(s.b, d, a['count']*c, v.get('byteOffset', 0)+a.get('byteOffset', 0)).reshape(-1, c)
        return (np.maximum(x/np.iinfo(d).max, -1) if a.get('normalized') else x).astype(float)
SANS = ('headfront',)
def lire(chemin):
    g = Lire(chemin); j = g.j; sk = j['skins'][0]; ib = g.acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); nom = lambda i: j['nodes'][i]['name'].replace('mixamorig:', '')
    par = {nom(c): nom(i) for i, n in enumerate(j['nodes']) for c in n.get('children', []) if 'name' in n}; R = {}
    noms = [nom(n) for n in sk['joints'] if nom(n) not in SANS and 'Pinky' not in nom(n)]
    for k, n in enumerate(sk['joints']): U, _, Vt = np.linalg.svd(np.linalg.inv(ib[k])[:3, :3]); R[nom(n)] = U@Vt
    clips = []; hr = np.array(j['nodes'][[i for i, n in enumerate(j['nodes']) if n.get('name') == 'mixamorig:Hips'][0]]['translation'])
    for a in j['animations']:
        o = {}; h = None
        for c in a['channels']:
            n = nom(c['target']['node']); s = a['samplers'][c['sampler']]; t = g.acc(s['input'])[:, 0]
            if c['target']['path'] == 'rotation' and n in noms: o[n] = (t, g.acc(s['output']))
            elif n == 'Hips' and c['target']['path'] == 'translation': h = (t, g.acc(s['output'])-hr)
        clips.append((a['name'], max(t[-1] for t, _ in o.values()), o, h))
    return dict(noms=noms, parent={n: par.get(n) for n in noms}, R=R, clips=clips, hr=hr)
