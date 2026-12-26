"""Les accessoires des élèves, dessinés en code et ombrés avec Blender (pip install bpy) : python3 tool/avatar/accessoires.py → assets/3d/eleves/accessoires.bin
Chapeaux, lunettes, écharpe, cape et sac suivent un os (la tête ou le dos) ; gants et chaussures sont moulés sur le corps commun et plient
avec lui. Fichier : la taille de l'en-tête (uint32), l'en-tête JSON (morceaux d'un glTF), puis les données. lib/data/eleves.dart n'ajoute au
fichier de l'élève que ce qu'il porte. Blender calcule aussi l'ombre des creux (cheveux, visage) des 25 élèves, une seule fois (extras.ombre). Range aussi les cheveux de chaque élève : les triangles visibles sous un chapeau en premier (extras.sousChapeau)."""
import io,json,os,struct
import numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/../../assets/3d/eleves/'
C={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
pi,cos,sin=np.pi,np.cos,np.sin
def lire(i):
    b=open(D+i+'.bin','rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]),b[28+n:],b
def vue(g,B,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t=np.dtype(C[a['componentType']]);k=K[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0)
    return np.ndarray((a['count'],k),t,B,o,(v.get('byteStride',t.itemsize*k),t.itemsize)),o
def acc(g,B,i):
    a=g['accessors'][i]; r=vue(g,B,i)[0].copy(); return r.astype(float)/{5120:127,5121:255,5122:32767,5123:65535}[a['componentType']] if a.get('normalized') else r
# ---------- formes : (sommets, triangles)
def nappe(F,nu,nv,boucle=False):
    """F(u,v) avec u, v de 0 à 1."""
    boucle=False; u=np.linspace(0,1,nu); v=np.linspace(0,1,nv); U,V=np.meshgrid(u,v,indexing='ij'); P=np.stack(np.broadcast_arrays(*F(U,V)),-1).reshape(-1,3)
    T=[]
    for i in range(nu if boucle else nu-1):
        for j in range(nv-1): a,b=i*nv+j,((i+1)%nu)*nv+j; T+=[(a,b,b+1),(a,b+1,a+1)]
    return P,np.array(T)
def tube(pts,r,ferme=False,N=10):
    p=np.asarray(pts,float); n=len(p); d=np.roll(p,-1,0)-np.roll(p,1,0) if ferme else np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True)
    a=np.cross(d,[0,0,1.]); f=np.linalg.norm(a,axis=1)<.2; a[f]=np.cross(d[f],[0,1.,0]); a/=np.linalg.norm(a,axis=1,keepdims=True); b=np.cross(d,a); r=np.broadcast_to(r,n)
    t=np.arange(N)/N*2*pi; P=(p[:,None]+r[:,None,None]*(a[:,None]*cos(t)[None,:,None]+b[:,None]*sin(t)[None,:,None])).reshape(-1,3); T=[]
    for i in range(n if ferme else n-1):
        for j in range(N): q,s=i*N,((i+1)%n)*N; k=(j+1)%N; T+=[(q+j,s+j,s+k),(q+j,s+k,q+k)]
    if not ferme:
        for i,s in((0,1),(n-1,-1)):
            P=np.vstack([P,p[i]]); T+=[(len(P)-1,i*N+j,i*N+(j+1)%N)[::s] for j in range(N)]
    return P,np.array(T)
def boule(c,r,N=24): return nappe(lambda u,v:(c[0]+r*sin(v*pi)*cos(u*2*pi),c[1]+r*cos(v*pi),c[2]+r*sin(v*pi)*sin(u*2*pi)),N,N//2+1,True)
def bloc(c,t,e=4.,N=28): # boîte aux bords ronds
    def F(u,v):
        a,b=u*2*pi,v*pi; p=lambda x:np.sign(x)*abs(x)**(2/e); return c[0]+t[0]*p(sin(b))*p(cos(a)),c[1]+t[1]*p(cos(b)),c[2]+t[2]*p(sin(b))*p(sin(a))
    return nappe(F,N,N//2+1,True)
def plaque(contour,ep): # une forme pleine et bombée, posée face à z
    c=np.asarray(contour,float); m=c.mean(0); n=len(c); P=[m+[0,0,ep]]
    for k in(.5,.85,1): P+=list(m+(c-m)*k+np.array([0,0,ep*(1-k**4)]))
    T=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for a in(0,1): T+=[t for i in range(n) for q,s in[((1+a*n+i),(1+a*n+(i+1)%n))] for t in((q,q+n,s+n),(q,s+n,s))]
    return np.array(P),np.array(T)
def normales(P,T):
    # les sommets confondus partagent leur normale : pas de couture visible
    _,inv=np.unique(np.round(P,5),axis=0,return_inverse=True); inv=inv.ravel(); f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros((inv.max()+1,3))
    for k in range(3): np.add.at(N,inv[T[:,k]],f)
    N=N[inv]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def dehors(P,T,centre): # triangles tournés vers l'extérieur
    f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); m=P[T].mean(1)-centre; return T if (f*m).sum()>0 else T[:,::-1]
# ---------- la tête
Z0=.055; CX=-.0125
bord=lambda z:.655+(z-Z0)*.26                      # le bord d'un chapeau, plus haut devant
def calotte(rx,rz,haut,y=bord,forme=2.3,cote=0,Nc=40,nu=97,nv=22,coutures=0):
    def F(u,v):
        a=u*2*pi; t=v*pi/2; k=cos(t)**(2/forme); r=1+cote*cos(Nc*a)*cos(t); e=abs((a*coutures/2/pi+.5)%1-.5)/max(coutures,1)*2*pi*k if coutures else 1; r=r-(.020*np.exp(-(e/.014)**2)-.007*np.exp(-((e-.045)/.012)**2))*(coutures>0); x=rx*k*sin(a)*r; z=rz*k*cos(a)*r; b=y(Z0+rz*cos(a)*k); return CX+x,b+(haut-b)*sin(t)**(2/forme),Z0+z
    return nappe(F,nu,nv,True)
def anneau(rx,rz,y,haut,ep,cote=0,Nc=40,nu=160,nv=17): # bande ronde autour de la tête
    def F(u,v):
        a=u*2*pi; b=v*2*pi; r=1+cote*cos(Nc*a); return CX+(rx*r+ep*cos(b))*sin(a),y(Z0+rz*cos(a))+haut/2+haut/2*np.sign(sin(b))*abs(sin(b))**.7,Z0+(rz*r+ep*cos(b))*cos(a)
    return nappe(F,nu,nv,True)
def visiere():
    def F(u,v):
        a=(u-.5)*2.1; r=np.minimum(v*2,1) ; dessous=v>.5; r=np.where(dessous,2-2*v,v*2); L=.25*np.maximum(cos(a/1.05*pi/2),0)**.55; x=.405*sin(a)*(1+.10*r); z=.375*cos(a)+L*r
        return CX+x,bord(Z0+z*0+.375*cos(a))+.012-(.055*r**1.6+.03*sin(a)**2*r)*np.maximum(cos(a/1.05*pi/2),0)**.4+np.where(dessous,-.016,.006-.0035*np.exp(-(((r*7)%1-.5)/.12)**2)*(r>.2)*(r<.93))*(1-r**6),Z0+z
    return nappe(F,61,41)
etoile=lambda c,R,r,n=5,N=5: np.vstack([np.linspace(p,q,N,endpoint=False) for p,q in(lambda S:zip(S,np.roll(S,-1,0)))(np.array([[c[0]+(R if i%2==0 else r)*sin(i*pi/n),c[1]+(R if i%2==0 else r)*cos(i*pi/n),c[2]] for i in range(2*n)]))])
def coeur(c,R,N=48):
    t=np.linspace(0,2*pi,N,endpoint=False); return np.stack([c[0]+R*16*sin(t)**3/17,c[1]+R*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)+2)/17,np.full(N,c[2])],1)
def carre(c,rx,ry,e=3.6,N=48):
    t=np.linspace(0,2*pi,N,endpoint=False); p=lambda x:np.sign(x)*abs(x)**(2/e); return np.stack([c[0]+rx*p(cos(t)),c[1]+ry*p(sin(t)),np.full(N,c[2])],1)
def lunettes(forme):
    M,V=[],[]; e=.0095
    for s in(-1,1):
        c=np.array([CX+s*.1045,.532,.372]); L={'rondes':carre(c,.097,.097,2),'carrees':carre(c,.104,.082),'coeurs':coeur(c,.108),'etoiles':etoile(c,.125,.068)}[forme]
        L[:,2]-=(L[:,0]-CX)**2*.75       # galbées comme le visage
        M.append(tube(L,e,True)); V.append(plaque(L,.006)); x=s*(.2 if forme!='coeurs' else .195)
        M.append(tube([[CX+x,.55,.335],[CX+s*.285,.553,.27],[CX+s*.327,.548,.14],[CX+s*.335,.535,.06]],e*.9))
    t=np.linspace(-1,1,9); M.append(tube(np.stack([CX+t*(.012 if forme!='etoiles' else .008),.545+.012*(1-t*t),np.full(9,.374)],1),e*.9)); return M,V
# ---------- le corps commun : gants et chaussures
g0,B0,_=lire('awa'); com=open(D+'commun.bin','rb').read(); pull=os.path.getsize(D+'pull-0.bin'); B0=B0+b'\0'*pull+com
J=[g0['nodes'][j]['name'].replace('mixamorig:','') for j in g0['skins'][0]['joints']]
def corps(prim):
    p=g0['meshes'][0]['primitives'][prim]; A=p['attributes']; return acc(g0,B0,A['POSITION']),acc(g0,B0,p['indices']).reshape(-1,3).astype(int),acc(g0,B0,A['JOINTS_0']).astype(int),acc(g0,B0,A['WEIGHTS_0'])
def soude(P,T,Jo,W): # une seule copie de chaque point : le moulage ne se déchire pas
    _,i,inv=np.unique(np.round(P,4),axis=0,return_index=True,return_inverse=True); T=inv.ravel()[T]; T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]; return P[i],T,Jo[i],W[i]
