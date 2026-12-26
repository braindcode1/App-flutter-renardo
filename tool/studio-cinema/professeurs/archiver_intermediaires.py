"""Range les GLB expérimentaux de dossiers pilotes explicitement énumérés. Vérification SHA de chaque membre avant d'enlever sa copie brute reconstructible; jamais les sources officielles/production."""
import sys,json,hashlib,tarfile,subprocess,re
from pathlib import Path
w=Path(sys.argv[1]).resolve();versions=[int(t) for t in sys.argv[2:]];assert versions and all(11<=t<=14 for t in versions) and len(versions)==len(set(versions));roots={(w/f'pilote-v{v}'/'glb').resolve() for v in versions};paths=sorted([p for r in roots for p in r.glob('*.glb')],key=lambda p:(p.name,p.parent.parent.name));assert len(paths)>=len(roots) and all(p.resolve().parent in roots for p in paths);d=w/'archives-pilotes';d.mkdir(exist_ok=True);name='Riko_Prototypes_Botaniques_'+('_'.join('V'+str(v) for v in sorted(versions)));z=d/(name+'.tar.zst');tmp=d/(name+'.part');assert not z.exists() and not tmp.exists();
def digest(f):
 h=hashlib.sha256()
 for a in iter(lambda:f.read(2**19),b''):h.update(a)
 return h.hexdigest()
orig={}
for p in paths:
 with p.open('rb') as f:orig[str(p.relative_to(w))]=digest(f)
with tmp.open('wb') as out,subprocess.Popen(['zstd','-q','-8','--long=25','-T1','-c'],stdin=subprocess.PIPE,stdout=out) as sp:
 with tarfile.open(fileobj=sp.stdin,mode='w|') as tf:
  for p in paths:tf.add(p,arcname=str(p.relative_to(w)),recursive=False)
 sp.stdin.close();assert sp.wait()==0
with subprocess.Popen(['zstd','-q','-d','-c',str(tmp)],stdout=subprocess.PIPE) as sp:
 with tarfile.open(fileobj=sp.stdout,mode='r|') as tf:got={m.name:digest(tf.extractfile(m)) for m in tf}
 while sp.stdout.read(2**20):pass
 assert sp.wait()==0 and got==orig
before=sum(p.stat().st_size for p in paths);tmp.replace(z);(d/(name+'_sha256.json')).write_text(json.dumps(orig,indent=2));
for p in paths:
 assert p.resolve().parent in roots and p.suffix=='.glb' and p.parent.name=='glb'
 with p.open('rb') as f:assert digest(f)==orig[str(p.relative_to(w))]
 p.unlink()
print('HISTORIQUE_CONSERVE_SHA',len(paths),before,z.stat().st_size,before-z.stat().st_size,flush=True)
