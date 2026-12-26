"""Construire les GLB AVATAR PROF CINÉMA. Usage : python prof_cinema.py INPUT OUTPUT [ids...] --version 9
Les entrées sont les 25 GLB autonomes d'export_professeurs.py. Le profil de jeu n'est ni lu ni écrit.
"""
import argparse,zlib,hashlib
from signatures import *
from portrait_vivant import preparer as preparer_portrait,sculpter as sculpter_portrait,nez as nez_bruno,matiere as matiere_vivante,finir_sourcils
from pelages_complexes import hmask as base_herisson,quills,toison,oreilles_laine,museau_laina,nez_laina,nez_pico
from bouquets import construire as bouquets_brocoli
from botanique_complexe import fusion,brocoli,champignon,silhouette_complexe
from atelier_costume import veste
from encolure import garnir as garnir_encolure,enlever_revers_decoupe
from costume_original import selection as selection_vetement,sous_pull
from portrait_final import finaliser
from botanique import caractere,vrais_akenes,calice,radicelles,autres_especes,signatures_botaniques
from occlusion_expression import corriger as corriger_occlusion
from raccord_machoire import ajouter as raccorder_machoire
from pathlib import Path

def make(src,dest,version=9):
 k=src.stem;a=Asset(src);g=a.g;b=Build(a);b.version=version;rng=np.random.default_rng(zlib.crc32(k.encode()));m=mats(a,k,rng,version);f=Face(k,b,m,version);
 if version>=20:preparer_portrait(f)
 if version>=7:caractere(f)
 if version>=8:autres_especes(f)
 if version>=13:silhouette_complexe(f)
 if version>=2:refine(f);neck(f)
 if version>=3:finitions_optiques(f)
 if version>=4:pre(f)
 if version>=11:fusion(f)
 if version>=18 and f.id=='herisson':base_herisson(f)
 if version>=19 and f.id=='mouton':museau_laina(f)
 if version>=20:sculpter_portrait(f)
 if version>=4:full_atlas(f,a);sous_pull(f) if version>=10 else veste(f,src) if version>=9 else vraie_capuche(f,src)
 if (version>=16 and f.id=='champignon' or version>=17 and f.id=='brocoli' or version>=19):garnir_encolure(f,src)
 if version>=20:matiere_vivante(f)
 f.head();f.eyes();
 if version>=22:finir_sourcils(f)
 if version<11 or f.animal:(nez_bruno(f) if version>=20 and f.id=='ours' else nez_laina(f) if version>=19 and f.id=='mouton' else nez_pico(f) if version>=19 and f.id=='herisson' else f.nose())
 f.mouth();lunettes_v3(f) if version>=3 else f.glasses()
 if f.animal:
  oreilles_laine(f) if version>=18 and f.id=='mouton' else ears(f)
  (quills if version>=18 and f.id=='herisson' else toison if version>=18 and f.id=='mouton' else sculpt_locks if version>=2 else hair)(f,rng)
 else:
  if version>=14 and f.id=='brocoli':bouquets_brocoli(f,rng)
  elif version>=11 and f.id=='brocoli':brocoli(f,rng)
  elif version>=11 and f.id=='champignon':champignon(f,rng)
  elif version>=7 and f.id in ['fraise','tomate','aubergine']:calice(f,rng)
  else:feuillage_carotte(f,rng) if f.id=='carotte' and version>=4 else plants(f,rng)
  if version>=7 and f.id=='carotte':radicelles(f)
  if version>=8 and not (version>=11 and f.id in ['brocoli','champignon']):signatures_botaniques(f,rng)
  if f.id=='fraise' and version>=2:vrais_akenes(f) if version>=7 else seed_hd(f)
 if version>=4:
  if f.id=='castor':beaver(f)
  elif f.id=='champignon' and version<11:gills(f)
  elif f.id=='myrtille':crown_berry(f)
 if version>=6:corriger_occlusion(f)
 if version>=8:finaliser(f)
 if version>=5:raccorder_machoire(f)
 # Preserve original clothes (including embroidered subject), hands, feet and all sub-neck props.
 pr=g['meshes'][0]['primitives'][0];at=pr['attributes'];P=a.ac(at['POSITION']);J=a.ac(at['JOINTS_0']);W=a.ac(at['WEIGHTS_0']);I=a.ac(pr['indices']).reshape(-1,3);dominant=(W*np.isin(J,[5,6,7,27,28,29,30,31])).sum(1);q=P[I].mean(1);keep=(dominant[I].mean(1)<.47)&(q[:,1]<.222);
 if version>=2:keep=collar(a,src,at,I,q,keep)
 if version>=5:
  # Retire le haut de l’ancienne capuche désormais couvert par le nouveau col en jersey fermé.
  keep &= ~((q[:,1]>.099)&(np.abs(q[:,0]+.008)<.303)&(q[:,2]>-.222)&(q[:,2]<.252))
 if version>=9:
  keep &= ~((q[:,1]>-.015)&(np.abs(q[:,0]+.008)<.275)&(q[:,2]>-.204)&(q[:,2]<.33))
 if version>=10:keep=selection_vetement(src)
 if (version>=16 and f.id=='champignon' or version>=17 and f.id=='brocoli' or version>=19):keep=enlever_revers_decoupe(f,q,keep)
 I=I[keep];pr['indices']=a.acc(I,'SCALAR',5123,bounds=True,elem=True);g['materials'][pr['material']]['pbrMetallicRoughness']['metallicFactor']=0.; g['materials'][1]['pbrMetallicRoughness']['roughnessFactor']=.76
 # Original tail/backpack remains byte-exact (vertices, skin weights, UVs); only replaced ear, fruit-shell and crown faces are retired.
 acc=next((m for m in g['meshes'] if m['name']=='Accessoires'),None)
 if acc is not None:
  orig=acc['primitives'];kept=[]
  for p in orig:
   pos=a.ac(p['attributes']['POSITION']);inds=a.ac(p['indices']).reshape(-1,3);sel=pos[inds].mean(1)[:,1]<-.015
   if np.any(sel):p['indices']=a.acc(inds[sel],'SCALAR',5123 if len(pos)<65535 else 5125,bounds=True,elem=True);kept.append(p)
  acc['primitives']=kept+b.prims('Accessoires-HD');acc.setdefault('extras',{})['RikoStudio']='historical lower-body props + independently sculpted species parts, spectacles, eyes and nose'
 else:
  # Lupo is the single teacher without an Accessoires node. Keep every original node and
  # sampler target unchanged: put accessory geometry on its existing non-morph skinned body.
  g['meshes'][0]['primitives'].extend(b.prims('Accessoires-HD'))
 for mesh in (m for m in g['meshes'] if m.get('extras',{}).get('targetNames')):
  name=mesh['name'];keys=mesh['extras']['targetNames'];mm=b.prims(name,keys);assert mm,name;mesh['primitives']=mm
 g['asset'].setdefault('extras',{})['rikoProfCinema']={'version':int(version),'species':k,'source':hashlib.sha256(src.read_bytes()).hexdigest(),'purpose':'cinematic / not in mobile bundle','clips':18,'morphs':32}
 a.write(dest);print(k,dest.stat().st_size,sum(len(q['primitives']) for q in g['meshes']),'primitives',flush=True)
if __name__=='__main__':
 arg=argparse.ArgumentParser(description=__doc__);arg.add_argument('debut',type=Path);arg.add_argument('fin',type=Path);arg.add_argument('ids',nargs='*');arg.add_argument('--version',type=int,choices=range(1,23),default=9);p=arg.parse_args();p.fin.mkdir(parents=True,exist_ok=True)
 for k in p.ids or sorted(PROFILES):make(p.debut/(k+'.glb'),p.fin/(k+'.glb'),p.version)
