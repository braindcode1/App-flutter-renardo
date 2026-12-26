"""GLB vidéo autonomes des professeurs historiques : bouche et paupières
embarquées, 18 gestes d'origine avec expressions, textures standard Blender.

Usage :
  python tool/glb/export_professeurs.py /tmp/profs-textures assets/3d/bouche.json
      assets/3d/profs/gestes.bin /tmp/profs-studio [ids...]
Le dossier d'entrée contient les GLB complets de textures_profs.py --preview.
Ces fichiers gardent leur squelette et leurs clips. Chaque forme relative
est sculptée avec exactement le même champ que leur repose.
"""
import argparse, base64, io, json, math, struct, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from finition_profs import finition, deformer, lisser_visage
from textures_profs import VEGE

CX=.000766792941668307;CY=.8125663953098841
S=.6;OFF=np.array([.00746133447,.600000071,0])
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}

def unpack(d,key,k):
    a=d[key];return np.frombuffer(base64.b64decode(a['b64']),'<i2').reshape(-1,k).astype(float)/32767*a['max']
def unit(n,def_=None):
    n=n.copy();l=np.linalg.norm(n,axis=1);ok=l>1.e-9
    n[ok]/=l[ok,None]
    if np.any(~ok):n[~ok]=np.array([0.,0.,1.]) if def_ is None else def_[~ok]
    return n

def forme_riko(p):
    x,y,z=p.T;dx=x+.012
    g=lambda t:np.exp(-t*t)
    front=np.clip((z-.35)/.09,0,1);front=front*front*(3-2*front)
    muzzle=g(dx/.113)*g((y-.309)/.066)*front;nose=g(dx/.058)*g((y-.355)/.034)*front
    bridge=g(dx/.040)*g((y-.388)/.040)*front;tip=g(dx/.037)*g((y-.356)/.024)*front
    wings=g((np.abs(dx)-.035)/.021)*g((y-.342)/.027)*front
    nostrils=g((np.abs(dx)-.024)/.010)*g((y-.337)/.009)*front
    cheeks=g((np.abs(dx)-.165)/.068)*g((y-.292)/.055)*front
    return np.column_stack((x+dx*.045*muzzle+np.sign(dx)*.003*wings,y-.004*muzzle+.003*tip,z+.014*muzzle+.016*nose+.007*bridge+.010*tip+.006*wings+.009*cheeks-.011*nostrils))
def forme(p,riko):
    return forme_riko(p) if riko else (lisser_visage(p*S+OFF,CX,CY)-OFF)/S

def direction(p,n,t,riko):
    if n is None:return forme(p,riko),None,None
    if not riko:
        q,nn,tt=deformer(p*S+OFF,n,t,CX,CY);return (q-OFF)/S,unit(nn),tt
    q=forme_riko(p);mask=np.max(abs(q-p),axis=1)>1.e-5
    if np.any(mask):
        P=p[mask];eps=.0007;A=np.eye(3)*eps
        J=np.stack([(forme_riko(P+a)-forme_riko(P-a))/(2*eps) for a in A],axis=-1)
        n=n.copy();nn=unit(np.einsum('nij,nj->ni',np.linalg.inv(J).transpose(0,2,1),n[mask]));n[mask]=nn
        if t is not None:
            t=t.copy();T=np.einsum('nij,nj->ni',J,t[mask,:3]);t[mask,:3]=unit(T-nn*np.sum(T*nn,axis=1,keepdims=True))
    return q,unit(n),t

def morphs_animation(nom,frames):
    """Expressions sobres. Les gestes de parole restent articulables par morphs."""
    t=frames;w={};smile=.15
    comp=lambda a,b:np.sin(t*a+b)
    if 'Talk' in nom:
        w.update(ouvert=.09+.44*np.maximum(0,comp(11.6,.2)*.65+comp(18.9,.7)*.35),
                 rond=.11+.14*np.maximum(0,comp(7.7,.3)),etire=.1*np.maximum(0,comp(6.6,1.1)),
                 hausse=.12+.09*comp(3.2,0));smile=.23
    elif nom in {'Victory_Cheer','Motivational_Cheer','Hop_with_Arms_Raised','Bubble_Dance','Clapping_Run','Wave_One_Hand'}:
        smile=.63;w['ouvert']=.07+.30*np.maximum(0,comp(5.2,.2));w['hausse']=.20
    elif nom in {'Agree_Gesture','Oui','Listening_Gesture'}:
        smile=.43;w['hausse']=.16
    elif nom in {'Confused_Scratch','Non','Tete_penchee'}:
        smile=.05;w.update(moue=.16,triste=.12,fronce=.12,hausse=.15)
    w['sourire']=smile
    blink=np.zeros_like(t)
    for x in np.arange(1.15,t[-1]+.05,3.15):
        blink=np.maximum(blink,np.maximum(0,1-abs(t-x)/.115))
    w['hautG']=blink;w['hautD']=blink
    return w

