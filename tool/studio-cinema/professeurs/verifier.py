"""Vérification systématique des vrais contenus des 25 professeurs cinéma, pas seulement des comptes."""
import sys,json,hashlib,copy
from pathlib import Path
import numpy as np
from geometrie import Asset

def sha(a):return hashlib.sha256(np.ascontiguousarray(a).tobytes()).hexdigest()
def digest(a):
 g=a.g;h=hashlib.sha256();n=0
 for an in g['animations']:
  h.update(an['name'].encode());h.update(json.dumps(an['channels'],sort_keys=True).encode());
  for s in an['samplers']:
   for k in ('input','output'):h.update(s.get('interpolation','LINEAR').encode()); h.update(a.ac(s[k],False).tobytes())
   n+=1
 return h.hexdigest(),n

def check(src,out):
 x,y=Asset(src),Asset(out);A=x.g;B=y.g;assert A['nodes']==B['nodes'];assert len(B['skins'])==1 and A['skins'][0]['joints']==B['skins'][0]['joints'];assert sha(x.ac(A['skins'][0]['inverseBindMatrices'],False))==sha(y.ac(B['skins'][0]['inverseBindMatrices'],False));assert [c['name'] for c in A['animations']]==[c['name'] for c in B['animations']] and len(B['animations'])==18;dig,channels=digest(y);assert digest(x)==(dig,channels);shapes=0;worst=0
 for m1,m2 in zip(A['meshes'],B['meshes']):
  n=m1.get('extras',{}).get('targetNames',[]);assert m2.get('extras',{}).get('targetNames',[])==n;shapes+=len(n);deltas={k:0 for k in n}
  for pr in m2['primitives']:
   at=pr['attributes'];J=y.ac(at['JOINTS_0']);W=y.ac(at['WEIGHTS_0']);assert np.max(J)<52 and np.min(W)>=0 and np.abs(W.sum(1)-1).max()<2e-4;P=y.ac(at['POSITION']);assert np.isfinite(P).all();assert (y.ac(pr['indices'])<len(P)).all();assert len(pr.get('targets',[]))==len(n)
   for k,t in zip(n,pr.get('targets',[])):
    D=y.ac(t['POSITION']);assert np.isfinite(D).all() and len(D)==len(P);deltas[k]=max(deltas[k],np.linalg.norm(D,axis=1).max());worst=max(worst,deltas[k])
  for k,v in deltas.items():
   # Joues is an integrated skin/muzzle shape, not an interior/tongue deformation.
   if B['asset'].get('extras',{}).get('rikoProfCinema',{}).get('version',0)<4 and k=='joues' and m2['name'] in ['interieur','langue']:continue
   assert v>0,(out.name,m2['name'],k)
 assert shapes==32
 if B['asset'].get('extras',{}).get('rikoProfCinema',{}).get('version',0)>=5:
  for mi in [i for i,m in enumerate(B["meshes"]) if m["name"] in ("visage","interieur","langue")]:
   jp=0.
   for q in B['meshes'][mi]['primitives']:
    J=y.ac(q['attributes']['JOINTS_0']);W=y.ac(q['attributes']['WEIGHTS_0']);jp=max(jp,float((W*(J==31)).sum(1).max()))
   assert jp>.30,(out.name,'machoire',mi,jp)
 for i in [1,2]:
  p,q=A['meshes'][0]['primitives'][i],B['meshes'][0]['primitives'][i]
  for key in p['attributes']:assert sha(x.ac(p['attributes'][key],False))==sha(y.ac(q['attributes'][key],False)),key
  assert sha(x.ac(p['indices'],False))==sha(y.ac(q['indices'],False))
 assert all('bufferView' in im for im in B['images']) and all('uri' not in b for b in B['buffers']);return {'id':src.stem,'sha_source':sha(np.frombuffer(src.read_bytes(),np.uint8)),'sha_glb':sha(np.frombuffer(out.read_bytes(),np.uint8)),'octets':out.stat().st_size,'clips':18,'canaux_samplers_copies_identiques':channels,'signature_clips_reels':dig,'morphs':shapes,'os':len(B['skins'][0]['joints']),'delta_max_bind':float(worst),'textures_embarquees':len(B['images'])}
if __name__=='__main__':
 src,out,log=map(Path,sys.argv[1:]);files=sorted(out.glob('*.glb'));r=[check(src/f.name,f) for f in files];log.write_text(json.dumps(r,ensure_ascii=False,indent=2));print('RIG_MORPH_CLIPS_OK',len(r),sum(q['clips'] for q in r),sum(q['morphs'] for q in r),sum(q['canaux_samplers_copies_identiques'] for q in r),flush=True)
