"""A portable, subtle fleece shader on the existing Riko hoodie atlas.
The base color (including the school's logo), all geometry, rig and animations
remain exactly unchanged. Only the normal/roughness/sheen textures and two
materials are augmented in a separate studio GLB. No UV remap is attempted.
"""
import argparse,copy,io
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
from mains_studio import read_glb,write_glb,append

def srgb(a):
    a=np.asarray(a,dtype=np.float64)
    return np.where(a<=.0031308,12.92*a,1.055*np.maximum(a,0)**(1/2.4)-.055)

def texture_bytes(g,b,i):
    t=g['textures'][i];source=t.get('source',t.get('extensions',{}).get('EXT_texture_webp',{}).get('source'))
    im=g['images'][source];v=g['bufferViews'][im['bufferView']];return bytes(b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])

def imarray(raw,n):
    return np.asarray(Image.open(io.BytesIO(raw)).convert('RGB').resize((n,n),Image.Resampling.BILINEAR),dtype=np.float32)/255

def png(arr):
    out=io.BytesIO();Image.fromarray(np.rint(np.clip(arr,0,1)*255).astype('u1')).save(out,'PNG',optimize=True);return out.getvalue()

def add_texture(g,b,arr,name,sampler):
    idx=len(g['images']);g['images'].append({'name':name,'mimeType':'image/png','bufferView':append(g,b,png(arr))})
    tex=len(g['textures']);g['textures'].append({'source':idx,'sampler':sampler});return tex

def mask_cloth(base,target):
    # The existing atlas is a repainted body model. Hue/normalized RGB
    # classification limits new cotton texture to the hoodie color, avoiding
    # the shoes, cord tips, skin and logo (which must never be repainted).
    target=np.asarray(target,dtype=np.float32)
    a=base/np.maximum(np.linalg.norm(base,axis=2,keepdims=True),1e-6)
    d=np.linalg.norm(a-target/np.linalg.norm(target),axis=2)
    sat=(base.max(2)-base.min(2))/np.maximum(.05,base.max(2))
    tsat=(target.max()-target.min())/max(.05,target.max())
    norm=np.clip((.19-d)/.085,0,1)
    bright=np.clip((base.max(2)-.08)/.20,0,1)
    color=np.clip((sat-.20*tsat)/max(.08,.27*tsat),0,1)
    m=norm*bright*color
    m=m*m*(3-2*m)
    # Feather mask only ~one texel, so no sharp texture boundary.
    return gaussian_filter(m,.52).astype(np.float32)