def garde(P,T,Jo,W,oui):
    T=T[oui]; u,inv=np.unique(T,return_inverse=True); return P[u],inv.reshape(-1,3),Jo[u],W[u]
def coupe(P,T,Jo,W,h): # ne garde que h>0, coupé net
    P,Jo,W,h=list(P),list(Jo),list(W),list(h); R=[]; vus={}
    def entre(a,b):
        k=(min(a,b),max(a,b))
        if k not in vus: t=h[a]/(h[a]-h[b]); P.append(P[a]+(P[b]-P[a])*t); m=a if t<.5 else b; Jo.append(Jo[m]); W.append(W[m]); h.append(0); vus[k]=len(P)-1
        return vus[k]
    for t in T:
        s=[]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            if h[a]>0: s.append(a)
            if (h[a]>0)!=(h[b]>0): s.append(entre(a,b))
        R+=[(s[0],s[i],s[i+1]) for i in range(1,len(s)-1)]
    return garde(np.array(P),np.array(R),np.array(Jo),np.array(W),slice(None))
def lisse(P,T,n):
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); d=np.bincount(e[:,0],minlength=len(P))[:,None]
    for _ in range(n): Q=np.zeros_like(P); np.add.at(Q,e[:,0],P[e[:,1]]); P=P*.5+Q/np.maximum(d,1)*.5
    return P
