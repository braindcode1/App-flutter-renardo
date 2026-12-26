"""Studio eyebrow mesh refinement. The export decimated each original brow
from its source 14x8 tube to 13/14 vertices. Keep all original brow indices,
weights and morph support untouched; a new head primitive carries smooth
brow surfaces + fine fibers, with the original expression deltas transferred
from the source points. No new nodes, rig or animation tracks.
"""
import sys,copy
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from sculpt_groom_integrated_cinema_v17_family import GLB,author,asset,normalize

def tube(L,w,h,N=12):
 L=np.asarray(L);n=len(L);d=normalize(np.gradient(L,axis=0));ref=np.tile([0.,-1.,0.],(n,1));c=normalize(np.cross(d,ref));o=normalize(np.cross(c,d));angle=np.arange(N)*2*np.pi/N;w=np.broadcast_to(w,(n,));h=np.broadcast_to(h,(n,));nn=c[:,None,:]*np.cos(angle)[None,:,None]+o[:,None,:]*np.sin(angle)[None,:,None];V=L[:,None,:]+c[:,None,:]*(np.cos(angle)*w[:,None])[:,:,None]+o[:,None,:]*(np.sin(angle)*h[:,None])[:,:,None];v=V.reshape(-1,3);T=[]
 for i in range(n-1):
  for j in range(N):a=i*N+j;b=i*N+(j+1)%N;cc=(i+1)*N+j;dd=(i+1)*N+(j+1)%N;T.extend([(a,cc,dd),(a,dd,b)])
 for j in range(1,N-1):T.extend([(0,j+1,j),((n-1)*N,(n-1)*N+j,(n-1)*N+j+1)])
 t=np.array(T,dtype=np.int64);face=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
 if np.sum(face*(v[t[:,0]]-np.repeat(L,N,axis=0)[t[:,0]]))<0:t=t[:,::-1];face=-face
 nor=np.zeros_like(v)
 for i in range(3):np.add.at(nor,t[:,i],face)
 return v,normalize(nor),t,np.c_[np.tile(np.arange(N)/N,n),np.repeat(np.linspace(0,1,n),N)]
