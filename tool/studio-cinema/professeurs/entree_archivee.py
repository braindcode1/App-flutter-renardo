"""Lecture ponctuelle d’un GLB V9 déjà archivé lors d'une fabrication native reprise. L’archive et les quatre professeurs pilotes ne sont jamais modifiés."""
from pathlib import Path
import tempfile,json,zipfile,hashlib,shutil,re

def resoudre(p):
 p=Path(p).resolve()
 if p.is_file():return p,None
 a=p.parent.parent;man=a/'Manifeste_25_professeurs.json';zipf=a/'Riko_25_Professeurs_Cinema_V9_GLB.zip';assert p.parent.name=='glb' and re.fullmatch('[a-z]+',p.stem) and p.suffix=='.glb' and man.is_file() and zipf.is_file(),f'GLB canonique absent : {p.name}';d=json.loads(man.read_text());assert str(d['version'])=='9';r=next(x for x in d['modeles'] if x['id']==p.stem);hold=tempfile.TemporaryDirectory(prefix='entree-native-v9-',dir=str(a/'validation'));out=Path(hold.name)/p.name;h=hashlib.sha256();
 with zipfile.ZipFile(zipf) as z,z.open('GLB/'+p.name) as src,out.open('wb') as dst:
  for b in iter(lambda:src.read(2**19),b''):h.update(b);dst.write(b)
 assert h.hexdigest()==r['sha256'] and out.stat().st_size==r['octets'];return out,hold
