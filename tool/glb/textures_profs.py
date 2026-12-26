"""Textures HD des 25 professeurs historiques, sans retoucher UV, rig, ou clips.
Fabrique un pack de deux textures par personnage et, avec --preview, les GLB
autonomes de contrôle. Le pack n'inclut ni Riko ni le fichier de gestes partagé.

python tool/glb/textures_profs.py assets/3d/profs dossier-sortie [ids...] --preview
"""
import argparse, io, json, struct, zlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter

VEGE={'aubergine','brocoli','carotte','champignon','citron','citrouille','fraise','myrtille','orange','petitpois','poire','pomme','tomate'}
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}

def lissage(t):
    x=np.clip(t,0.,1.);return x*x*(3-2*x)
def ga(t):return np.exp(-t*t)
def webp(a,quality):
    f=io.BytesIO();Image.fromarray(np.uint8(np.clip(a,0,255))).save(f,'WEBP',quality=quality,method=6);return f.getvalue()

def modele(fichier):
    f=fichier.read_bytes();n=struct.unpack_from('<I',f,12)[0]
    g=json.loads(f[20:20+n]);raw=f[28+n:];A=g['accessors'];V=g['bufferViews']
    def ac(i):
        a=A[i];v=V[a['bufferView']];dt=np.dtype(CT[a['componentType']]);d=NC[a['type']]
        x=np.ndarray((a['count'],d),dtype=dt,buffer=raw,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',dt.itemsize*d),dt.itemsize))
        return np.maximum(x/np.iinfo(dt).max,-1) if a.get('normalized') else x
    def img(nom):
        i=next(i for i in g['images'] if i['name']==nom);v=V[i['bufferView']]
        return np.asarray(Image.open(io.BytesIO(raw[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')).astype(np.float32)
    return g,raw,ac,img

def masques(g,ac,shape):
    """Peint des zones anat. dans l'atlas d'origine, via ses vrais triangles et UV.
    Les bords de chaque îlot sont élargis de quelques texels pour la filtration.
    """
    h,w=shape;pr=g['meshes'][0]['primitives'][0];a=pr['attributes']
    P=ac(a['POSITION']); uv=ac(a['TEXCOORD_0']); t=ac(pr['indices']).reshape(-1,3)
    if len(P)!=21611:raise ValueError('Maillage historique attendu')
    x,y,z=P.T
    head=lissage((y-.10)/.16)
    # Zones du museau et sous les yeux : ne pas recolorer le sommet de la tête.
    muzzle=lissage((y-.08)/.10)*lissage((.39-y)/.08)*lissage((z-.20)/.10)
    # Tissu : haut, manches, bas du pull ; exclut les mains et la tête.
    cloth=lissage((y+.49)/.14)*lissage((.16-y)/.13)*lissage((.58-np.abs(x))/.06)
    def raster(v):
        V=(uv*np.array([w-1,h-1])).astype(np.int32)
        im=Image.new('L',(w,h));d=ImageDraw.Draw(im)
        qq=np.clip(v[t].mean(1)*255,0,255).astype('uint8')
        for tri,c in zip(t,qq):
            if c>1:d.polygon([tuple(x) for x in V[tri]],fill=int(c))
        return np.asarray(im.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.4))).astype(np.float32)/255
    return raster(head),raster(muzzle),raster(cloth)

def texture(fichier):
    id=fichier.stem;veg=id in VEGE;g,b,ac,img=modele(fichier)
    C=img('Image_0');A=img('Image_1');h,w=C.shape[:2]
    head,muzzle,cloth=masques(g,ac,(h,w))
    y,x=np.mgrid[:h,:w].astype(np.float32);u=x/(w-1);v=y/(h-1)
    r,gg,bb=np.moveaxis(C,-1,0);mi=C.min(2);ma=C.max(2);lum=(r*.2126+gg*.7152+bb*.0722)
    sat=(ma-mi)/np.maximum(ma,1)
    # Même atlas UV chez tous les professeurs. L'iris et la sclère sont des
    # îlots reconnaissables ; aucune texture de pelage ne doit passer dessus.
    eye=np.maximum(ga((u-.617)/.050)*ga((v-.646)/.052),ga((u-.711)/.050)*ga((v-.946)/.046))
    protect=np.clip(eye*3,0,1)
    mask=head*(1-protect)*lissage((lum-22)/55)
    fabric=cloth*(1-protect)*lissage((lum-35)/38)*lissage((sat-.10)/.18)
    rng=np.random.default_rng(zlib.crc32(id.encode()))
    def bruit(shape,sigma):
        p=gaussian_filter(rng.normal(size=shape),sigma=sigma);p/=max(.001,p.std());return p.clip(-2.2,2.2)
    # Les animaux ont un pelage orienté avec de fines mèches ; les végétaux,
    # une peau organique : pores du citron, grain des agrumes ou peau lustrée.
    if veg:
        grain=bruit((h,w),(.66,.65))*.65+bruit((h,w),(3.1,3.2))*.35
        force=.037 if id in {'citron','orange','carotte','fraise','citrouille','brocoli'} else .022
    else:
        grain=bruit((h,w),(3.4,.51))*.68+bruit((h,w),(6,2.1))*.32;force=.072
    knit=np.sin(x*1.6+.5*np.sin(y*.95))*np.sin(y*.83)
    D=C.copy();D*=1+(force*grain*mask+.041*knit*fabric)[...,None]
    # Les anciens végétaux étaient des variantes du même animal et portaient
    # un masque de museau crème. Réchauffe doucement cette zone vers la couleur
    # naturelle du fruit, sans uniformiser les graines, le nez ou le regard.
    if veg:
        fruits=(mask>.75)&(sat>.38)&(lum>55)&(lum<240)&(muzzle<.5)
        if np.count_nonzero(fruits)>100:
            couleur=np.median(C[fruits],axis=0)
            creme=lissage((lum-128)/65)*lissage((.46-sat)/.24)*muzzle*(1-protect)
            # Préserver une joue plus claire que le front ; garder l'ombre déjà peinte.
            clair=np.clip(.96+.22*(lum-lum[fruits].mean())/255,.86,1.15)
            target=np.clip(couleur[None,None,:]*clair[:,:,None],0,255)
            blend=.74*creme
            D=D*(1-blend[...,None])+target*blend[...,None]
    else:
        D[...,0]+=2.8*mask;D[...,2]-=1.7*mask
    # Iris de toutes les couleurs, fibres radiales sans changer leur teinte.
    sclera=protect*lissage((mi-175)/65)
    D[...,0]-=2*sclera;D[...,1]-=5*sclera;D[...,2]-=9*sclera
    for cx,cy,rx,ry in [(957.5,994.,29.,29.),(1071.25,1463.25,29.,29.)]:
        X=(x-cx*w/1536)/(rx*w/1536);Y=(y-cy*h/1536)/(ry*h/1536)
        rr=np.hypot(X,Y);theta=np.arctan2(Y,X)
        ann=lissage((rr-.58)/.09)*lissage((1.015-rr)/.13)*lissage((ma-35)/35)*lissage((235-mi)/55)
        fibres=np.sin(theta*31+rr*9+.8*np.sin(theta*11))+.6*np.sin(theta*53-rr*6)
        ring=ga((rr-.77)/.16)
        D+=ann[...,None]*((.19*ring+.07*fibres)[...,None]*(C*.70+np.array([9.,6.,3.])))
    # Douceur du nez existant : grain satiné, pas de nouveau point noir.
    nose_uv=np.maximum(ga((u-.177)/.025)*ga((v-.362)/.018),ga((u-.677)/.025)*ga((v-.764)/.021))
    nose=np.clip(nose_uv*2,0,1)*lissage((85-ma)/65)
    if not veg:D+=nose[...,None]*[13.,7.,4.]
    D+=nose[...,None]*grain[...,None]*1.3
    # Microrelief dans l'espace tangent du normal map (vecteurs renormalisés).
    nh,nw=A.shape[:2]
    def resize(k):return np.asarray(Image.fromarray(np.uint8(np.clip(k,0,1)*255)).resize((nw,nh),Image.Resampling.LANCZOS)).astype(float)/255
    mh,mf=resize(mask),resize(fabric)
    if veg:hg=bruit((nh,nw),(.7,.7));amp=.16 if force>.03 else .08
    else:hg=bruit((nh,nw),(3.4,.49));amp=.28
    dy,dx=np.gradient(hg);iy,ix=np.mgrid[:nh,:nw];rel=np.sin(ix*1.4+.55*np.sin(iy))*np.sin(iy*.93);gy,gx=np.gradient(rel)
    normal=A/127.5-1
    normal[...,0]-=amp*dx*mh+.14*gx*mf;normal[...,1]-=amp*dy*mh+.14*gy*mf
    normal/=np.maximum(np.linalg.norm(normal,axis=-1,keepdims=True),1.e-6)
    return {'Image_0':webp(D,88),'Image_1':webp((normal+1)*127.5,86)}

def preview(source,remplacements,gestes,output):
    g,b,_,_=modele(source);V=g['bufferViews'];tail=g['buffers'][0]['byteLength']-len(b)
    if tail!=len(gestes):raise ValueError('Banque commune absente ou incohérente')
    changes={im['bufferView']:remplacements[im['name']] for im in g['images'] if im['name'] in remplacements}
    views=sorted(range(len(V)),key=lambda i:V[i].get('byteOffset',0));out=bytearray()
    for i in views:
        v=V[i];off=v.get('byteOffset',0);length=v['byteLength']
        if off>=len(b):continue
        while len(out)%4:out.append(0)
        data=changes.get(i,b[off:off+length]);v['byteOffset']=len(out);v['byteLength']=len(data);out.extend(data)
    while len(out)%4:out.append(0)
    # Le seul buffer d'animation était le dernier du GLB local ; le repérer via ses canaux.
    anim={g['accessors'][j]['bufferView'] for a in g['animations'] for s in a['samplers'] for j in (s['input'],s['output'])}
    if len(anim)!=1:raise ValueError('Animation non mutualisée')
    V[next(iter(anim))]['byteOffset']=len(out)
    g['buffers'][0]['byteLength']=len(out)+len(gestes)
    js=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();js+=b' '*(-len(js)%4)
    output.write_bytes(struct.pack('<III',0x46546c67,2,28+len(js)+len(out)+len(gestes))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(out)+len(gestes),0x004e4942)+out+gestes)

def main():
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('source',type=Path);a.add_argument('sortie',type=Path);a.add_argument('ids',nargs='*');a.add_argument('--preview',action='store_true');a.add_argument('--mobile',action='store_true',help='génère un petit patch par professeur pour éviter de charger toute la galerie');p=a.parse_args()
    p.sortie.mkdir(parents=True,exist_ok=True);data=bytearray();meta={}
    gestes=(p.source/'gestes.bin').read_bytes()
    ids=p.ids or [f.stem for f in sorted(p.source.glob('*.bin')) if f.stem not in {'gestes','riko','finition-textures'} and not f.stem.startswith('texture-')]
    for id in ids:
        if id in {'gestes','riko'}:raise ValueError(id)
        source=p.source/(id+'.bin');rep=texture(source);meta[id]={'sourceLength':source.stat().st_size,'images':{}}
        for nom,tex in rep.items():meta[id]['images'][nom]=[len(data),len(tex)];data.extend(tex)
        if p.preview:preview(source,rep,gestes,p.sortie/(id+'.glb'))
        if p.mobile:
            mm={'sourceLength':source.stat().st_size,'images':{}};raw=bytearray()
            for k,v in rep.items():mm['images'][k]=[len(raw),len(v)];raw.extend(v)
            mj=json.dumps({'version':1,'modeles':{id:mm}},separators=(',',':')).encode();(p.sortie/('texture-'+id+'.bin')).write_bytes(struct.pack('<I',len(mj))+mj+raw)
        print(id,{k:len(v) for k,v in rep.items()},flush=True)
    js=json.dumps({'version':1,'modeles':meta},separators=(',',':')).encode()
    (p.sortie/'finition-textures.bin').write_bytes(struct.pack('<I',len(js))+js+data)
if __name__=='__main__':main()
