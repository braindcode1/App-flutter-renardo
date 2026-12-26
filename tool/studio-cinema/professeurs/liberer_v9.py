"""Une seule copie archive sûre des GLB V9 déjà utilisés pour tous les rendus natifs et le WebGL. Les quatre héros, leurs sources et les archives ne sont pas modifiés."""
from pathlib import Path
import hashlib,zipfile,sys,json,time,shutil
s=Path(sys.argv[1]).resolve();a=s/'production-v9';root=(a/'glb').resolve();zpath=a/'Riko_25_Professeurs_Cinema_V9_GLB.zip';assert zpath.is_file();defs={m['id']:m for m in json.loads((a/'Manifeste_25_professeurs.json').read_text())['modeles']};pil={'ours','souris','carotte','fraise'};qa=a/'validation';regpath=qa/'glb_redondants_verifies.json';reg=json.loads(regpath.read_text()) if regpath.exists() else {}
assert len(json.loads((qa/'webgl-25.json').read_text())['results'])==25
for _ in range(8*60*60//8):
 for i,d in defs.items():
  if i in pil or i in reg or not (qa/('native-'+i+'.json')).exists() or not (a/'rendus-catalogue'/(i+'-neutre-3q.png')).is_file():continue
  q=json.loads((qa/('native-'+i+'.json')).read_text());assert q['id']==i and q['clips_nla']==18;raw=root/(i+'.glb');assert raw.is_file() and raw.resolve().parent==root and root.parent==a
  with zipfile.ZipFile(zpath) as z, z.open('GLB/'+i+'.glb') as f,raw.open('rb') as base:
   h=hashlib.sha256();n=0
   while True:
    x=f.read(2**19);y=base.read(2**19);assert x==y
    if not x:break
    h.update(x);n+=len(x)
   assert h.hexdigest()==d['sha256'] and n==raw.stat().st_size==d['octets']
  reg[i]={'sha256':d['sha256'],'octets_en_double':n,'archive':zpath.name};tmp=regpath.with_suffix('.tmp');tmp.write_text(json.dumps(reg,indent=2));tmp.replace(regpath);raw.unlink();print('V9_COPIE_LIBEREE_APRES_COMPARAISON_OCTET_PAR_OCTET',i,n,flush=True)
 if len(reg)==21:break
 time.sleep(8)
