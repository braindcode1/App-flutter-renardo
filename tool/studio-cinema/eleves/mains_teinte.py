"""Match the dorsal hand pigmentation to the actual avatar face.
This does not change the character's skin tone, only reconciles the older,
brighter separate hand atlas with the existing rendered face's vertex pigment.
Palms and nail beds retain their natural, softly lighter variation.
Opt-in studio variant; independent of geometry, skin and animation.
"""
import argparse,io,copy
from pathlib import Path
import numpy as np
from PIL import Image
from mains_studio import read_glb,write_glb,array
from tissus_studio import texture_bytes,add_texture

def linear(s):
    return np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4)
def srgb(a):
    return np.where(a<=.0031308,12.92*a,1.055*np.maximum(a,0)**(1/2.4)-.055)
def smooth(t):
    t=np.clip(t,0,1);return t*t*(3-2*t)
def source_image(g,b,t):
    return np.asarray(Image.open(io.BytesIO(texture_bytes(g,b,t))).convert('RGB'),dtype='f8')/255.
def finish(g,b):
    mat=next(m for m in g['materials'] if m.get('name')=='MainCinqDoigts')
    nail=next((m for m in g['materials'] if m.get('name')=='OnglesNaturelsStudio'),None)
    if mat.get('extras',{}).get('harmonisationPeauV1'):raise ValueError('Déjà harmonisé')
    face=next(p for m in g['meshes'] if m.get('name')=='Tete' for p in m['primitives'] if g['materials'][p['material']]['name']=='Peau')
    col=array(g,b,face['attributes']['COLOR_0'])[:,:3]
    pigment=np.median(col,axis=0)
    # Dark/light identity preserved exactly at the source face. Target dorsum
    # slightly brighter than face to account for different anatomical area.
    if not np.all((pigment>.002)&(pigment<.99)):raise ValueError('Colorimétrie visage inattendue')
    pbr=mat['pbrMetallicRoughness'];ti=pbr['baseColorTexture']['index'];orig=source_image(g,b,ti);L=linear(orig)
    h,w,_=L.shape;dorsal=np.mean(L[:,:int(w*.30)],axis=(0,1))
    ratio=np.clip(1.15*pigment/np.maximum(dorsal,1e-8),.64,1.12)
    # Palms have less melanin, especially for deeper complexions. Keep their
    # differential tone, simply reduce the mismatch of dorsal skin.
    u=np.arange(w)/max(w-1,1);weight=1-.33*smooth((u-.35)/.42)
    factor=1+(ratio[None,None,:]-1)*weight[None,:,None]
    new=np.clip(L*factor,0,1)
    tx=add_texture(g,b,srgb(new),'PeauMainsHarmonisee',g['textures'][ti].get('sampler',0))
    pbr['baseColorTexture']={**pbr['baseColorTexture'],'index':tx}
    if nail:
        npbr=nail['pbrMetallicRoughness'];nt=npbr['baseColorTexture']['index'];nc=linear(source_image(g,b,nt))
        # Nail bed translucency appears softer against corrected skin. Keep
        # pale tip and rosy bed; apply only 42% of the dorsal correction.
        shade=1+.42*(ratio-1)
        nout=np.clip(nc*shade[None,None,:],0,1)
        q=add_texture(g,b,srgb(nout),'OnglesHarmonises',g['textures'][nt].get('sampler',0))
        npbr['baseColorTexture']={**npbr['baseColorTexture'],'index':q}
    mat.setdefault('extras',{})['harmonisationPeauV1']=True
    result=np.mean(new[:,:int(w*.30)],axis=(0,1))
    return dict(face=pigment.tolist(),main_avant=dorsal.tolist(),main_apres=result.tolist(),multiplicateur=ratio.tolist())
def process(src,dst):
    g,b=read_glb(src);old_g,old_b=copy.deepcopy(g),bytes(b);r=finish(g,b)
    for k in ('meshes','scenes','nodes','skins','animations','accessors'):assert old_g[k]==g[k]
    assert b[:len(old_b)]==old_b
    assert g['bufferViews'][:len(old_g['bufferViews'])]==old_g['bufferViews']
    write_glb(dst,g,b);print(Path(dst).name,r)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('sortie',type=Path);p.add_argument('ids',nargs='*');a=p.parse_args()
    if a.source.resolve()==a.sortie.resolve():raise ValueError('Sortie distincte obligatoire')
    a.sortie.mkdir(parents=True,exist_ok=True)
    for f in sorted(a.source.glob('*.glb')):
        if not a.ids or f.stem in a.ids:process(f,a.sortie/f.name)
