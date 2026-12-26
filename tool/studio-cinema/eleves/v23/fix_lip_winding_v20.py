"""Repair the inherited upper-lip back-face winding.
The upper lip and lower lip are separate 5x28 grids. Source triangles use
one winding for both grids even though one grows upward and one downward.
Reversing the upper grid fixes actual shading, without touching morphs or
vertex order. Texture/geometry originals remain append-only.
"""
import sys
from pathlib import Path
import numpy as np
from sculpt_groom_integrated_cinema_v17_family import GLB,normalize

def fix(inp,out):
 a=GLB(inp);g=a.g;m=next(m for m in g['meshes'] if m['name']=='Bouche');pr=next(p for p in m['primitives'] if g['materials'][p['material']]['name']=='Levres');attrs=pr['attributes'];v=a.arr(attrs['POSITION']);n=a.arr(attrs['NORMAL']).astype(float)/127.;idx=pr['indices'];tri=a.arr(idx).reshape(-1,3)
 def dots(t):return np.sum(normalize(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]))*n[t].mean(axis=1),axis=1)
 upper=np.all(tri<140,axis=1);lower=np.all(tri>=140,axis=1);assert upper.sum()==lower.sum()==216
 before=dots(tri);flip=np.zeros(len(tri),bool)
 # A future source may already have corrected the winding. Do not double-flip.
 if np.median(before[upper])<0:flip|=upper
 if np.median(before[lower])<0:flip|=lower
 tri[flip]=tri[flip,::-1];after=dots(tri);assert np.median(after[upper])>0 and np.median(after[lower])>0
 if np.any(flip):pr['indices']=a.acc(tri.reshape(-1,1),g['accessors'][idx],index=True)
 a.save(out)
 print(Path(out).stem,'triangles fixed',flip.sum(),'median upper',round(float(np.median(before[upper])),3),'->',round(float(np.median(after[upper])),3),'negative all',int(sum(before<0)),'->',int(sum(after<0)),flush=True)
if __name__=='__main__':
 for f in sorted(Path(sys.argv[1]).glob('*.glb')):fix(f,Path(sys.argv[2])/f.name)
