"""Couleur du vrai vêtement : choisir dans l'atlas d’origine une plage continue sans visage, motif ni œillet et l'échantillonner sur la parementure par un second jeu d'UV standard glTF."""
from geometrie import *
from scipy.ndimage import distance_transform_edt
from PIL import Image
import io

def rectangle(f,src=None):
 a=f.b.a;pr=a.g['meshes'][0]['primitives'][0];at=pr['attributes'];P=a.ac(at['POSITION']);I=a.ac(pr['indices']).reshape(-1,3);q=P[I].mean(1);m=(q[:,1]>-.18)&(q[:,1]<-.015)&(np.abs(q[:,0])>.13)&(np.abs(q[:,0])<.255)&(q[:,2]>.14);uv=a.ac(at['TEXCOORD_0'])[I[m]].mean(1)%1.;ti=a.g['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index'];v=a.g['bufferViews'][a.g['images'][a.g['textures'][ti]['source']]['bufferView']];pos=v.get('byteOffset',0);im=np.array(Image.open(io.BytesIO(a.raw[pos:pos+v['byteLength']])).convert('RGB'),'f4');h,w=im.shape[:2];ix=np.round(uv*[w-1,h-1]).astype(int);C=im[ix[:,1],ix[:,0]];med=np.median(C,axis=0);threshold=max(20.,np.linalg.norm(med)*.17);mask=np.linalg.norm(im-med,axis=2)<threshold;dd=distance_transform_edt(mask);k=np.argmax(dd[ix[:,1],ix[:,0]]);px,py=ix[k];rad=min(int(dd[py,px]*.50),37);assert rad>=3,(f.id,rad,med);sx=rad*2/w/5.5;sy=rad*2/h/1.52;ox=(px-rad)/w;oy=(py-rad)/h;return ti,[float(sx),float(sy),float(ox),float(oy)]