def bouche_trous(M,maxi=40): # les petits trous du maillage
    P,T,Jo,W=M; T=[T]
    for L in bords((P,M[1],Jo,W),2):
        if len(L)<maxi and np.ptp(P[L],0).max()<.09: T.append(np.array([(L[0],L[i+1],L[i]) for i in range(1,len(L)-1)]))
    return P,np.vstack(T),Jo,W
def gonfle(M,e,n=0): P,T,Jo,W=M; P=lisse(P,T,n) if n else P; return P+normales(P,T)*e,T,Jo,W
def bords(M,mini=8): # les contours ouverts, en boucles
    P,T=M[0],M[1]; E={}; 
    for t in T:
        for a,b in((0,1),(1,2),(2,0)): E[(t[a],t[b])]=1
    s={a:b for a,b in E if (b,a) not in E}; R=[]
    while s:
        a,b=s.popitem(); L=[a]
        while b in s: L.append(b); b=s.pop(b)
        R.append(L)
    return [L for L in R if len(L)>mini]
pieds=[J.index(n) for n in('LeftFoot','LeftToeBase','LeftLeg','RightFoot','RightToeBase','RightLeg')]
def jambe(haut):
    M=soude(*corps(0)); P,T,Jo,W=M; w=np.where(np.isin(Jo,pieds),W,0).sum(1); M=garde(*M,(w[T]>.3).all(1)&(P[T][:,:,1]<haut+.12).all(1)); return coupe(*bouche_trous(M),haut-M[0][:,1])
def main():
    R=[]
    for i in(1,2): R.append(soude(*corps(i)))
    return R
def joint(Ms):
    n=0; P,T,Jo,W=[],[],[],[]
    for p,t,j,w in Ms: P.append(p); T.append(t+n); Jo.append(j); W.append(w); n+=len(p)
    return np.vstack(P),np.vstack(T),np.vstack(Jo),np.vstack(W)
def suit(nom,F): # une forme rigide, portée par un os
    P,T=F; j=np.zeros((len(P),4),int); j[:,0]=J.index(nom); w=np.zeros((len(P),4)); w[:,0]=1; return P,T,j,w
def tete(*F): return joint([suit('Head',(P,dehors(P,T,P.mean(0)))) for P,T in F])
def dos(*F): return joint([suit('Spine2',(P,dehors(P,T,P.mean(0)))) for P,T in F])
def bourrelet(M,r,N=10,haut=False): # un ourlet qui suit le contour ouvert (haut : pas celui de la semelle) et plie avec lui
    R=[]
    for L in bords(M):
        if haut and M[0][L][:,1].mean()<-.88: continue
        L=L[::2]; p=M[0][L]; p=p-(p-p.mean(0))*.02
        for _ in range(14): p=(np.roll(p,1,0)+p*2+np.roll(p,-1,0))/4
        P,T=tube(p,r,True,N); R.append((P,dehors(P,T,p.mean(0)),np.repeat(M[2][L],N,0),np.repeat(M[3][L],N,0)))
    return joint(R)
