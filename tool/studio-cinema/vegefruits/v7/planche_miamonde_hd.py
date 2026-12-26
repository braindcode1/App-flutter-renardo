"""Assemble des captures Three.js de véritables GLB exportés en planches imprimables."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
p=argparse.ArgumentParser();p.add_argument('sortie',type=Path);p.add_argument('captures',type=Path);p.add_argument('destination',type=Path);a=p.parse_args()
models=[x for x in json.loads((a.sortie/'manifest.json').read_text())['models'] if x['id']!='fadasse-studio'];a.destination.mkdir(parents=True,exist_ok=True)
def font(size,bold=False):
 return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size)
pages=(len(models)+19)//20
for pg in range(pages):
 sheet=Image.new('RGB',(1400,2320),'#f8f1df');d=ImageDraw.Draw(sheet);d.text((55,35),'MIAMONDE | Matières botaniques V7',font=font(46,True),fill='#344639');d.text((57,100),f'Rendus des vrais fichiers GLB • Planche {pg+1}/{pages}',font=font(24),fill='#566659')
 for i,m in enumerate(models[20*pg:20*(pg+1)]):
  x,y=55+i%4*330,150+i//4*425;d.rounded_rectangle((x,y,x+305,y+400),radius=22,fill='#ebe0ca')
  im=Image.open(a.captures/f"{m['id']}.png").convert('RGB');im.thumbnail((300,330),Image.Resampling.LANCZOS);sheet.paste(im,(x+(305-im.width)//2,y+5));d.text((x+12,y+340),m['nom'],font=font(25,True),fill='#344639');d.text((x+12,y+373),'183 clips + rig' if m['rig'] else 'Nuage articulé (studio)',font=font(16),fill='#5b6359')
 sheet.save(a.destination/f'Miamonde_Distribution_GLBS_{pg+1}.jpg',quality=90)
