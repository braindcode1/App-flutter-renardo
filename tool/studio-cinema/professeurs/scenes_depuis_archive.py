"""Build natif à partir des 25 GLB du vrai ZIP final. Un seul Blender et un modèle temporaire, conservation SHA/CRC au fil de l'eau.
python scenes_depuis_archive.py production-v16 fichier_verrou_blender [chemin_oidn]
"""
from pathlib import Path
import sys,zipfile,subprocess,tempfile,os,shutil,json,hashlib,time
from matieres import ANIMALS
s=Path(__file__).resolve().parent;a=Path(sys.argv[1]).resolve();lock=Path(sys.argv[2]).resolve();oidn=Path(sys.argv[3]).resolve() if len(sys.argv)>3 else None;qa=a/'validation';st=a/'stage-natif';st.mkdir(exist_ok=True);hero=a/'blend-heros';hero.mkdir(exist_ok=True);out=a/'Scènes_Blender';out.mkdir(exist_ok=True);raws=a/'rendus-catalogue';raws.mkdir(exist_ok=True);lisses=a/'portraits-studio';lisses.mkdir(exist_ok=True);final=next(a.glob('Riko_25_Professeurs*GLB.zip'));meta=json.loads((a/'Manifeste_25_professeurs.json').read_text());data={m['id']:m for m in meta['modeles']};veg=sorted(set(data)-set(ANIMALS));anim=sorted(ANIMALS);groups={'Riko_Enseignants_Animaux_V16_Scenes_1_sur_2':anim[:6],'Riko_Enseignants_Animaux_V16_Scenes_2_sur_2':anim[6:],'Riko_Enseignants_Vegetaux_V16_Scenes':veg};family={id:group for group,ids in groups.items() for id in ids};heroes={'brocoli','champignon','fraise','ours'};first=['champignon','brocoli','fraise','ours','souris','carotte','aubergine','citrouille','tomate'];ids=first+sorted(set(data)-set(first));index=qa/'scenes-finales-index.json';reg=json.loads(index.read_text()) if index.exists() else {}
assert len(family)==len(ids)==25

def md(f):
 h=hashlib.sha256()
 for block in iter(lambda:f.read(2**19),b''):h.update(block)
 return h.hexdigest()
def note(p,j):
 tmp=p.with_suffix(p.suffix+'.tmp');tmp.write_text(json.dumps(j,ensure_ascii=False,indent=2));tmp.replace(p)
def native(params,log):
 with log.open('w') as f:subprocess.run(['flock',str(lock),'nice','-n','10','blender','-b',*map(str,params)],stdout=f,stderr=subprocess.STDOUT,check=True)
def room():
 for _ in range(2160):
  if shutil.disk_usage(a).free>170*1024**2: return
  print('NATIF_PAUSE_SECURITE_DISQUE',shutil.disk_usage(a).free,flush=True);time.sleep(10)
 raise RuntimeError('Réserve de 170 Mio non disponible')
