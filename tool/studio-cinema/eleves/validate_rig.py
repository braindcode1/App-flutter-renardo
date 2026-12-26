"""Rig and animation preservation test for the non-destructive portrait pass."""
import sys
from pathlib import Path
import numpy as np
from sculpt_groom_integrated_cinema import GLB
OLD,NEW=map(Path,sys.argv[1:3])
for file in sorted(NEW.glob('*.glb')):
 oldfile=OLD/file.name
 if not oldfile.exists():continue
 a,b=GLB(oldfile),GLB(file)
 assert a.bin==b.bin[:len(a.bin)],('original BIN prefix changed',file.name)
 assert len(b.g['animations'])==150
 for k in ('animations','skins','nodes'):assert a.g[k]==b.g[k],(k,file.name)
 for am,bm in zip(a.g['meshes'],b.g['meshes']):
  assert am.get('extras')==bm.get('extras')
  for p,q in zip(am['primitives'],bm['primitives']):
   n=b.g['accessors'][q['attributes']['POSITION']]['count']
   assert all(b.g['accessors'][i]['count']==n for i in q['attributes'].values())
   assert b.arr(q['indices']).max()<n
   assert all(b.g['accessors'][i]['count']==n for t in q.get('targets',[]) for i in t.values())
   if 'WEIGHTS_0' in q['attributes']:
    w=b.arr(q['attributes']['WEIGHTS_0']).astype(float)
    expected={5121:255,5123:65535,5126:1}[b.g['accessors'][q['attributes']['WEIGHTS_0']]['componentType']]
    oldw=a.arr(p['attributes']['WEIGHTS_0']);assert np.array_equal(w[:len(oldw)],oldw)
    assert np.max(abs(w.sum(axis=1)-expected))<1e-4
 oldhair=a.g['meshes'][1]['primitives'][1];newhair=b.g['meshes'][1]['primitives'][1]
 n0=a.g['accessors'][oldhair['attributes']['POSITION']]['count']
 for ti in (0,1):
  old=a.arr(oldhair['targets'][ti]['POSITION']);new=b.arr(newhair['targets'][ti]['POSITION'])
  assert np.array_equal(np.flatnonzero(np.any(old!=0,axis=1)),np.flatnonzero(np.any(new[:n0]!=0,axis=1))),('eyebrow indices',file.name)
  assert not np.any(new[n0:])
 oldlid=a.g['meshes'][2]['primitives'][0];newlid=b.g['meshes'][2]['primitives'][0]
 nl=a.g['accessors'][oldlid['attributes']['POSITION']]['count'];nn=b.g['accessors'][newlid['attributes']['POSITION']]['count']
 if nn>nl:
  full,left,right=[b.arr(t['POSITION'])[nl:] for t in newlid['targets']]
  lm=np.any(left!=0,axis=1);rm=np.any(right!=0,axis=1);fm=np.any(full!=0,axis=1)
  assert lm.any() and rm.any() and not np.any(lm&rm)
  assert np.array_equal(lm|rm,fm)
  assert np.allclose(full,left+right,atol=2e-6)
 print(file.name,'150 clips exactly unchanged; bind rig, morph names, eyebrow vertex IDs, weights, index ranges, eyelid wink isolation: OK')
