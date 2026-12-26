"""Prototype en un seul GLB brut par personnage ; vérifie les 18 pistes historiques avant insertion de la banque, puis les 30 pistes et Khronos."""
from pathlib import Path
import tempfile,sys,subprocess,json,hashlib,zipfile,os
from prof_cinema import make
from verifier import check
from inserer_gestes import inserer
from geometrie import Asset
src,dest,npz=map(lambda p:Path(p).resolve(),sys.argv[1:4]);V=int(sys.argv[4]);ids=sys.argv[5:];here=Path(__file__).resolve().parent;out=dest/'mouvements';qa=dest/'validation';r=dest/'rendus-cpu';out.mkdir(parents=True,exist_ok=True);qa.mkdir(exist_ok=True);r.mkdir(exist_ok=True);reports=[]
for i in ids:
 original=src/(i+'.glb');file=out/(i+'.glb');
 with tempfile.TemporaryDirectory(prefix='source-18-'+i+'-',dir=str(dest)) as tmp:
  b=Path(tmp)/(i+'.glb');make(original,b,V);t=check(original,b);assert inserer(b,npz,file)==30;kh=json.loads(subprocess.check_output(['node',str(here/'valider_khronos.mjs'),str(file)],text=True));assert kh['erreurs']==0;assets=Asset(file);assert len(assets.g['animations'])==30;reports.append({'id':i,'sha256_GLB_30':hashlib.sha256(file.read_bytes()).hexdigest(),'18_pistes_avant_insertion':t,'khronos':kh});
 subprocess.run([sys.executable,str(here/'rendu_cpu.py'),str(file),str(r/(i+'.jpg')),'22','515'],check=True);print('ESSAI_VERIFIE',i,flush=True)
(qa/'prototypes.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2))
