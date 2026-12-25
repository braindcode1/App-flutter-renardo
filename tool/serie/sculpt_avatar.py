"""Sculpture de détails à partir des 28 visages de Riko, guidée par la planche de référence.
Déformation continue du maillage existant : nez, pommettes, contour du menton et lèvres.
Les variations propres à chaque enfant sont conservées. Pas de nouveau visage externe.
"""
import math,struct
def gauss(t):return math.exp(-t*t)
def smooth(t):
    x=max(0.,min(1.,t));return x*x*(3-2*x)
def forme(p,cx,cy,joue_amp=.020,nez_amp=.036):
    x,y,z=p;dx=x-cx;tip=cy+.068
    front=smooth((z-.16)/.14)
    # Joue et menton plus dessinés, raccord imperceptible au cou.
    bas=gauss((y-(cy-.065))/.077)*front
    xx=x-dx*.085*bas; yy=y-.022*bas
    # Volume des pommettes : plus de présence à trois-quarts, sans modifier l'origine du personnage.
    joue=gauss((abs(dx)-.145)/.058)*gauss((y-(tip-.014))/.053)*front
    # Arête raffinée, bout nasal arrondi, ailes séparées et fossette narinaire.
    av=smooth((z-.265)/.065)
    bridge=gauss(dx/.031)*gauss((y-(tip+.052))/.067)*av
    bout=gauss(dx/.041)*gauss((y-tip)/.035)*av
    aile=gauss((abs(dx)-.040)/.020)*gauss((y-(tip-.023))/.023)*av
    narine=gauss((abs(dx)-.020)/.0105)*gauss((y-(tip-.031))/.010)*av
    side=-1 if dx<0 else 1
    xx+=side*.009*aile
    # Sillon de la lèvre, coins de la bouche plus naturels et oreilles sculptées.
    bouche=gauss((y-cy)/.045)*gauss(dx/.11)*front
    yy-=.009*min(1.,abs(dx)/.08)**2*bouche
    oreille=gauss((abs(dx)-.302)/.029)*gauss((y-(cy+.106))/.055)*gauss((z-.045)/.060)
    conque=gauss((abs(dx)-.304)/.020)*gauss((y-(cy+.112))/.027)*gauss((z-.044)/.043)
    zz=z+joue_amp*joue+.021*bridge+nez_amp*bout+.013*aile-.008*narine+.007*oreille-.013*conque
    xx+=side*.008*oreille
    return [xx,yy,zz]
