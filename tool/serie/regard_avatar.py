"""Réduit l'ouverture des yeux et remodèle ensemble orbite, paupière et globe.
Le visage reste stylisé : même identité, regard plus paisible, pas de changement de peau ou d'origine.
"""
import math,struct
def douceur(g,local,id,indices):
    ac=g['accessors'];bv=g['bufferViews'];mats=g['materials'];tete=next(m for m in g['meshes'] if m['name']=='Tete');yeux=next(m for m in g['meshes'] if m['name']=='Paupieres')
    eye=next(p for p in tete['primitives'] if mats[p['material']]['name']=='Oeil');pi=lambda p:p['attributes']['POSITION']
    def off(i):a=ac[i];v=bv[a['bufferView']];return v.get('byteOffset',0)+a.get('byteOffset',0)
    def stride(i):return bv[ac[i]['bufferView']].get('byteStride',12)
    def get(i,j):return list(struct.unpack_from('<3f',local,off(i)+stride(i)*j))
    def put(i,j,p):struct.pack_into('<3f',local,off(i)+stride(i)*j,*p)
    def bounds(i):
        P=[get(i,j) for j in range(ac[i]['count'])];return [min(p[k] for p in P) for k in range(3)],[max(p[k] for p in P) for k in range(3)]
    def update(i):ac[i]['min'],ac[i]['max']=bounds(i)
    ix=pi(eye);P=[get(ix,j) for j in range(ac[ix]['count'])];mid=(min(p[0] for p in P)+max(p[0] for p in P))/2
    centres=[]
    for s in [False,True]:
        Q=[p for p in P if (p[0]>mid)==s];lo=[min(p[k] for p in Q) for k in range(3)];hi=[max(p[k] for p in Q) for k in range(3)]
        centres.append(([.5*(lo[0]+hi[0]),.5*(lo[1]+hi[1]),lo[2]+.006],[.5*(hi[0]-lo[0]),.5*(hi[1]-lo[1]),hi[2]-lo[2]-.006]))
    sx,sy,sz=.91,.80,.96
    def affine(p,c,w=1):return [c[k]+(p[k]-c[k])*(1+w*(s-1)) for k,s in enumerate([sx,sy,sz])]
    def smooth(k):k=max(0,min(1,k));return k*k*(3-2*k)
    # Déforme la peau autour des orbites avec raccord doux, sans toucher les traits du centre du visage.
    peau=next(p for p in tete['primitives'] if mats[p['material']]['name']=='Peau');i=pi(peau)
    for j in range(ac[i]['count']):
        p=get(i,j);c,r=centres[p[0]>mid];rad=math.hypot((p[0]-c[0])/r[0],(p[1]-c[1])/r[1])
        w=smooth((2.1-rad)/.9)*smooth((p[2]-(c[2]-.045))/.045)*smooth((abs(p[0]-mid)-.013)/.028)
        if w:put(i,j,affine(p,c,w))
    update(i)
    # Globe et paupières se déplacent ensemble ; la pose de clignement reste cohérente.
    for p in [eye,*yeux['primitives']]:
        i=pi(p);typ=mats[p['material']]['name'];orig=p.get('targets',[{}])[0].get('POSITION')
        # Les quatre reflets ne doivent plus ressembler à des billes blanches.
        centres_ref={}
        if typ=='Reflet':
            for s in [False,True]:
                for haut in [False,True]:
                    Q=[get(i,j) for j in range(ac[i]['count']) if (get(i,j)[0]>mid)==s and (get(i,j)[1]>centres[s][0][1])==haut]
                    if Q:centres_ref[s,haut]=[sum(p[k] for p in Q)/len(Q) for k in range(3)]
        for j in range(ac[i]['count']):
            a=get(i,j);c,r=centres[a[0]>mid];aa=a[:]
            if typ=='Reflet':
                cr=centres_ref[a[0]>mid,a[1]>c[1]];aa=[cr[k]+.55*(a[k]-cr[k]) for k in range(3)]
            p0=affine(aa,c)
            if orig is not None:
                d=get(orig,j);p1=affine([a[k]+d[k] for k in range(3)],c)
                # Ouvrir naturellement : abaisser le bord supérieur d'environ 10 % du chemin
                # du clignement, sans passer à travers le globe (arc yz projeté).
                if typ=='Paupiere' and abs(d[1])>.014 and a[1]>c[1]-.015:
                    uy=(a[1]-c[1])/r[1];uz=(a[2]-c[2])/r[2];vy=(a[1]+d[1]-c[1])/r[1];vz=(a[2]+d[2]-c[2])/r[2]
                    theta=math.atan2(uy,uz);end=math.atan2(vy,vz);diff=math.atan2(math.sin(end-theta),math.cos(end-theta))
                    rr=math.hypot(uy,uz);angle=theta+.025*diff
                    pp=[a[0]+.025*d[0],c[1]+r[1]*rr*math.sin(angle),c[2]+r[2]*rr*math.cos(angle)]
                    p0=affine(pp,c)
                # Reflets suivent la fermeture, sans réaugmenter leur taille.
                if typ=='Paupiere' and abs(d[1])>.014:
                    # Ferme sur la surface du globe, jamais à l'intérieur de l'iris.
                    u=(p1[0]-c[0])/(r[0]*sx);v=(p1[1]-c[1])/(r[1]*sy)
                    if u*u+v*v<1:p1[2]=max(p1[2],c[2]+r[2]*sz*math.sqrt(1-u*u-v*v)+.004)
                if typ=='Reflet':p1=affine([aa[k]+d[k] for k in range(3)],c);p1[2]=min(p1[2],c[2]-.015)
                put(orig,j,[p1[k]-p0[k] for k in range(3)])
            put(i,j,p0)
        update(i)
        if orig is not None:update(orig)
    # Les sourcils s'approchent des yeux ; le sourire initial est moins figé.
    cheveux=next(p for p in tete['primitives'] if mats[p['material']]['name']=='Cheveux');i=pi(cheveux)
    for j in [n for c in indices[id] for n in c]:
        a=get(i,j);a[1]-=.013;put(i,j,a)
    update(i)
    bouche=next(m for m in g['meshes'] if m['name']=='Bouche')
    Q=[get(pi(p),j) for p in bouche['primitives'] for j in range(ac[pi(p)]['count'])]
    cx=.5*(min(p[0] for p in Q)+max(p[0] for p in Q));rx=.5*(max(p[0] for p in Q)-min(p[0] for p in Q))
    def boucheforme(p):
        k=min(1.,abs(p[0]-cx)/max(rx,.001))
        return [cx+.90*(p[0]-cx),p[1]-.008*k*k,p[2]]
    for p in bouche['primitives']:
        i=pi(p);ts=[t['POSITION'] for t in p['targets']]
        for j in range(ac[i]['count']):
            a=get(i,j);aa=boucheforme(a)
            for x in ts:
                d=get(x,j);dest=boucheforme([a[k]+d[k] for k in range(3)]);put(x,j,[dest[k]-aa[k] for k in range(3)])
            put(i,j,aa)
        update(i)
        for t in ts:update(t)
    # Les yeux gardent leur teinte originale ; blanc ivoire plus doux et brillant réduit.
    for m in g['materials']:
        if m['name']=='Oeil':m['pbrMetallicRoughness'].update(roughnessFactor=.37,baseColorFactor=[.83,.82,.79,1.0])
        if m['name']=='Reflet':m['pbrMetallicRoughness'].update(roughnessFactor=.62,baseColorFactor=[.75,.73,.68,1.0]);m['emissiveFactor']=[.18,.18,.18]
    return [(c,[r[k]*[sx,sy,sz][k] for k in range(3)]) for c,r in centres],mid


def iris_texture(g,fin,id,base):
    from pathlib import Path
    import json
    f=(Path(__file__).resolve().parents[2]/'assets/3d/eleves/regards.bin').read_bytes();n=struct.unpack_from('<I',f)[0];start,l=json.loads(f[4:4+n])[id];o=f[4+n+start:4+n+start+l]
    fin.extend(b'\0'*(-len(fin)%4));g['bufferViews'].append({'buffer':0,'byteOffset':base+len(fin),'byteLength':len(o)});fin.extend(o)
    next(i for i in g['images'] if i['name']=='iris')['bufferView']=len(g['bufferViews'])-1


def tourner(p, centres, mid, direction):
    c,r=centres[p[0]>mid];x,y,z=[(p[k]-c[k])/r[k] for k in range(3)];a=[.10,-.10,.075,-.075][direction];co,si=math.cos(a),math.sin(a);q=[x*co+z*si,y,z*co-x*si] if direction<2 else [x,y*co+z*si,z*co-y*si];return [c[k]+r[k]*q[k]-p[k] for k in range(3)]
