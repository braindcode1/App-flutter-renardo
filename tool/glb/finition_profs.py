"""Finition douce des professeurs historiques, sans reconstruire ni retoucher leur rig.

python tool/glb/finition_profs.py assets/3d/profs /tmp/profs-finis [--complet]
Le résultat .bin garde le suffixe gestes.bin inchangé, le format attendu par l'app.
--complet assemble un vrai GLB autonome pour prévisualisation/export vidéo.

La transformation est volontairement limitée au visage (truffe, ailes du nez,
pommettes et menton). Elle ne remplace ni les UV, ni les os, ni les gestes, ni
les accessoires identitaires ou textes des tenues. Les yeux et la monture
restent à leur place. Le modèle Riko est exclu (son propre pipeline).
"""
import argparse
import json
import struct
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation

CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}

def lissage(t):
    x=np.clip(t,0.,1.)
    return x*x*(3-2*x)

def gauss(t):
    return np.exp(-t*t)

def lisser_visage(p,cx,cy):
    """Coordonnées monde au repos : petites déformations continues et localisées."""
    x,y,z=p.T; dx=x-cx; dy=y-cy
    # Protège les montures, les globes et la ligne de la bouche.
    zone=lissage((z-.225)/.060)
    nez=gauss(dx/.034)*gauss(dy/.030)*zone
    arete=gauss(dx/.027)*gauss((dy-.025)/.041)*zone
    ailes=gauss((np.abs(dx)-.029)/.015)*gauss((dy+.013)/.022)*zone
    narines=gauss((np.abs(dx)-.018)/.011)*gauss((dy+.018)/.009)*zone
    joues=gauss((np.abs(dx)-.115)/.042)*gauss((dy+.032)/.029)*lissage((z-.15)/.085)
    menton=gauss(dx/.090)*gauss((dy+.095)/.045)*lissage((z-.18)/.080)
    sortie=p.copy()
    sortie[:,0]+=np.sign(dx)*.006*ailes - dx*.032*menton
    sortie[:,1]-=.006*menton
    sortie[:,2]+=.022*nez+.010*arete+.007*ailes-.005*narines+.008*joues
    return sortie

def deformer(p,n,t,cx,cy):
    """Normales et tangentes suivent la Jacobienne locale de la sculpture."""
    q=lisser_visage(p,cx,cy)
    m=np.max(np.abs(q-p),axis=1)>1.e-6
    if not np.any(m):return q,n,t
    p0=p[m]; eps=.0004
    axes=np.eye(3)*eps
    J=np.stack([(lisser_visage(p0+a,cx,cy)-lisser_visage(p0-a,cx,cy))/(2*eps) for a in axes],axis=-1)
    cof=np.stack([np.cross(J[:,:,1],J[:,:,2]),np.cross(J[:,:,2],J[:,:,0]),np.cross(J[:,:,0],J[:,:,1])],axis=-1)
    def unit(v):
        return v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1.e-12)
    n=n.copy(); nn=unit(np.einsum('nij,nj->ni',cof,n[m])); n[m]=nn
    if t is not None:
        t=t.copy(); tt=np.einsum('nij,nj->ni',J,t[m,:3]); tt=unit(tt-nn*np.sum(tt*nn,axis=1,keepdims=True));t[m,:3]=tt
    return q,n,t