def sculpture(g,local,cx,cy,portrait_v12=False):
    ac=g['accessors'];bv=g['bufferViews'];mats=g['materials'];tete=next(m for m in g['meshes'] if m['name']=='Tete');bouche=next(m for m in g['meshes'] if m['name']=='Bouche')
    lunettes=any(mats[p['material']]['name']=='Lunettes' for p in tete['primitives']) or any(m.get('name','').startswith('acc_yeux_') for m in g['meshes'])
    joue_amp=(.012 if lunettes else .024) if portrait_v12 else .020
    nez_amp=(.029 if lunettes else .039) if portrait_v12 else .036
    def model(p):return forme(p,cx,cy,joue_amp,nez_amp)
    pi=lambda p:p['attributes']['POSITION']
    def off(i):a=ac[i];v=bv[a['bufferView']];return v.get('byteOffset',0)+a.get('byteOffset',0)
    def stride(i):return bv[ac[i]['bufferView']].get('byteStride',12)
    def get(i,j):return list(struct.unpack_from('<3f',local,off(i)+stride(i)*j))
    def put(i,j,p):struct.pack_into('<3f',local,off(i)+stride(i)*j,*p)
    def bounds(i):
        P=[get(i,j) for j in range(ac[i]['count'])];ac[i]['min']=[min(p[k] for p in P) for k in range(3)];ac[i]['max']=[max(p[k] for p in P) for k in range(3)]
    def cross(a,b):return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
    def normal(i,j,p):
        # Matrice jacobienne locale : les normales suivent vraiment la sculpture.
        a=ac[i];v=bv[a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0)+v.get('byteStride',4)*j
        if a['componentType']!=5120:return
        n=[x/127 for x in struct.unpack_from('<3b',local,o)]
        epsilon=.0007;columns=[]
        for k in range(3):
            a=p.copy();b=p.copy();a[k]+=epsilon;b[k]-=epsilon;fa=model(a);fb=model(b)
            columns.append([(fa[k]-fb[k])/(2*epsilon) for k in range(3)])
        cof=[cross(columns[1],columns[2]),cross(columns[2],columns[0]),cross(columns[0],columns[1])]
        q=[sum(n[i]*cof[i][k] for i in range(3)) for k in range(3)];l=math.sqrt(sum(v*v for v in q))
        if l>1e-8:struct.pack_into('<3b',local,o,*[round(max(-1,min(1,v/l))*127) for v in q])
    def colour(i,j):
        a=ac[i];v=bv[a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0)+v.get('byteStride',4)*j;return o,list(local[o:o+3])
    def save_colour(i,j,q):o,_=colour(i,j);local[o:o+3]=bytes(round(max(0,min(255,x))) for x in q)
    peau=next(p for p in tete['primitives'] if mats[p['material']]['name']=='Peau');i=pi(peau);ni=peau['attributes']['NORMAL'];ci=peau['attributes']['COLOR_0']
    # Le teint des lèvres reste propre à chaque élève : échantillonnage de sa peau autour de la bouche.
    sample=[]
    for j in range(ac[i]['count']):
        p=get(i,j);x,y,z=p
        if .085<abs(x-cx)<.13 and abs(y-cy)<.045 and z>.26:sample.append(colour(ci,j)[1])
    mean=[sum(a[k] for a in sample)/len(sample) for k in range(3)] if sample else [120,70,43]
    for j in range(ac[i]['count']):
        p=get(i,j);q=model(p)
        if max(abs(x-y) for x,y in zip(p,q))>1.e-5:normal(ni,j,p);put(i,j,q)
        x,y,z=p;dx=x-cx;tip=cy+.068;av=smooth((z-.265)/.065)
        narine=gauss((abs(dx)-.020)/.0115)*gauss((y-(tip-.031))/.011)*av
        relief=gauss(dx/.041)*gauss((y-tip)/.032)*av
        joue=gauss((abs(dx)-.145)/.058)*gauss((y-(tip-.014))/.053)*smooth((z-.16)/.14)
        _,co=colour(ci,j);grain=.006*math.sin(161*x+83*y+77*z)*math.sin(79*x-112*y+101*z)
        conque=gauss((abs(dx)-.304)/.020)*gauss((y-(cy+.112))/.027)*gauss((z-.044)/.043)
        facteur=1-.14*narine+.025*relief-.09*conque+grain
        save_colour(ci,j,[co[k]*facteur*(1+joue*[.018,-.012,-.018][k]) for k in range(3)])
    bounds(i)
    # Le ruban supérieur des lèvres historique est orienté à l'envers.
    # Correction idempotente et identique à Flutter, sans changer les
    # triangles géométriquement ni les cibles de morphing.
    def orienter_levres(p,i,ni):
        ii=p['indices'];ct=ac[ii]['componentType']
        if ct not in (5123,5125) or ac[ni]['componentType']!=5120:return
        fmt='H' if ct==5123 else 'I';size=2 if ct==5123 else 4
        step=bv[ac[ii]['bufferView']].get('byteStride',size)
        nord=bv[ac[ni]['bufferView']].get('byteStride',4)
        def ilec(j):return struct.unpack_from('<'+fmt,local,off(ii)+j*step)[0]
        for j in range(0,ac[ii]['count']-2,3):
            ia,ib,ic=(ilec(j+k) for k in range(3));a,v,w=(get(i,k) for k in (ia,ib,ic))
            q=cross([v[k]-a[k] for k in range(3)],[w[k]-a[k] for k in range(3)])
            normals=[struct.unpack_from('<3b',local,off(ni)+nord*k) for k in (ia,ib,ic)]
            dot=sum(q[k]*sum(n[k] for n in normals) for k in range(3))
            if dot < -1.e-12:
                struct.pack_into('<'+fmt,local,off(ii)+(j+1)*step,ic)
                struct.pack_into('<'+fmt,local,off(ii)+(j+2)*step,ib)
    # Détend la courbe au repos, mais conserve les expressions articulées.
    def levres(p):
        q=model(p);k=min(1.,abs(p[0]-cx)/.075)
        q[1]-=.011*k*k
        return q
    for p in bouche['primitives']:
        i=pi(p);ni=p['attributes']['NORMAL'];ci=p['attributes']['COLOR_0'];ts=[t['POSITION'] for t in p['targets']]
        n=ac[i]['count'];typ=mats[p['material']]['name']
        if typ=='Levres':orienter_levres(p,i,ni)
        poses=[levres(get(i,j)) for j in range(n)];neutre=[0.]*n;volume=[0.]*n
        if portrait_v12 and typ=='Bouche' and n==420:
            for j in range(140):
                k=j%28;mid=(poses[k][1]+poses[112+k][1])/2;neutre[j]=.48*(mid-poses[j][1])
        elif portrait_v12 and typ=='Levres' and n==280:
            for j in range(n):
                k=j%28;row=(j%140)//28;half=j//140;mid=(poses[k][1]+poses[140+k][1])/2
                neutre[j]=.48*(mid-poses[half*140+k][1])*[1.,.82,.58,.32,.10][row]
                volume[j]=[.0010,.0016,.0019,.0008,0.][row]*math.sin(math.pi*k/27)**.6
        for j in range(n):
            a=get(i,j);aa=poses[j];aa[1]+=neutre[j];aa[2]+=volume[j]
            # Contact labial V12 optionnel, sans modifier les endpoints de parole.
            if portrait_v12 and n==280 and typ=='Levres':
                t=(j%28)/27.;row=(j%140)//28;half=j//140
                gate=max(0.,math.sin(math.pi*t))**.75
                centre=.0071*gate*(.92+.08*math.cos(2*math.pi*t))
                wave=.0010*gate*(.50*math.cos(5*math.pi*(t-.5))+.17*math.sin(3*math.pi*t))
                scale=.87/.6
                aa[1]+=scale*((-1 if half==0 else 1)*centre*[.50,.21,.03,0.,0.][row]+wave*[1.,.60,.25,.06,0.][row])
                if half==1:
                    aa[2]+=scale*.0019*gate*[.85,1.,.72,.24,0.][row]
                    aa[1]-=scale*.0010*gate*[0.,.26,.78,.45,0.][row]
                else:aa[2]+=scale*.00055*gate*[.50,1.,.60,.10,0.][row]
            elif portrait_v12 and n==420 and typ=='Bouche' and j<140:
                aa[2]-=(.87/.6)*.004*max(0.,math.sin(math.pi*(j%28)/27))**.75
            normal(ni,j,a)
            for x in ts:
                d=get(x,j);dest=levres([a[k]+d[k] for k in range(3)]);dest[2]+=volume[j];put(x,j,[dest[k]-aa[k] for k in range(3)])
            put(i,j,aa)
            if typ=='Levres':
                _,co=colour(ci,j);bord=0.
                if portrait_v12 and n==280:
                    row=(j%140)//28;t=(j%28)/27;bord=max([.02,.04,.12,.38,.82][row],abs(t-.5)**5*32*.65)
                save_colour(ci,j,[(.62*co[k]+.38*mean[k])*(1-bord)+mean[k]*bord for k in range(3)])
        bounds(i)
        for t in ts:bounds(t)
    # Micro-variation sur les mèches : subtile, conserve la couleur choisie.
    hair=next(p for p in tete['primitives'] if mats[p['material']]['name']=='Cheveux');i=pi(hair);ci=hair['attributes']['COLOR_0']
    for j in range(ac[i]['count']):
        x,y,z=get(i,j);_,co=colour(ci,j);f=1+.035*math.sin(125*x+63*y+91*z)*math.sin(51*y-47*z)
        save_colour(ci,j,[c*f for c in co])
    for m in mats:
        if m['name']=='Cheveux':m['pbrMetallicRoughness']['roughnessFactor']=.60
        if m['name']=='Levres':m['pbrMetallicRoughness']['roughnessFactor']=.53
