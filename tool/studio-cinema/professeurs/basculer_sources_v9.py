"""Après réimport Blender réel depuis le ZIP, libère seulement les non-pilotes V9 : le constructeur sait relire toute entrée manquante du ZIP canonique en temporaire, en contrôlant son SHA. Exécuter sous le verrou commun."""
from pathlib import Path
import subprocess,sys,json,zipfile,hashlib
from entree_archivee import resoudre
w=Path(sys.argv[1]).resolve();a=w/'production-v9';root=(a/'glb').resolve();zpath=a/'Riko_25_Professeurs_Cinema_V9_GLB.zip';qa=a/'validation';defs={m['id']:m for m in json.loads((a/'Manifeste_25_professeurs.json').read_text())['modeles']};name='aubergine';model,temp=resoudre(root/(name+'.glb'));assert temp is not None and model.is_file();temp.cleanup();probe=(qa/'preuve_lecture_depuis_archive.log').read_text();assert 'RIKO_PROF_SCENE_OK aubergine' in probe and 'Blender quit' in probe;state={};pilot={'fraise','ours','souris','carotte'};assert len(defs)==25 and all((root/(i+'.glb')).is_file() for i in pilot)
with zipfile.ZipFile(zpath) as z:
 for i,d in defs.items():
  if i in pilot:continue
  src=root/(i+'.glb');assert src.parent==root and src.stem==i and src.suffix=='.glb';h=hashlib.sha256();count=0
  with z.open('GLB/'+i+'.glb') as ref:
   if src.is_file():
    with src.open('rb') as raw:
     for b in iter(lambda:ref.read(2**19),b''):assert raw.read(len(b))==b;h.update(b);count+=len(b)
     assert not raw.read(1)
   else:
    for b in iter(lambda:ref.read(2**19),b''):h.update(b);count+=len(b)
  assert h.hexdigest()==d['sha256'] and count==d['octets'];state[i]={'sha256':h.hexdigest(),'octets':count,'archive':zpath.name};
  if src.is_file():src.unlink();print('V9_ARCHIVE_SOURCE_IDENTIQUE',i,count,flush=True)
assert len(state)==21;(qa/'tous_non_pilotes_source_archivee.json').write_text(json.dumps(state,indent=2));print('ARCHIVE_ACTIVE_21_NON_PILOTES',flush=True)
