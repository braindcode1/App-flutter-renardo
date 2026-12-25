"""Construit, vérifie et emballe les 25 professeurs cinéma avec 18 clips historiques et 12 nouveaux gestes de classe.
Aucun doublon GLB brut de 350 Mo à conserver : chaque modèle est refermé puis relu dans son ZIP avec SHA-256 et CRC avant de libérer la copie temporaire.
Usage : python production_30_gestes.py entrees Personnages.dart 12-gestes-enseignants.npz destination [--version 16] [--cache répertoire_V16_contenant_les_GLB_à_18_clips]
"""
import argparse,sys,zlib,os,zipfile,hashlib,json,tempfile,subprocess,re,shutil,gc,time
from pathlib import Path
from prof_cinema import make,PROFILES
from geometrie import Asset
from verifier import check,digest as digest_anims
from inserer_gestes import inserer
from catalogue import digest
import numpy as np
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('entrees',type=Path);parser.add_argument('roster',type=Path);parser.add_argument('gestes',type=Path);parser.add_argument('sortie',type=Path);parser.add_argument('--version',type=int,default=16);parser.add_argument('--cache',type=Path);args=parser.parse_args();d=args.sortie.resolve();d.mkdir(exist_ok=True,parents=True);qa=d/'validation';qa.mkdir(exist_ok=True);proof=d/'apercus-cpu';proof.mkdir(exist_ok=True);S=Path(__file__).resolve().parent;ver=args.version;final=d/f'Riko_25_Professeurs_V{ver}_30_Gestes_GLB.zip';part=final.with_suffix('.zip.part');man=d/'Manifeste_25_professeurs.json';readme=d/'LIRE-MOI.md';assert readme.is_file();defs={i:(name,role,cls) for i,name,role,cls in re.findall(r"""Personnage\('([^']+)', "([^"]+)", "([^"]+)", '([^']*)'""",args.roster.read_text())};assert len(PROFILES)==25 and set(PROFILES)<=set(defs);ids0=['brocoli','champignon','tomate','fraise','ours','souris','carotte','aubergine','citrouille'];ids=ids0+sorted(set(PROFILES)-set(ids0));progress=qa/'registres.json';state=json.loads(progress.read_text()) if progress.exists() else {}
def atomic(p,v):
 t=p.with_suffix(p.suffix+'.tmp');t.write_text(json.dumps(v,ensure_ascii=False,indent=2));t.replace(p)
def hmember(z,n):
 hh=hashlib.sha256()
 with z.open(n) as f:
  for b in iter(lambda:f.read(2**20),b''):hh.update(b)
 return hh.hexdigest()
def extra_qa(newfile,src):
 a=Asset(newfile);b=Asset(src);an=a.g['animations'];expected=18;assert len(an)==30 and len(set(v['name'] for v in an))==30;hh=hashlib.sha256();joint_idx=set(a.g['skins'][0]['joints']);assert len(joint_idx)==52;details=[]
 for ac in an[18:]:
  assert ac['name'].startswith('Classe_') and len(ac['channels'])==53;rot=set();motion=[]
  for channel in ac['channels']:
   sm=ac['samplers'][channel['sampler']];T=a.ac(sm['input']).reshape(-1);assert len(T)>=30 and np.min(np.diff(T))>0;V=a.ac(sm['output']);assert len(V)==len(T) and np.isfinite(V).all();hh.update(ac['name'].encode());hh.update(T.tobytes());hh.update(V.tobytes());ni=channel['target']['node'];n=a.g['nodes'][ni]['name'];p=channel['target']['path'];
   if p=='rotation':
    assert ni in joint_idx and abs(np.linalg.norm(V,axis=1)-1).max()<2.e-5;rot.add(ni)
    if n=='mixamorig:RightArm' or n=='mixamorig:LeftArm' or ('Hand' in n and n.endswith('1')): motion.append(float(np.max(1-np.abs(V@V[0]))))
   else:assert p=='translation' and n=='mixamorig:Hips'
  assert rot==joint_idx and max(motion)>.012,ac['name'];details.append({'nom':ac['extras']['fr'],'duree_s':float(T[-1]),'joints_animes':len(rot),'images_cles':len(T)})
 a.g['animations']=an[:expected];assert digest_anims(a)==digest_anims(b);assert a.g['nodes']==b.g['nodes'];assert len(a.g['images'])>=len(b.g['images'])+5 and all('bufferView' in im for im in a.g['images']);head=next(m for m in a.g['materials'] if m.get('extras',{}).get('RikoSurfaceEntiere'));assert 'normalTexture' in head and all(p in head['pbrMetallicRoughness'] for p in ['baseColorTexture','metallicRoughnessTexture']);assert sum(len(m.get('extras',{}).get('targetNames',[])) for m in a.g['meshes'])==32;g=a.g;mats=len(g['materials']);tris=sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives']);nbim=len(g['images']);g['animations']=an;return {'squelette':len(joint_idx),'geometrie_triangles':tris,'textures_embarquees':nbim,'materiaux_PBR':mats,'signature_banque_12':hh.hexdigest(),'gestes_de_classe':details,'nombre_clips':len(an),'lectures_faciales':len({v for m in g['meshes'] for v in m.get('extras',{}).get('targetNames',[])})}