def cape():
    def F(u,v):
        a=(u-.5)*2; w=.24+.30*v**.8; pli=.018*v*cos(a*pi*4.5); return CX+a*w,.235-.80*v-.03*a*a*(1-v),-.10-.17*v**.7+.20*abs(a)**2.2*(1-v*.25)-pli-.06
    P,T=nappe(F,61,30); N=normales(P,T); n=len(P); e=np.arange(n).reshape(61,30); c=np.r_[e[:,0],e[-1,1:],e[::-1,-1][1:],e[0,::-1][1:-1]]; c2=np.roll(c,-1)
    T2=np.vstack([T,T[:,::-1]+n,np.stack([c,c+n,c2+n],1),np.stack([c,c2+n,c2],1)]); return np.vstack([P+N*.006,P-N*.006]),T2
def echarpe():
    t=np.linspace(0,2*pi,56,endpoint=False); A=[]
    def F(u,v): a,b=u*2*pi,v*2*pi; r=1+.03*cos(26*a); return CX+(.235+.075*cos(b)*r)*sin(a),.235+.072*sin(b)*r-.05*cos(a),.055+(.225+.075*cos(b)*r)*cos(a)
    A.append(nappe(F,140,15,True))
    def pan(x,l,dx): return lambda u,v:(CX+x+dx*u+.062*np.sign(cos(v*2*pi))*abs(cos(v*2*pi))**.6,.20-l*u,.345+.045*sin(u*pi*.6)+.026*sin(v*2*pi)*(1+.0*u))
    return A+[nappe((lambda f:(lambda u,v:f(v,u)))(pan(.07,.36,.03)),20,24,True),nappe((lambda f:(lambda u,v:f(v,u)))(pan(.0,.27,-.03)),20,24,True),bloc((CX+.045,.19,.365),(.075,.06,.045),3)]
def franges(): return [tube([[CX+x0+dx+k*.024,y+.004,z],[CX+x0+dx+k*.026,y-.05,z+.004]],.0085,N=6) for x0,dx,y,z in((.07,.03,-.16,.388),(0,-.03,-.07,.388)) for k in(-2,-1,0,1,2)]
M={}      # nom → [(matière, morceau)]
coul,blanc,noir,or_,verre='','Blanc','Noir','Or','Verre'
M['tete:casquette']=[(coul,tete(calotte(.398,.372,.955,nu=361,nv=30,coutures=6),visiere(),boule((CX,.957,Z0),.02,14))),(blanc,tete((lambda c:(lambda P,T:(np.c_[P[:,0],P[:,1],P[:,2]-1.5*(P[:,0]-CX)**2-(P[:,1]-.8)*.75],T))(*plaque(c,.012)))(carre((CX,.835,.432),.062,.05,2))))]
def bonnet(): 
    P,T=calotte(.405,.38,1.0,cote=.016,Nc=36,nu=289,nv=26); return P,T
M['tete:bonnet']=[(coul,tete(bonnet(),anneau(.408,.383,lambda z:bord(z)-.03,.115,.028,.016,36,289))),(blanc,tete((lambda P,T:(P+normales(P,T)*(.012*sin(P[:,:1]*170)*sin(P[:,1:2]*170)*sin(P[:,2:]*170)),T))(*boule((CX,1.045,Z0),.088,48))))]
def paille():
    def F(u,v):
        a=u*2*pi; h=v<.5; r=np.where(h,v*2,2-2*v); R=.385+.27*r; return CX+R*1.02*sin(a),bord(Z0+.36*cos(a))+.03+.02*cos(2*a)*r-.03*r+np.where(h,.008,-.008)*(1-r**6),Z0+R*.96*cos(a)
    return nappe(F,96,25,True)
M['tete:paille']=[('Paille',tete(calotte(.39,.365,.94,forme=3.2),paille())),(coul,tete(anneau(.398,.373,lambda z:bord(z)+.045,.06,.008)))]
def couronne():
    def F(u,v): a=u*2*pi; k=(np.arcsin(sin(a*7))/pi*2+1)/2; b=v<.5; h=np.where(b,v*2,2-2*v); r=.352+.02*h+np.where(b,.008,-.008); return CX+r*1.05*sin(a),.80+(Z0+.35*cos(a)-Z0)*.12+h*(.07+.12*k),Z0+r*.98*cos(a)
    return nappe(F,210,15,True)