def process(inp,out,original=None):
 a=GLB(inp);g=a.g;m=next(m for m in g['meshes'] if m['name']=='Tete');p=next(p for p in m['primitives'] if g['materials'][p['material']]['name']=='Cheveux');attrs=p['attributes'];pos=a.arr(attrs['POSITION']);v=author(pos);col=a.arr(attrs['COLOR_0']);deltas=[a.arr(t['POSITION']) for t in p['targets']];support=np.any(deltas[0]!=0,axis=1)|np.any(deltas[1]!=0,axis=1);tri=a.arr(p['indices']).reshape(-1,3);r=tri.ravel();c=tri[:,[1,2,0]].ravel();_,labels=connected_components(coo_matrix((np.ones(len(r)),(r,c)),shape=(len(pos),)*2).tocsr(),directed=False)
 groups=[np.flatnonzero(labels==k) for k in np.unique(labels[support])];assert len(groups)==2 and all(8<=len(k)<=120 for k in groups),(inp,[len(k) for k in groups]);
 V=[];NO=[];TR=[];UV=[];CO=[];DI=[[] for _ in deltas];seen=0
 # Convert author normals into glTF y-up coordinates using the actual
 # linear basis transform, preserving normalized forward directions.
 a0=asset(np.zeros((1,3)))[0];basis=(asset(np.eye(3))-a0)
 for ids in groups:
  old=v[ids];sg=1 if old[:,0].mean()>0 else -1.;xx=sg*old[:,0];lo=xx.min();hi=xx.max();t0=(xx-lo)/(hi-lo);order=np.argsort(t0);t0=t0[order];old=old[order];oid=ids[order];
  # Robust quadratic path from the decimated original brow. Thickness is
  # deliberately natural and varies by the original width/residual.
  zfit=np.polyfit(t0,old[:,2],2);yfit=np.polyfit(t0,old[:,1],2);resid=np.abs(old[:,2]-np.polyval(zfit,t0));thick=np.clip(np.percentile(resid,80)*2.1,.0055,.0081)
  u=np.linspace(0,1,29);taper=np.sin(np.pi*(.17+.80*u))**.48*(1-.44*u);zz=np.polyval(zfit,u)+.0008*np.sin(np.pi*u);yy=np.polyval(yfit,u)-.0006*np.sin(np.pi*u);L=np.c_[sg*(lo+(hi-lo)*u),yy,zz];width=thick*taper;depth=width*.60
  rng=np.random.default_rng(23+int(sg));color=col[ids].mean(axis=0)
  def append(P,w,h,shade,N):
   nonlocal seen
   q,n,t,uv=tube(P,w,h,N);av=asset(q);an=normalize(n@basis);V.append(av);NO.append(an);TR.append(t+seen);UV.append(uv);seen+=len(q)
   cc=np.tile(color,(len(q),1));cc[:,:3]*=shade;CO.append(np.rint(cc).clip(0,255).astype('u1'))
   tt=np.clip((sg*q[:,0]-lo)/(hi-lo),0,1)
   for j,d in enumerate(deltas):
    DI[j].append(np.stack([np.interp(tt,t0,d[oid,k]) for k in range(3)],axis=-1))
  append(L,width,depth,1.02,12)
  # Fine eyebrow hairs follow individual diagonal strokes, subtly raised
  # above the smooth base, tapered into the inner/outer ends.
  for i in range(37):
   u0=.03+.93*(i+.5)/37;rng0=rng.uniform(-.009,.009);s=np.linspace(0,1,11);tt=np.clip(u0+rng0+(.033+.021*rng.random())*s,0,1);wid=np.interp(tt,u,width);dep=np.interp(tt,u,depth);z0=np.polyval(zfit,tt)+.0008*np.sin(np.pi*tt);y0=np.polyval(yfit,tt)-.0006*np.sin(np.pi*tt);height=(-.64+1.50*s)*wid;front=dep*np.sqrt(np.maximum(.1,1-(height/np.maximum(wid,1e-8))**2));P=np.c_[sg*(lo+(hi-lo)*tt),y0-front-.00008,z0+height];rr=.00015*np.sin(np.pi*(.08+.88*s))**.55
   append(P,rr,rr*.75,rng.uniform(.98,1.10),5)
 # Keep all old vertex IDs and morphs intact. Remove only triangles that
 # exclusively belong to the old low-poly brows, replace with new primitive.
 tri=tri[~np.all(np.isin(tri,np.concatenate(groups)),axis=1)];i=p['indices'];idxacc=g['accessors'][i];view=g['bufferViews'][idxacc['bufferView']]
 # In an isolated derivative, reuse the unique appended V17 index view
 # when provably beyond the immutable ORIGINAL source BIN prefix. This
 # avoids duplicating up to 10 MB per heavy groom. V22 on disk is untouched.
 raw=tri.reshape(-1).astype('<u4').tobytes();offset=view.get('byteOffset',0)+idxacc.get('byteOffset',0);users=[k for k,x in enumerate(g['accessors']) if x.get('bufferView')==idxacc['bufferView']]
 can_reuse=(original is not None and idxacc['componentType']==5125 and users==[i] and offset>=len(GLB(original).bin) and len(raw)<=view['byteLength'])
 if can_reuse:
  a.bin[offset:offset+len(raw)]=raw;idxacc['count']=tri.size;idxacc['min']=[int(tri.min())];idxacc['max']=[int(tri.max())]
 else:p['indices']=a.acc(tri.reshape(-1,1),idxacc,index=True)
 vv=np.concatenate(V);nn=np.concatenate(NO);co=np.concatenate(CO);tt=np.concatenate(TR);uv=np.concatenate(UV);n=len(vv)
 jhead=next(i for i,j in enumerate(g['skins'][0]['joints']) if g['nodes'][j]['name']=='mixamorig:Head');j=np.zeros((n,4),dtype='u1');w=np.zeros_like(j);j[:,0]=jhead;w[:,0]=255
 dat={'POSITION':vv,'NORMAL':np.rint(nn.clip(-1,1)*127),'COLOR_0':co,'JOINTS_0':j,'WEIGHTS_0':w,'TEXCOORD_0':uv};na={k:a.acc(x,g['accessors'][attrs[k]],position=k=='POSITION') for k,x in dat.items()}
 mat=copy.deepcopy(g['materials'][p['material']]);mat['name']='Sourcils detail V23';mat.pop('normalTexture',None);mat['pbrMetallicRoughness']['roughnessFactor']=.67;g['materials'].append(mat)
 targets=[{'POSITION':a.acc(np.concatenate(x),g['accessors'][t['POSITION']],position=True,sparse=True)} for x,t in zip(DI,p['targets'])]
 new={'attributes':na,'indices':a.acc(tt.reshape(-1,1),g['accessors'][p['indices']],index=True),'material':len(g['materials'])-1,'mode':4,'targets':targets};m['primitives'].append(new);a.save(out)
 print(Path(out).stem,'original brow IDs preserved',sum(map(len,groups)),'new editable skinned detail vertices',n,'target nonzero',[int(np.any(np.concatenate(x)!=0,axis=1).sum()) for x in DI],flush=True)
if __name__=='__main__':
 for f in sorted(Path(sys.argv[1]).glob('*.glb')):process(f,Path(sys.argv[2])/f.name,Path(sys.argv[3])/f.name if len(sys.argv)>3 else None)
