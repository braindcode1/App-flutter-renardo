"""Repère les deux composants des sourcils dans les maillages existants, sans les remodéliser.
Génère les tables partagées Dart/Python qui conservent les vertex indices après simplification.
"""
import json,struct
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
R=Path(__file__).resolve().parents[2];D=R/'assets/3d/eleves'
masks={}
for f in sorted(D.glob('*.bin')):
    if not f.stem.isalpha() or f.stem in ('commun','accessoires','regards'):continue
    b=f.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);raw=b[28+n:]
    def read(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'VEC3':3,'SCALAR':1,'VEC4':4}[a['type']]; t={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
        return np.ndarray((a['count'],k),t,raw,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride',np.dtype(t).itemsize*k),np.dtype(t).itemsize)).copy()
    p=next(p for m in g['meshes'] for p in m['primitives'] if g['materials'][p['material']]['name']=='Cheveux')
    P=read(p['attributes']['POSITION']);T=read(p['indices']).reshape(-1,3)
    edges=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);N,L=connected_components(coo_matrix((np.ones(len(edges)),(edges[:,0],edges[:,1])),shape=(len(P),len(P))),directed=False)
    candidates=[]
    for i in range(N):
        idx=np.where(L==i)[0];Q=P[idx]; c=Q.mean(0);w=np.ptp(Q,axis=0)
        if len(Q)>8 and .035<abs(c[0])<.20 and .61<c[1]<.73 and c[2]>.25 and w[0]>.09 and w[1]<.075:
            candidates.append((c[0],idx.tolist()))
    candidates.sort()
    assert len(candidates)==2,(f.stem,[(x,len(i)) for x,i in candidates])
    masks[f.stem]=[x[1] for x in candidates]
assert len(masks)==28
(R/'tool/serie/sourcils.json').write_text(json.dumps(masks,separators=(',',':'))+'\n')
(R/'lib/data/sourcils_indices.dart').write_text('// Généré par tool/avatar/sourcils.py, indices des deux composants des sourcils.\nconst sourcilsIndices = <String, List<List<int>>>{\n'+''.join(f"  '{i}': {a},\n" for i,a in masks.items())+'};\n')
print(len(masks),'élèves, indices sourcils validés')
