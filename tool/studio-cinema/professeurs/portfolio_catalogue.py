"""Planche de vrais GLB : le chemin des images détermine explicitement si ce sont des portraits natifs Cycles ou une projection CPU de contrôle."""
from pathlib import Path
import sys,json
from matieres import ANIMALS
from preuves import board
p=Path(sys.argv[1]).resolve();method=sys.argv[2] if len(sys.argv)>2 else 'CPU';assert method in ('CPU','Cycles');q=json.loads((p/'Manifeste_25_professeurs.json').read_text());m={e['id']:e for e in q['modeles']};src=p/('apercus-cpu' if method=='CPU' else 'portraits-studio');out=p/'planches';out.mkdir(exist_ok=True);families={'Le jardin des enseignants':['carotte','fraise','tomate','brocoli','champignon','aubergine','citrouille','petitpois','pomme','poire','citron','orange','myrtille'],'Les enseignants animaux':['ours','souris','chat','loup','faon','herisson','mouton','raton','blaireau','castor','marmotte','ecureuil']};assert set(sum(families.values(),[]))==set(m)
for title,ids in families.items():
 for idx,grp in enumerate([ids[:6],ids[6:]]):
  settype='Vegetaux' if ids[0]=='carotte' else 'Animaux';imgs=[(src/(i+('.jpg' if method=='CPU' else '-neutre-3q.png')),m[i]['nom'],m[i]['role']) for i in grp]
  if not all(a.is_file() for a,_,_ in imgs):continue
  desc='Modèles GLB définitifs  /  projection CPU, textures du fichier.' if method=='CPU' else 'Scènes natives définitives  /  éclairage studio Cycles.';board(out/(settype+'_'+method+'_V16_'+str(idx+1)+'.jpg'),imgs,title+'  '+str(idx+1)+'/2',desc,'L’École de Riko  /  Même rig compatible : 18 mouvements historiques + 12 gestes de classe par personnage.',3 if len(grp)<=6 else 4,290)
