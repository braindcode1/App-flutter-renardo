"""Range les 28 élèves dans l'application : python3 tool/enfants/application.py → assets/3d/eleves/
Le corps, ses reliefs et les gestes sont les mêmes pour tous : une seule fois dans commun.bin. <id>.bin = l'en-tête, la tête et la peau de
l'élève (cheveux et pull blancs : l'application les colore) ; pull-<n>.bin = la tenue peinte. L'application recolle : <id> + pull + commun
(lib/data/eleves.dart). Un petit modèle par élève, toutes les tenues pour tous."""
import io,json,os,struct,subprocess,sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
import enfants as E   # se place dans tool/riko
S=E.ICI+'/../../assets/3d/eleves/'; G=E.ICI+'/outils/node_modules/.bin/gltf-transform'
PULLS=['#8e4fb0','#e86a92','#2f78c4','#e9b01e','#2e8b57','#c0392b','#36a8a0','#f08a3c']
webp=lambda p,t,q=84:(lambda s:(Image.open(p).convert('RGB').resize((t,t),Image.LANCZOS).save(s,'WEBP',quality=q,method=6),s.getvalue())[1])(io.BytesIO())
def lire(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]),b[28+n:]
def acc(g,B,i):
    a=g['accessors'][i]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; t={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]; s=np.dtype(t).itemsize; r=np.zeros((a['count'],k),t)
    if 'bufferView' in a: v=g['bufferViews'][a['bufferView']]; r=np.ndarray((a['count'],k),t,B,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride',s*k),s)).copy()
    if 'sparse' in a:
        z=a['sparse']; vi,vv=g['bufferViews'][z['indices']['bufferView']],g['bufferViews'][z['values']['bufferView']]; ti={5121:'u1',5123:'<u2',5125:'<u4'}[z['indices']['componentType']]
        r[np.frombuffer(B,ti,z['count'],vi.get('byteOffset',0)+z['indices'].get('byteOffset',0))]=np.frombuffer(B,t,z['count']*k,vv.get('byteOffset',0)+z['values'].get('byteOffset',0)).reshape(-1,k)
    return r
def eleve(C):
    """L'élève sans couleur de cheveux ni de pull, avec lunettes ; tête allégée. → (en-tête, tête, corps commun)"""
    C=dict(C,cheveux='#ffffff',pull='#ffffff',lunettes=True,leger=True); f=E.O+C['id']+'-app.glb'; t=E.O+C['id']+'-app-leger.glb'
    if not os.path.exists(t): E.fabriquer(dict(C,id=C['id']+'-app')); subprocess.run([G,'simplify',f,t,'--ratio','0.12','--error','0.0035'],check=True,stdout=subprocess.DEVNULL)
    g,B=lire(f); h,H=lire(t)
    ac,parts=[],{0:[],2:[]}                    # 0 : à lui, 2 : commun
    def met(zone,o): parts[zone].append(o); return (zone,len(parts[zone])-1)
    def neuf(zone,a,typ,ct,**k): ac.append(dict(bufferView=met(zone,a.tobytes()),componentType=ct,count=len(a),type=typ,**k)); return len(ac)-1
    def copie(zone,g_,B_,i): a=g_['accessors'][i]; r=acc(g_,B_,i); c=a['type']=='VEC3' and a['componentType'] in(5120,5122); n=neuf(zone,v4(r) if c else r,a['type'],a['componentType'],**{k:a[k] for k in('min','max','normalized') if k in a}); pas.update({n:4*r.dtype.itemsize} if c else {}); return n
    q8=lambda a,t,m:np.rint(np.clip(a,-1 if t=='i1' else 0,1)*m).astype(t); val=lambda g_,B_,i:(lambda a,r:r.astype('f8')/{5120:127,5121:255,5122:32767,5123:65535}.get(a['componentType'],1) if a.get('normalized') else r.astype('f8'))(g_['accessors'][i],acc(g_,B_,i)); v4=lambda a:np.c_[a,np.zeros(len(a),a.dtype)]
    noms={m['name']:m for m in h['meshes']}
    for i,m in enumerate(g['meshes']):
        if i==0:
            for p in m['primitives']:
                X=acc(g,B,p['indices']).reshape(-1,3); P=acc(g,B,p['attributes']['POSITION']); X=X[(P[X[:,0]]!=P[X[:,1]]).any(1)&(P[X[:,1]]!=P[X[:,2]]).any(1)&(P[X[:,0]]!=P[X[:,2]]).any(1)]
                p['attributes']={k:copie(2,g,B,a) for k,a in p['attributes'].items()}; p['indices']=neuf(2,X.reshape(-1,1),'SCALAR',5123 if X.dtype.itemsize==2 else 5125)
            continue
        M=noms[m['name']]
        for p,s in zip(m['primitives'],M['primitives']):
            mat=h['materials'][s['material']]['name']; h_,H_=h,H
            if mat not in('Cheveux','Accessoires','Tissu'): s,h_,H_=p,g,B; assert g['materials'][s['material']]['name']==mat   # visage, yeux, paupières, bouche, lunettes : pleine qualité
            s=dict(s); A=s['attributes']; po=val(h_,H_,A['POSITION']).astype('<f4'); w=val(h_,H_,A['WEIGHTS_0']); w=np.rint(w/w.sum(1,keepdims=True)*255); w[:,0]+=255-w.sum(1)
            p['material']=next(k for k,x in enumerate(g['materials']) if x['name']==mat); no=v4(q8(val(h_,H_,A['NORMAL']),'i1',127))
            def vue(a,typ,ct,**k): return neuf(0,a,typ,ct,**k)
            pp=vue(po,'VEC3',5126,min=po.min(0).tolist(),max=po.max(0).tolist()); nn=vue(no,'VEC3',5120,normalized=True); pas[nn]=4
            p['attributes']=dict(POSITION=pp,NORMAL=nn,COLOR_0=vue(q8(val(h_,H_,A['COLOR_0']),'u1',255),'VEC4',5121,normalized=True),JOINTS_0=vue(acc(h_,H_,A['JOINTS_0']).astype('u1'),'VEC4',5121),WEIGHTS_0=vue(w.astype('u1'),'VEC4',5121,normalized=True))
            if 'TEXCOORD_0' in A and mat in('Peau','Oeil'): p['attributes']['TEXCOORD_0']=vue(val(h_,H_,A['TEXCOORD_0']).astype('<f4'),'VEC2',5126)
            X=acc(h_,H_,s['indices']); p['indices']=neuf(0,X.astype('<u2') if len(po)<65535 else X.astype('<u4'),'SCALAR',5123 if len(po)<65535 else 5125)
            if 'targets' in s:
                p['targets']=[]
                for c in s['targets']:
                    d=val(h_,H_,c['POSITION']).astype('<f4'); k=vue(d,'VEC3',5126,min=d.min(0).tolist(),max=d.max(0).tolist()); p['targets'].append(dict(POSITION=k))
    for s in g['skins']: s['inverseBindMatrices']=copie(2,g,B,s['inverseBindMatrices'])
    vus={}
    for a in g['animations']:
        for s in a['samplers']:
            for k in('input','output'): vus.setdefault(s[k],None); vus[s[k]]=vus[s[k]] if vus[s[k]] is not None else copie(2,g,B,s[k]); s[k]=vus[s[k]]
    im={'Image_1':(2,webp(E.O+f"{C['id']}-app-relief.png",1024)),'Image_2':(2,webp(E.O+f"{C['id']}-app-rug.png",512)),'main_base':(0,webp(E.O+f"{C['id']}-app-mains.png",128,90)),'iris':(0,webp(E.O+f"{C['id']}-app-iris.png",320,86)),'pores':(2,webp(E.O+'pores.png',256,80)),'Image_0':(1,None)}
    for i in g['images']: z,o=im[i['name']]; i['bufferView']=met(z,o) if o else (1,0)
    g['accessors']=ac; g['materials']=[dict(m) for m in g['materials']]; return C['id'],g,parts
def taches(p,c):
    """La capuche et les épaules : les restes gris de l'ancien col prennent la couleur du pull (pas les cordons, clairs)."""
    from PIL import ImageDraw
    from scipy.ndimage import distance_transform_edt
    g,B=lire('renardeau-origine.glb'); q=g['meshes'][0]['primitives'][0]; P=acc(g,B,q['attributes']['POSITION'])[:,:3]/32767; U=acc(g,B,q['attributes']['TEXCOORD_0'])/65535; T=acc(g,B,q['indices']).reshape(-1,3).astype(int); im=np.asarray(Image.open(p).convert('RGB')).astype(float); H=len(im); m=Image.new('L',(H,H)); d=ImageDraw.Draw(m)
    for t in T[(P[T][:,:,1]>-.02).all(1)&(P[T][:,:,1]<.30).all(1)]: d.polygon([tuple(U[i]*H) for i in t],fill=255)
    c=E.hx(c)*255; n=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1); mal=(np.asarray(m)>0)&((n(im)*n(c)).sum(-1)<.965)&(im.max(-1)<150)
    # le dos, là où passait la queue du modèle : la même teinte que le reste du pull
    m=Image.new('L',(H,H)); d=ImageDraw.Draw(m); N=acc(g,B,q['attributes']['NORMAL'])[:,:3]
    for t in T[(abs(P[T][:,:,1]+.36)<.20).all(1)&(P[T][:,:,2]<-.02).all(1)&(abs(P[T][:,:,0])<.34).all(1)]: d.polygon([tuple(U[i]*H) for i in t],fill=255)
    lum=im@[.3,.59,.11]; ok=(np.asarray(m)>0)&((n(im)*n(c)).sum(-1)>.93); mal|=ok&(lum<.88*np.median(lum[ok]))
    ix=distance_transform_edt(mal,return_distances=False,return_indices=True); im[mal]=im[ix[0],ix[1]][mal]; print('taches',mal.sum()); 
    x,y=int(.6137*H),int(.4969*H); im[y-4:y+5,x-4:x+5]=np.median(im[ok],0)*1.0                    # le point de couleur du dos refermé (enfants.boucher)
    Image.fromarray(im.astype('u1')).save(p)
