"""Formes faciales de l'élève : mêmes paramètres que lib/data/visage_avatar.dart."""
import json, math, struct
from pathlib import Path
from regard_avatar import douceur, iris_texture, tourner
MASKS=json.loads(Path(__file__).with_name('sourcils.json').read_text())
def visage(g,local,id,base):
    ac=g['accessors'];bv=g['bufferViews'];meshes=g['meshes'];mats=g['materials'];fin=bytearray()
    def mesh(n):return next(m for m in meshes if m['name']==n)
    def pi(p):return p['attributes']['POSITION']
    def offset(i):
        a=ac[i];v=bv[a['bufferView']];return v.get('byteOffset',0)+a.get('byteOffset',0)
    def stride(i):return bv[ac[i]['bufferView']].get('byteStride',12)
    def val(i,j,k):return struct.unpack_from('<f',local,offset(i)+stride(i)*j+4*k)[0]
    def f32(x):return struct.unpack('<f',struct.pack('<f',x))[0]
    def vue(data):
        fin.extend(b'\0'*(-len(fin)%4));bv.append({'buffer':0,'byteOffset':base+len(fin),'byteLength':len(data)});fin.extend(data);return len(bv)-1
    def morph(n,fn):
        ix=[];values=[];lo=[0.,0.,0.];hi=[0.,0.,0.]
        for i in range(n):
            d=fn(i)
            if d is None or not any(d):continue
            d=[f32(x) for x in d];ix.append(i);values.extend(d)
            lo=[min(x,y) for x,y in zip(lo,d)];hi=[max(x,y) for x,y in zip(hi,d)]
        if len(ix)==n and n:
            lo=[min(values[k::3]) for k in range(3)];hi=[max(values[k::3]) for k in range(3)]
        a={'componentType':5126,'count':n,'type':'VEC3','min':lo,'max':hi}
        if ix:
            idx=vue(struct.pack('<'+('I' if n>65535 else 'H')*len(ix),*ix));v=vue(struct.pack('<'+'f'*len(values),*values));a['sparse']={'count':len(ix),'indices':{'bufferView':idx,'componentType':5125 if n>65535 else 5123},'values':{'bufferView':v}}
        ac.append(a);return len(ac)-1
    def ajouter(m,noms):
        m.setdefault('extras',{}).setdefault('targetNames',[]).extend(noms);m.setdefault('weights',[]).extend([0]*len(noms))
    centres,mid=douceur(g,local,id,MASKS)
    tete=mesh('Tete');bouche=mesh('Bouche');yeux=mesh('Paupieres')
    bp=[ac[pi(p)] for p in bouche['primitives']]
    xmin=min(a['min'][0] for a in bp);xmax=max(a['max'][0] for a in bp);ymin=min(a['min'][1] for a in bp);ymax=max(a['max'][1] for a in bp)
    cx=(xmin+xmax)/2;cy=(ymin+ymax)/2;largeur=max(.001,(xmax-xmin)/2)
    peau=next(p for p in tete['primitives'] if mats[p['material']]['name']=='Peau');i=pi(peau);lo=[math.inf]*3;hi=[-math.inf]*3
    for j in range(ac[i]['count']):
        x,y,z=(val(i,j,k) for k in range(3));u=(x-cx)/.066;v=(y-(cy+.074))/.066;k=max(0,1-u*u-v*v);avant=min(1,max(0,(z-.28)/.075));zn=f32(z+.006*k*k*avant)
        struct.pack_into('<f',local,offset(i)+stride(i)*j+8,zn);p=[x,y,zn];lo=[min(x,y) for x,y in zip(lo,p)];hi=[max(x,y) for x,y in zip(hi,p)]
    ac[i]['min']=lo;ac[i]['max']=hi
    ids=set(i for x in MASKS[id] for i in x)
    for p in tete['primitives']:
        i=pi(p);n=ac[i]['count'];hair=mats[p['material']]['name']=='Cheveux'
        p['targets']=[{'POSITION':morph(n,lambda j:[0,.025,.002] if hair and j in ids else None)},{'POSITION':morph(n,lambda j:[.008 if val(i,j,0)<cx else -.008,-.020,.003] if hair and j in ids else None)}]
        globe=mats[p['material']]['name']=='Oeil'
        for d in range(4):p['targets'].append({'POSITION':morph(n,lambda j:tourner([val(i,j,k) for k in range(3)],centres,mid,d) if globe else None)})
    ajouter(tete,['sourcils_haut','sourcils_fronses','regard_g','regard_d','regard_haut','regard_bas'])
    for p in yeux['primitives']:
        i=pi(p);n=ac[i]['count'];orig=p['targets'][0]['POSITION']
        for gauche in [True,False]:p['targets'].append({'POSITION':morph(n,lambda j:[val(orig,j,k) for k in range(3)] if (val(i,j,0)>cx)==gauche else None)})
    ajouter(yeux,['clin_g','clin_d'])
    for p in bouche['primitives']:
        i=pi(p);n=ac[i]['count']
        for sourire in [True,False]:
            def delta(j):
                k=min(1,max(0,abs(val(i,j,0)-cx)/largeur));return [0,(.010 if sourire else -.014)*k*k,.0015*k]
            p['targets'].append({'POSITION':morph(n,delta)})
    ajouter(bouche,['sourire','triste'])
    iris_texture(g,fin,id,base)
    fin.extend(b'\0'*(-len(fin)%4));return bytes(fin)
