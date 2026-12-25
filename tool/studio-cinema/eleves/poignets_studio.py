"""Repair the visible sleeve/wrist gap with a conservative cuff overlap.
Optional offline GLB pass. Original topology, skin, animation and BIN remain.
Only the proximal half of the two cuffs is extended, never the collar or hands.
"""
import argparse,copy
from pathlib import Path
import numpy as np
from mains_studio import read_glb,write_glb,array,new_vector_accessor,append

def smooth(x):
    x=np.clip(x,0.,1.);return x*x*(3-2*x)
def finish(g,b):
    mesh=next(m for m in g['meshes'] if m.get('name')=='Poignets')
    if mesh.get('extras',{}).get('studioCuffV1'):raise ValueError('Déjà traité')
    pr=mesh['primitives'][0];a=pr['attributes'];p=array(g,b,a['POSITION']).astype('f8');n=array(g,b,a['NORMAL']).astype('f8')
    j=array(g,b,a['JOINTS_0']);w=array(g,b,a['WEIGHTS_0']);tri=array(g,b,pr['indices']).reshape(-1,3)
    q=p.copy();nn=n.copy();out=[]
    for side,sg in [('Left',1),('Right',-1)]:
        ji=next(k for k,node in enumerate(g['skins'][0]['joints']) if g['nodes'][node].get('name')=='mixamorig:'+side+'ForeArm')
        ids=np.flatnonzero((j[:,0]==ji)&(w[:,0]>.999))
        if not 200<len(ids)<400:raise ValueError(f'{side} {len(ids)} sommets inattendus')
        axis=np.array([sg*.83,-.54,.13]);axis/=np.linalg.norm(axis)
        c=p[ids].mean(0);v=p[ids]-c;z=v@axis;r=v-z[:,None]*axis
        lo=z.min();hi=z.max()
        # Smooth overlap at the proximal extremity only; reserve distal half.
        t=np.clip(-z/max(-lo,1e-8),0.,1.);s=smooth(t)
        znew=z-.033*s;radial=1.+.065*s
        q[ids]=c+znew[:,None]*axis+r*radial[:,None]
        # Inverse transpose of local analytic Jacobian (normal transform).
        ds=np.where(z<0,-6*t*(1-t)/max(-lo,1e-8),0.)
        dzz=1.-.033*ds;drr=.065*ds
        for k,idx in enumerate(ids):
            I=np.eye(3);AA=np.outer(axis,axis)
            J=dzz[k]*AA+radial[k]*(I-AA)+drr[k]*np.outer(r[k],axis)
            nn[idx]=np.linalg.solve(J.T,n[idx]);nn[idx]/=np.linalg.norm(nn[idx])
        out.append((side,len(ids),round(float(lo),5),round(float(hi),5),round(float(np.max(np.linalg.norm(q[ids]-p[ids],axis=1))),5)))
    # Check every triangle: no collapsed or inverted geometry introduced.
    f=lambda x:np.cross(x[tri[:,1]]-x[tri[:,0]],x[tri[:,2]]-x[tri[:,0]])
    old,new=f(p),f(q);valid=np.linalg.norm(old,axis=1)>1e-10
    cos=np.einsum('ij,ij->i',old[valid],new[valid])/(np.linalg.norm(old[valid],axis=1)*np.linalg.norm(new[valid],axis=1))
    if cos.min()<.72:raise ValueError(f'orientation {cos.min()}')
    if np.max(np.linalg.norm(q-p,axis=1))>.036:raise ValueError('déplacement excessif')
    a['POSITION']=new_vector_accessor(g,b,a['POSITION'],q)
    nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-10)
    g['accessors'].append({'bufferView':append(g,b,nn.astype('<f4').tobytes(),34962),'componentType':5126,'count':int(len(nn)),'type':'VEC3'})
    a['NORMAL']=len(g['accessors'])-1
    mesh.setdefault('extras',{})['studioCuffV1']=True
    return out,float(cos.min())
def process(src,dst):
    g,b=read_glb(src);old_g,old_b=copy.deepcopy(g),bytes(b);report=finish(g,b)
    for k in ('animations','skins','nodes','scenes'):assert old_g[k]==g[k]
    assert b[:len(old_b)]==old_b
    assert old_g['accessors']==g['accessors'][:len(old_g['accessors'])]
    write_glb(dst,g,b);print(Path(dst).name,report,flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('sortie',type=Path);p.add_argument('ids',nargs='*');a=p.parse_args()
    if a.source.resolve()==a.sortie.resolve():raise ValueError('Sortie distincte obligatoire')
    a.sortie.mkdir(parents=True,exist_ok=True)
    for f in sorted(a.source.glob('*.glb')):
        if not a.ids or f.stem in a.ids:process(f,a.sortie/f.name)
