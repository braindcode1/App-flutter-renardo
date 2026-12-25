"""Validate the new studio eyebrow primitive separately; do not weaken the
old strict rig validation (whose original hair primitive remains unchanged).
"""
import sys
from pathlib import Path
import numpy as np
from sculpt_groom_integrated_cinema_v17_family import GLB
for f in sorted(Path(sys.argv[2]).glob('*.glb')):
 a=GLB(Path(sys.argv[1])/f.name);b=GLB(f);m=lambda x:next(m for m in x.g['meshes'] if m['name']=='Tete');am,bm=m(a),m(b);assert len(bm['primitives'])==len(am['primitives'])+1
 for p,q in zip(am['primitives'],bm['primitives']):
  assert p['attributes']==q['attributes'] and p.get('targets')==q.get('targets')
  if not np.array_equal(a.arr(p['indices']),b.arr(q['indices'])):
   assert a.g['materials'][p['material']]['name']=='Cheveux'
   old=a.arr(p['indices']).reshape(-1,3);new=b.arr(q['indices']).reshape(-1,3);support=np.any(a.arr(p['targets'][0]['POSITION'])!=0,axis=1)|np.any(a.arr(p['targets'][1]['POSITION'])!=0,axis=1)
   assert np.array_equal(new,old[~np.all(support[old],axis=1)])
 p=bm['primitives'][-1];assert b.g['materials'][p['material']]['name']=='Sourcils detail V23';n=b.g['accessors'][p['attributes']['POSITION']]['count'];assert n==4766
 assert all(b.g['accessors'][i]['count']==n for i in p['attributes'].values())
 assert b.arr(p['indices']).max()<n
 w=b.arr(p['attributes']['WEIGHTS_0']);j=b.arr(p['attributes']['JOINTS_0']);head=next(i for i,k in enumerate(b.g['skins'][0]['joints']) if b.g['nodes'][k]['name']=='mixamorig:Head');assert np.all(w[:,0]==255)&np.all(j[:,0]==head)&np.all(w[:,1:]==0)
 assert len(p['targets'])==6
 for k,t in enumerate(p['targets']):
  d=b.arr(t['POSITION']);assert len(d)==n
  assert (np.any(d!=0) if k<2 else not np.any(d!=0))
 print(f.name,'new brow primitive',n,'vertices; original eyebrow primitive support/IDs/weights intact; original triangles replaced only on brow; both brow expressions, no gaze contamination',flush=True)
