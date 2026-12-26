"""Ajoute le blason brodé aux huit textures des pulls sans modifier leurs UV ni leur taille.
Usage : python tool/avatar/blason.py --entree <dossier des pulls d’origine> --sortie <dossier neuf>
À lancer après la génération des textures de base, jamais deux fois sur les mêmes fichiers.
"""
import argparse
import numpy as np,struct,json,io
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
R=Path(__file__).resolve().parents[2]
parser=argparse.ArgumentParser(description=__doc__); parser.add_argument('--entree',type=Path,required=True); parser.add_argument('--sortie',type=Path,required=True); args=parser.parse_args()
assert args.entree.resolve()!=args.sortie.resolve(), 'Choisir un nouveau dossier'
D=R/'assets/3d/eleves'; b=(D/'lina.bin').read_bytes(); n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);raw=b[28+n:]+(args.entree/'pull-3.bin').read_bytes()+(D/'commun.bin').read_bytes();p=g['meshes'][0]['primitives'][0]
def ace(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]; k={'VEC3':3,'VEC2':2,'SCALAR':1,'VEC4':4}[a['type']]; t={5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']];return np.ndarray((a['count'],k),t,raw,v.get('byteOffset',0)+a.get('byteOffset',0), (v.get('byteStride',np.dtype(t).itemsize*k),np.dtype(t).itemsize)).copy()
P=ace(p['attributes']['POSITION'])/32767; U=ace(p['attributes']['TEXCOORD_0'])/65535; T=ace(p['indices']).reshape(-1,3)
# Emblème brodé : le blason de l'école (renard stylisé, couleurs de la charte)
S=256; patch=Image.new('RGBA',(S,S));d=ImageDraw.Draw(patch)
outer=[(32,38),(128,13),(224,38),(217,151),(196,192),(128,241),(60,192),(39,151)]
inner=[(48,50),(128,30),(208,50),(201,148),(182,181),(128,221),(74,181),(55,148)]
d.polygon(outer,fill='#20354e');d.polygon(inner,fill='#fff3d4')
# couture
d.line(inner+[inner[0]],fill='#dca658',width=4,joint='curve')
d.polygon([(63,75),(108,101),(128,91),(148,101),(193,75),(184,148),(128,187),(72,148)],fill='#e77526')
d.polygon([(77,103),(106,127),(128,143),(150,127),(179,103),(171,150),(128,180),(85,150)],fill='#fff8e9')
d.ellipse((100,127,111,138),fill='#23324a');d.ellipse((145,127,156,138),fill='#23324a');d.ellipse((122,150,134,160),fill='#23324a')
# points de broderie à faible amplitude
A=np.array(patch); yy,xx=np.mgrid[:S,:S]; mod=1+0.035*np.sin(xx*1.1+yy*.3)*np.sin(yy*1.5); A[:,:,:3]=np.clip(A[:,:,:3].astype(float)*mod[:,:,None],0,255).astype('u1')
# prédétermine le masque UV en projetant le blason sur la manche gauche du vêtement, dans sa pose de référence
H=1024; overlay=np.zeros((H,H,4),dtype='u1');theta=-.52; center=np.array([.40,.035]); rot=np.array([[np.cos(theta),np.sin(theta)],[-np.sin(theta),np.cos(theta)]])
Q=(P[:,:2]-center)@rot.T; Q=Q/np.array([.115,.115])+.5; Q[:,1]=1-Q[:,1]
for t in T:
 p=P[t]; q=Q[t]; 
 if p[:,2].mean()<.03 or q.max(0).min()<0 or q.min(0).max()>1: continue
 norm=np.cross(p[1]-p[0],p[2]-p[0]); 
 if norm[2]<.1*np.linalg.norm(norm): continue
 uv=U[t]*H; lo=np.maximum(np.floor(uv.min(0)).astype(int),0);hi=np.minimum(np.ceil(uv.max(0)).astype(int),H-1)
 xx,yy=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5); pts=np.stack([xx.ravel(),yy.ravel()],-1)
 mat=np.stack([uv[1]-uv[0],uv[2]-uv[0]],axis=1)
 if abs(np.linalg.det(mat))<1e-8:continue
 bc=(pts-uv[0])@np.linalg.inv(mat).T; w=np.c_[1-bc.sum(1),bc]; ok=(w>=-.001).all(1); qp=w@q; ok&=(qp>=0).all(1)&(qp<1).all(1)
 if not ok.any():continue
 pp=pts[ok].astype(int); xy=(qp[ok]*S).astype(int); a=A[xy[:,1],xy[:,0]]; old=overlay[pp[:,1],pp[:,0]]; take=a[:,3]>old[:,3];overlay[pp[take,1],pp[take,0]]=a[take]