for i in ids:
 group=family[i];fam=groups[group];zout=out/(group+'.zip');part=zout.with_suffix('.zip.part');local=hero if i in heroes else st;blend=local/(i+'.blend');member='Scenes/'+i+'.blend';rep=qa/('native-'+i+'.json');render=raws/(i+'-neutre-3q.png');
 if i in reg:
  with zipfile.ZipFile(zout if zout.exists() else part) as zz,zz.open(member) as f:assert md(f)==reg[i]['sha256_scene']
  continue
 room();print('SCENE_FINALE',i,flush=True);raw=a/'heros'/(i+'.glb');temp=None
 try:
  if raw.is_file():
   with raw.open('rb') as f:assert md(f)==data[i]['sha256']
  else:
   temp=tempfile.TemporaryDirectory(prefix='source-natif-'+i+'-',dir=str(st));raw=Path(temp.name)/(i+'.glb')
   with zipfile.ZipFile(final) as zz,zz.open(data[i]['membre_zip']) as src,raw.open('wb') as dst:shutil.copyfileobj(src,dst,2**19)
   with raw.open('rb') as f:assert md(f)==data[i]['sha256']
  if not blend.is_file():native(['-t','1','--python-exit-code','30','-P',s/'studio.py','--',raw,raws,'--native','--save','--blenddir',local,'--views','none'],qa/(i+'-final-sauvegarde.log'))
  stat=json.loads(rep.read_text()) if rep.is_file() else {};
  if len(stat.get('gestes_classe_evalues',[]))!=12:
   native([blend,'-t','1','--python-exit-code','31','-P',s/'verifier_blend.py','--',rep],qa/(i+'-final-reouverture.log'));stat=json.loads(rep.read_text())
  assert stat['id']==i and stat['clips_nla']==30 and stat['morphs']==32 and stat['poses_evaluees']==5 and len(stat['gestes_classe_evalues'])==12 and stat['actions_regard_evaluees']==6 and stat['iris_pilotes_independants']==2 and stat['textures_empaquetees']>=9
  if i in ANIMALS:assert stat['fibres_editables']>80000 and stat['echantillons_ancrage']>=1400
  # Reuse an actual, completed pilot Cycles render if it already loaded this same file, never a CPU raster or an earlier version.
  pilot=a/'rendus-heros'/render.name
  if pilot.is_file() and not render.exists():shutil.copyfile(pilot,render)
  if not render.is_file():native([blend,'-t','1','--python-exit-code','32','-P',s/'rendre_blend.py','--',raws,'3q','536' if i in heroes else '365','28' if i in heroes else '17','neutre'],qa/(i+'-final-portrait.log'))
  if oidn and oidn.is_file() and not (lisses/render.name).is_file():
   from preuves import denoise
   denoise(render,lisses/render.name,oidn)
  with blend.open('rb') as f:h=md(f)
  with zipfile.ZipFile(part,'a',compression=zipfile.ZIP_STORED) as zz:
   if member not in zz.namelist():zz.write(blend,member)
  with zipfile.ZipFile(part) as zz,zz.open(member) as f:assert zz.getinfo(member).file_size==blend.stat().st_size and md(f)==h
  reg[i]={'id':i,'nom':data[i]['nom'],'role':data[i]['role'],'membre':member,'archive':zout.name,'sha256_scene':h,'octets_scene':blend.stat().st_size,'sha256_GLB':data[i]['sha256'],'controle':stat};note(index,reg);print('SCENE_30_ARCHIVEE_SHA_CRC',i,h,flush=True)
  if i not in heroes:
   assert blend.parent==st and blend.name==i+'.blend'
   with blend.open('rb') as f:assert md(f)==h
   blend.unlink()
  if all(k in reg for k in fam):
   with zipfile.ZipFile(part,'a',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as zz:
    if 'LIRE-MOI.md' not in zz.namelist():zz.write(a/'LIRE-MOI.md','LIRE-MOI.md')
    if 'Controles_des_scenes.json' not in zz.namelist():zz.writestr('Controles_des_scenes.json',json.dumps([reg[k] for k in fam],ensure_ascii=False,indent=2))
   with zipfile.ZipFile(part) as zz:
    assert not zz.testzip() and sorted(Path(n).stem for n in zz.namelist() if n.endswith('.blend'))==sorted(fam)
    for k in fam:
     with zz.open(reg[k]['membre']) as f:assert md(f)==reg[k]['sha256_scene']
   assert part.stat().st_size<470*10**6;part.replace(zout);print('LOT_BLENDER_FINAL',zout.name,zout.stat().st_size,flush=True)
 finally:
  if temp:temp.cleanup()
assert len(reg)==25 and all((out/(g+'.zip')).is_file() for g in groups);note(qa/'blender-final-25.json',[reg[i]['controle'] for i in sorted(reg)]);print('25_SCENES_NATIVES_TERMINEES',flush=True)
