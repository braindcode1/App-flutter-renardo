"""Archive native par famille ; refus si le fichier ou son contrôle individuel manque. Sorties sur un disque de livraison au choix."""
import sys,zipfile,hashlib,json
from pathlib import Path
from matieres import ANIMALS
from catalogue import digest
def archiver(w,dest):
 a=w/'production-v9';dest.mkdir(parents=True,exist_ok=True);manifest=json.loads((a/'Manifeste_25_professeurs.json').read_text())['modeles'];samples=[]
 for animal in (True,False):
  ids=[s['id'] for s in manifest if (s['id'] in ANIMALS)==animal];meta=[];files=[]
  for i in ids:
   f=a/'blend'/(i+'.blend');r=a/'validation'/('native-'+i+'.json');assert f.exists() and r.exists(),i;q=json.loads(r.read_text());assert q['id']==i and q['morphs']==32 and q['clips_nla']==18 and q['actions_regard_evaluees']==6 and q['textures_empaquetees']>=9;assert q['fibres_editables']>0 if animal else q['fibres_editables']==0
   data={'id':i,'octets':f.stat().st_size,'sha256':digest(f),'validation':q};meta.append(data);files.append((f,'Scènes/'+f.name));samples.append(q)
  rootname='Riko_12_Professeurs_Animaux_V9_Blender' if animal else 'Riko_13_Professeurs_Vegetaux_V9_Blender';part=1;p=dest/(rootname+'.zip');parts=[]
  # Keep a generous 480 MB safety margin under the 512 MiB attachment limit.
  bucket=[];size=0
  for f,z in files:
   if bucket and size+f.stat().st_size>=480000000:parts.append(bucket);bucket=[];size=0
   bucket.append((f,z));size+=f.stat().st_size
  if bucket:parts.append(bucket)
  for n,b in enumerate(parts):
   out=dest/(rootname+(('_lot'+str(n+1)) if len(parts)>1 else '')+'.zip');included={f.stem for f,z in b}
   with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_STORED) as z:
    for f,zn in b:z.write(f,zn)
    z.write(a/'LIRE-MOI.md','LIRE-MOI.md');z.writestr('Verification.json',json.dumps([q for q in meta if q['id'] in included],ensure_ascii=False,indent=2))
   with zipfile.ZipFile(out) as z:
    assert not z.testzip()
    for q in meta:
     if q['id'] in included:
      hh=hashlib.sha256()
      with z.open('Scènes/'+q['id']+'.blend') as d:
       for data in iter(lambda:d.read(2**19),b''):hh.update(data)
      assert hh.hexdigest()==q['sha256']
   print('ARCHIVE_NATIVE_OK',out.name,len(included),out.stat().st_size,flush=True)
 (a/'validation'/'blender-25.json').write_text(json.dumps(samples,ensure_ascii=False,indent=2))
if __name__=='__main__':archiver(Path(sys.argv[1]),Path(sys.argv[2]))
