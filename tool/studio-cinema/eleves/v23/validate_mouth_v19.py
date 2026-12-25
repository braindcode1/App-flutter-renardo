"""Quantify the contact geometry and preserve open endpoints across versions."""
import sys
from pathlib import Path
import numpy as np
from sculpt_groom_integrated_cinema_v17_family import GLB,author

def primitives(x):return next(m for m in x.g['meshes'] if m['name']=='Bouche')['primitives']
def test(before,after):
 a,b=GLB(before),GLB(after)
 for p,q in zip(primitives(a),primitives(b)):
  name=a.g['materials'][p['material']]['name'];x=a.arr(p['attributes']['POSITION']);y=b.arr(q['attributes']['POSITION']);d=np.array([a.arr(t['POSITION']) for t in p['targets']]);e=np.array([b.arr(t['POSITION']) for t in q['targets']]);
  # Full ouverte/ronde/large/rire are exactly same within float32 precision.
  err=np.max(abs(x[None]+d[:4]-y[None]-e[:4]));assert err<2e-7,(before,name,err)
  if name!='Levres':continue
  v=author(y);ds=np.array([author(y+t)-v for t in e]);maxgap=[]
  for clip in b.g['animations']:
   if not clip['name'].lower().startswith('idle'):continue
   for c in clip['channels']:
    if c['target']['path']!='weights' or b.g['nodes'][c['target']['node']]['name']!='Bouche':continue
    w=b.arr(clip['samplers'][c['sampler']]['output']).reshape(-1,6);z=v[None]+np.einsum('wt,tvd->wvd',w,ds)
    gap=z[:,:28,2]-z[:,140:168,2];maxgap.append(max(0,gap[:,3:25].max())*1000)
  print(Path(after).stem,'idle_max_gap_mm',round(max(maxgap,default=0),3),'opens_error_m',float(err),flush=True)
if __name__=='__main__':
 for f in sorted(Path(sys.argv[2]).glob('*.glb')):test(Path(sys.argv[1])/f.name,f)
