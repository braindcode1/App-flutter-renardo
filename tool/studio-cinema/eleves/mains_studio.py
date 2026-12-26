"""Materials and micro-roughness of the existing five-finger hands, GLB portable.

A non-destructive post-process, after export of the original rig/animations.
Separates already-modelled nails from skin using their existing UV coordinates;
the original vertices, weights, bind transforms, morphs and animation samples remain unchanged. The optional nail primitive carries its own position/normal stream with a sub-3.1 mm local rounding only; the hand skin remains untouched.
The original binary chunk is preserved byte for byte; only new index streams
and a small shared procedural roughness atlas are appended.

Usage: python mains_studio.py INPUT_DIRECTORY OUTPUT_DIRECTORY [IDs...]
"""
import argparse, copy, io, json, struct
from pathlib import Path
import numpy as np
from PIL import Image

DT={5120:'i1', 5121:'u1', 5122:'<i2', 5123:'<u2', 5125:'<u4', 5126:'<f4'}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}

def read_glb(path):
    b=Path(path).read_bytes()
    magic,version,total,n,kind=struct.unpack_from('<5I',b)
    if (magic,version,total,kind)!=(0x46546c67,2,len(b),0x4e4f534a):
        raise ValueError('GLB 2.0 invalide')
    g=json.loads(b[20:20+n])
    nbin,kbin=struct.unpack_from('<2I',b,20+n)
    if kbin!=0x004e4942 or 28+n+nbin!=len(b):
        raise ValueError('chunk BIN invalide')
    return g,bytearray(b[28+n:])

def write_glb(path,g,b):
    b+=b'\0'*(-len(b)%4);g['buffers'][0]['byteLength']=len(b)
    j=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    Path(path).write_bytes(struct.pack('<5I',0x46546c67,2,28+len(j)+len(b),len(j),0x4e4f534a)+j+struct.pack('<2I',len(b),0x004e4942)+b)

