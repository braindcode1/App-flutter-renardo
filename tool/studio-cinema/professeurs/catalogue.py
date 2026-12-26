"""Construit le manifeste vérifiable et l'archive de livraison portable à partir des 25 sources réelles."""
import re,sys,json,hashlib,zipfile,os
from pathlib import Path
from geometrie import Asset
def digest(p):
 h=hashlib.sha256()
 with open(p,'rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()
def creer(w,dart):
 roles={i:(name,role,cls) for i,name,role,cls in re.findall(r"""Personnage\('([^']+)', "([^"]+)", "([^"]+)", '([^']*)'""",dart.read_text())}
 rig={q['id']:q for q in json.loads((w/'validation'/'identite-25.json').read_text())};kh={p['fichier'][:-4]:p for p in (json.loads(s) for s in (w/'validation'/'khronos-25.jsonl').read_text().splitlines())};assert len(rig)==len(kh)==25;ls=[]
 for i in sorted(rig):
  file=w/'glb'/(i+'.glb');g=Asset(file).g;mat=g['materials'];raw=rig[i];assert raw['sha_glb']==digest(file);assert kh[i]['erreurs']==0;name,role,subj=roles[i];ls.append({'id':i,'nom':name,'role':role,'matiere':subj,'fichier':file.name,'profil':'Cinéma / portable GLB','octets':file.stat().st_size,'sha256':raw['sha_glb'],'sha256_origine':raw['sha_source'],'squelette':raw['os'],'clips_origine_reels':raw['clips'],'samplers_inchanges':raw['canaux_samplers_copies_identiques'],'preuve_binaire_animations':raw['signature_clips_reels'],'cibles_5_maillages':raw['morphs'],'commandes_uniques':len({k for m in g['meshes'] for k in m.get('extras',{}).get('targetNames',[])}),'triangles':sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives']),'textures_embarquees':len(g['images']),'materiaux_glb':len(mat),'erreurs_khronos':kh[i]['erreurs'],'avertissements_khronos':kh[i]['avertissements']})
 (w/'Manifeste_25_professeurs.json').write_text(json.dumps({'version':'9','produit':'L’École de Riko, profils cinéma enseignants','comptage':'24 enseignants et le proviseur ; mascotte Riko exclue','modeles':ls},ensure_ascii=False,indent=2))
if __name__=='__main__':creer(Path(sys.argv[1]),Path(sys.argv[2]))
