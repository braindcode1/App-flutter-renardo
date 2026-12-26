"""Planche à partir de rendus réellement calculés, systématiquement distingués d'une référence d'intention."""
import sys,json,argparse
from pathlib import Path
from PIL import Image,ImageDraw
from preuves import board,font
from matieres import ANIMALS

def panels(w):
 a=w/'production-v9';manifest=json.loads((a/'Manifeste_25_professeurs.json').read_text());data={m['id']:m for m in manifest['modeles']};pw=a/'planches';pw.mkdir(exist_ok=True);imgs={}
 for i,m in data.items():
  q=i+'-neutre-3q.png';places=[a/'pilotes-lisses'/q,a/'catalogue-lisse'/q];imgs[i]=next((v for v in places if v.exists()),None)
 for grp in [True,False]:
  ids=[i for i in data if (i in ANIMALS)==grp]
  if all(imgs[i] for i in ids):
   tit='Les professeurs animaux' if grp else 'Les professeurs du potager';tag='Pelages, regards et personnalités' if grp else 'Fruits, légumes et champignon';out=pw/('Riko_12_Professeurs_Animaux.jpg' if grp else 'Riko_13_Professeurs_Vegetaux.jpg')
   board(out,[(imgs[i],data[i]['nom'],data[i]['role']) for i in ids],tit,tag+'  /  L’École de Riko  /  Portraits 3D','Rendus réels sur le même plateau Blender/Cycles. Les concepts d’intention ne figurent pas dans cette planche.',3,300)
 for grp,ids in [('Vegetaux',['carotte','fraise']),('Animaux',['ours','souris'])]:
  if not all(imgs[i] for i in ids):continue
  rows=[]
  for i in ids:
   old=w/'rendus/source-reelle-lisse'/(i+'-neutre-3q.png')
   if not old.exists():break
   rows.extend([(old,data[i]['nom']+' · Origine','GLB autonome de départ'),(imgs[i],data[i]['nom']+' · Studio','Sculpture V9 et matériaux cinéma')])
  if len(rows)==4:board(pw/('Avant_apres_'+grp+'.jpg'),rows,'De l’original au studio','L’École de Riko  /  '+('Carotin et Fraisie' if grp=='Vegetaux' else 'Bruno et Plume')+'  /  même pose et plateau','Deux vrais modèles rendus dans Blender/Cycles ; aucun concept généré dans cette comparaison.',2,385)
 for typ,poses in [('Angles',[('neutre','face','Face'),('neutre','3q','Trois-quarts'),('neutre','profil','Profil')]),('Expressions',[('clin','3q','Clin d’œil'),('parler','face','Bouche parlée'),('bonjour','plein-pied','Saluer')])]:
  rows=[];missing=False
  for i in ['ours','carotte','fraise','souris']:
   for pose,v,lb in poses:
    src=imgs[i] if pose=='neutre' and v=='3q' else a/'expressions-lisses'/(i+'-'+pose+'-'+v+'.png')
    if not src or not src.exists():missing=True;continue
    rows.append((src,data[i]['nom'],lb))
  if not missing:board(pw/('Riko_4_Professeurs_'+typ+'.jpg'),rows,'Quatre personnages, trois '+('angles' if typ=='Angles' else 'gestes'),'Épreuve de sculpture' if typ=='Angles' else 'Déformations des modèles réels : paupières, bouche, bras et doigts','Modèles cinéma V9. Camera et géométrie 3D réelles. Le salut provient de la piste historique Wave_One_Hand.',3,290)
 # Optional contact sheet: these are genuine realtime WebGL frames. Label method explicitly, don't compare its highlights to Cycles.
 if (a/'validation'/'webgl-25.json').exists():
  for grp in ['poses-grands']:
   pics=a/'webgl-25';rows=[(pics/(i+'-'+k+'.png'),data[i]['nom'],lb) for i in ['ours','carotte','fraise','souris'] for k,lb in [('repos','Repos'),('clin','Clin d’œil'),('parole','Phonème ouvert'),('coucou','Salut')]]
   if all(p.exists() for p,_,_ in rows):board(pw/'GLB_portable_quatre_poses.jpg',rows,'Preuve du GLB portable','Quatre profils, quatre poses  /  vrai moteur WebGL, hors ligne','Le navigateur lit directement les fichiers téléchargés. Main et corps bougent : le cadrage de visage ne suit pas le personnage.',4,224)
 if (a/'validation'/'gestes-webgl.json').exists():
  q=json.loads((a/'validation'/'gestes-webgl.json').read_text());g=q['results'][0];rows=[]
  if len(g.get('clips',[]))==12:
   from gestes_classe import NAMES,TITLES
   for k,t in zip(NAMES,TITLES):
    p=a/'gestes/illustrations'/('Bruno_30_gestes-Classe_'+k+'.png');rows.append((p,t,'Pose extraite du nouveau clip'))
   if all(p.exists() for p,_,_ in rows):board(pw/'Douze_gestes_de_classe.jpg',rows,'Douze gestes pour enseigner','Bruno  /  bibliothèque de gestes de classe  /  poses rendues en WebGL','La banque pilote le squelette, bras et doigts compris. Elle ne remplace aucun clip historique.',3,256)
if __name__=='__main__':panels(Path(sys.argv[1]).resolve())
