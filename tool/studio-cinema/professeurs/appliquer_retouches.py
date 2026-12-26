"""Reconstitue 1 à 25 GLB cinéma autonomes à partir du pack V16 d'origine et du complément d'atelier ; aucun fichier V16 n'est modifié. Bibliothèque standard + zstd.
python appliquer_retouches.py Pack_V16.zip Complements_V22.zip dossier_sortie [ours fraise ...]
"""
from pathlib import Path
import tempfile,hashlib,zipfile,subprocess,sys,json,shutil,re

def digest(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(2**19),b''):h.update(b)
 return h.hexdigest()
def verifier(ok,texte):
 if not ok:raise ValueError(texte)
def extraire(z,n,p):
 with z.open(n) as f,p.open('wb') as out:shutil.copyfileobj(f,out,2**19)
def run(base,patch,out,choix):
 out.mkdir(parents=True,exist_ok=True)
 with zipfile.ZipFile(base) as zb,zipfile.ZipFile(patch) as zp:
  records=json.loads(zp.read('Retouches_25_professeurs.json'));verifier(digest(base)==records['sha256_pack_V16'],'Archive V16 de départ incorrecte');data=records['personnages'];ids=choix or sorted(data);verifier(set(ids)<=set(data),'Professeur inconnu')
  for i in ids:
   verifier(re.fullmatch('[a-z]+',i) and data[i]['membre_base']=='GLB/'+i+'.glb','Membre inattendu');rec=data[i];dst=out/(i+'.glb')
   if dst.exists():
    if digest(dst)==rec['sha256_GLB']:print('IDENTIQUE_DEJA_PRESENT',i);continue
    raise FileExistsError('Refus de remplacer '+str(dst))
   with tempfile.TemporaryDirectory(prefix='riko-reconstruction-'+i+'-',dir=str(out)) as tmp:
    t=Path(tmp);b,p,q=t/'base.glb',t/'delta.zst',t/'modele.glb';extraire(zb,rec['membre_base'],b);extraire(zp,rec['delta'],p);verifier(digest(b)==rec['sha256_base'] and digest(p)==rec['sha256_delta'],'Fichier ou retouche non conforme');subprocess.run(['zstd','-q','-d','--patch-from='+str(b),str(p),'-o',str(q)],check=True);verifier(q.stat().st_size==rec['octets_GLB'] and digest(q)==rec['sha256_GLB'],'Résultat de reconstruction non conforme');q.replace(dst);print('PROFESSEUR_RECONSTITUE',i,dst.stat().st_size,flush=True)
if __name__=='__main__':run(Path(sys.argv[1]),Path(sys.argv[2]),Path(sys.argv[3]),sys.argv[4:])
