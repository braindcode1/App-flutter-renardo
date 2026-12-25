"""Atlas HD des iris Riko, projection sur les vrais triangles 3D.
Usage : python iris_projection_riko.py Riko_Lapin_Studio.glb eye_geometry.npz Riko_Cinema_yeux.png
La projection des iris est cohérente au travers des coutures UV : chaque texel
est évalué depuis la position 3D barycentrique de son triangle. La monture et
les paupières originelles restent hors de la sélection par rayons.
"""
import json,struct,io,sys
from pathlib import Path
import numpy as np
from PIL import Image
b=Path(sys.argv[1]).read_bytes();n=struct.unpack_from('<I',b,12)[0]
g=json.loads(b[20:20+n]);raw=b[28+n:];im=next(x for x in g['images'] if x['name']=='Image_0');v=g['bufferViews'][im['bufferView']];off=v.get('byteOffset',0)
C=Image.open(io.BytesIO(raw[off:off+v['byteLength']])).convert('RGB');assert C.size==(1536,1536)
D=np.load(sys.argv[2]);P3=D['p3'];UV=D['uv'];RP=D['ray_pos'];RID=D['ray_ids'];RU=D['ray_uv']
S=3072
A=np.asarray(C.resize((S,S),Image.Resampling.LANCZOS)).copy().astype(np.float32)
def smooth(t):
    x=np.clip(t,0,1);return x*x*(3-2*x)
for side in (-1,1):
    oldcx=side*.083;oldcz=.867
    cx=side*.101;cy=.875
    rx=.0338;rz=.0348
    ro=np.sqrt(((RP[...,0]-oldcx)/.040)**2+((RP[...,2]-oldcz)/.041)**2)
    rn=np.sqrt(((RP[...,0]-cx)/rx)**2+((RP[...,2]-cy)/rz)**2)
    good=(RID>=0)&(RP[...,1]>-.255)&(RP[...,1]<-.166)&((ro<1.20)|(rn<1.18))
    ids=np.unique(RID[good]);print('oeil',side,len(ids),'triangles')
    # Les ID proviennent d'une projection physique : aucune supposition sur la couture UV.
    for j in ids:
        uv=UV[j]*(S-1);p=P3[j]
        x0=max(0,int(np.floor(uv[:,0].min()))-2);x1=min(S,int(np.ceil(uv[:,0].max()))+3)
        y0=max(0,int(np.floor(uv[:,1].min()))-2);y1=min(S,int(np.ceil(uv[:,1].max()))+3)
        if x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1,dtype=float),np.arange(y0,y1,dtype=float))
        px=X-uv[0,0];py=Y-uv[0,1]
        a=uv[1]-uv[0];b=uv[2]-uv[0];den=a[0]*b[1]-a[1]*b[0]
        if abs(den)<1e-8:continue
        wb=(px*b[1]-py*b[0])/den;wc=(a[0]*py-a[1]*px)/den;wa=1-wb-wc
        # Un léger débord de demi-texel garde les bords des îlots sans fente.
        tol=min(.05,1.2/max(1,np.linalg.norm(a),np.linalg.norm(b)))
        inside=(wa>=-tol)&(wb>=-tol)&(wc>=-tol)
        xx=wa*p[0,0]+wb*p[1,0]+wc*p[2,0]
        yy=wa*p[0,1]+wb*p[1,1]+wc*p[2,1]
        zz=wa*p[0,2]+wb*p[1,2]+wc*p[2,2]
        inside&=(yy>-.256)&(yy<-.165)
        patch=A[y0:y1,x0:x1]
        ro=np.hypot((xx-oldcx)/.0394,(zz-oldcz)/.0405)
        oldfill=(1-smooth((ro-.93)/.12))*inside
        # Remettre le blanc à la place de l'ancien iris, dans sa projection uniquement.
        cream=np.array([244.,241.,232.])+np.clip((zz-oldcz)/.045,-1,1)[...,None]*np.array([2.,2.,1.5])
        patch[:]=patch*(1-oldfill[...,None])+cream*oldfill[...,None]
        dx=(xx-cx)/rx;dy=(zz-cy)/rz
        rr=np.hypot(dx,dy);theta=np.arctan2(dy,dx)
        pup=smooth((rr-.605)/.052);limb=smooth((rr-.87)/.13)
        rad=np.exp(-((rr-.73)/.15)**2)
        fibers=np.sin(theta*37+7*rr+.7*np.sin(theta*9))+.64*np.sin(theta*59-4*rr)+.36*np.sin(theta*92+11*rr)
        ring=np.exp(-((rr-.65)/.035)**2);shade=.93+.10*np.sin(theta+.6)
        ir=np.stack([(81+73*rad+10*fibers-19*ring)*shade,
                     (51+53*rad+7*fibers-13*ring)*shade,
                     (24+27*rad+3.1*fibers-6*ring)*shade],-1)
        ir=ir*(1-limb[...,None])+np.array([43.,26.,17.])*limb[...,None]
        ir=np.array([10.,8.,7.])*(1-pup[...,None])+ir*pup[...,None]
        hi=np.hypot(xx-(cx+.0095),zz-(cy+.013))
        catch=(1-smooth((hi-.0047)/.0012))*.98
        ir=ir*(1-catch[...,None])+np.array([255.,250.,241.])*catch[...,None]
        cov=(1-smooth((rr-.984)/.038))*inside
        patch[:]=patch*(1-cov[...,None])+ir*cov[...,None]
A=np.uint8(np.clip(A,0,255));Image.fromarray(A).save(sys.argv[3],format='PNG',optimize=True)
# Projection de contrôle (pas une image générée): mêmes UV mesurés au rayon.
Y=np.clip(np.round(RU[...,1]*(S-1)).astype(int),0,S-1);X=np.clip(np.round(RU[...,0]*(S-1)).astype(int),0,S-1)
view=A[Y,X].copy();view[RID<0]=0
Image.fromarray(view).save(Path(sys.argv[3]).with_name('Riko_Projection_Verification.png'))