def finish(g,b,n=1024):
    body=next(x for x in g['materials'] if x.get('name')=='Material_0')
    cuff=next(x for x in g['materials'] if x.get('name')=='Tissu')
    if body.get('extras',{}).get('studioFleeceV1'):raise ValueError('Déjà traité')
    col=body['pbrMetallicRoughness']['baseColorTexture']['index']
    nm=body['normalTexture']['index']
    rm=body['pbrMetallicRoughness']['metallicRoughnessTexture']['index']
    target=srgb(cuff['pbrMetallicRoughness']['baseColorFactor'][:3])
    base=imarray(texture_bytes(g,b,col),n)
    normal=imarray(texture_bytes(g,b,nm),n)*2-1
    mask=mask_cloth(base,target)
    area=float((mask>.5).mean())
    if not .12<area<.85:raise ValueError(f'Couverture textile suspecte {area:.3f}')
    # Existing broad garment wrinkles remain. Dampen only high-frequency
    # inherited atlas relief inside the hoodie and superpose a subtle knit
    # height field in tangent space. No destructive changes to original map.
    slow=gaussian_filter(normal,(1.15,1.15,0),mode='nearest')
    retained=normal*(1-mask[...,None]*.32)+slow*mask[...,None]*.32
    rng=np.random.default_rng(20261225);y,x=np.mgrid[0:n,0:n].astype(np.float32)
    low=gaussian_filter(rng.normal(size=(n,n)).astype(np.float32),5)
    warp=low*6
    # High-resolution but sub-pixel-scale variation: cross-knit, fine fleece.
    xx=(x+warp)*2*np.pi/4.15; yy=(y-warp)*2*np.pi/4.35
    h=.25*np.sin(xx)*np.cos(yy)+.14*np.sin(xx*1.7+yy*.31)
    h+=.08*rng.normal(size=(n,n)).astype(np.float32)
    h=gaussian_filter(h,.42,mode='wrap')
    dy,dx=np.gradient(h)
    altered=retained.copy()
    altered[...,0]-=dx*mask*.17
    altered[...,1]-=dy*mask*.17
    altered/=np.maximum(np.linalg.norm(altered,axis=2,keepdims=True),1e-6)
    normal_final=np.clip((altered+1)*.5,0,1)
    sampler=g['textures'][nm].get('sampler',0)
    normal_t=add_texture(g,b,normal_final,'FleeceNormalStudio',sampler)
    body['normalTexture']={**body['normalTexture'],'index':normal_t}
    # Physically textured roughness only on cloth, original packing R/B intact.
    oldrm=imarray(texture_bytes(g,b,rm),512)
    m=mask_cloth(imarray(texture_bytes(g,b,col),512),target)
    yy,xx=np.mgrid[0:512,0:512]
    rg=np.random.default_rng(25122026);grain=gaussian_filter(rg.normal(size=(512,512)),.65)
    cloth=np.clip(.92+.027*np.sin(xx*1.8)*np.sin(yy*1.6)+.015*grain,.82,.98)
    oldrm[...,1]=oldrm[...,1]*(1-m)+cloth*m
    rough_t=add_texture(g,b,oldrm,'FleeceRoughnessStudio',g['textures'][rm].get('sampler',0))
    body['pbrMetallicRoughness']['metallicRoughnessTexture']={'index':rough_t}
    # Optional standard glTF sheen for the textile fibres at grazing angles.
    # Masked, so shoes / logos / any non-cotton surfaces keep their old shader.
    sheen=np.repeat(m[...,None],3,axis=-1)*.71
    sheen_t=add_texture(g,b,sheen,'FleeceSheenMaskStudio',sampler)
    hue=np.clip(np.asarray(cuff['pbrMetallicRoughness']['baseColorFactor'][:3])*.20+.055,0,.24).tolist()
    body.setdefault('extensions',{})['KHR_materials_sheen']={'sheenColorFactor':hue,'sheenColorTexture':{'index':sheen_t},'sheenRoughnessFactor':.76}
    cuff.setdefault('extensions',{})['KHR_materials_sheen']={'sheenColorFactor':hue,'sheenRoughnessFactor':.77}
    if 'KHR_materials_sheen' not in g.setdefault('extensionsUsed',[]):g['extensionsUsed'].append('KHR_materials_sheen')
    body.setdefault('extras',{})['studioFleeceV1']=True
    return area

def process(src,dst):
    g,b=read_glb(src);old_g,old_b=copy.deepcopy(g),bytes(b)
    area=finish(g,b)
    for k in ('meshes','scenes','nodes','skins','animations','accessors'):
        assert g[k]==old_g[k]
    assert g['bufferViews'][:len(old_g['bufferViews'])]==old_g['bufferViews']
    assert b[:len(old_b)]==old_b
    write_glb(dst,g,b)
    print(dst.name,'mask',round(area,3),'clips',len(g['animations']),'added',dst.stat().st_size-src.stat().st_size,flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('sortie',type=Path);p.add_argument('ids',nargs='*');a=p.parse_args()
    if a.source.resolve()==a.sortie.resolve():raise ValueError('Nouveau répertoire requis')
    a.sortie.mkdir(parents=True,exist_ok=True)
    for src in sorted(a.source.glob('*.glb')):
        if not a.ids or src.stem in a.ids:process(src,a.sortie/src.name)
