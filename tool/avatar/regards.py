"""Textures oculaires adoucies à partir des 28 iris officiels. Aucun visage externe.
Garde la couleur d'iris et crée une petite pupille douce, un blanc ivoire mat et
un cerne moins contrasté. Paquet WebP global, la taille des modèles sources ne change pas.
"""
import io,json,struct
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
D=Path(__file__).resolve().parents[2]/'assets/3d/eleves'
data=bytearray();index={}
for f in sorted(D.glob('*.bin')):
    if not f.stem.isalpha() or f.stem in ('commun','accessoires','regards'):continue
    b=f.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);local=b[28+n:];im=next(x for x in g['images'] if x['name']=='iris');v=g['bufferViews'][im['bufferView']];q=v['byteOffset'];img=np.asarray(Image.open(io.BytesIO(local[q:q+v['byteLength']])).convert('RGB'),float)/255
    H,W=img.shape[:2];y,x=np.mgrid[0:H,0:W];u=(x/(W-1)-.5)*2;v=(y/(H-1)-.5)*2;r=np.hypot(u,v)
    # Iris légèrement moins large, pupille un peu moins rigide face caméra.
    src=np.interp(r,[0,.169,.371,.435,1.5],[0,.168,.407,.435,1.5]); ratio=src/np.maximum(r,1e-8)
    sx=(u*ratio*.5+.5)*(W-1);sy=(v*ratio*.5+.5)*(H-1)
    out=np.stack([map_coordinates(img[:,:,k],[sy,sx],order=1,mode='nearest') for k in range(3)],-1)
    lum=out@np.array([.2126,.7152,.0722]);iris=np.clip((.403-r)/.055,0,1)*np.clip((r-.145)/.05,0,1)
    out=out*(1-.13*iris[:,:,None])+lum[:,:,None]*.13*iris[:,:,None]
    # Blanc nuancé, pas de blanc pur ; conserve l'ombre du haut de l'œil.
    s=np.clip((r-.38)/.08,0,1);out=out*(1-s[:,:,None]*.12)+out*np.array([1,.98,.955])*s[:,:,None]*.12
    # Adoucit le cerne de l'iris et les vaisseaux sans flouter les fibres.
    sm=gaussian_filter(out,(.75,.75,0));ring=np.exp(-((r-.368)/.033)**2)*.24+s*.15
    out=out*(1-ring[:,:,None])+sm*ring[:,:,None]
    dest=io.BytesIO();Image.fromarray(np.uint8(np.clip(out,0,1)*255)).save(dest,'WEBP',quality=84,method=6)
    buf=dest.getvalue();data.extend(b'\0'*(-len(data)%4));index[f.stem]=[len(data),len(buf)];data.extend(buf)
assert len(index)==28,len(index)
data.extend(b'\0'*(-len(data)%4));j=json.dumps(index,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
(D/'regards.bin').write_bytes(struct.pack('<I',len(j))+j+data)
print(len(index),'iris',len(j)+4+len(data),'octets')
