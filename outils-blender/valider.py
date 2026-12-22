"""Contrôle de structure des GLB produits (bornes des tampons, alignements, indices, types permis par glTF 2.0 +
KHR_mesh_quantization). Usage : python valider.py <dossier>"""
import os, sys
import numpy as np
from quantifier import lire, tableau, NC, DT

PERMIS = {  # attribut -> {(componentType, normalized)}
    'POSITION': {(5126, False), (5122, True), (5122, False), (5120, True), (5120, False)},
    'NORMAL': {(5126, False), (5122, True), (5120, True)},
    'COLOR_0': {(5126, False), (5121, True), (5123, True)},
    'TEXCOORD_0': {(5126, False), (5121, True), (5123, True), (5120, True), (5122, True), (5121, False), (5123, False)},
}


def valider(f):
    j, binc = lire(f)
    pb = []
    for k, bv in enumerate(j['bufferViews']):
        if bv.get('byteOffset', 0) + bv['byteLength'] > len(binc):
            pb.append('vue %d hors tampon' % k)
        if bv.get('byteStride', 4) % 4:
            pb.append('vue %d stride non multiple de 4' % k)
    for k, a in enumerate(j['accessors']):
        bv = j['bufferViews'][a['bufferView']]
        isz = np.dtype(DT[a['componentType']]).itemsize
        o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        st = bv.get('byteStride', NC[a['type']] * isz)
        if o % isz:
            pb.append('accesseur %d mal aligné' % k)
        if a['count'] and a.get('byteOffset', 0) + st * (a['count'] - 1) + NC[a['type']] * isz > bv['byteLength']:
            pb.append('accesseur %d dépasse sa vue' % k)
    exts = set(j.get('extensionsUsed', []))
    for m in j['meshes']:
        for p in m['primitives']:
            n = j['accessors'][p['attributes']['POSITION']]['count']
            for att, i in p['attributes'].items():
                a = j['accessors'][i]
                if a['count'] != n:
                    pb.append('%s : nombre de sommets différent' % att)
                cle = (a['componentType'], a.get('normalized', False))
                if att in PERMIS and cle not in PERMIS[att]:
                    pb.append('%s : type %s non permis' % (att, cle))
                if att in ('POSITION', 'NORMAL') and a['componentType'] != 5126 and 'KHR_mesh_quantization' not in exts:
                    pb.append('KHR_mesh_quantization manquant')
                if att == 'POSITION' and ('min' not in a or 'max' not in a):
                    pb.append('POSITION sans min/max')
            if 'indices' in p:
                idx = tableau(j, binc, p['indices'])
                if idx.size and idx.max() >= n:
                    pb.append('indice hors limites')
            pos = tableau(j, binc, p['attributes']['POSITION'])
            if not np.isfinite(pos.astype(float)).all():
                pb.append('position non finie')
    for nd in j['nodes']:
        for key in ('translation', 'rotation', 'scale'):
            if key in nd and not all(np.isfinite(nd[key])):
                pb.append('nœud %s : %s non fini' % (nd.get('name'), key))
        if 'scale' in nd and 'mesh' in nd and min(abs(x) for x in nd['scale']) == 0:
            pb.append('nœud %s : échelle nulle' % nd.get('name'))
    return pb


if __name__ == '__main__':
    racine = sys.argv[1]; mauvais = 0; n = 0
    for d in sorted(os.listdir(racine)):
        if not os.path.isdir(os.path.join(racine, d)) or d.startswith('_'):
            continue
        for f in sorted(os.listdir(os.path.join(racine, d))):
            if f.endswith('.glb'):
                n += 1
                pb = valider(os.path.join(racine, d, f))
                if pb:
                    mauvais += 1; print(d + '/' + f, sorted(set(pb)))
    print(n, 'fichiers,', mauvais, 'avec problème')
