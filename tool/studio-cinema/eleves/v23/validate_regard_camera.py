"""Validate opt-in 151-clip variant: source 150 clips and BIN prefix exact,
original geometry, skins, nodes, meshes unchanged; only new clip's head,
gaze/lid tracks differ from Idle_11; other body and mouth tracks copied."""
import sys
from pathlib import Path
import numpy as np
from sculpt_groom_integrated_cinema_v17_family import GLB
A,B=map(GLB,sys.argv[1:3]);a,b=A.g,B.g;assert len(a['animations'])==150 and len(b['animations'])==151 and a['animations']==b['animations'][:150];assert A.bin==B.bin[:len(A.bin)];
for k in ('nodes','skins','meshes','materials','images','textures'):assert a[k]==b[k],k
idle=next(x for x in a['animations'] if x['name']=='Idle_11');new=b['animations'][-1];assert new['name']=='Regard_Camera';assert len(idle['channels'])==len(new['channels'])
changed=[]
for c,d in zip(idle['channels'],new['channels']):
 assert c['target']==d['target'];t=c['target'];name=a['nodes'][t['node']]['name'];before=idle['samplers'][c['sampler']];after=new['samplers'][d['sampler']];assert before['input']==after['input'] and before.get('interpolation')==after.get('interpolation')
 if before!=after:
  changed.append((name,t['path']));x=A.arr(before['output']);y=B.arr(after['output']);assert x.shape==y.shape
  if name=='mixamorig:Head':assert t['path']=='rotation' and np.allclose(np.linalg.norm(y,axis=1),1,atol=2e-6)
  elif name=='Tete':x=x.reshape(-1,6);y=y.reshape(-1,6);assert np.array_equal(x[:,:2],y[:,:2]) and np.all((y[:,2:]>=0)&(y[:,2:]<=1))
  elif name=='Paupieres':x=x.reshape(-1,3);y=y.reshape(-1,3);assert np.array_equal(x[:,1:],y[:,1:]);closed=np.max(x,axis=1)>=.999;assert np.array_equal(x[closed,0],y[closed,0])
  else:raise AssertionError((name,t['path']))
assert set(changed)=={('mixamorig:Head','rotation'),('Tete','weights'),('Paupieres','weights')}
print(Path(sys.argv[2]).name,'150 original animation JSON exact; BIN prefix exact; geometry/rig/materials exact; new clip changes only Head/eyes/lids; original full blink and brow + mouth/body tracks retained',flush=True)