pas={}
def tout(C): pas.clear(); r=eleve(C); return r+(dict(pas),)
def colle(L):
    o=bytearray(); d=[]
    for x in L:
        o+=b'\0'*(-len(o)%4); d.append(len(o)); o+=x
    o+=b'\0'*(-len(o)%4); return bytes(o),d
if __name__=='__main__':
    os.makedirs(S,exist_ok=True); tenues=[]; T0=E.O+'app-tenue-%d.webp'
    for n,c in enumerate(PULLS):
        if not os.path.exists(T0%n): E.peindre('tex1.webp',E.O+'app-tenue.png',c,c,"L'école\nde Riko"); taches(E.O+'app-tenue.png',c); open(T0%n,'wb').write(webp(E.O+'app-tenue.png',1024,86))
        tenues.append(open(T0%n,'rb').read())
    T=max(map(len,tenues)); T+=-T%4
    for n,o in enumerate(tenues): open(S+f'pull-{n}.bin','wb').write(o+b'\0'*(T-len(o)))
    commun=None
    with ProcessPoolExecutor(4) as x: R=list(x.map(tout,[C for C in E.ENFANTS if len(sys.argv)<2 or C['id'] in sys.argv[1:]]))
    for I,g,parts,ps in R:
        moi,d0=colle(parts[0]); com,d2=colle(parts[2]); assert commun in(None,com),I; commun=com; off={0:0,1:len(moi),2:len(moi)+T}; bv=[]; table={}
        def bvue(r,**k):
            if r not in table: z,i=r; bv.append(dict(buffer=0,byteOffset=off[z]+(0 if z==1 else (d0,d2)[z//2][i]),byteLength=T if z==1 else len(parts[z][i]),**k)); table[r]=len(bv)-1
            return table[r]
        for i,a in enumerate(g['accessors']): a['bufferView']=bvue(a['bufferView'],**({'byteStride':ps[i]} if i in ps else {}))
        for i in g['images']: i['bufferView']=bvue(i['bufferView'])
        tot=off[2]+len(com); g['bufferViews']=bv; g['buffers']=[dict(byteLength=tot)]; js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
        open(S+I+'.bin','wb').write(struct.pack('<III',0x46546c67,2,28+len(js)+tot)+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',tot,0x4e4942)+moi)
    open(S+'commun.bin','wb').write(commun); f=[S+x for x in os.listdir(S)]; print(len(f),'fichiers',round(sum(map(os.path.getsize,f))/1e6,1),'Mo ; commun',round(len(commun)/1e6,1),'tenue',T//1000,'ko ; élève',[round(os.path.getsize(S+r[0]+'.bin')/1e6,2) for r in R])
