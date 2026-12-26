"""Archivage continu faible disque. Une sortie Blender reconstructible (hors 4 pilotes) n'est libérée
qu'après un vrai rendu, des contrôles natifs, une copie ZIP fermée/réouverte et sa relecture SHA+CRC.
Le dossier GLB source et les versions antérieures ne sont jamais supprimés.
"""
import json,sys,zipfile,hashlib,time,os
from pathlib import Path
from catalogue import digest
from matieres import ANIMALS
w=Path(sys.argv[1]).resolve();a=w/'production-v9';root=(a/'blend').resolve();dest=a/'livraison';dest.mkdir(exist_ok=True);data=json.loads((a/'Manifeste_25_professeurs.json').read_text())['modeles'];allids=[q['id'] for q in data];anim=sorted(ANIMALS);veg=sorted(set(allids)-set(anim));groups={'Riko_Professeurs_Animaux_V9_Blender_1_sur_2':anim[:6],'Riko_Professeurs_Animaux_V9_Blender_2_sur_2':anim[6:],'Riko_Professeurs_Vegetaux_V9_Blender':veg};done=set();pil={'ours','souris','carotte','fraise'};index=a/'validation'/'index_scenes_archivees.json';reg=json.loads(index.read_text()) if index.exists() else {}
def sha_member(z,name):
 h=hashlib.sha256()
 with z.open(name) as f:
  for b in iter(lambda:f.read(2**19),b''):h.update(b)
 return h.hexdigest()
def save_index():
 p=index.with_suffix('.tmp');p.write_text(json.dumps(reg,ensure_ascii=False,indent=2));p.replace(index)
for step in range(0,8*60*60,7):
 wait=False
 for name,ids in groups.items():
  final=dest/(name+'.zip');tmp=dest/(name+'.zip.part')
  if final.exists():done.add(name);continue
  for i in ids:
   if i in reg:continue
   p=root/(i+'.blend');r=a/'validation'/('native-'+i+'.json');renders=(a/('rendus-pilotes' if i in pil else 'rendus-catalogue')/(i+'-neutre-3q.png'))
   if not p.exists() or not r.exists() or not renders.exists():wait=True;continue
   try:q=json.loads(r.read_text())
   except Exception:wait=True;continue
   assert q['id']==i and q['clips_nla']==18 and q['morphs']==32 and q['poses_evaluees']==5 and q['textures_empaquetees']>=9 and q['actions_regard_evaluees']==6
   if i in ANIMALS:assert q['fibres_editables']>0 and q['echantillons_ancrage']>=1400 and q['deplacement_max_mesure_cm']>.07
   sha=digest(p);octets=p.stat().st_size;zn='Scenes/'+p.name
   with zipfile.ZipFile(tmp,'a',compression=zipfile.ZIP_STORED) as z:
    if zn not in z.namelist():z.write(p,zn)
   with zipfile.ZipFile(tmp) as z:
    assert z.getinfo(zn).file_size==octets and sha_member(z,zn)==sha,(i,'Le membre ne correspond pas au master')
   reg[i]={'id':i,'archive':final.name,'membre':zn,'octets':octets,'sha256':sha,'controle':q};save_index();print('SCENE_ARCHIVEE_SHA_CRC',i,octets,flush=True)
   if i not in pil:
    assert p.resolve().parent==root and p.name==i+'.blend' and digest(p)==sha and (root.parent==a.resolve());p.unlink();print('COPIE_DU_MASTER_LIBEREE',i,flush=True)
  if all(i in reg for i in ids):
   with zipfile.ZipFile(tmp,'a',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as z:
    if 'LIRE-MOI.md' not in z.namelist():z.write(a/'LIRE-MOI.md','LIRE-MOI.md')
    if 'Verification.json' not in z.namelist():z.writestr('Verification.json',json.dumps([reg[i] for i in ids],ensure_ascii=False,indent=2))
   with zipfile.ZipFile(tmp) as z:
    assert not z.testzip();assert sorted(Path(n).stem for n in z.namelist() if n.endswith('.blend'))==sorted(ids)
    for i in ids:assert sha_member(z,reg[i]['membre'])==reg[i]['sha256']
   assert tmp.stat().st_size<480*1000**2;tmp.replace(final);done.add(name);print('ARCHIVE_NATIVE_TERMINEE',final.name,final.stat().st_size,flush=True)
 if len(done)==3:break
 time.sleep(7)
assert len(done)==3,'Délai expiré ; les membres déjà archivés restent décompressibles.'
(a/'validation'/'blender-25.json').write_text(json.dumps([reg[i]['controle'] for i in allids],ensure_ascii=False,indent=2))