for i in ids:
 zn='GLB/'+i+'.glb'
 if i in state:
  with zipfile.ZipFile(part if part.exists() else final) as z:assert hmember(z,zn)==state[i]['sha256']
  continue
 src=args.entrees/(i+'.glb');assert src.is_file();print('PRODUCTION 30',i,flush=True)
 with tempfile.TemporaryDirectory(prefix='lot-'+i+'-',dir=str(d)) as tmp:
  ws=Path(tmp);base=ws/'base.glb';finalglb=ws/(i+'.glb');c=args.cache/(i+'.glb') if args.cache else None
  if c and c.exists() and Asset(c).g.get('asset',{}).get('extras',{}).get('rikoProfCinema',{}).get('version')==ver:base=c
  else:make(src,base,ver)
  r=check(src,base);assert inserer(base,args.gestes,finalglb)==30;new=extra_qa(finalglb,src);gc.collect();kh=json.loads(subprocess.check_output(['node',str(S/'valider_khronos.mjs'),str(finalglb)],text=True));assert kh['erreurs']==0;name,role,subject=defs[i];file=digest(finalglb);record={'id':i,'nom':name,'role':role,'matiere':subject,'membre_zip':zn,'octets':finalglb.stat().st_size,'sha256':file,'sha256_modele_18_mouvements':r['sha_glb'],'sha256_origine':r['sha_source'],'version_sculpture':ver,'clips_origine_reels':r['clips'],'cibles_5_maillages':r['morphs'],'samplers_inchanges':r['canaux_samplers_copies_identiques'],'preuve_binaire_animations':r['signature_clips_reels'],'rapport_khronos':kh,**new};
  # Recompute each proof directly from this final file, not its 18-action predecessor.
  subprocess.run([sys.executable,str(S/'rendu_cpu.py'),str(finalglb),str(proof/(i+'.jpg')),'22','440'],check=True,stdout=subprocess.DEVNULL)
  if i in ('brocoli','champignon'):
   extra='boutons' if i=='brocoli' else 'lamelles';subprocess.run([sys.executable,str(S/'rendu_cpu.py'),str(finalglb),str(proof/(i+'-'+extra+'.jpg')),'25','500','.57' if i=='brocoli' else '-.50'],check=True,stdout=subprocess.DEVNULL)
  with zipfile.ZipFile(part,'a',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as z:
   if zn not in z.namelist():z.write(finalglb,zn)
  with zipfile.ZipFile(part) as z:assert z.getinfo(zn).file_size==record['octets'] and hmember(z,zn)==file
  state[i]=record;atomic(progress,state);print('GLB_CRC_SHA_KHRONOS_MOTION_OK',i,record['octets'],flush=True)
assert len(state)==25;ordered=[state[i] for i in sorted(state)];assert len({k['signature_banque_12'] for k in ordered})==1;manifest={'version':ver,'produit':'L’École de Riko, profils cinéma enseignants. 24 professeurs et 1 proviseur. Riko mascotte est un profil distinct.','total_GLB':len(ordered),'clips_historiques':sum(k['clips_origine_reels'] for k in ordered),'nouveaux_clips_embarques':sum(len(k['gestes_de_classe']) for k in ordered),'nouveaux_gestes_distincts':12,'cibles_faciales_declinees':sum(k['cibles_5_maillages'] for k in ordered),'modeles':ordered};atomic(man,manifest)
if not final.exists():
 with zipfile.ZipFile(part,'a',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
  if 'Manifeste_25_professeurs.json' not in z.namelist():z.write(man,man.name)
  if 'LIRE-MOI.md' not in z.namelist():z.write(readme,readme.name)
 with zipfile.ZipFile(part) as z:
  assert not z.testzip() and len([t for t in z.namelist() if t.endswith('.glb')])==25
  for k in ordered:assert hmember(z,k['membre_zip'])==k['sha256']
 part.replace(final)
print('CATALOGUE_TERMINE',final,final.stat().st_size,digest(final),flush=True)