def finition(source,sortie,gestes,complet=False):
    f=source.read_bytes()
    magic,version,total,n,chunk=struct.unpack_from('<4sIIII',f)
    if magic!=b'glTF' or version!=2 or chunk!=0x4e4f534a:raise ValueError('GLB non reconnu')
    g=json.loads(f[20:20+n]); orig=len(f)-28-n
    raw=bytearray(f[28+n:])
    # Le paquet historique conserve les gestes communs à part.
    tail=g['buffers'][0]['byteLength']-len(raw)
    if tail<0 or (tail and tail!=len(gestes)):raise ValueError('Longueur des gestes incohérente')
    if total!=28+n+len(raw)+tail:raise ValueError('Longueur déclarée incohérente')
    A=g['accessors']; V=g['bufferViews']
    def ac(i):
        a=A[i];v=V[a['bufferView']];dt=np.dtype(CT[a['componentType']]);d=NC[a['type']]
        return np.ndarray((a['count'],d),dtype=dt,buffer=raw,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',dt.itemsize*d),dt.itemsize))
    def valeurs(i):
        a=ac(i);return np.maximum(a.astype(float)/np.iinfo(a.dtype).max,-1) if A[i].get('normalized') else a.astype(float)
    def mettre(i,z):
        a=ac(i)
        if A[i].get('normalized'):a[:]=np.round(np.clip(z,-1 if a.dtype.kind=='i' else 0,1)*np.iinfo(a.dtype).max).astype(a.dtype)
        else:a[:]=z.astype(a.dtype)
        if 'min' in A[i]:A[i]['min']=a.min(0).tolist();A[i]['max']=a.max(0).tolist()
    M={}
    def calc(i,m):
        d=g['nodes'][i];t=np.eye(4);t[:3,:3]=Rotation.from_quat(d.get('rotation',[0,0,0,1])).as_matrix()@np.diag(d.get('scale',[1]*3));t[:3,3]=d.get('translation',[0]*3);M[i]=m@t
        for j in d.get('children',[]):calc(j,M[i])
    for i in g['scenes'][g.get('scene',0)]['nodes']:calc(i,np.eye(4))
    sk=g['skins'][0];ib=valeurs(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    Q=np.array([M[j]@ib[k] for k,j in enumerate(sk['joints'])])
    if not np.allclose(Q,Q[0],atol=1.e-5):raise ValueError('Matrice de déquantification non commune ; demander une adaptation spécifique')
    deq=Q[0][:3,:3];off=Q[0][:3,3]
    if not np.allclose(deq,np.eye(3)*deq[0,0],atol=1.e-5) or deq[0,0]<=0:raise ValueError('Repère inattendu')
    p0=g['meshes'][0]['primitives'][0];a=p0['attributes'];p=valeurs(a['POSITION'])@deq.T+off
    head=next(i for i,d in enumerate(g['nodes']) if d['name']=='mixamorig:Head')
    h=M[head][:3,3]
    cand=p[(np.abs(p[:,0]-h[0])<.075)&(p[:,1]>h[1]+.035)&(p[:,1]<h[1]+.25)&(p[:,2]>.1)]
    if len(cand)<10:raise ValueError('Repères faciaux non localisés avec suffisamment de sommets')
    cx,cy,_=np.mean(cand[np.argsort(cand[:,2])[-10:]],axis=0)
    # Le mesh historique partage la même pose et les mêmes repères chez tous les professeurs.
    # Les primitives d'accessoires peuvent couvrir le museau : déformer ensemble.
    done=set(); changed=0
    for m in g['meshes']:
        for pr in m['primitives']:
            a=pr['attributes']; i=a['POSITION']
            if i in done:continue
            if 'targets' in pr: raise ValueError('Morphs historiques inattendus ; ne pas modifier silencieusement')
            done.add(i)
            p=valeurs(i)@deq.T+off
            n=valeurs(a['NORMAL']);t=valeurs(a['TANGENT']) if 'TANGENT' in a else None
            v,nn,tt=deformer(p,n,t,cx,cy)
            mask=np.max(abs(v-p),axis=1)>1.e-6
            if not np.any(mask):continue
            changed+=int(mask.sum())
            inv=np.linalg.inv(deq)
            # Ne jamais réécrire les sommets hors zone de sculpture.
            pos=valeurs(i);pos[mask]=(v[mask]-off)@inv.T;mettre(i,pos)
            mettre(a['NORMAL'],nn)
            if tt is not None:mettre(a['TANGENT'],tt)
    if changed<20:raise ValueError('Sculpture nulle')
    # Matériaux plus doux : le métal reste limité à la monture via son atlas original.
    for mat in g['materials']:
        if mat.get('name')=='Material_0':
            pbr=mat['pbrMetallicRoughness'];pbr['metallicFactor']=.70;pbr['roughnessFactor']=.94
            if 'normalTexture' in mat:mat['normalTexture']['scale']=.78
    assert len(raw)==orig
    j=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode()
    j+=b' '*(-len(j)%4)
    bin_len=len(raw)+tail
    b=struct.pack('<4sII',b'glTF',2,28+len(j)+bin_len)+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',bin_len,0x004e4942)+raw
    sortie.write_bytes(b+(gestes if complet and tail else b''))
    return changed,cx,cy,len(g['animations'])

def main():
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('source',type=Path);a.add_argument('sortie',type=Path);a.add_argument('ids',nargs='*');a.add_argument('--complet',action='store_true');p=a.parse_args()
    if p.source.resolve()==p.sortie.resolve():raise ValueError('Sortie distincte obligatoire')
    p.sortie.mkdir(parents=True,exist_ok=True)
    gestes=(p.source/'gestes.bin').read_bytes()
    if not p.complet:(p.sortie/'gestes.bin').write_bytes(gestes)
    ids=p.ids or [f.stem for f in sorted(p.source.glob('*.bin')) if f.stem not in {'gestes','riko','finition-textures'} and not f.stem.startswith('texture-')]
    for id in ids:
        if id in {'riko','gestes'}:raise ValueError('Riko et la banque de gestes sont exclus du traitement')
        out=p.sortie/(id+('.glb' if p.complet else '.bin'))
        print(id,finition(p.source/(id+'.bin'),out,gestes,p.complet))
if __name__=='__main__':main()
