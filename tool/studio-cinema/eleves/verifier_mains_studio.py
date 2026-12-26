"""Verification of the real, non-destructive hand material/sculpt pass.

Usage: python verifier_mains_studio.py BEFORE_DIRECTORY AFTER_DIRECTORY
All original animation and rig JSON, original binary prefix, immutable skin
weights/indices and the real per-nail geometry are checked. No renderer mock.
"""
import argparse,json
from pathlib import Path
import numpy as np
from mains_studio import read_glb, array, DT, NC

def decode(g,b,i):
    a=g['accessors'][i];dt=np.dtype(DT[a['componentType']]);k=NC[a['type']]
    if 'bufferView' in a:
        v=g['bufferViews'][a['bufferView']]
        out=np.ndarray((a['count'],k),dt,b,v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',k*dt.itemsize),dt.itemsize)).copy()
    else:out=np.zeros((a['count'],k),dtype=dt)
    if 'sparse' in a:
        s=a['sparse'];vi=g['bufferViews'][s['indices']['bufferView']];vv=g['bufferViews'][s['values']['bufferView']]
        idx=np.frombuffer(b,dtype=DT[s['indices']['componentType']],count=s['count'],offset=vi.get('byteOffset',0)+s['indices'].get('byteOffset',0))
        data=np.frombuffer(b,dtype=dt,count=s['count']*k,offset=vv.get('byteOffset',0)+s['values'].get('byteOffset',0)).reshape(-1,k)
        out[idx]=data
    return out

def verify(src,dst):
    a,old=read_glb(src);b,new=read_glb(dst)
    for k in ('animations','skins','nodes','scenes'):
        assert a[k]==b[k],(dst,k)
    assert new[:len(old)]==old,(dst,'original BIN')
    assert a['accessors']==b['accessors'][:len(a['accessors'])]
    assert len(a['meshes'])==len(b['meshes'])
    skin=next(i for i,m in enumerate(a['materials']) if m['name']=='MainCinqDoigts')
    nails=next(i for i,m in enumerate(b['materials']) if m['name']=='OnglesNaturelsStudio')
    skipped=0;maxdelta=0;alltri=0;face_min=1.
    for am,bm in zip(a['meshes'],b['meshes']):
        assert am.get('extras')==bm.get('extras') and am.get('weights')==bm.get('weights')
        bp=iter(bm['primitives'])
        for p in am['primitives']:
            q=next(bp)
            if p['material']!=skin:
                assert p==q,(dst,am['name'],'primitive étrangère modifiée')
                continue
            r=next(bp);skipped+=1
            assert q['material']==skin and r['material']==nails
            # The skin uses exactly the old streams. The nail submesh may
            # override POSITION and NORMAL; every other attribute is unchanged.
            assert p['attributes']==q['attributes']
            for name in p['attributes']:
                if name not in ('POSITION','NORMAL'):assert p['attributes'][name]==r['attributes'][name]
            uv=array(a,old,p['attributes']['TEXCOORD_0'])
            tri=decode(a,old,p['indices']).reshape(-1,3)
            mask=(uv[tri,0]>.80).all(1)
            assert np.array_equal(decode(b,new,q['indices']).reshape(-1,3),tri[~mask])
            assert np.array_equal(decode(b,new,r['indices']).reshape(-1,3),tri[mask])
            A=decode(a,old,p['attributes']['POSITION']);B=decode(b,new,r['attributes']['POSITION'])
            assert A.shape==B.shape
            affected=np.unique(tri[mask]);rest=np.setdiff1d(np.arange(len(A)),affected)
            assert np.array_equal(A[rest],B[rest])
            d=np.linalg.norm(A[affected]-B[affected],axis=1);maxdelta=max(maxdelta,float(d.max()))
            assert d.max()<=.0031
            norma=decode(a,old,p['attributes']['NORMAL']);normb=decode(b,new,r['attributes']['NORMAL'])
            assert np.array_equal(norma[rest],normb[rest])
            assert np.max(abs(np.linalg.norm(normb[affected],axis=1)-1))<2e-6
            ta=tri[mask];na=np.cross(A[ta[:,1]]-A[ta[:,0]],A[ta[:,2]]-A[ta[:,0]]);nb=np.cross(B[ta[:,1]]-B[ta[:,0]],B[ta[:,2]]-B[ta[:,0]])
            area=np.linalg.norm(na,axis=1)*np.linalg.norm(nb,axis=1);dot=(na*nb).sum(1)/np.maximum(area,1e-20)
            # Nails are curved little plates, no triangle inversion.
            assert np.all(area>1e-13) and dot.min()>0.05,(dst,dot.min())
            face_min=min(face_min,float(dot.min()));alltri+=len(tri)
        assert next(bp,None) is None
    assert skipped==2
    return {'eleve':dst.stem,'clips':len(a['animations']),'mains':skipped,'triangles':alltri,'deplacement_max_mm':round(maxdelta*1000,3),'cos_normale_min':round(face_min,4),'octets_ajoutes':dst.stat().st_size-src.stat().st_size}

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('avant',type=Path);p.add_argument('apres',type=Path);a=p.parse_args()
    for path in sorted(a.apres.glob('*.glb')):
        print(json.dumps(verify(a.avant/path.name,path),ensure_ascii=False),flush=True)
if __name__=='__main__':main()
