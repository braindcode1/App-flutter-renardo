"""Conservation exacte des huit anciennes itérations en une archive solide. Aucun GLB de base ou de production finale n'est modifié."""
from pathlib import Path
import sys,hashlib,tarfile,subprocess,json
w=Path(sys.argv[1]).resolve();names=['pilote-v1','pilote-v2','pilote-v3','pilote-v4','production-v5','pilote-v6','pilote-v7','production-v8'];files=[]
for n in names:
 dest=w/n;found=list(dest.glob('*.glb'))+list((dest/'glb').glob('*.glb'));files.extend(found)
files=sorted(files,key=lambda p:(p.name,names.index(p.relative_to(w).parts[0])));assert len(files)==28,len(files)
def digest(f):
 h=hashlib.sha256()
 for d in iter(lambda:f.read(2**19),b''):h.update(d)
 return h.hexdigest()
paths={}
for f in files:
 with f.open('rb') as src:paths[str(f.relative_to(w))]=digest(src)
d=w/'archives-pilotes';d.mkdir(exist_ok=True);target=d/'Riko_Pilotes_Enseignants_V1_a_V8.tar.zst';tmp=target.with_suffix('.tmp');assert not target.exists()
with tmp.open('wb') as out,subprocess.Popen(['zstd','-q','-8','--long=25','-T1','-c'],stdin=subprocess.PIPE,stdout=out) as sp:
 with tarfile.open(fileobj=sp.stdin,mode='w|') as tf:
  for f in files:tf.add(f,arcname=str(f.relative_to(w)),recursive=False)
 sp.stdin.close();assert sp.wait()==0
with subprocess.Popen(['zstd','-q','-d','-c',str(tmp)],stdout=subprocess.PIPE) as sp:
 got={}
 with tarfile.open(fileobj=sp.stdout,mode='r|') as tf:
  for m in tf:got[m.name]=digest(tf.extractfile(m))
 while sp.stdout.read(1024*1024):pass
 assert sp.wait()==0 and got==paths
tmp.rename(target);(d/'SHA256_par_chemin.json').write_text(json.dumps(paths,ensure_ascii=False,indent=2));sz=sum(p.stat().st_size for p in files)
for p in files:
 assert p.resolve().is_relative_to(w) and p.relative_to(w).parts[0] in names and p.suffix=='.glb' and p.name in ['fraise.glb','carotte.glb','souris.glb','ours.glb']
 with p.open('rb') as src:assert digest(src)==paths[str(p.relative_to(w))]
 p.unlink()
print('PILOTES_1_8_CONSERVES',len(paths),'octets sources',sz,'archive',target.stat().st_size,'liberes',sz-target.stat().st_size)
