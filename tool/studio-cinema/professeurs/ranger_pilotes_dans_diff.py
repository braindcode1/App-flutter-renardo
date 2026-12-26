"""Archivage sans perte des GLB 30 gestes d'essais antérieurs. Ne modifie ni les masters ni les scènes Blender ni le pack V16. Un modèle à la fois, par référence au fichier du ZIP V16."""
import hashlib,shutil,tempfile,zipfile,subprocess,re,json,sys
from pathlib import Path
from appliquer_retouches import digest,extraire
w=Path(sys.argv[1]).resolve();vv=int(sys.argv[2]);assert vv in (19,20,21);dir=w/f'pilote-v{vv}';ids={19:['fraise','mouton','herisson','brocoli'],20:['ours','fraise','souris'],21:['fraise','mouton']}[vv];base=w/'production-v16/Riko_25_Professeurs_V16_30_Gestes_GLB.zip';arcdir=w/'archives-pilotes';dest=arcdir/f'Riko_Anciens_Pilotes_V{vv}_30_gestes.zip';part=dest.with_suffix('.zip.part');man={'version':vv,'type':'anciens pilotes archivés','sha256_pack_V16':digest(base),'personnages':{}}
if dest.exists():
 with zipfile.ZipFile(dest) as z:assert not z.testzip();man=json.loads(z.read('Retouches_25_professeurs.json'))
else:
 assert not part.exists()
 with zipfile.ZipFile(base) as zb,zipfile.ZipFile(part,'w',compression=zipfile.ZIP_STORED) as zp:
  src=json.loads(zb.read('Manifeste_25_professeurs.json'));cat={a['id']:a for a in src['modeles']}
  for i in ids:
   raw=dir/'mouvements'/(i+'.glb');proof=dir/'rendus'/(i+'-neutre-3q.png');qa=json.loads((dir/'validation'/('native-'+i+'.json')).read_text());assert qa['clips_nla']==30 and qa['morphs']==32 and len(qa['gestes_classe_evalues'])==12 and proof.is_file() and proof.stat().st_size>10000;rec=cat[i]
   with tempfile.TemporaryDirectory(prefix='delta-et-relecture-',dir=str(arcdir)) as tmp:
    t=Path(tmp);b,p,q=t/'base.glb',t/'delta.zst',t/'lect.glb';extraire(zb,rec['membre_zip'],b);assert digest(b)==rec['sha256'];subprocess.run(['zstd','-q','-T1','-8','--patch-from='+str(b),str(raw),'-o',str(p)],check=True);subprocess.run(['zstd','-q','-d','--patch-from='+str(b),str(p),'-o',str(q)],check=True);hh=digest(raw);assert q.stat().st_size==raw.stat().st_size and digest(q)==hh;m='Retouches/'+i+'.zst';zp.write(p,m);man['personnages'][i]={'id':i,'nom':rec['nom'],'role':rec['role'],'delta':m,'membre_base':rec['membre_zip'],'sha256_base':rec['sha256'],'sha256_GLB':hh,'octets_GLB':raw.stat().st_size,'sha256_delta':digest(p),'octets_delta':p.stat().st_size};print('DELTA_IDENTIQUE',vv,i,p.stat().st_size,flush=True)
  zp.write(Path(__file__).with_name('appliquer_retouches.py'),'appliquer_retouches.py');zp.writestr('Retouches_25_professeurs.json',json.dumps(man,ensure_ascii=False,indent=2))
 with zipfile.ZipFile(part) as z:
  assert not z.testzip()
  for i,r in man['personnages'].items():assert hashlib.sha256(z.read(r['delta'])).hexdigest()==r['sha256_delta']
 part.replace(dest)
 assert dest.exists()
for i,r in man['personnages'].items():
 raw=dir/'mouvements'/(i+'.glb')
 if raw.is_file():assert digest(raw)==r['sha256_GLB'] and raw.parent.resolve()==(dir/'mouvements').resolve();raw.unlink()
print('ANCIEN_PILOTE_INTACT',vv,dest.stat().st_size,digest(dest),flush=True)
