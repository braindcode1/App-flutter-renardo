# Le maillage de départ (tool/riko/origine.glb) a été retiré du dépôt : les personnages finis sont dans assets/3d/profs.
"""Habille une copie du modèle officiel : mêmes sommets, mêmes os, mêmes gestes, même bouche ; seules la peinture, les oreilles et la queue changent."""
import json,struct,sys,pickle,io,numpy as np
from PIL import Image,ImageDraw
from equipe import EQUIPE,FAMILLE
SRC='tool/riko/origine.glb'
def habiller(C):
    I=C['id']; b=open(SRC,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); B=np.frombuffer(b[28+n:],'u1').copy(); E=bytearray(); bv,ac=g['bufferViews'],g['accessors']
    prim=g['meshes'][0]['primitives'][0]; A=prim['attributes']; V=bv[ac[A['POSITION']]['bufferView']]; N=ac[A['POSITION']]['count']; S=V['byteStride']
    vue=lambda nom,t,k: np.ndarray((N,k),t,B,V.get('byteOffset',0)+ac[A[nom]].get('byteOffset',0),(S,np.dtype(t).itemsize))
    P,NO,UV,J,W=vue('POSITION','<i2',3),vue('NORMAL','<i2',3),vue('TEXCOORD_0','<u2',2),vue('JOINTS_0','u1',4),vue('WEIGHTS_0','u1',4)
    ia=ac[prim['indices']]; X=np.ndarray((ia['count']//3,3),'<u2',B,bv[ia['bufferView']].get('byteOffset',0)+ia.get('byteOffset',0))
    vers=lambda q: np.stack([q[:,0]*.6+.0075,-q[:,2]*.6,q[:,1]*.6+.6],1); retour=lambda p: np.stack([(p[:,0]-.0075)/.6,(p[:,2]-.6)/.6,-p[:,1]/.6],1)
    p=vers(P/32767.); os_=[g['nodes'][j]['name'] for j in g['skins'][0]['joints']]; num={x:i for i,x in enumerate(os_)}
    pds=lambda noms: (np.isin(J,[num[x] for x in noms])*(W/255.)).sum(1)
    src=np.array(Image.open('tex1.webp').convert('RGB')).astype(int); H=src.shape[0]; u=UV/65535.; T=src[np.clip((u[:,1]*H).astype(int),0,H-1),np.clip((u[:,0]*H).astype(int),0,H-1)]
    Xt=X.copy(); peint=X[:0]; fixe=np.zeros(N,bool); fixe[np.unique(X[json.load(open('/tmp/claude-0/s/853853883817/scratchpad/payant/assets/3d/bouche.json'))['retirer']])]=True
    if C['oreille']:
        tete=np.array([0,-.05,.86]); AX=np.array([.262,.235,.232]); O=['LeftEar1','LeftEar2','RightEar1','RightEar2']; we=pds(O)
        ok=(p[:,2]>=.9)&~((abs(p[:,0])<.115)&(we<.3))&~((we<.02)&(T.max(1)<70))&~fixe; d=p-tete; k=np.linalg.norm(d/AX,axis=1)
        bouge=ok&(k>1); p2=p.copy(); p2[bouge]=tete+d[bouge]/k[bouge,None]; P[bouge]=np.round(retour(p2[bouge])*32767).astype('<i2')
        if C.get('vege'): # tête de fruit : toute la fourrure rentre, sauf le visage et les lunettes
            tet=pds(['mixamorig:Head','Jaw','headfront','mixamorig:HeadTop_End']+O)>.5; sombre=(T.max(1)<70)&(we<.02)&(p[:,1]<.1)
            ok=tet&(p[:,2]>.69)&~sombre&~fixe
            bouge=ok&(k>1); p2=p.copy(); p2[bouge]=tete+d[bouge]/k[bouge,None]; P[bouge]=np.round(retour(p2[bouge])*32767).astype('<i2')
        nn=d/AX**2; nn/=np.linalg.norm(nn,axis=1)[:,None]; m=ok&(k>1.03); NO[m]=np.round(np.stack([nn[m,0],nn[m,2],-nn[m,1]],1)*32767).astype('<i2')
        t=ok&((k>1.06)|(we>.05)); peint=X[t[X].any(1)].copy()
        t=ok&(we>.05); J[t]=[num['mixamorig:Head'],0,0,0]; W[t]=[255,0,0,0]
    if C.get('vege'):
        F=p[X].mean(1); tx=(F[:,2]>1.035)|((abs(F[:,0])>.168)&(F[:,2]<.83)&(F[:,2]>.64)); tete_=pds(['mixamorig:Head','Jaw','headfront','mixamorig:HeadTop_End','LeftEar1','LeftEar2','RightEar1','RightEar2'])[X].mean(1)>.5
        f=tx&tete_&~(T[X].max(2).max(1)<60); X[f]=X[f][:,:1]
    if C['queue']:
        main=pds([x for x in os_ if 'Hand' in x or 'Arm' in x])>.3; w=pds(['Tail1','Tail2','Tail3']); poilu=T[:,0]>T[:,2]+25
        t=(w>.3)|(poilu&(p[:,1]>-.1)&(p[:,2]>.17)&(p[:,2]<.5)&~main)|(poilu&(p[:,1]>.06)&(p[:,2]>.09)&(p[:,2]<.5)&(p[:,0]<.05)&~main)|((w>.02)&(p[:,2]<.5)&~main)|(poilu&(p[:,0]<-.135)&(p[:,2]>.09)&(p[:,2]<.3)&~main); f=t[X].any(1); X[f]=X[f][:,:1] # triangles réduits à un point : la numérotation ne bouge pas
    peint2=claire=X[:0]; F_=p[X].mean(1) if 1 else 0
    if C.get('vege'):
        X0=X; tr=pds(['mixamorig:Head','Jaw','headfront','mixamorig:HeadTop_End','LeftEar1','LeftEar2','RightEar1','RightEar2'])[X0].mean(1)>.5
        nez=tr&(T[X0].max(2).max(1)<95)&(abs(F_[:,0])<.055)&(F_[:,1]<-.25)&(F_[:,2]>.77)&(F_[:,2]<.87); peint2=X0[nez].copy()
        oeil=(abs(F_[:,0])>.03)&(abs(F_[:,0])<.18)&(F_[:,2]>.825)&(F_[:,2]<.98)&(F_[:,1]<-.12); claire=X0[tr&~oeil].copy(); print('nez',nez.sum(),'claire',len(claire))
    def ajoute(o,**k):
        while len(E)%4: E.append(0)
        bv.append(dict(buffer=1,byteOffset=len(E),byteLength=len(o),**k)); E.extend(o); return len(bv)-1
    def tex(f,q=88):
        s=io.BytesIO(); im=Image.open(f).convert('RGB')
        if len(peint) and ('corps' in f or 'relief' in f): # les traces des anciennes oreilles sont repeintes couleur poil
            d=ImageDraw.Draw(im); L=im.width; co=tuple(int(x) for x in np.median(np.array(im)[int(.9*L):int(.92*L),int(.09*L):int(.11*L)].reshape(-1,3),0)) if 'corps' in f else (128,128,255)
            for tr in peint: q_=[(float(u[i,0]*L),float(u[i,1]*L)) for i in tr]; d.polygon(q_,fill=co); d.line(q_+q_[:1],fill=co,width=max(1,L//512))
        if len(claire) and 'corps' in f:
            L=im.width; m=Image.new('L',im.size); d=ImageDraw.Draw(m)
            for tr in claire: q_=[(float(u[i,0]*L),float(u[i,1]*L)) for i in tr]; d.polygon(q_,fill=255); d.line(q_+q_[:1],fill=255,width=4)
            a=np.array(im).astype(float); h=lambda c: np.array([int(c[i:i+2],16) for i in (1,3,5)],float)
            mx,mn=a.max(2),a.min(2); cl=(np.array(m)>0)*np.clip((mn-120)/60,0,1)*(np.abs(a-h(C['poil'])).sum(2)>90); lu=(mx/250)[...,None]
            a=a*(1-cl[...,None])+h(C['creme'])*lu*cl[...,None]; im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im); co=tuple(int(x*.72) for x in h(C['poil']))
            for tr in peint2: q_=[(float(u[i,0]*L),float(u[i,1]*L)) for i in tr]; d.polygon(q_,fill=co); d.line(q_+q_[:1],fill=co,width=5)
        if 'corps' in f and C['extra'] in('rayures','masque'):
            L=im.width; d=ImageDraw.Draw(im); X1=Xt; F=p[X1].mean(1); tt=pds(['mixamorig:Head','Jaw','headfront','mixamorig:HeadTop_End'])[X1].mean(1)>.5; ol=(T[X1].min(2).min(1)>150)|(T[X1].max(2).max(1)<60)
            org=(T[X1][...,0]>T[X1][...,2]+60).all(1); ax=abs(F[:,0])
            if C['extra']=='rayures': zones=[('#f7f3ea',tt&org&(F[:,2]>.8)&(ax<.052)),('#f7f3ea',tt&org&(ax>.19)&(F[:,2]>.7)),('#26272b',tt&org&(F[:,2]>.8)&(ax>=.052)&(ax<=.19))]
            else: zones=[('#f1eee8',tt&org&(F[:,1]<-.1)&(F[:,2]>.985)&(F[:,2]<1.03)),('#343236',tt&org&(F[:,1]<-.08)&(F[:,2]>.83)&(F[:,2]<.965)&(ax>.045))]
            for co,m in zones:
                for tr in X1[m]: q_=[(float(u[i,0]*L),float(u[i,1]*L)) for i in tr]; d.polygon(q_,fill=co); d.line(q_+q_[:1],fill=co,width=3)
        im.save(s,'WEBP',quality=q,method=6); return ajoute(s.getvalue())
    for im in g['images']: im['bufferView']=tex(f"sortie/{I}-{dict(Image_0='corps',Image_1='relief',Image_2='rug',main_base='mains')[im['name']]}.png")
    try: R=pickle.load(open(f'sortie/{I}.pkl','rb'))
    except FileNotFoundError: R=[]
    par={}
    for r in R: par.setdefault(tuple(round(x,4) for x in r['c']),[]).append(r)
    ps=[]
    for c,L in par.items():
        po,no,ix,jo,wo,z=[],[],[],[],[],0
        for r in L:
            q=np.array(r['p']); po.append(retour(q)); a=np.array(r['n']); no.append(np.stack([a[:,0],a[:,2],-a[:,1]],1)); ix.append(np.array(r['t'])+z); z+=len(q)
            for l in r['w']:
                l=sorted(l,key=lambda x:-x[1])[:4]; s=sum(x[1] for x in l) or 1; jo.append([num[x[0]] for x in l]+[0]*(4-len(l))); wo.append([x[1]/s for x in l]+[0]*(4-len(l)))
        po,no,ix=np.concatenate(po).astype('<f4'),np.concatenate(no).astype('<f4'),np.concatenate(ix).astype('<u4').ravel()
        def acc(a,t,ct,**k): ac.append(dict(bufferView=ajoute(a.tobytes()),componentType=ct,count=len(a) if a.ndim>1 else a.size,type=t,**k)); return len(ac)-1
        g['materials'].append(dict(name=f'Accessoire{len(ps)}',pbrMetallicRoughness=dict(baseColorFactor=[*c,1],metallicFactor=0,roughnessFactor=.8)))
        ps.append(dict(attributes=dict(POSITION=acc(po,'VEC3',5126,min=po.min(0).tolist(),max=po.max(0).tolist()),NORMAL=acc(no,'VEC3',5126),JOINTS_0=acc(np.array(jo,'u1'),'VEC4',5121),WEIGHTS_0=acc(np.array(wo,'<f4'),'VEC4',5126)),indices=acc(ix,'SCALAR',5125),material=len(g['materials'])-1))
    if ps:
        g['meshes'].append(dict(name='Accessoires',primitives=ps)); i=next(i for i,x in enumerate(g['nodes']) if x.get('mesh')==0); v=dict(g['nodes'][i],mesh=len(g['meshes'])-1,name='Accessoires'); v.pop('children',None); g['nodes'].append(v); k=len(g['nodes'])-1
        pere=next((x for x in g['nodes'] if i in x.get('children',[])),None); (pere['children'] if pere else g['scenes'][0]['nodes']).append(k)
    ac[A['POSITION']]['max']=P.max(0).tolist(); ac[A['POSITION']]['min']=P.min(0).tolist()
    # jeter les anciennes images : on garde seulement les morceaux utilisés
    use=sorted({a['bufferView'] for a in ac if 'bufferView' in a}|{im['bufferView'] for im in g['images']}); neuf=bytearray(); carte={}
    nb=[]
    for i in use:
        v=dict(bv[i]); 
        while len(neuf)%4: neuf.append(0)
        o=v.get('byteOffset',0); v['byteOffset']=len(neuf); neuf+=(E if v['buffer'] else B.tobytes())[o:o+v['byteLength']]; v['buffer']=0; carte[i]=len(nb); nb.append(v)
    for a in ac:
        if 'bufferView' in a: a['bufferView']=carte[a['bufferView']]
    for im in g['images']: im['bufferView']=carte[im['bufferView']]
    g['bufferViews']=nb
    while len(neuf)%4: neuf.append(0)
    g['buffers']=[dict(byteLength=len(neuf))]; js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
    open(f'profs/{I}.glb','wb').write(struct.pack('<III',0x46546c67,2,28+len(js)+len(neuf))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(neuf),0x4e4942)+bytes(neuf)); print(I,round((28+len(js)+len(neuf))/1e6,2),'Mo')
for C in EQUIPE+[FAMILLE]:
    if len(sys.argv)<2 or C['id'] in sys.argv[1:]: habiller(C)