joyaux=[boule((CX+.372*1.05*sin(a),.845+.042*cos(a),Z0+.372*.98*cos(a)),.022,12) for a in np.arange(7)*2*pi/7+pi/14]
M['tete:couronne']=[(or_,tete(couronne())),(coul,tete(*joyaux))]
arc=np.linspace(-pi/2,pi/2,40)
M['tete:casque']=[(noir,tete((lambda P,T:(P*[1,1,2.0]+[0,0,-.04],T))(*tube(np.stack([CX+.43*sin(arc),.53+.545*cos(arc),np.full(40,.04)],1),.017,N=12)),*[bloc((CX+s*.392,.53,.04),(.03,.092,.082),2.6) for s in(-1,1)])),(coul,tete(*[bloc((CX+s*.433,.53,.04),(.032,.10,.09),2.6) for s in(-1,1)]))]
for f in('rondes','carrees','coeurs','etoiles'):
    m,v=lunettes(f); M['yeux:'+f]=[(coul,tete(*m))]
    if f!='rondes': M['yeux:'+f].append((verre,tete(*v)))
mains=main(); M['mains:gants']=[(coul,joint([gonfle(m,.0075) for m in mains]))]
def mitaine(m): # s'arrête à la première phalange
    P,T,Jo,W=m; bout=[i for i,n in enumerate(J) if 'Hand' in n and n.endswith('2')]; w=np.where(np.isin(Jo,bout),W,0).sum(1); return coupe(P,T,Jo,W,.5-w)
mt=[gonfle(mitaine(m),.0075) for m in mains]; M['mains:mitaines']=[(coul,joint(mt)),(blanc,joint([bourrelet(m,.006,8) for m in mt]))]
sol=P0=None
def botte(haut,e,semelle,na=72,ny=44):
    """Une vraie botte : le contour du pied et de la jambe, lissé, tranche par tranche ; elle prend les os du corps. → (tige, semelle)"""
    P,T,Jo,W=soude(*corps(0)); w=np.where(np.isin(Jo,pieds),W,0).sum(1); H=[],[]
    for s in(1,-1):
        q=(w>.3)&(s*(P[:,0]-CX)>0)&(P[:,1]<haut+.06); Q,Jq,Wq=P[q],Jo[q],W[q]; h=Q[Q[:,1]>-.76]; c=np.median(h,0); c=(np.percentile(h,88,0)+np.percentile(h,12,0))/2; q=(Q[:,1]<-.83)|(np.hypot(Q[:,0]-c[0],Q[:,2]-c[2])<.150); Q,Jq,Wq=Q[q],Jq[q],Wq[q]; ys=np.linspace(-1.004,haut,ny)  # sans les sommets perdus de l'autre jambe
        R=np.zeros((ny,na)); an=np.arange(na)/na*2*pi
        a=np.arctan2(Q[:,0]-c[0],Q[:,2]-c[2]); r=np.hypot(Q[:,0]-c[0],Q[:,2]-c[2])
        for k,y in enumerate(ys):
            for m,t in enumerate(an): z=(abs(Q[:,1]-y)<.03)&(abs((a-t+pi)%(2*pi)-pi)<.13); R[k,m]=r[z].max() if z.any() else np.nan
        for k in range(ny): v=np.isfinite(R[k]); R[k]=np.interp(np.arange(na),np.arange(na)[v],R[k][v],period=na)
        for _ in range(10): R=(np.roll(R,1,1)+2*R+np.roll(R,-1,1))/4; V=np.pad(R,((1,1),(0,0)),'edge'); R=(V[:-2]+2*R+V[2:])/4
        if s>0: R0,c0,b0=R,c,Q[Q[:,1]<-.9]
        else: R=R0[:,(-np.arange(na))%na]; b1=Q[Q[:,1]<-.9]; mi=lambda b:(b.max(0)+b.min(0))/2; c=mi(b1)+(c0-mi(b0))*[-1,1,1]   # l'autre botte est la même, en miroir
        R=R+e; k=np.clip((ys-(-.80))/.08,0,1)[:,None]; R=R*(1-k)+(R*.35+.65*R[ys>-.72].mean(0))*k; R=R*(1-.55*np.clip((-.985-ys)/.02,0,1)[:,None]**2*.12)
        def anneaux(ks,fond):
            p=np.concatenate([np.c_[c[0]+R[k]*sin(an),np.full(na,ys[k]),c[2]+R[k]*cos(an)] for k in ks]); n=len(ks); t=[x for u in range(n-1) for m in range(na) for v in[(m+1)%na] for x in((u*na+m,u*na+v,u*na+na+v),(u*na+m,u*na+na+v,u*na+na+m))]
            if fond: p=np.vstack([p,[c[0],ys[ks[0]],c[2]+.08]]); t+=[(len(p)-1,(m+1)%na,m) for m in range(na)]
            d=((p[:,None]-Q[None])**2).sum(2); i=d.argsort(1)[:,:1].ravel(); return p,np.array(t),Jq[i],Wq[i]
        b=np.searchsorted(ys,semelle); H[0].append(anneaux(range(b,ny),False)); H[1].append(anneaux(range(0,b+1),True))
    n=H[1]; n=[(np.c_[(x[0][:,0]-x[0][:,0].mean())*1.035+x[0][:,0].mean(),x[0][:,1],(x[0][:,2]-x[0][:,2].mean())*1.03+x[0][:,2].mean()],)+x[1:] for x in n]; return joint(H[0]),joint(n)
