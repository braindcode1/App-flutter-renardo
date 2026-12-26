"""Reconstitution exacte des cinq anciens GLB de V17–V18 à 30 clips, déjà représentés par leur maquette à 18 clips dans le TAR canonique et la banque NPZ figée. Retire leur copie de travail uniquement sur demande, si SHA et octets de chaque sortie restaurée concordent."""
from pathlib import Path
import tempfile,subprocess,sys,hashlib,json,filecmp
from inserer_gestes import inserer
w=Path(sys.argv[1]).resolve();ranger='--ranger' in sys.argv;ar=w/'archives-pilotes/Riko_Pilotes_V10_V15_V16_V17_V18_18_clips.tar.zst';npz=w/'production-v9/gestes/12-gestes-enseignants.npz';srcs={(v,i):w/f'pilote-v{v}/mouvements/{i}.glb' for v,ids in [(17,['champignon','brocoli']),(18,['herisson','mouton','brocoli'])] for i in ids};dest=w/'archives-pilotes/Reconstituer_V17_V18_30_gestes.json';old=json.loads(dest.read_text()) if dest.exists() else {};records={}
def dig(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(2**19),b''):h.update(b)
 return h.hexdigest()
members=subprocess.check_output(['tar','--zstd','-tf',ar],text=True).splitlines()
for (v,i),raw in srcs.items():
 member=next(m for m in members if f'pilote-v{v}/glb/{i}.glb' in m);key=f'V{v}/{i}.glb'
 with tempfile.TemporaryDirectory(prefix='controle-reconstitution-',dir=str(w/'archives-pilotes')) as td:
  d=Path(td);a,b=d/'original.glb',d/'sortie.glb'
  with a.open('wb') as out:subprocess.run(['tar','--zstd','-xOf',ar,member],stdout=out,check=True)
  assert inserer(a,npz,b)==30;sha=dig(b)
  if raw.is_file():assert raw.parent.parent.name==f'pilote-v{v}' and raw.parent.name=='mouvements' and filecmp.cmp(raw,b,shallow=False) and sha==dig(raw)
  else:assert sha==old['GLB'][key]['sha256']
  records[key]={'membre_18_clips':member,'sha256_modele_18':dig(a),'octets':b.stat().st_size,'sha256':sha};print('30_RECONSTITUE_IDENTIQUE',v,i,b.stat().st_size,flush=True)
d={'reconstruire':'Extraire membre_18_clips puis python inserer_gestes.py original.glb 12-gestes-enseignants.npz sortie.glb','archive_18':ar.name,'sha256_archive':dig(ar),'sha256_banque':dig(npz),'GLB':records};dest.write_text(json.dumps(d,ensure_ascii=False,indent=2))
if ranger:
 assert len(records)==len(srcs)==5
 for (v,i),p in srcs.items():
  if p.is_file():assert dig(p)==records[f'V{v}/{i}.glb']['sha256'];p.unlink()
print('ARCHIVE_ET_RECETTE_REVERIFIEES',flush=True)
