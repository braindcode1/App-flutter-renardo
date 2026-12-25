"""Planches documentaires : uniquement des fichiers rendus, jamais des images IA. OIDN est un filtre de débruitage conventionnel optionnel."""
import os,re,sys,tempfile,subprocess,argparse
from pathlib import Path
import numpy as np
from PIL import Image,ImageFont,ImageDraw

def denoise(src,dest,oidn):
 o=Path(oidn);p=np.asarray(Image.open(src).convert('RGB')).astype('f4')/255.
 with tempfile.TemporaryDirectory(dir=str(Path(dest).parent)) as tmp:
  fi=Path(tmp)/'entree.pfm';fo=Path(tmp)/'sortie.pfm'
  with open(fi,'wb') as f:f.write(f'PF\n{p.shape[1]} {p.shape[0]}\n-1\n'.encode());f.write(np.flipud(p).astype('<f4').tobytes())
  subprocess.run([str(o.resolve()),'-d','cpu','--ldr',str(fi),'--srgb','--threads','1','--maxmem','240','-q','h','-o',str(fo)],check=True,stdout=subprocess.DEVNULL)
  with open(fo,'rb') as f:
   magic=f.readline().strip();w,h=map(int,f.readline().split());scale=float(f.readline());v=np.frombuffer(f.read(),'<f4' if scale<0 else '>f4').reshape(h,w,3);v=np.flipud(v)*abs(scale)
  Image.fromarray(np.uint8(np.clip(v,0,1)*255+.5)).save(dest,compress_level=4)

def font(size,bold=False):
 f='/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf';return ImageFont.truetype(f,size)
def board(path,rows,title,sub,footer,cols=None,width=330):
 # rows: each (render_path, label, subtitle); no change of proportions.
 cols=cols or min(4,len(rows));tile_h=round(width*1.1);side=32;gx=10;gap=10;top=106;bottom=47;nr=(len(rows)+cols-1)//cols;line=tile_h+62;w=side*2+cols*width+(cols-1)*gx;h=top+nr*line+(nr-1)*gap+bottom;bg=(247,241,231);im=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(im);d.text((side,18),title,font=font(30,True),fill=(56,39,34));d.text((side,65),sub,font=font(17),fill=(98,72,61))
 for i,(src,label,subt) in enumerate(rows):
  x=side+(i%cols)*(width+gx);y=top+(i//cols)*(line+gap);art=Image.open(src).convert('RGB');art.thumbnail((width,tile_h),Image.Resampling.LANCZOS);im.paste(art,(x+(width-art.width)//2,y+(tile_h-art.height)//2));d.text((x+1,y+tile_h+9),label,font=font(18,True),fill=(61,43,34));d.text((x+1,y+tile_h+35),subt,font=font(14),fill=(96,70,56));
 d.text((side,h-32),footer,font=font(13),fill=(103,81,69));im.save(path,quality=94,optimize=True)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('src',type=Path);p.add_argument('dest',type=Path);p.add_argument('--oidn',required=True);a=p.parse_args();a.dest.mkdir(parents=True,exist_ok=True)
 for src in sorted(a.src.glob('*.png')):
  dst=a.dest/src.name
  if dst.exists() and dst.stat().st_mtime>=src.stat().st_mtime:continue
  denoise(src,dst,a.oidn);print('OIDN',dst.name,flush=True)
