"""Accessoires de la classe V2, paquet léger indépendant des vêtements V1.
python tool/avatar/accessoires_plus.py
Les pièces suivent les os de l'élève : pas de nouvelle articulation ni de dépendance Blender.
"""
import json
import struct
from pathlib import Path
import numpy as np
from scipy.interpolate import PchipInterpolator

ROOT = Path(__file__).resolve().parents[2]
D = ROOT / 'assets/3d/eleves'
b = (D / 'awa.bin').read_bytes()
n = struct.unpack_from('<I', b, 12)[0]
g = json.loads(b[20:20+n])
J = [g['nodes'][i]['name'].replace('mixamorig:', '') for i in g['skins'][0]['joints']]
CX, Z0 = -.0125, .055
PI = np.pi
sin, cos = np.sin, np.cos

def surface(f, nu=48, nv=16):
    u,v = np.meshgrid(np.linspace(0,1,nu), np.linspace(0,1,nv), indexing='ij')
    p = np.stack(np.broadcast_arrays(*f(u,v)),-1).reshape(-1,3)
    t = []
    for i in range(nu-1):
        for j in range(nv-1):
            a=i*nv+j; c=a+nv
            t += [(a,c,c+1),(a,c+1,a+1)]
    return p,np.array(t)

def sphere(c, r, nu=32, nv=17):
    return surface(lambda u,v:(c[0]+r[0]*sin(v*PI)*sin(u*2*PI),c[1]+r[1]*cos(v*PI),c[2]+r[2]*sin(v*PI)*cos(u*2*PI)),nu,nv)

def band(rx,rz,y,thick=.018,dy=.04,tilt=0):
    return surface(lambda u,v:(CX+(rx+thick*cos(v*2*PI))*sin(u*2*PI), y+tilt*cos(u*2*PI)+dy*sin(v*2*PI), Z0+(rz+thick*cos(v*2*PI))*cos(u*2*PI)),65,13)

def tube(points,r=.012,closed=False,N=10):
    p=np.asarray(points,float); d=np.roll(p,-1,0)-np.roll(p,1,0) if closed else np.gradient(p,axis=0)
    d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-10)
    a=np.cross(d,[0,0,1.]); mask=np.linalg.norm(a,axis=1)<.25
    a[mask]=np.cross(d[mask],[0,1.,0]); a/=np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-10); q=np.cross(d,a)
    ang=np.arange(N)/N*2*PI
    P=(p[:,None]+r*(a[:,None]*cos(ang)[None,:,None]+q[:,None]*sin(ang)[None,:,None])).reshape(-1,3)
    T=[]
    for i in range(len(p) if closed else len(p)-1):
        for j in range(N):
            a0=i*N+j; a1=i*N+(j+1)%N; b0=((i+1)%len(p))*N+j; b1=((i+1)%len(p))*N+(j+1)%N
            T.extend([(a0,b0,b1),(a0,b1,a1)])
    return P,np.array(T)

def disk(c,rx,ry,depth=.015):
    return sphere(c,(rx,ry,depth),40,13)

def capsule(c,r,e=3,nu=36,nv=19):
    def f(u,v):
        a,b=u*2*PI,v*PI; pow_=lambda x:np.sign(x)*abs(x)**(2/e)
        return c[0]+r[0]*pow_(sin(b))*pow_(sin(a)),c[1]+r[1]*pow_(cos(b)),c[2]+r[2]*pow_(sin(b))*pow_(cos(a))
    return surface(f,nu,nv)

def crown(rx,rz,low,top,flutes=0,tilt=.09):
    def f(u,v):
        a=u*2*PI; theta=v*PI/2; wave=1+(0.055*cos(flutes*a) if flutes else 0)*sin(PI*v)
        rr=np.maximum(cos(theta),0)**.46*wave
        return CX+rx*rr*sin(a),low+tilt*cos(a)*rr+(top-low)*sin(theta),Z0+rz*rr*cos(a)
    return surface(f,81,22)

def ringbrim():
    return surface(lambda u,v:(CX+(.40+.205*sin(v*PI))*sin(u*2*PI),.671+.095*cos(u*2*PI)-.055*sin(v*PI)+.009*cos(v*2*PI),Z0+(.375+.19*sin(v*PI))*cos(u*2*PI)),81,17)

