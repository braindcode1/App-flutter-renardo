"""Allège un GLB exporté par Blender sans toucher aux positions ni aux animations (KHR_mesh_quantization, que le
GLTFLoader de three.js lit sans décodeur) :
  - NORMAL  : flottants → octets signés normalisés (4 octets par sommet au lieu de 12) ;
  - COLOR_0 : entiers 16 bits → octets normalisés, RGB (l'occlusion est grise ; 4 octets au lieu de 8) ;
  - TEXCOORD_0 retiré quand le fichier n'a aucune texture (inutile au rendu) ;
  - POSITION : flottants → entiers 16 bits normalisés pour les maillages posés sur un nœud immobile, sans enfant ni
    nom réservé ; le décalage et l'échelle passent dans la translation/échelle du nœud (forme identique à 1/32767 près).
Usage : python quantifier.py <entree.glb> [sortie.glb]"""
import json, struct, sys
import numpy as np

NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
DT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}


def lire(f):
    b = open(f, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    o = 20 + n
    ln = struct.unpack('<I', b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + ln]


def tableau(j, binc, i):
    a = j['accessors'][i]
    bv = j['bufferViews'][a['bufferView']]
    nc = NC[a['type']]; dt = np.dtype(DT[a['componentType']])
    o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    st = bv.get('byteStride', nc * dt.itemsize)
    return np.ndarray((a['count'], nc), dtype=dt, buffer=binc, offset=o, strides=(st, dt.itemsize)).copy()


def tourner(q, v):
    x, y, z, w = q
    u = np.array([x, y, z]); v = np.asarray(v, float)
    return v + 2 * np.cross(u, np.cross(u, v) + w * v)


def quantifier_positions(j, binc, nouveaux, proteges):
    nodes = j.get('nodes', [])
    animes = {c['target']['node'] for a in j.get('animations', []) for c in a['channels']}
    users = {}
    for k, n in enumerate(nodes):
        if 'mesh' in n:
            users.setdefault(n['mesh'], []).append(k)
    fait = 0
    for mi, ks in users.items():
        ok = all(k not in animes and not nodes[k].get('children') and 'matrix' not in nodes[k]
                 and nodes[k].get('name') not in proteges for k in ks)
        prims = j['meshes'][mi]['primitives']
        if not ok or any(p.get('targets') for p in prims):
            continue
        accs = [p['attributes']['POSITION'] for p in prims]
        if len(set(accs)) != len(accs) or any(j['accessors'][i]['componentType'] != 5126 for i in accs):
            continue
        vs = [tableau(j, binc, i).astype(np.float64) for i in accs]
        allv = np.concatenate(vs)
        mn, mx = allv.min(0), allv.max(0)
        c = (mn + mx) / 2
        he = (mx - mn) / 2
        he = np.maximum(he, max(he.max(), 1e-6) * 1e-3)
        for i, v in zip(accs, vs):
            q = np.clip(np.round((v - c) / he * 32767), -32767, 32767).astype(np.int16)
            q4 = np.zeros((len(q), 4), np.int16); q4[:, :3] = q
            nouveaux[i] = (q4.tobytes(), 8, 5122, 'VEC3', True, (q.min(0).tolist(), q.max(0).tolist()))
        for k in ks:
            n = nodes[k]
            t = np.array(n.get('translation', [0, 0, 0]), float); r = n.get('rotation', [0, 0, 0, 1])
            s = np.array(n.get('scale', [1, 1, 1]), float)
            n['translation'] = (t + tourner(r, s * c)).tolist()
            n['scale'] = (s * he).tolist()
        fait += 1
    return fait


def quantifier(src, dst=None, proteges=('Siege', 'Affiche')):
    j, binc = lire(src)
    dst = dst or src
    sans_texture = not j.get('textures')
    nouveaux = {}   # accessor -> (octets, stride, componentType, type, normalized)
    retirer_uv = set()
    for m in j.get('meshes', []):
        for p in m['primitives']:
            at = p['attributes']
            if 'NORMAL' in at and j['accessors'][at['NORMAL']]['componentType'] == 5126:
                i = at['NORMAL']
                if i not in nouveaux:
                    v = tableau(j, binc, i).astype(np.float64)
                    n = np.linalg.norm(v, axis=1, keepdims=True); n[n == 0] = 1
                    q = np.clip(np.round(v / n * 127), -127, 127).astype(np.int8)
                    q4 = np.zeros((len(q), 4), np.int8); q4[:, :3] = q
                    nouveaux[i] = (q4.tobytes(), 4, 5120, 'VEC3', True, None)
            if 'COLOR_0' in at:
                i = at['COLOR_0']; a = j['accessors'][i]
                if i not in nouveaux and a['componentType'] in (5123, 5126):
                    v = tableau(j, binc, i).astype(np.float64)
                    if a['componentType'] == 5123:
                        v = v / 65535.0
                    q = np.clip(np.round(v[:, :3] * 255), 0, 255).astype(np.uint8)
                    q4 = np.zeros((len(q), 4), np.uint8); q4[:, :3] = q
                    nouveaux[i] = (q4.tobytes(), 4, 5121, 'VEC3', True, None)
            if sans_texture:
                for k in [k for k in at if k.startswith('TEXCOORD_')]:
                    retirer_uv.add(at.pop(k))
    nb_pos = quantifier_positions(j, binc, nouveaux, set(proteges))
    # reconstruction du tampon binaire : une vue par accesseur utilisé (et par image)
    utilises = set()
    for m in j.get('meshes', []):
        for p in m['primitives']:
            utilises.update(p['attributes'].values())
            if 'indices' in p:
                utilises.add(p['indices'])
            for t in p.get('targets', []):
                utilises.update(t.values())
    for a in j.get('animations', []):
        for s in a['samplers']:
            utilises.update((s['input'], s['output']))
    for s in j.get('skins', []):
        if 'inverseBindMatrices' in s:
            utilises.add(s['inverseBindMatrices'])
    cibles_vues = {}
    for m in j.get('meshes', []):
        for p in m['primitives']:
            for i in p['attributes'].values():
                cibles_vues[i] = 34962
            if 'indices' in p:
                cibles_vues[p['indices']] = 34963
    sortie = bytearray(); vues = []; nouveaux_acc = []; remap = {}

    def ajouter(octets, stride=None, cible=None):
        while len(sortie) % 4:
            sortie.append(0)
        bv = {'buffer': 0, 'byteOffset': len(sortie), 'byteLength': len(octets)}
        if stride:
            bv['byteStride'] = stride
        if cible:
            bv['target'] = cible
        sortie.extend(octets); vues.append(bv)
        return len(vues) - 1

    for i, a in enumerate(j['accessors']):
        if i not in utilises:
            continue
        a = dict(a)
        if i in nouveaux:
            octets, stride, ct, ty, norm, mm = nouveaux[i]
            a['componentType'] = ct; a['type'] = ty; a['normalized'] = norm
            a.pop('min', None); a.pop('max', None); a.pop('byteOffset', None)
            if mm:
                a['min'], a['max'] = mm
            a['bufferView'] = ajouter(octets, stride, cibles_vues.get(i))
        else:
            v = tableau(j, binc, i)
            a.pop('byteOffset', None)
            nc = NC[a['type']]; isz = v.dtype.itemsize
            stride = None
            if cibles_vues.get(i) == 34962 and (nc * isz) % 4:
                pad = np.zeros((len(v), ((nc * isz + 3) // 4 * 4) // isz), v.dtype); pad[:, :nc] = v; v = pad
                stride = pad.shape[1] * isz
            a['bufferView'] = ajouter(v.tobytes(), stride, cibles_vues.get(i))
        remap[i] = len(nouveaux_acc); nouveaux_acc.append(a)
    for img in j.get('images', []):
        if 'bufferView' in img:
            bv = j['bufferViews'][img['bufferView']]
            o = bv.get('byteOffset', 0)
            img['bufferView'] = ajouter(binc[o:o + bv['byteLength']])
    for m in j.get('meshes', []):
        for p in m['primitives']:
            p['attributes'] = {k: remap[v] for k, v in p['attributes'].items()}
            if 'indices' in p:
                p['indices'] = remap[p['indices']]
            if 'targets' in p:
                p['targets'] = [{k: remap[v] for k, v in t.items()} for t in p['targets']]
    for a in j.get('animations', []):
        for s in a['samplers']:
            s['input'] = remap[s['input']]; s['output'] = remap[s['output']]
    for s in j.get('skins', []):
        if 'inverseBindMatrices' in s:
            s['inverseBindMatrices'] = remap[s['inverseBindMatrices']]
    j['accessors'] = nouveaux_acc
    j['bufferViews'] = vues
    while len(sortie) % 4:
        sortie.append(0)
    j['buffers'] = [{'byteLength': len(sortie)}]
    if any(v[2] in (5120, 5122) for v in nouveaux.values()):
        for k in ('extensionsUsed', 'extensionsRequired'):
            l = j.setdefault(k, [])
            if 'KHR_mesh_quantization' not in l:
                l.append('KHR_mesh_quantization')
    js = json.dumps(j, separators=(',', ':')).encode('utf-8')
    js += b' ' * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(sortie)
    with open(dst, 'wb') as fh:
        fh.write(struct.pack('<III', 0x46546C67, 2, total))
        fh.write(struct.pack('<II', len(js), 0x4E4F534A)); fh.write(js)
        fh.write(struct.pack('<II', len(sortie), 0x004E4942)); fh.write(bytes(sortie))
    return {'normales': sum(1 for v in nouveaux.values() if v[2] == 5120), 'couleurs': sum(1 for v in nouveaux.values() if v[2] == 5121),
            'uv_retires': len(retirer_uv), 'positions': nb_pos}


if __name__ == '__main__':
    print(quantifier(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None))