h,s=botte(-.62,.014,-.945); M['pieds:bottes']=[(coul,joint([h,bourrelet(h,.013,10,True)])),(noir,s)]
h,s=botte(-.70,.018,-.945); M['pieds:apres-ski']=[(coul,h),(noir,s),(blanc,(lambda b:(b[0]+normales(b[0],b[1])*(.008*sin(b[0][:,:1]*95+b[0][:,2:]*60)*sin(b[0][:,1:2]*110+b[0][:,2:]*80)),)+b[1:])(bourrelet(h,.040,26,True)))]
# ---------- repeindre les baskets et le jean du modèle : le même dessin, posé juste au-dessus, transparent là où la couleur ne change pas
def pose(bas,haut,ecart=.0022,strict=False):
    p=g0['meshes'][0]['primitives'][0]; A=p['attributes']; P,T,Jo,W=corps(0); N=acc(g0,B0,A['NORMAL'])[:,:3]; U=acc(g0,B0,A['TEXCOORD_0']); m=((P[T][:,:,1]>bas).all(1) if strict else (P[T][:,:,1]>bas).any(1))&(P[T][:,:,1]<haut).any(1)&(abs(P[T][:,:,0]-CX)<.42).all(1); i,inv=np.unique(T[m],return_inverse=True)
    return (P[i]+N[i]/np.maximum(np.linalg.norm(N[i],axis=1,keepdims=True),1e-9)*ecart,inv.reshape(-1,3),Jo[i],W[i]),U[i],T[m],U
def dessin(n): return np.asarray(Image.open(io.BytesIO(open(D+f'pull-{n}.bin','rb').read())).convert('RGB'),float)/255
def calque(alpha,ton,T,U): # ne garde que la peinture utile
    from PIL import ImageDraw,ImageFilter
    m=Image.new('L',(1024,1024)); d=ImageDraw.Draw(m)
    for t in T: d.polygon([tuple(U[i]*1024) for i in t],fill=255,outline=255)
    m=np.asarray(m.filter(ImageFilter.MaxFilter(5)))>0; ton=np.where(alpha>.05,ton,1); g=np.clip(ton*255,0,255).astype('u1'); a=(np.clip(alpha,0,1)*255*m).astype('u1'); g[~m]=255; o=io.BytesIO(); Image.fromarray(np.dstack([g,g,g,a]),'RGBA').save(o,'WEBP',quality=80,method=6); return o.getvalue()