def toque():
    def f(u,v):
        a=u*2*PI
        r=PchipInterpolator([0,.15,.38,.65,.82,.95,1],[.40,.41,.456,.463,.40,.19,.0001])(v)
        r+=.025*cos(a*8)*sin(PI*v)**.7
        return CX+r*sin(a),.69+.085*cos(a)*(1-v)+.49*v,Z0+r*.93*cos(a)
    return surface(f,97,28)

def beret():
    def f(u,v):
        a=u*2*PI;r=PchipInterpolator([0,.25,.46,.70,.90,1],[.394,.435,.465,.375,.19,.001])(v);shift=-.04*sin(PI*v)
        return CX+shift+r*sin(a),.661+.09*cos(a)*(1-v)+.34*v,Z0+r*.89*cos(a)
    return surface(f,81,24)

def bow(s):
    def f(u,v):
        a=v*2*PI;x=s*(.008+.126*u);w=.019+.046*u
        return CX+x,.145+w*sin(a),.320+(.018+.009*u)*cos(a)
    return surface(f,20,19)

def star(c, rad):
    # A small raised five-point insignia on the medal.
    a=np.arange(10)*PI/5;r=np.where(np.arange(10)%2==0,rad,rad*.48)
    pts=np.c_[c[0]+r*sin(a),c[1]+r*cos(a),np.full(10,c[2])]
    P=np.vstack([c,pts]);T=np.array([(0,i+1,(i+1)%10+1) for i in range(10)])
    return P,T

def glasses(hexagonal=False):
    a=np.linspace(0,2*PI,60,endpoint=False); shapes=[]
    for s in (-1,1):
        c=np.array([CX+s*.11,.532,.374])
        if hexagonal:
            vv=np.arange(6)*2*PI/6+PI/6
            points=np.array([c+[.094*sin(x),.091*cos(x),0] for x in vv])
            points=np.vstack([np.linspace(p,q,10,endpoint=False) for p,q in zip(points,np.roll(points,-1,axis=0))])
        else:
            exp=.65
            points=np.stack([c[0]+.112*np.sign(cos(a))*abs(cos(a))**exp,c[1]+.093*np.sign(sin(a))*abs(sin(a))**exp,np.full(len(a),c[2])],-1)
        points[:,2]-=(points[:,0]-CX)**2*.55
        shapes += [tube(points,.011 if not hexagonal else .009,True),tube([[CX+s*.215,.55,.35],[CX+s*.29,.55,.24],[CX+s*.337,.54,.07]],.011)]
    shapes += [tube([[CX-.015,.544,.378],[CX,.556,.388],[CX+.015,.544,.378]],.011)]
    return shapes

# Une matière colorable par endroit, complétée par des détails fixes.
# Les éléments sont chacun rattachés à un seul os, comme les accessoires V1.
items = {
 'tete_toque': ('Head', [('Blanc', [toque(), band(.402,.375,.697,.023,.057,.091)]), ('tete',[band(.405,.379,.745,.021,.014,.078)]), ('Or',[disk((CX,.819,.455),.045,.04)])]),
 'tete_beret': ('Head', [('tete',[beret(),band(.394,.366,.687,.021,.035,.092)]), ('Noir',[tube([[CX-.01,.988,Z0],[CX-.03,1.043,Z0+.01]],.018)])]),
 'tete_explorateur': ('Head', [('tete',[crown(.405,.379,.668,.957),ringbrim()]),('Noir',[band(.405,.378,.706,.019,.035,.09)]),('Or',[disk((CX,.795,.451),.045,.036)])]),
 'yeux_hexagonales': ('Head', [('yeux',glasses(True))]),
 'yeux_science': ('Head', [('yeux',glasses()),('Verre',[disk((CX+s*.11,.532,.364),.096,.074,.009) for s in (-1,1)]),('Noir',[tube([[CX-.34,.54,.055],[CX-.30,.54,-.14],[CX,.54,-.31],[CX+.30,.54,-.14],[CX+.34,.54,.055]],.014)])]),
 'dos_noeud': ('Spine2', [('dos',[bow(-1),bow(1)]),('Or',[capsule((CX,.145,.343),(.032,.035,.022),3)])]),
 'dos_medaille': ('Spine2', [('dos',[tube([[CX-.18,.235,-.035],[CX-.16,.24,.20],[CX-.086,.12,.33],[CX,.025,.365]],.016),tube([[CX+.18,.235,-.035],[CX+.16,.24,.20],[CX+.086,.12,.33],[CX,.025,.365]],.016)]),('Or',[disk((CX,-.038,.386),.059,.062,.015)]),('Blanc',[star((CX,-.038,.405),.037)])]),
 'dos_randonnee': ('Spine2', [('dos',[capsule((CX,-.105,-.30),(.235,.285,.15),3.7),capsule((CX,-.18,-.46),(.153,.10,.045),3)]),('Noir',[tube([[CX+s*.15,.18,-.21],[CX+s*.18,.24,-.05],[CX+s*.18,.22,.10],[CX+s*.18,.10,.235],[CX+s*.19,-.10,.25],[CX+s*.20,-.25,-.17]],.025) for s in (-1,1)]),('Or',[capsule((CX,-.18,-.512),(.045,.037,.014),3)]),('Blanc',[capsule((CX+.26,-.12,-.29),(.046,.13,.046),2.6)])])
}

