"""Finition du véritable Riko lapin: maillage historique, matières et banque de gestes préservés.

Usage: python finition_riko.py assets/3d/profs/riko.bin assets/3d/profs/gestes.bin /tmp/riko-v2.bin
Pour visualiser: cat /tmp/riko-v2.bin assets/3d/profs/gestes.bin > /tmp/riko-v2.glb
Dépendances: numpy, Pillow, scipy. Ne réexporte pas le rig, ne recalcule pas les animations.
"""
from pathlib import Path
import io, json, struct, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter

def webp(a, quality=91):
    b=io.BytesIO()
    Image.fromarray(np.uint8(np.clip(a,0,255))).save(b,'WEBP',quality=quality,method=6)
    return b.getvalue()

def film(src, gestures, out):
    b=Path(src).read_bytes(); tail=Path(gestures).read_bytes()
    n=struct.unpack_from('<I',b,12)[0]; g=json.loads(b[20:20+n]); raw=bytearray(b[28+n:])
    if g.get('asset',{}).get('extras',{}).get('Riko_finition'):raise ValueError('Utiliser le modèle historique non sculpté, jamais une sortie déjà finie.')
    ac,bv=g['accessors'],g['bufferViews']
    anim={ac[i]['bufferView'] for a in g['animations'] for s in a['samplers'] for i in [s['input'],s['output']]}
    assert len(anim)==1
    av=next(iter(anim)); assert bv[av]['byteOffset']==len(raw) and bv[av]['byteLength']==len(tail)
    assert len(raw)+len(tail)==g['buffers'][0]['byteLength']
    originals=[(v.get('byteOffset',0),v['byteLength']) for v in bv]
    changes={}
    def arr(i):
        a=ac[i];v=bv[a['bufferView']]
        dt={5121:'u1',5122:'<i2',5123:'<u2',5126:'<f4'}[a['componentType']]
        nn={'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        t=np.dtype(dt).itemsize
        return np.ndarray((a['count'],nn),dtype=dt,buffer=raw,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',nn*t),t))
    def img(name):
        i=next(i for i in g['images'] if i['name']==name);v=bv[i['bufferView']]
        return i['bufferView'],np.asarray(Image.open(io.BytesIO(raw[v['byteOffset']:v['byteOffset']+v['byteLength']])).convert('RGB')).astype(np.float32)
    def add_buffer(data,target=None):
        d={'buffer':0,'byteOffset':0,'byteLength':len(data)}
        if target:d['target']=target
        i=len(bv);bv.append(d);changes[i]=data;return i
    def add_ac(data,typ,component,normalized=False):
        a={'bufferView':add_buffer(data.tobytes(),34962),'componentType':component,'count':len(data),'type':typ}
        if normalized:a['normalized']=True
        ac.append(a);return len(ac)-1
    def add_tex(data):
        g['images'].append({'name':'Riko_fur_microrelief','mimeType':'image/webp','bufferView':add_buffer(data)})
        g['textures'].append({'sampler':0,'extensions':{'EXT_texture_webp':{'source':len(g['images'])-1}}})
        return len(g['textures'])-1
    # Sculpte le museau dans les coordonnées quantifiées d'origine.
    # Les champs gaussiens sont localisés, ne touchent ni les lunettes, ni les yeux, ni la ligne du cou.
    p=g['meshes'][0]['primitives'][0]; at=p['attributes']
    P=arr(at['POSITION']); N=arr(at['NORMAL']); T=arr(at['TANGENT'])
    def ga(x):return np.exp(-x*x)
    def f(P):
        x,y,z=P.T; cx=-.012; dx=x-cx
        front=np.clip((z-.35)/.09,0,1);front=front*front*(3-2*front)
        muzzle=ga(dx/.113)*ga((y-.309)/.066)*front
        nose=ga(dx/.058)*ga((y-.355)/.034)*front
        bridge=ga(dx/.040)*ga((y-.388)/.040)*front
        tip=ga(dx/.037)*ga((y-.356)/.024)*front
        wings=ga((np.abs(dx)-.035)/.021)*ga((y-.342)/.027)*front
        nostrils=ga((np.abs(dx)-.024)/.010)*ga((y-.337)/.009)*front
        cheeks=ga((np.abs(dx)-.165)/.068)*ga((y-.292)/.055)*front
        # Préserver l'assise du pont de lunettes (au-dessus de .4).
        return np.column_stack((x+dx*.045*muzzle+np.sign(dx)*.003*wings,
            y-.004*muzzle+.003*tip,
            z+.014*muzzle+.016*nose+.007*bridge+.010*tip+ .006*wings+.009*cheeks-.011*nostrils))
    Q=P.astype(np.float64)/32767.;F=f(Q); shift=np.max(np.abs(F-Q),axis=1)>1.e-5
    # Transforme les normales et tangentes par le Jacobien; conserve les attributs de peau.
    q=Q[shift]; eps=0.0007; J=np.empty((len(q),3,3))
    for j in range(3):
        d=np.zeros(3);d[j]=eps
        J[:,:,j]=(f(q+d)-f(q-d))/(2*eps)
    n0=N[shift].astype(float)/32767.
    n1=np.einsum('kij,kj->ki',np.linalg.inv(J).transpose(0,2,1),n0)
    n1/=np.maximum(1e-8,np.linalg.norm(n1,axis=1,keepdims=True))
    t0=T[shift,:3].astype(float)/32767.
    t1=np.einsum('kij,kj->ki',J,t0);t1-=n1*(t1*n1).sum(axis=1,keepdims=True)
    t1/=np.maximum(1e-8,np.linalg.norm(t1,axis=1,keepdims=True))
    N[shift]=np.round(np.clip(n1,-1,1)*32767).astype('<i2')
    T[shift,:3]=np.round(np.clip(t1,-1,1)*32767).astype('<i2')
    P[:]=np.round(np.clip(F,-1,1)*32767).astype('<i2')
    ac[at['POSITION']]['min']=P.min(0).tolist();ac[at['POSITION']]['max']=P.max(0).tolist()
    # L'atlas couleur porte déjà l'identité, les lunettes, les yeux et le texte du pull.
    # Une retouche chromatique à basse amplitude et un fin relief de poils/tissu
    # suivent les îlots par segmentation de couleur. Aucun nouveau UV pour ce maillage.
    base_idx,C=img('Image_0');y,x=np.mgrid[:C.shape[0],:C.shape[1]].astype(np.float32)
    u=x/(C.shape[1]-1);v=y/(C.shape[0]-1);r,gg,bb=np.moveaxis(C,-1,0)
    warm=np.clip((r-105)/55,0,1)*np.clip((r-gg+10)/24,0,1)*np.clip((gg-bb+12)/25,0,1)
    green=np.clip((gg-r-8)/28,0,1)*np.clip((gg-bb-6)/35,0,1)*np.clip((gg-40)/40,0,1)
    # Les deux yeux restent exemptés du pelage procédural.
    eyes=np.maximum(ga((u-.617)/.043)*ga((v-.646)/.043),ga((u-.711)/.039)*ga((v-.946)/.041))
    fur=warm*(1-np.clip(eyes*3,0,1))
    rnd=np.random.default_rng(20261225)
    def hair_noise(shape):
        z=gaussian_filter(rnd.normal(size=shape),sigma=(3.8,.47));z/=max(.001,z.std())
        w=gaussian_filter(rnd.normal(size=shape),sigma=(7,2.4));w/=max(.001,w.std())
        return (z*.68+w*.32).clip(-2.2,2.2)
    grain=hair_noise(C.shape[:2])
    knit=np.sin(x*1.6+.5*np.sin(y*.95))*np.sin(y*.83)
    D=C.copy();D*=1+(.059*grain*fur+.033*knit*green)[...,None]
    # Teinte de pelage moins uniforme, garde le beige et ne modifie pas la couleur du pull.
    D[...,0]+=4.4*fur;D[...,1]+=.4*fur;D[...,2]-=3.0*fur
    # Deux petits îlots UV du nez (texel sombre uniquement) : cacao foncé naturel, grain satiné.
    nose_uv=np.maximum(ga((u-.177)/.025)*ga((v-.362)/.018),ga((u-.677)/.025)*ga((v-.764)/.021))
    nose_mask=np.clip(nose_uv*2,0,1)*np.clip((70-np.max(C,axis=2))/50,0,1)
    D[...,0]+=21*nose_mask;D[...,1]+=12*nose_mask;D[...,2]+=7*nose_mask
    D+=((grain*.8)*nose_mask)[...,None]
    # Blanc d'oeil ivoire très discret, sans changer l'iris ambré ni les reflets intégrés.
    sclera=np.clip(eyes*2,0,1)*np.clip((np.min(C,axis=2)-175)/65,0,1)
    D[...,0]-=2*sclera;D[...,1]-=5*sclera;D[...,2]-=10*sclera
    # Le modèle Riko possède deux iris peints, asymétriques dans l'atlas.
    # Les repères sont en texels de 1536 : collarette, fibres radiales dorées,
    # anneau limbique; pupilles et reflets restent ceux du modèle.
    for cx,cy,rx,ry in [(957.5,994.,29.,29.),(1071.25,1463.25,29.,29.)]:
        X=(x-cx*C.shape[1]/1536)/(rx*C.shape[1]/1536)
        Y=(y-cy*C.shape[0]/1536)/(ry*C.shape[0]/1536)
        rr=np.hypot(X,Y);theta=np.arctan2(Y,X)
        ann=np.clip((rr-.58)/.09,0,1)*np.clip((1.015-rr)/.13,0,1)
        # Exclut le reflet blanc et les pixels vraiment noirs de la pupille.
        ann*=np.clip((C.max(2)-35)/35,0,1)*np.clip((235-C.min(2))/55,0,1)
        fibers=np.sin(theta*31+rr*9+.8*np.sin(theta*11))+.6*np.sin(theta*53-rr*6)
        golden=ga((rr-.77)/.16)
        D[...,0]+=ann*(28*golden+8*fibers)
        D[...,1]+=ann*(11*golden+4*fibers)
        D[...,2]+=ann*(-8*golden+1.5*fibers)
    changes[base_idx]=webp(D,quality=91)
    normal_idx,A=img('Image_1'); h,w=A.shape[:2]
    def resize_mask(mask):
        return np.array(Image.fromarray(np.uint8(np.clip(mask,0,1)*255)).resize((w,h),Image.Resampling.LANCZOS)).astype(float)/255
    mf,mg=resize_mask(fur),resize_mask(green)
    g1=hair_noise((h,w));dy,dx=np.gradient(g1)
    h2,w2=np.mgrid[:h,:w];rel=np.sin(w2*1.4+.55*np.sin(h2))*np.sin(h2*.93);gy,gx=np.gradient(rel)
    normal=A/127.5-1
    normal[...,0]-=.24*dx*mf+.095*gx*mg
    normal[...,1]-=.24*dy*mf+.095*gy*mg
    normal/=np.maximum(1e-6,np.linalg.norm(normal,axis=-1,keepdims=True))
    changes[normal_idx]=webp((normal+1)*127.5,quality=91)
    # Les oreilles du lapin sont des mailles riggées distinctes, sans UV.
    # Un fin microrelief vertical et une variation de teinte racine/extrémité
    # leur donnent une présence douce sans alourdir la silhouette.
    eh,ew=512,128
    eg=hair_noise((eh,ew));dy,dx=np.gradient(eg)
    nm=np.stack([-.28*dx,-.20*dy,np.ones_like(dx)],axis=-1)
    nm/=np.linalg.norm(nm,axis=-1,keepdims=True)
    tex=add_tex(webp((nm+1)*127.5,quality=90))
    for p in g['meshes'][1]['primitives']:
        at=p['attributes'];pos=arr(at['POSITION']).copy();xx,yy,zz=pos.T
        v=np.clip((yy-.69)/.63,0,1)
        u=np.mod(np.abs(xx)*4- .3*v + zz*.5,1)
        at['TEXCOORD_0']=add_ac(np.column_stack((u,1-v)).astype('<f4'),'VEC2',5126)
        # Base tangente géométrique du repère UV (projetée et orthonormalisée).
        nn=arr(at['NORMAL']).astype(float);nn/=np.maximum(1e-8,np.linalg.norm(nn,axis=1,keepdims=True))
        tx=np.column_stack((np.sign(xx)*4,np.full(len(xx),-.3/.63),np.full(len(xx),.5)))
        tx-=nn*(tx*nn).sum(1,keepdims=True)
        invalid=np.linalg.norm(tx,axis=1)<1e-7
        tx[invalid]=np.cross(nn[invalid],[0.,1.,0.])
        tx/=np.maximum(1e-8,np.linalg.norm(tx,axis=1,keepdims=True))
        sign=np.where(np.cross(nn,tx)[:,1]<=0,1.,-1.)
        at['TANGENT']=add_ac(np.column_stack((tx,sign)).astype('<f4'),'VEC4',5126)
        ear=yy>.67
        # Intérieur rose légèrement plus chaud à la base, velours aux pointes.
        fade=(.935+.065*v)*ear+(~ear)
        col=np.column_stack([fade,fade*(1-.025*(1-v)*ear),fade*(1-.045*(1-v)*ear),np.ones(len(v))])
        at['COLOR_0']=add_ac(np.round(np.clip(col,0,1)*255).astype('u1'),'VEC4',5121,True)
        mat=g['materials'][p['material']]
        mat['normalTexture']={'index':tex,'scale':.62}
        mat['pbrMetallicRoughness']['roughnessFactor']=.82
        if p['material']==3:mat['pbrMetallicRoughness']['baseColorFactor']=[.83,.39,.33,1]
    # Six moustaches de lapin en vrais petits tubes effilés (54 anneaux au total),
    # pesées à 100 % sur la même tête que les oreilles, pas de courbes dépendant du logiciel.
    whiskers=[]; normals=[]; indices=[]
    for side in (-1,1):
        for j in range(3):
            y0=.296-j*.017; x0=-.012+side*(.105+j*.006)
            mask=(np.abs(F[:,0]-x0)<.022)&(np.abs(F[:,1]-y0)<.023)
            z0=float(np.max(F[mask,2]))+.003 if np.any(mask) else .453
            L=.24-.025*j
            root=np.array([x0,y0,z0]); end=root+np.array([side*L,.030-j*.025,-.054-j*.020])
            ctl=root+(end-root)*.47+np.array([0,.021,.033])
            base_i=len(whiskers); rings=9; sides=5
            for k in range(rings):
                t=k/(rings-1)
                point=(1-t)**2*root+2*(1-t)*t*ctl+t*t*end
                direction=2*(1-t)*(ctl-root)+2*t*(end-ctl);direction/=np.linalg.norm(direction)
                ex=np.cross(np.array([0.,0.,1.]),direction);ex/=np.linalg.norm(ex)
                ey=np.cross(direction,ex)
                radius=.0026*(1-t)**.65+.00065
                for a in range(sides):
                    angle=a*2*np.pi/sides;normal=np.cos(angle)*ex+np.sin(angle)*ey
                    whiskers.append(point+radius*normal);normals.append(normal)
            for k in range(rings-1):
                for a in range(sides):
                    f0=base_i+k*sides+a;f1=base_i+k*sides+(a+1)%sides
                    b0=f0+sides;b1=f1+sides
                    indices.extend([f0,f1,b1,f0,b1,b0])
    W=np.asarray(whiskers,dtype='<f4');NW=np.asarray(normals,dtype='<f4')
    point=add_ac(W,'VEC3',5126);ac[point]['min']=W.min(0).tolist();ac[point]['max']=W.max(0).tolist()
    normal=add_ac(NW,'VEC3',5126)
    joints=np.zeros((len(W),4),dtype='u1');joints[:,0]=g['skins'][0]['joints'].index(2)
    weights=np.zeros((len(W),4),dtype='u1');weights[:,0]=255
    ja=add_ac(joints,'VEC4',5121);wa=add_ac(weights,'VEC4',5121,True)
    ib=add_buffer(np.asarray(indices,dtype='<u2').tobytes(),34963)
    ac.append({'bufferView':ib,'componentType':5123,'type':'SCALAR','count':len(indices),'min':[min(indices)],'max':[max(indices)]})
    g['materials'].append({'name':'Riko_Moustaches','doubleSided':True,'pbrMetallicRoughness':
        {'baseColorFactor':[.76,.66,.50,1.0],'metallicFactor':0,'roughnessFactor':.8}})
    g['meshes'][1]['primitives'].append({'attributes':{'POSITION':point,'NORMAL':normal,'JOINTS_0':ja,'WEIGHTS_0':wa},
        'indices':len(ac)-1,'material':len(g['materials'])-1})
    # Reconstituer uniquement les vues locales et reporter le début de la banque commune.
    # Tous les octets de gestes sont restés identiques.
    local=bytearray()
    for i in sorted([i for i in range(len(originals)) if i!=av],key=lambda i:originals[i][0])+list(range(len(originals),len(bv))):
        while len(local)%4:local.append(0)
        data=changes[i] if i in changes else raw[originals[i][0]:sum(originals[i])]
        bv[i]['byteOffset']=len(local);bv[i]['byteLength']=len(data);local.extend(data)
    while len(local)%4:local.append(0)
    bv[av]['byteOffset']=len(local);g['buffers'][0]['byteLength']=len(local)+len(tail)
    g['asset'].setdefault('extras',{})['Riko_finition']='museau, pelage, iris, oreilles, moustaches; gestes intacts'
    js=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();js+=b' '*(-len(js)%4)
    head=struct.pack('<III',0x46546c67,2,28+len(js)+len(local)+len(tail))
    head+=struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(local)+len(tail),0x4e4942)
    Path(out).write_bytes(head+local)
    print(f'{len(P)} sommets, {shift.sum()} sculptés; {len(g["animations"])} animations inchangées; {len(local)} octets locaux.')
if __name__=='__main__':
    film(*sys.argv[1:])