bleu,jaune=dessin(2),dessin(3); ecart=abs(bleu-jaune).sum(2); lum=bleu@[.3,.59,.11]
Ms,Us,Ts,U_=pose(-1.1,-.70); a=np.clip(ecart/np.percentile(ecart,90)*1.25-.1,0,1); IMG={'pieds':calque(a,lum/np.percentile(lum[a>.9],60),Ts,U_)}
M['pieds:baskets']=[('Peint_pieds',Ms+(Us,))]
Ms,Us,Ts,U_=pose(-.66,-.22,.0026); moy=(bleu+jaune)/2; jean=(moy[:,:,2]>moy[:,:,0]*1.18)&(ecart<.10)&(lum>.05); ourlet=(lum>.36)&(moy[:,:,2]<moy[:,:,0]*1.32); a=np.clip(1.5-ecart*6,0,1)*(moy.max(2)-moy.min(2)<.45)*~ourlet; IMG['jambes']=calque(a,np.clip(.35+.65*lum/np.percentile(lum[jean],70),.62,1.15),Ts,U_)
M['jambes:jean']=[('Peint_jambes',Ms+(Us,))]
M['dos:echarpe']=[(coul,dos(*echarpe())),(blanc,dos(*franges()))]
M['dos:cape']=[(coul,dos(cape())),(or_,dos(tube([[CX-.17,.20,.23],[CX-.08,.165,.33],[CX+.08,.165,.33],[CX+.17,.20,.23]],.011),boule((CX,.165,.345),.028,16)))]
M['dos:sac']=[(coul,dos(bloc((CX,-.10,-.285),(.235,.285,.125),4.5),bloc((CX,-.20,-.405),(.165,.135,.05),4.5))),(noir,dos(*[tube([[CX+s*.15,.17,-.2],[CX+s*.19,.245,-.05],[CX+s*.20,.22,.12],[CX+s*.215,.10,.285],[CX+s*.225,-.06,.32],[CX+s*.27,-.22,.18],[CX+s*.22,-.30,-.18]],.021) for s in(-1,1)],tube([[CX-.05,.19,-.27],[CX,.235,-.27],[CX+.05,.19,-.27]],.012),tube([[CX-.13,-.10,-.452],[CX+.13,-.10,-.452]],.007,N=6)))]
# ---------- les matières : une image claire (la couleur la teinte) et son relief, qui se répètent
def matiere(genre,n=256):
    y,x=np.mgrid[0:n,0:n]/n
    if genre=='tricot':                            # mailles en V
        a,b=x*8,y*10; c=a%1; v=(b+abs(c-.5)*1.1)%1; h=np.sqrt(np.clip(1-((v-.5)/.46)**2,0,1))*np.sqrt(np.clip(1-((abs(c-.5)-.25)/.25)**2,0,1))
    elif genre=='toile': h=.5+.25*sin((x+y)*2*pi*32)+.12*sin(x*2*pi*64)*sin(y*2*pi*64)
    else:                                          # paille tressée
        a,b=x*12,y*12; d=(np.floor(a)+np.floor(b))%2; h=np.where(d>0,np.sqrt(np.clip(1-((b%1-.5)/.5)**2,0,1))*(.75+.25*sin((a%1)*pi)),np.sqrt(np.clip(1-((a%1-.5)/.5)**2,0,1))*(.75+.25*sin((b%1)*pi)))
    f={'tricot':3.2,'toile':.9,'paille':2.6}[genre]; gx=(np.roll(h,-1,1)-np.roll(h,1,1))*f; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*f; N=np.dstack([-gx,gy,np.ones_like(h)]); N/=np.linalg.norm(N,axis=2,keepdims=True)
    c={'tricot':.62+.38*h,'toile':.90+.10*h,'paille':.55+.45*h}[genre]; o=[]
    for im,q in((np.dstack([c]*3)*255,70),((N*.5+.5)*255,82)): b=io.BytesIO(); Image.fromarray(im.astype('u1')).save(b,'WEBP',quality=q,method=6); o.append(b.getvalue())
    return o
GENRE={'tete:casquette':'toile','tete:bonnet':'tricot','dos:echarpe':'tricot','mains:gants':'tricot','mains:mitaines':'tricot','dos:sac':'toile','dos:cape':'toile'}
PAS={'tricot':(3.4,3.4),'toile':(3.,3.),'paille':(2.4,2.4)}
def plis(P,k): # les coordonnées du tissu : enroulées autour du corps, à l'échelle
    c=P.mean(0) if abs(P[:,0].mean()-CX)>.2 else np.array([CX,0,Z0]); a=np.arctan2(P[:,0]-c[0],P[:,2]-c[2]); R=np.hypot(P[:,0]-c[0],P[:,2]-c[2]); q=k*np.maximum(R.mean()*2*pi,.3); return np.c_[a/2/pi*np.round(q),P[:,1]*k+np.where(R<R.mean()*.75,(R.mean()-R)*k,0)]
MAT=[]; 
def mat(n,c,r,**k): MAT.append(dict(name='Acc_'+n,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=c,metallicFactor=0,roughnessFactor=r),**k))
TX=['tricot','toile','paille']; tex=lambda g:TX.index(g)*2
def tissu(n,c,g,r=.9): mat(n,c,r,normalTexture=dict(index=tex(g)+1,scale=.8)); MAT[-1]['pbrMetallicRoughness']['baseColorTexture']=dict(index=tex(g))
for z in('tete','mains','dos'):
    mat(z,[.8,.1,.1,1],.5)
    for g in('tricot','toile'): tissu(f'{z}_{g}',[.8,.1,.1,1],g)
mat('yeux',[.8,.1,.1,1],.25); mat('pieds',[.8,.1,.1,1],.22); mat('Blanc',[.93,.92,.88,1],.75); mat('Noir',[.025,.03,.04,1],.45); mat('Or',[.9,.55,.09,1],.22,extras=dict(metal=1)); tissu('Paille',[.86,.64,.31,1],'paille',.8); mat('Verre',[.02,.03,.06,.62],.04,alphaMode='BLEND')
for i,z in enumerate(('pieds','jambes')): mat('Peint_'+z,[.8,.1,.1,1],.75,alphaMode='BLEND'); MAT[-1]['pbrMetallicRoughness']['baseColorTexture']=dict(index=6+i)
nom={m['name'][4:]:i for i,m in enumerate(MAT)}; o=bytearray(); ac,bv,me=[],[],[]
def ecrit(a,t,ct,**k):
    a=np.ascontiguousarray(a); o.extend(b'\0'*(-len(o)%4)); v=dict(buffer=0,byteOffset=len(o),byteLength=a.nbytes)
    if t!='SCALAR': v['byteStride']=a.dtype.itemsize*a.shape[1]
    bv.append(v); o.extend(a.tobytes()); ac.append(dict(bufferView=len(bv)-1,componentType=ct,count=len(a),type=t,**k)); return len(ac)-1
