"""Vérifie en WebGL les vrais membres extraits du livrable : 25 rigs, 4 expressions/gestes classiques plus les douze nouvelles actions chacun. Trois modèles à la fois sur disque, un navigateur à la fois en mémoire."""
import sys,json,hashlib,zipfile,subprocess,tempfile,os
from pathlib import Path
s=Path(__file__).resolve().parent;a=Path(sys.argv[1]).resolve();lock=Path(sys.argv[2]).resolve();qa=a/'validation';q=qa/'webgl-final-25.json';data=json.loads((a/'Manifeste_25_professeurs.json').read_text())['modeles'];files={m['id']:m for m in data};src=next(a.glob('Riko_25_Professeurs*GLB.zip'));ids=['brocoli','champignon','fraise','tomate','ours','souris','carotte']+sorted(set(files)-{'brocoli','champignon','fraise','tomate','ours','souris','carotte'});results={};out=a/'webgl-poses';out.mkdir(exist_ok=True)
for i in range(0,len(ids),3):
 group=ids[i:i+3];log=qa/f'webgl-lot-{i:02}.json';env=dict(os.environ,RIKO_TEST_CLASSE='1',RIKO_WEBGL_CAPTURES=str(out));
 if not log.exists() or len(json.loads(log.read_text()).get('results',[]))!=len(group):
  with tempfile.TemporaryDirectory(prefix='webgl-lot-',dir=str(a)) as tmp,zipfile.ZipFile(src) as z:
   for name in group:
    m=files[name];blob=z.read(m['membre_zip']);assert hashlib.sha256(blob).hexdigest()==m['sha256'];(Path(tmp)/(name+'.glb')).write_bytes(blob)
   with (qa/f'webgl-lot-{i:02}.log').open('w') as stream:subprocess.run(['flock',str(lock),'nice','-n','10','node',str(s/'verifier_webgl.mjs'),tmp,str(log),*group],env=env,stdout=stream,stderr=subprocess.STDOUT,check=True)
 item=json.loads(log.read_text());assert not item['errors'] and not item['external'];
 for m in item['results']:
  assert m['clips']==30 and m['os']==52 and m['commandes']==16 and m['erreurWebGL']==0 and len(m['gestes_classe_rendus'])==12;results[m['id']]=m
 print('WEBGL_CATALOGUE',len(results),'sur 25',flush=True)
assert len(results)==25;q.write_text(json.dumps({'modeles':25,'gestes_de_classe_rejoues':300,'poses_classiques_rejouees':100,'requetes_externes':0,'resultats':list(results.values())},ensure_ascii=False,indent=2))
