"""Importe une planche originale générée de 4 matériaux botaniques diffus.
Usage : python importer_swatches.py planche.png id1 id2 id3 id4
Les quatre identifiants sont lus dans l'ordre haut gauche, haut droite,
bas gauche, bas droite. Ne remplace pas un swatch existant par défaut.
"""
from PIL import Image
from pathlib import Path
import hashlib,json,argparse,re
p=argparse.ArgumentParser(description=__doc__);p.add_argument('sheet',type=Path);p.add_argument('ids',nargs=4);p.add_argument('--force',action='store_true');a=p.parse_args()
assert len(set(a.ids))==4 and all(re.fullmatch(r'[a-z0-9-]+',x) for x in a.ids)
root=Path(__file__).resolve().parent/'textures_botaniques';root.mkdir(exist_ok=True);mp=root/'manifest.json';doc=json.loads(mp.read_text()) if mp.exists() else {'source':'GPT Images macro albedo reference, L’école de Riko, no external textures','materials':[]}
prev={x['id']:x for x in doc['materials']};im=Image.open(a.sheet).convert('RGB');w,h=im.size;assert min(w,h)>=800 and abs(w-h)<max(w,h)*.08
sha=hashlib.sha256(a.sheet.read_bytes()).hexdigest()
for i,id_ in enumerate(a.ids):
 if id_ in prev and not a.force:raise SystemExit(f'Swatch existant : {id_} ; pas écrasé')
for i,id_ in enumerate(a.ids):
 x=i%2*w//2;y=i//2*h//2;tile=im.crop((x+12,y+12,x+w//2-12,y+h//2-12));dest=root/(id_+'.png');tmp=dest.with_suffix('.tmp');tile.save(tmp,format='PNG');tmp.replace(dest);prev[id_]=dict(id=id_,file=dest.name,pixels=list(tile.size),sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),source='GPT Images original diffuse botanical swatch',sheet_sha256=sha,quadrant=i)
doc['materials']=list(prev.values());tmp=mp.with_suffix('.tmp');tmp.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n');tmp.replace(mp);print('Swatches présents :',len(prev),', '.join(a.ids))