tot=0
import ombres
corps0=corps(0); corps0=(corps0[0],corps0[1])
for k,L in M.items():
    pr=[]
    for m,F in L:
        P,T,Jo,W=F[:4]; N=normales(P,T); genre=GENRE.get(k) if not m else ('paille' if m=='Paille' else None); peint=m.startswith('Peint')
        cible=nom[m] if m else nom[k.split(':')[0]+('_'+genre if genre else '')]
        O=None if peint or m=='Verre' else ombres.ombre(P,T,N,[corps0] if k.split(':')[0]!='tete' else []); P=P.astype('<f4'); w=np.rint(W/W.sum(1,keepdims=True)*255).astype(int); w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1); assert len(P)<65535 and (w>=0).all(); tot+=len(T)
        pr.append(dict(attributes=dict(POSITION=ecrit(P,'VEC3',5126,min=P.min(0).tolist(),max=P.max(0).tolist()),NORMAL=ecrit(np.c_[np.rint(N*127),np.zeros(len(N))].astype('i1'),'VEC3',5120,normalized=True),JOINTS_0=ecrit(Jo.astype('u1'),'VEC4',5121),WEIGHTS_0=ecrit(w.astype('u1'),'VEC4',5121,normalized=True)),indices=ecrit(T.astype('<u2').reshape(-1,1),'SCALAR',5123),material=cible))
        if O is not None: pr[-1]['attributes']['COLOR_0']=ecrit(np.c_[np.rint(np.repeat(O[:,None],3,1)*255),np.full(len(O),255)].astype('u1'),'VEC4',5121,normalized=True)
        if peint or genre: pr[-1]['attributes']['TEXCOORD_0']=ecrit((F[4] if peint else plis(P,PAS[genre][0])).astype('<f4'),'VEC2',5126)
    me.append(dict(name='acc_'+k.replace(':','_'),primitives=pr)); print(k,sum(len(t[1][1]) for t in L))
IM=[]
for n,b in [(f'{g}{i}',x) for g in TX for i,x in enumerate(matiere(g))]+list(IMG.items()): o.extend(b'\0'*(-len(o)%4)); bv.append(dict(buffer=0,byteOffset=len(o),byteLength=len(b))); o.extend(b); IM.append(dict(name='acc_'+n,mimeType='image/webp',bufferView=len(bv)-1)); print(n,len(b)//1000,'ko')
o.extend(b'\0'*(-len(o)%4)); js=json.dumps(dict(accessors=ac,bufferViews=bv,images=IM,textures=[dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=i))) for i in range(len(IM))],materials=MAT,meshes=me),separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
open(D+'accessoires.bin','wb').write(struct.pack('<I',len(js))+js+o); print('accessoires.bin',(len(js)+len(o))//1000,'ko',tot,'triangles')
# ---------- les cheveux : ce qui reste visible sous un chapeau d'abord
for f in sorted(os.listdir(D)):
    I=f[:-4]
    if I.startswith(('pull','commun','accessoires','gestes','visages','regards')): continue
    g,B,b=lire(I); d=len(b)-len(B); b=bytearray(b)
    if not g['asset'].get('extras',{}).get('ombre'):
        ombres.tete(g,B,b,d,acc,vue); g['asset']['extras']=dict(ombre=1)
    for m in g['meshes']:
        for p in m['primitives']:
            if g['materials'][p['material']]['name']!='Cheveux': continue
            P=acc(g,B,p['attributes']['POSITION']); X,ou=vue(g,B,p['indices']); T=X.reshape(-1,3).copy(); c=P[T]; bas=(c[:,:,1]<bord(c[:,:,2])+.035).all(1)|((abs(c[:,:,0]-CX)>.415)&(c[:,:,1]<.70)).all(1); T=np.vstack([T[bas],T[~bas]])
            b[d+ou:d+ou+T.nbytes]=T.tobytes(); p['extras']=dict(sousChapeau=int(bas.sum())*3)
    n=struct.unpack('<I',b[12:16])[0]; js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); t=struct.unpack('<I',b[8:12])[0]
    open(D+f,'wb').write(b[:8]+struct.pack('<II',t-n+len(js),len(js))+b[16:20]+js+b[20+n:])
