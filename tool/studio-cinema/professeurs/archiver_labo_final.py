"""Conservation par SHA de copies intermédiaires identifiées. Ne touche à aucun GLB public, au dossier mouvements à 30 clips, aux scènes en production ou à l'archive précédente."""
from pathlib import Path
import sys,hashlib,subprocess,tarfile,json,os
w=Path(sys.argv[1]).resolve();refs={'pilote-v10':['fraise','ours'],'pilote-v15':['fraise','tomate','brocoli','champignon','aubergine','citrouille'],'pilote-v16':['brocoli'],'pilote-col-v16':['champignon'],'pilote-col-v16b':['champignon'],'pilote-v17':['brocoli','champignon'],'pilote-v18':['brocoli','herisson','mouton']};files=sorted([w/d/'glb'/(k+'.glb') for d,ids in refs.items() for k in ids],key=lambda p:(p.name,p.parent.parent.name));assert len(files)==16 and all(p.is_file() for p in files);d=w/'archives-pilotes';out=d/'Riko_Pilotes_V10_V15_V16_V17_V18_18_clips.tar.zst';tmp=out.with_suffix('.part');assert not out.exists() and not tmp.exists();
def dig(f):
 h=hashlib.sha256()
 for bl in iter(lambda:f.read(2**19),b''):h.update(bl)
 return h.hexdigest()
origin={}
for p in files:
 with p.open('rb') as f:origin[str(p.relative_to(w))]=dig(f)
with tmp.open('wb') as o,subprocess.Popen(['nice','-n','10','zstd','-q','-6','--long=26','-T1','-c'],stdin=subprocess.PIPE,stdout=o) as sp:
 with tarfile.open(fileobj=sp.stdin,mode='w|') as tf:
  for p in files:tf.add(p,arcname=str(p.relative_to(w)),recursive=False)
 sp.stdin.close();assert sp.wait()==0
with subprocess.Popen(['zstd','-q','-d','-c',str(tmp)],stdout=subprocess.PIPE) as sp:
 with tarfile.open(fileobj=sp.stdout,mode='r|') as tf:got={m.name:dig(tf.extractfile(m)) for m in tf}
 while sp.stdout.read(2**20):pass
 assert sp.wait()==0 and got==origin
bef=sum(p.stat().st_size for p in files);tmp.replace(out);(d/'Riko_Pilotes_V10_V15_V16_V17_V18_18_clips_sha256.json').write_text(json.dumps(origin,indent=2));
for p in files:
 assert p.parent.parent.name in refs and p.parent.name=='glb' and p.parent.parent.parent==w and p.stem in refs[p.parent.parent.name]
 with p.open('rb') as f:assert dig(f)==origin[str(p.relative_to(w))]
 p.unlink()
print('LABO_INTACT',len(origin),bef,'archive',out.stat().st_size,'liberes',bef-out.stat().st_size)