def array(g,b,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];dt=np.dtype(DT[a['componentType']]);k=NC[a['type']]
    if 'sparse' in a:raise ValueError('Attribut de main creux non prévu')
    r=np.ndarray((a['count'],k),dt,b,v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',k*dt.itemsize),dt.itemsize)).copy()
    if a.get('normalized'):
        r=r.astype(np.float64)/{5120:127,5121:255,5122:32767,5123:65535}[a['componentType']]
    return r

def append(g,b,data,target=None):
    b+=b'\0'*(-len(b)%4);d={'buffer':0,'byteOffset':len(b),'byteLength':len(data)}
    if target:d['target']=target
    g['bufferViews'].append(d);b.extend(data)
    return len(g['bufferViews'])-1

def indices(g,b,tri,ct):
    dtype=DT[ct];r=tri.astype(dtype,copy=False).reshape(-1)
    g['accessors'].append({'bufferView':append(g,b,r.tobytes(),34963),'componentType':ct,'count':int(r.size),'type':'SCALAR'})
    return len(g['accessors'])-1

def roughness_png():
    # The hand atlas stores u: dorsal-to-palm, v: healthy pink-to-crease.
    # G is roughness, B is metallic (zero), R unused. Pores are already in
    # the original normalTexture using a separate UV set. Avoid plastic gloss.
    yy,xx=np.mgrid[0:128,0:128]/127
    palm=np.clip((xx-.03)/.70,0,1);palm=palm*palm*(3-2*palm)
    crease=np.clip((yy-.04)/.92,0,1)
    rough=.59+.13*palm+.045*crease
    rough+=.013*np.sin(xx*43+yy*29)*np.cos(xx*31-yy*27)
    # Nail band is used by its own material; leave it moderately satin.
    rough=np.where(xx>.80,.36+.07*np.abs(yy-.5),rough)
    out=np.dstack([np.full_like(rough,1),np.clip(rough,0,1),np.zeros_like(rough)])
    u=io.BytesIO();Image.fromarray(np.rint(out*255).astype('u1')).save(u,'PNG',optimize=True)
    return u.getvalue()

def new_vector_accessor(g,b,source,values):
    # All position/normal inputs for the hand are float32 VEC3. The new
    # streams contain the exact same number of vertices; skin streams remain intact.
    old=g['accessors'][source]
    if old['componentType']!=5126 or old['type']!='VEC3':
        raise ValueError('Positions/normales de main float32 attendues')
    v=np.asarray(values,dtype='<f4')
    src=array(g,b,source)
    ids=np.flatnonzero(np.any(src!=v,axis=1))
    if not len(ids):return source
    # Sparse overrides preserve original buffer access and avoid duplicating
    # all 3,007 vertices of the hand just to reshape 405 nail vertices.
    ct=5123 if len(v)<65536 else 5125;idx=ids.astype(DT[ct]);a=copy.deepcopy(old)
    # glTF requires explicit byteStride if more than one vertex accessor
    # references a tightly packed base bufferView. The layout remains identical.
    view=g['bufferViews'][old['bufferView']]
    if 'byteStride' not in view:view['byteStride']=12
    a['sparse']={'count':len(ids),'indices':{'bufferView':append(g,b,idx.tobytes()),'componentType':ct},'values':{'bufferView':append(g,b,v[ids].tobytes())}}
    if 'min' in old or 'max' in old:
        a['min']=v.min(0).tolist();a['max']=v.max(0).tolist()
    g['accessors'].append(a);return len(g['accessors'])-1

def connected_components(tri):
    groups={}
    def root(x):
        groups.setdefault(x,x)
        if groups[x]!=x:groups[x]=root(groups[x])
        return groups[x]
    for a,b,c in tri.tolist():
        ra=root(a);groups[root(b)]=ra;groups[root(c)]=ra
    out={}
    for i in groups:out.setdefault(root(i),[]).append(i)
    return [np.asarray(sorted(v),dtype=np.int32) for v in out.values()]

def round_nails(g,b,pr,tri,uv):
    pos=array(g,b,pr['attributes']['POSITION']).astype(np.float64)
    no=array(g,b,pr['attributes']['NORMAL']).astype(np.float64)
    orig=pos.copy()
    islands=connected_components(tri)
    if len(islands)!=5 or any(len(x)!=81 for x in islands):
        raise ValueError(f'Cinq plaques 9×9 attendues, tailles {[len(x) for x in islands]}')
    for ix in islands:
        levels=np.unique(np.round(uv[ix,1],6))
        if len(levels)!=9:raise ValueError('Neuf rangées UV attendues')
        rows=[ix[np.isclose(uv[ix,1],v,atol=2e-6)] for v in levels]
        if any(len(r)!=9 for r in rows):raise ValueError('Neuf sommets par rangée attendus')
        centres=np.asarray([pos[r].mean(0) for r in rows])
        axis=centres[-1]-centres[0];axis/=np.linalg.norm(axis)
        for k,r in enumerate(rows):
            t=k/8.;d=pos[r]-centres[k]
            # Narrow the extremity and the cuticle only, never the nail centre.
            shrink=.045+.055*abs(2*t-1)**3
            width=np.linalg.norm(d-np.outer(d@axis,axis),axis=1)
            u=width/max(1e-8,width.max())
            pos[r]-=d*shrink
            # Rounded free-edge corners, on the real surface. Microscopic move.
            pos[r]-=np.outer(u**2*max(0.,2*t-1)**2*.0012,axis)
    diff=np.linalg.norm(pos-orig,axis=1)
    if diff.max()>.0031:raise ValueError(f'Déplacement ongle trop fort: {diff.max()}')
    # Area-weighted geometric normals; orientation retained from original normals.
    face=np.cross(pos[tri[:,1]]-pos[tri[:,0]],pos[tri[:,2]]-pos[tri[:,0]])
    ref=no[tri].mean(1)
    face[np.einsum('ij,ij->i',face,ref)<0]*=-1
    accum=np.zeros_like(no)
    for k in range(3):np.add.at(accum,tri[:,k],face)
    ids=np.unique(tri)
    norm=np.linalg.norm(accum[ids],axis=1)
    valid=ids[norm>1e-10]
    # Smooth a small amount into the source normals to avoid hard highlights.
    geom=accum[valid]/np.linalg.norm(accum[valid],axis=1,keepdims=True)
    no[valid]=.28*no[valid]+.72*geom
    no[valid]/=np.linalg.norm(no[valid],axis=1,keepdims=True)
    return new_vector_accessor(g,b,pr['attributes']['POSITION'],pos),new_vector_accessor(g,b,pr['attributes']['NORMAL'],no),float(diff.max())

def nail_palette(g,b,tex):
    # A gentle translucent-looking rosy bed and off-white edge. Reuse the
    # actual child's original texture colours, not a generic skin tone.
    texture=g['textures'][tex['index']]
    source=texture.get('source',texture.get('extensions',{}).get('EXT_texture_webp',{}).get('source'))
    V=g['bufferViews'][g['images'][source]['bufferView']]
    raw=bytes(b[V.get('byteOffset',0):V.get('byteOffset',0)+V['byteLength']])
    im=np.asarray(Image.open(io.BytesIO(raw)).convert('RGB').resize((128,128)),dtype=float)/255
    y=np.linspace(0,1,128)
    # Nail band at u=.90, base region retains the child's source pigmentation.
    nail_bed=im[44:92,112:119].mean(axis=(0,1))
    base=np.array([.78,.53,.49])*0.14+nail_bed*.86
    edge=np.clip(nail_bed*.72+np.array([.92,.84,.78])*.28,0,1)
    cuticle=np.clip((.14-y)/.10,0,1);cuticle=cuticle*cuticle*(3-2*cuticle)
    distal=np.clip((y-.80)/.17,0,1);distal=distal*distal*(3-2*distal)
    col=base[None,:]*(1-distal[:,None])+edge[None,:]*distal[:,None]
    col*=1-.06*cuticle[:,None]
    data=np.repeat(col[:,None,:],128,axis=1)
    o=io.BytesIO();Image.fromarray(np.rint(np.clip(data,0,1)*255).astype('u1')).save(o,'PNG',optimize=True)
    idx=len(g['images']);g['images'].append({'name':'TeinteOnglesStudio','mimeType':'image/png','bufferView':append(g,b,o.getvalue())})
    t=len(g['textures']);g['textures'].append({'source':idx,'sampler':texture.get('sampler',0)})
    return t

def finish(g,b,rounding=True):
    skin=[i for i,m in enumerate(g['materials']) if m.get('name')=='MainCinqDoigts']
    if len(skin)!=1:raise ValueError(f'Un matériau de main attendu, reçu {skin}')
    skin=skin[0];m=g['materials'][skin]
    if any(n.get('name')=='OnglesNaturelsStudio' for n in g['materials']):raise ValueError('Passe déjà appliquée')
    tex=m['pbrMetallicRoughness']['baseColorTexture']
    imidx=len(g['images']);g['images'].append({'name':'RugositeMainsStudio','mimeType':'image/png','bufferView':append(g,b,roughness_png())})
    txidx=len(g['textures']);g['textures'].append({'source':imidx,'sampler':g['textures'][tex['index']].get('sampler',0)})
    nail=copy.deepcopy(m);nail['name']='OnglesNaturelsStudio'
    nail.pop('normalTexture',None)
    nail['pbrMetallicRoughness']['roughnessFactor']=.39
    nail['pbrMetallicRoughness']['metallicFactor']=0
    nail['pbrMetallicRoughness'].pop('metallicRoughnessTexture',None)
    if rounding:nail['pbrMetallicRoughness']['baseColorTexture']={'index':nail_palette(g,b,tex),'texCoord':0}
    ni=len(g['materials']);g['materials'].append(nail)
    pbr=m['pbrMetallicRoughness'];pbr['roughnessFactor']=1.;pbr['metallicFactor']=0
    pbr['metallicRoughnessTexture']={'index':txidx,'texCoord':0}
    if 'normalTexture' in m:m['normalTexture']['scale']=.16
    report=[]
    for mesh in g['meshes']:
        new=[]
        for pr in mesh['primitives']:
            if pr['material']!=skin:new.append(pr);continue
            if pr.get('mode',4)!=4:raise ValueError('Triangles attendus')
            uv=array(g,b,pr['attributes']['TEXCOORD_0'])
            tri=array(g,b,pr['indices']).reshape(-1,3)
            nmask=uv[tri,0]>.80
            # Existing nail islands must be topologically disconnected from skin.
            if np.any(np.any(nmask,1)!=np.all(nmask,1)):raise ValueError('Triangle traversant peau/ongle')
            nmask=nmask.all(1)
            if not np.any(nmask) or np.all(nmask):raise ValueError('Pas de séparation des ongles')
            ct=g['accessors'][pr['indices']]['componentType']
            a=copy.deepcopy(pr);a['indices']=indices(g,b,tri[~nmask],ct)
            c=copy.deepcopy(pr);c['indices']=indices(g,b,tri[nmask],ct);c['material']=ni
            delta=0.
            if rounding:
                pp,nn,delta=round_nails(g,b,pr,tri[nmask],uv)
                c['attributes']['POSITION']=pp;c['attributes']['NORMAL']=nn
            new += [a,c];report.append((len(tri),int(nmask.sum()),round(delta,6)))
            # Reconstruction exacte des triangles d'origine, ordre conservé.
            reconstructed=np.empty_like(tri);reconstructed[~nmask]=array(g,b,a['indices']).reshape(-1,3);reconstructed[nmask]=array(g,b,c['indices']).reshape(-1,3)
            assert np.array_equal(reconstructed,tri)
        mesh['primitives']=new
    if len(report)!=2:raise ValueError(f'Deux mains attendues: {report}')
    return report

def process(src,dst,rounding=True):
    g,b=read_glb(src);old_g,old_b=copy.deepcopy(g),bytes(b)
    report=finish(g,b,rounding)
    for k in ('animations','skins','nodes','scenes'):
        assert g[k]==old_g[k]
    assert b[:len(old_b)]==old_b
    assert g['accessors'][:len(old_g['accessors'])]==old_g['accessors']
    for old,new in zip(old_g['bufferViews'],g['bufferViews']):
        assert old==new or ('byteStride' not in old and new==dict(old,byteStride=12))
    write_glb(dst,g,b)
    print(Path(dst).name,'mains',report,'clips',len(g['animations']),'octets',Path(dst).stat().st_size,flush=True)
    return report

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('sortie',type=Path);p.add_argument('ids',nargs='*');p.add_argument('--materials-only',action='store_true')
    a=p.parse_args()
    if a.source.resolve()==a.sortie.resolve():raise ValueError('Choisir un nouveau répertoire')
    a.sortie.mkdir(parents=True,exist_ok=True)
    for src in sorted(a.source.glob('*.glb')):
        if not a.ids or src.stem in a.ids:process(src,a.sortie/src.name,not a.materials_only)
if __name__=='__main__':main()