def relief(type):
    """Petit atlas normal standard pour pièces historiques sans UV."""
    w,h=128,256;y,x=np.mgrid[:h,:w];u=x/w;v=y/h
    rng=np.random.default_rng(20261225)
    if type=='fur':
        q=.57*np.sin(2*np.pi*(u*46+.48*np.sin(v*12)))+.21*np.sin(2*np.pi*(u*67-.42*np.sin(v*17)))
    elif type=='leaf':
        q=.36*np.sin(2*np.pi*(u*12+np.sin(v*18)*.65))+.15*np.sin(2*np.pi*(u*24+v*3))
    else:
        q=.11*(rng.random((h,w))-.5)
        for k in range(1250):
            px=rng.uniform(0,w);py=rng.uniform(0,h);r=rng.uniform(.58,1.88);amp=rng.uniform(.16,.40)
            X=np.arange(math.floor(px)-3,math.floor(px)+4);Y=np.arange(math.floor(py)-3,math.floor(py)+4)
            q[Y[:,None]%h,X[None,:]%w]-=amp*np.exp(-((X[None,:]-px)**2+(Y[:,None]-py)**2)/r**2)
    d=.29*(np.roll(q,-1,1)-np.roll(q,1,1));e=.29*(np.roll(q,-1,0)-np.roll(q,1,0))
    n=np.stack([-d,-e,np.ones_like(d)],axis=-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    b=io.BytesIO();Image.fromarray(np.uint8(np.clip((n*.5+.5)*255,0,255))).save(b,'PNG',optimize=True);return b.getvalue()

def compact(g,raw):
    """Élimine les accessors et les images obsolètes sans modifier les références.
    Le rig et les samplers conservent leurs contenus et indices relatifs après remap.
    """
    refs=[]
    for m in g['meshes']:
        for p in m['primitives']:
            refs.extend((p['attributes'],k) for k in p['attributes'])
            if 'indices' in p:refs.append((p,'indices'))
            for t in p.get('targets',[]):refs.extend((t,k) for k in t)
    for sk in g['skins']:refs.append((sk,'inverseBindMatrices'))
    for an in g['animations']:
        for s in an['samplers']:refs.extend((s,k) for k in ['input','output'])
    old=sorted(set(d[k] for d,k in refs));mp={x:i for i,x in enumerate(old)}
    g['accessors']=[g['accessors'][i] for i in old]
    for d,k in refs:d[k]=mp[d[k]]
    refsV=[]
    for a in g['accessors']:
        if 'bufferView' in a:refsV.append((a,'bufferView'))
        if 'sparse' in a:
            refsV.extend((a['sparse'][k],'bufferView') for k in ['indices','values'])
    refsV.extend((i,'bufferView') for i in g['images'] if 'bufferView' in i)
    old=sorted(set(d[k] for d,k in refsV));mp={x:i for i,x in enumerate(old)}
    V=g['bufferViews'];new=bytearray();views=[]
    for i in old:
        v=V[i].copy();off=v.get('byteOffset',0);data=raw[off:off+v['byteLength']]
        new.extend(b'\0'*(-len(new)%4));v['byteOffset']=len(new);new.extend(data);views.append(v)
    g['bufferViews']=views
    for d,k in refsV:d[k]=mp[d[k]]
    return new


def export(source,bouche,gestes,output):
    riko=source.stem in {'riko','riko-final'}
    if riko:glb=source.read_bytes()
    else:
        with tempfile.TemporaryDirectory() as d:
            q=Path(d)/'sculpte.glb';finition(source,q,gestes,True);glb=q.read_bytes()
    n=struct.unpack_from('<I',glb,12)[0];g=json.loads(glb[20:20+n]);raw=bytearray(glb[28+n:])
    if len(raw)!=g['buffers'][0]['byteLength']:raise ValueError('GLB complet obligatoire')
    A=g['accessors'];V=g['bufferViews']
    def ac(i):
        a=A[i];v=V[a['bufferView']];dt=np.dtype(CT[a['componentType']]);d=NC[a['type']]
        return np.ndarray((a['count'],d),dtype=dt,buffer=raw,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',dt.itemsize*d),dt.itemsize)).copy()
    def vue(data,cible=None):
        raw.extend(b'\0'*(-len(raw)%4));o=len(raw);raw.extend(data);v={'buffer':0,'byteOffset':o,'byteLength':len(data)}
        if cible:v['target']=cible
        V.append(v);return len(V)-1
    def acc(p,ty,component,normalise=False,bounds=False,cible=34962):
        p=np.ascontiguousarray(p,dtype=np.dtype(CT[component]));a={'bufferView':vue(p.tobytes(),cible),'componentType':component,'count':len(p),'type':ty}
        if normalise:a['normalized']=True
        if bounds:
            q=p.reshape(len(p),-1);a['min']=q.min(0).tolist();a['max']=q.max(0).tolist()
        A.append(a);return len(A)-1
    # Retirer une seule fois les triangles historiques que la bouche mobile remplace.
    pr=g['meshes'][0]['primitives'][0];ai=pr['indices'];tri=ac(ai).reshape(-1,3)
    if len(tri)*3!=bouche['source']['indices'] or A[pr['attributes']['POSITION']]['count']!=bouche['source']['sommets']:
        raise ValueError('Le maillage ne correspond pas à bouche.json')
    keep=np.ones(len(tri),bool);keep[bouche['retirer']]=False
    tr=tri[keep].reshape(-1,1);pr['indices']=acc(tr,'SCALAR',A[ai]['componentType'],bounds=True,cible=34963)
    # Couleur des paupières lue dans l'atlas d'identité après finition.
    imgname=next(im for im in g['images'] if im['name']=='Image_0');v=V[imgname['bufferView']]
    C=np.asarray(Image.open(io.BytesIO(raw[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB').resize((512,512))).astype(float)/255
    uv=unpack(bouche['front'],'uv',2);ij=np.floor((uv-np.floor(uv))*512).astype(int);SAMPLE=C[ij[:,1],ij[:,0]]
    lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
    peau=np.median(lin(SAMPLE),axis=0)
    mats=g['materials'];materialCorps=pr['material'];mat={}
    for name,value in [('interieur',{'name':'Bouche_interieure','doubleSided':True,'extensions':{'KHR_materials_unlit':{}}}),('langue',{'name':'Langue','pbrMetallicRoughness':{'baseColorFactor':[.807,.156,.198,1.],'metallicFactor':0,'roughnessFactor':.55}}),('paupieres',{'name':'Paupieres','doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.8}})]:
        mat[name]=len(mats);mats.append(value)
    mat['visage']=mat['front']=materialCorps
    if 'KHR_materials_unlit' not in g['extensionsUsed']:g['extensionsUsed'].append('KHR_materials_unlit')
    node0=next(i for i,d in enumerate(g['nodes']) if d.get('mesh')==0)
    parent=next(d for d in g['nodes'] if node0 in d.get('children',[]))
    new=[]
    for name in ['visage','interieur','langue','front','paupieres']:
        d=bouche[name];p=unpack(d,'position',3);n0=unpack(d,'normal',3) if 'normal' in d else None
        t0=unpack(d,'tangent',4) if 'tangent' in d else None
        if n0 is not None:n0=unit(n0)
        if t0 is not None:
            t0[:,:3]=unit(t0[:,:3]-n0*np.sum(t0[:,:3]*n0,axis=1,keepdims=True))
            t0[:,3]=np.where(t0[:,3]<0,-1.,1.)
        q,norm,tan=direction(p,n0,t0,riko)
        # Replier la cavité et les paupières au repos, exactement comme leur
        # visibilité dynamique dans l'app. Le morph apparaitre les fait revenir.
        repli=.11 if name=='paupieres' else .08 if name in {'interieur','langue'} else 0
        neutral=q-[0,0,repli]
        attrs={'POSITION':acc(neutral,'VEC3',5126,bounds=True)}
        if norm is not None:attrs['NORMAL']=acc(norm,'VEC3',5126)
        if tan is not None:
            tan[:,:3]=unit(tan[:,:3]-norm*np.sum(tan[:,:3]*norm,axis=1,keepdims=True));tan[:,3]=np.where(tan[:,3]<0,-1.,1.)
            attrs['TANGENT']=acc(tan,'VEC4',5126)
        if 'uv' in d:attrs['TEXCOORD_0']=acc(unpack(d,'uv',2),'VEC2',5126)
        if 'couleur' in d:
            color=unpack(d,'couleur',3)
            if name=='paupieres':
                lum=color@np.array([.2126,.7152,.0722]);color=np.clip(peau[None,:]*np.minimum(1.25,lum/max(float(np.median(lum)),.001))[:,None],0,1)
            attrs['COLOR_0']=acc(np.clip(color,0,1),'VEC3',5126)
        joints=np.frombuffer(base64.b64decode(d['os']),'u1').reshape(-1,4).copy()
        weights=np.frombuffer(base64.b64decode(d['poids']),'<u2').reshape(-1,4).astype(float)
        for i in range(len(joints)):
            for a in range(4):
                for b in range(a+1,4):
                    if joints[i,a]==joints[i,b]:weights[i,a]+=weights[i,b];weights[i,b]=0
        sums=weights.sum(1)
        if min(sums)<=0:raise ValueError('Poids facial nul')
        weights/=sums[:,None];quant=np.floor(weights*65535).astype(int);extra=65535-quant.sum(1)
        order=np.argsort(-(weights*65535-quant),axis=1);ii=np.arange(len(weights))
        for k in range(4):
            rows=ii[extra>k];quant[rows,order[rows,k]]+=1
        joints[quant==0]=0
        attrs['JOINTS_0']=acc(joints,'VEC4',5121)
        attrs['WEIGHTS_0']=acc(quant.astype('<u2'),'VEC4',5123,True)
        ix=np.frombuffer(base64.b64decode(d['index']),'<u2').reshape(-1,3)
        ix=ix[(ix[:,0]!=ix[:,1])&(ix[:,1]!=ix[:,2])&(ix[:,2]!=ix[:,0])]
        targets=[];noms=[]
        for k,v in d['formes'].items():
            delta=np.frombuffer(base64.b64decode(v['b64']),'<i2').reshape(-1,3).astype(float)/32767*v['max']
            targets.append({'POSITION':acc(forme(p+delta,riko)-q,'VEC3',5126,bounds=True)})
            noms.append(k)
        if repli:
            targets.append({'POSITION':acc(np.tile([0,0,repli],(len(p),1)),'VEC3',5126,bounds=True)})
            noms.append('apparaitre')
        mesh={'name':name,'weights':[0]*len(noms),'extras':{'targetNames':noms},'primitives':[{'attributes':attrs,'material':mat[name],'indices':acc(ix.reshape(-1,1),'SCALAR',5123,bounds=True,cible=34963),'targets':targets}]}
        mi=len(g['meshes']);g['meshes'].append(mesh);ni=len(g['nodes']);g['nodes'].append({'name':name,'mesh':mi,'skin':g['nodes'][node0]['skin']});parent['children'].append(ni)
        new.append((name,ni,noms))
    # Relief des accessoires sans UV : une petite texture par matière organique,
    # UV et tangentes locales ; silhouettes et os historiques intacts.
    if not riko:
        cache={};veg=source.stem in VEGE
        for mesh in g['meshes']:
            for p in mesh['primitives']:
                mt=mats[p['material']];at=p['attributes']
                if not mt.get('name','').startswith('Accessoire') or 'normalTexture' in mt:continue
                q=ac(at['POSITION']).astype(float);nr=ac(at['NORMAL']).astype(float)
                for key,val in [('POSITION',q),('NORMAL',nr)]:
                    a=A[at[key]]
                    if a.get('normalized'):val/=np.iinfo(np.dtype(CT[a['componentType']])).max
                nr=unit(nr);x,y,z=q.T;v=(y-y.min())/max(.001,float(np.ptp(y)))
                c=mt['pbrMetallicRoughness'].get('baseColorFactor',[1,1,1,1]);vert=c[1]>c[0]*1.16 and c[1]>c[2]*1.20
                typ=('leaf' if vert else 'fruit') if veg else 'fur'
                if typ not in cache:
                    im={'name':'Prof_'+typ+'_relief','mimeType':'image/png','bufferView':vue(relief(typ))};g['images'].append(im)
                    g['textures'].append({'sampler':0,'source':len(g['images'])-1});cache[typ]=len(g['textures'])-1
                if 'TEXCOORD_0' not in at:at['TEXCOORD_0']=acc(np.column_stack([x*2.7+z*.88,y*2.7]),'VEC2',5126)
                if 'COLOR_0' not in at:
                    f=.92+.10*v+.019*np.sin(x*56+y*37)*np.sin(z*45-y*21)
                    at['COLOR_0']=acc(np.clip(np.column_stack([f,f*(.99+.01*v),f*(.98+.02*v)]),0,1),'VEC3',5126)
                if 'TANGENT' not in at:
                    tx=np.broadcast_to([2.7,0.,.88],nr.shape).copy();tx-=nr*np.sum(tx*nr,axis=1,keepdims=True)
                    bad=np.linalg.norm(tx,axis=1)<1.e-7;tx[bad]=np.cross(nr[bad],[0,1,0])
                    tx=unit(tx);sign=np.where(np.cross(nr,tx)[:,1]<0,-1.,1.)
                    at['TANGENT']=acc(np.column_stack([tx,sign]),'VEC4',5126)
                mt['normalTexture']={'index':cache[typ],'scale':.43 if typ=='fruit' else .56}
                mt['pbrMetallicRoughness']['metallicFactor']=0
                mt['pbrMetallicRoughness']['roughnessFactor']=.82 if typ=='fur' else .69 if typ=='leaf' else .58
    # Retirer les rares triangles d'indice dégénéré du modèle d'origine.
    for m in g['meshes']:
        for p in m['primitives']:
            ix=ac(p['indices']).reshape(-1,3)
            ok=(ix[:,0]!=ix[:,1])&(ix[:,1]!=ix[:,2])&(ix[:,2]!=ix[:,0])
            if not np.all(ok):p['indices']=acc(ix[ok].reshape(-1,1),'SCALAR',A[p['indices']]['componentType'],bounds=True,cible=34963)
    # Réutiliser les 18 noms et durées d'origine ; ajouter des poids faciaux.
    for ani in g['animations']:
        end=max(float(ac(s['input']).max()) for s in ani['samplers'])
        frames=np.linspace(0,end,max(2,int(math.ceil(end*12))+1),dtype=np.float32)
        values=morphs_animation(ani['name'],frames)
        time=acc(frames,'SCALAR',5126,bounds=True,cible=None)
        for name,ni,noms in new:
            weights=[]
            for k in noms:
                if k=='apparaitre':
                    if name=='paupieres':v=np.asarray(values['hautG']>.04,float)
                    else:v=np.asarray(np.asarray(values.get('ouvert',0))+np.asarray(values.get('rond',0))>.045,float)
                else:v=values.get(k,0)
                weights.append(np.broadcast_to(v,len(frames)))
            arr=np.column_stack(weights).astype(np.float32).reshape(-1,1)
            o=acc(arr,'SCALAR',5126,cible=None);sidx=len(ani['samplers'])
            ani['samplers'].append({'input':time,'output':o,'interpolation':'LINEAR'})
            ani['channels'].append({'sampler':sidx,'target':{'node':ni,'path':'weights'}})
    # Blender / outils vidéo : textures standard plutôt que WebP obligatoire.
    for im in g['images']:
        if im['mimeType']=='image/png' and im.get('name','').endswith('_relief'):continue
        v=V[im['bufferView']];o=v.get('byteOffset',0);I=Image.open(io.BytesIO(raw[o:o+v['byteLength']]))
        f=io.BytesIO()
        fmat='PNG' if im['name'] in {'Image_1','Image_2','Riko_fur_microrelief'} or I.mode=='RGBA' else 'JPEG'
        I.convert('RGBA' if I.mode=='RGBA' else 'RGB').save(f,format=fmat,**({'quality':92} if fmat=='JPEG' else {'optimize':True}))
        im['bufferView']=vue(f.getvalue());im['mimeType']='image/png' if fmat=='PNG' else 'image/jpeg'
    for t in g['textures']:
        ext=t.get('extensions',{}).pop('EXT_texture_webp',None)
        if ext:t['source']=ext['source']
        if not t.get('extensions'):t.pop('extensions',None)
    for k in ('extensionsUsed','extensionsRequired'):
        if 'EXT_texture_webp' in g.get(k,[]):g[k].remove('EXT_texture_webp')
    g['asset'].setdefault('extras',{})['RikoStudio']='18 gestes d’origine et expressions intégrées, formes faciales nommées, textures standard'
    raw=compact(g,raw)
    raw.extend(b'\0'*(-len(raw)%4));g['buffers'][0]['byteLength']=len(raw)
    j=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4)
    output.write_bytes(struct.pack('<III',0x46546c67,2,28+len(j)+len(raw))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(raw),0x004e4942)+raw)
    return len(g['animations']),sum(len(k) for _,_,k in new)

def main():
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('source',type=Path);a.add_argument('bouche',type=Path);a.add_argument('gestes',type=Path);a.add_argument('sortie',type=Path);a.add_argument('ids',nargs='*');p=a.parse_args()
    p.sortie.mkdir(parents=True,exist_ok=True)
    b=json.loads(p.bouche.read_text());gestes=p.gestes.read_bytes()
    ids=p.ids or [f.stem for f in p.source.glob('*.glb')]
    for id in ids:
        print(id,export(p.source/(id+'.glb'),b,gestes,p.sortie/(id+'.glb')),flush=True)
if __name__=='__main__':main()