materials = []
for nom, color, rough in [('tete',[.8,.1,.1,1],.75),('yeux',[.8,.1,.1,1],.30),('dos',[.8,.1,.1,1],.78),('Blanc',[.92,.90,.83,1],.7),('Noir',[.025,.035,.05,1],.48),('Or',[.86,.52,.11,1],.36),('Verre',[.7,.86,.92,.075],.22)]:
    m={'name':'Acc_'+nom,'doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':color,'metallicFactor':.15 if nom=='Or' else 0,'roughnessFactor':rough}}
    if nom=='Verre':m['alphaMode']='BLEND'
    materials.append(m)
mi={m['name'][4:]:i for i,m in enumerate(materials)}
ac,bv,meshes=[],[],[];out=bytearray()
def accessor(a,typ,component,**kw):
    a=np.ascontiguousarray(a);out.extend(b'\0'*(-len(out)%4))
    view={'buffer':0,'byteOffset':len(out),'byteLength':a.nbytes}
    if typ!='SCALAR':view['byteStride']=a.dtype.itemsize*a.shape[1]
    bv.append(view);out.extend(a.tobytes());ac.append({'bufferView':len(bv)-1,'componentType':component,'count':len(a),'type':typ,**kw});return len(ac)-1

def primitive(shapes,joint,mat):
    pp,tt=[],[];off=0
    for p,t in shapes:
        p=np.asarray(p);t=np.asarray(t)
        f=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);v=p[t].mean(1)-p.mean(0)
        if (f*v).sum()<0:t=t[:,::-1]
        pp.append(p);tt.append(t+off);off+=len(p)
    P=np.concatenate(pp).astype('<f4');T=np.concatenate(tt)
    assert len(P)<65535
    _,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel(); N=np.zeros((inv.max()+1,3))
    f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(N,inv[T[:,k]],f)
    N=N[inv];length=np.linalg.norm(N,axis=1,keepdims=True);N=np.divide(N,np.maximum(length,1e-12)); N[length.ravel()<1e-10]=[0,1,0]
    jp=np.zeros((len(P),4),'u1');jp[:,0]=J.index(joint);w=np.zeros_like(jp);w[:,0]=255
    return {'attributes':{'POSITION':accessor(P,'VEC3',5126,min=P.min(0).tolist(),max=P.max(0).tolist()),'NORMAL':accessor(np.c_[np.rint(N*127),np.zeros(len(N))].astype('i1'),'VEC3',5120,normalized=True),'JOINTS_0':accessor(jp,'VEC4',5121),'WEIGHTS_0':accessor(w,'VEC4',5121,normalized=True)},'indices':accessor(T.astype('<u2').reshape(-1,1),'SCALAR',5123),'material':mi[mat]}

for name,(joint,parts) in items.items():
    meshes.append({'name':'acc_'+name,'primitives':[primitive(shapes,joint,mat) for mat,shapes in parts]})
out.extend(b'\0'*(-len(out)%4))
header=json.dumps(dict(accessors=ac,bufferViews=bv,materials=materials,meshes=meshes,images=[],textures=[]),separators=(',',':')).encode();header+=b' '*(-len(header)%4)
(D/'accessoires-plus.bin').write_bytes(struct.pack('<I',len(header))+header+out)
print(len(items),'accessoires',len(header)+len(out)+4,'octets')
