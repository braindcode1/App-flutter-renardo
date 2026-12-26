"""Récupérer au besoin un master natif temporaire depuis sa copie SHA-256, sans rien écraser."""
import sys,json,hashlib,zipfile
from pathlib import Path
a=Path(sys.argv[1]).resolve();i=sys.argv[2];q=json.loads((a/'validation/index_scenes_archivees.json').read_text())[i];dest=a/'blend'/(i+'.blend');assert not dest.exists();z=a/'livraison'/q['archive']
if not z.exists():z=z.with_name(z.name+'.part')
with zipfile.ZipFile(z) as f, f.open(q['membre']) as src, open(dest.with_suffix('.tmp'),'xb') as dst:
 h=hashlib.sha256()
 for p in iter(lambda:src.read(2**19),b''):h.update(p);dst.write(p)
assert h.hexdigest()==q['sha256'];dest.with_suffix('.tmp').rename(dest);print(dest)