print('badge pixels',int((overlay[:,:,3]>0).sum()))
# Liseré de semelle : même teinte que le pull, posé en UV sur les seules faces latérales des chaussures.
sole=np.zeros((H,H),dtype=float)
for t in T:
    p=P[t]
    if p[:,1].min()>-.913 or p[:,1].max()<-.972:continue
    norm=np.cross(p[1]-p[0],p[2]-p[0])
    if abs(norm[1])>.72*np.linalg.norm(norm):continue
    uv=U[t]*H;lo=np.maximum(np.floor(uv.min(0)).astype(int),0);hi=np.minimum(np.ceil(uv.max(0)).astype(int),H-1)
    xx,yy=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5)
    pts=np.stack([xx.ravel(),yy.ravel()],-1);mat=np.stack([uv[1]-uv[0],uv[2]-uv[0]],axis=1)
    if abs(np.linalg.det(mat))<1e-8:continue
    bc=(pts-uv[0])@np.linalg.inv(mat).T; w=np.c_[1-bc.sum(1),bc];q=w@p
    ok=(w>=-.001).all(1)&(abs(q[:,1]+.943)<.017)&(abs(q[:,0])>.035)
    if not ok.any():continue
    pp=pts[ok].astype(int);alpha=np.clip((.017-abs(q[ok,1]+.943))/.007,0,1)
    sole[pp[:,1],pp[:,0]]=np.maximum(sole[pp[:,1],pp[:,0]],alpha)
print('liseré chaussures',int((sole>0).sum()),'pixels')

# texture d'origine + grain très discret sur le tissu, garde les logos, peaux, coutures et UV
colors=['#8e4fb0','#e86a92','#2f78c4','#e9b01e','#2e8b57','#c0392b','#36a8a0','#f08a3c']
O=args.sortie; O.mkdir(parents=True,exist_ok=True)
for i,c in enumerate(colors):
 old=(args.entree/f'pull-{i}.bin').read_bytes(); img=Image.open(io.BytesIO(old)).convert('RGBA'); arr=np.array(img,dtype=float); rgb=arr[:,:,:3]; target=np.array([int(c[j:j+2],16) for j in (1,3,5)])/255
 # masque de teinte : ne pas toucher au blanc des logos ou au bleu du jean
 rn=rgb/np.maximum(np.linalg.norm(rgb,axis=-1,keepdims=True),1); tn=target/np.linalg.norm(target)
 sat=(rgb.max(-1)-rgb.min(-1))/np.maximum(rgb.max(-1),1);mask=np.clip(((rn@tn)-.95)/.035,0,1)*np.clip((sat-.12)/.28,0,1)
 # garder relief du textile et introduire une finition tissu moins tachée
 smooth=np.array(img.convert('RGB').filter(ImageFilter.GaussianBlur(radius=.75)),dtype=float)
 rgb[:]=rgb*(1-.18*mask[:,:,None])+smooth*.18*mask[:,:,None]
 # Le liseré est mat et garde les ombres existantes de la semelle.
 lum=rgb@np.array([.2126,.7152,.0722]); tint=target[None,None,:]*255*(.72+.28*lum[:,:,None]/255)
 alpha=sole[:,:,None]*.82;rgb[:]=rgb*(1-alpha)+tint*alpha
 im=Image.fromarray(np.uint8(arr));im.alpha_composite(Image.fromarray(overlay)); im=im.convert('RGB')
 for quality in range(90,65,-1):
  o=io.BytesIO();im.save(o,'WEBP',quality=quality,method=6); val=o.getvalue()
  if len(val)<=len(old):break
 assert len(val)<=len(old)
 (O/f'pull-{i}.bin').write_bytes(val+b'\0'*(len(old)-len(val)));print(i,quality,len(val),len(old))
