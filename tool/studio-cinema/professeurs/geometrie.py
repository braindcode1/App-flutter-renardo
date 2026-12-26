"""Primitives paramétriques et GLB sans round-trip du rig. Unités = espace bind des profs."""
import io,json,struct
from pathlib import Path
import numpy as np
from PIL import Image
DT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def normalize(x):
 return x/np.maximum(np.linalg.norm(x,axis=-1,keepdims=True),1e-10)
def smooth(t):
 v=np.clip(t,0,1);return v*v*(3-2*v)
def rgb(h):return np.array([int(h[i:i+2],16) for i in [0,2,4]])/255
def linear(a):
 a=np.clip(a,0,1);return np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4)
def mix(a,b,t):return a+(b-a)*t[...,None]
def normals(p,f):
 v=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);a=np.zeros_like(p)
 for i in range(3):np.add.at(a,f[:,i],v)
 n=normalize(a);n[(n*n).sum(1)<.25]=[0,0,1];return n
class Asset:
 def __init__(self,path):
  b=Path(path).read_bytes();n=struct.unpack_from('<I',b,12)[0];self.g=json.loads(b[20:20+n]);self.raw=bytearray(b[28+n:]);self.base=len(self.raw);self.tex={};self.mt={}
 def ac(self,i,norm=True):
  a=self.g['accessors'][i];v=self.g['bufferViews'][a['bufferView']];ct=np.dtype(DT[a['componentType']]);d=NC[a['type']]
  q=np.ndarray((a['count'],d),dtype=ct,buffer=self.raw,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',ct.itemsize*d),ct.itemsize)).copy()
  return np.maximum(-1,q/np.iinfo(ct).max) if norm and a.get('normalized') else q
 def view(self,data,target=None):
  r=self.raw;r+=b'\0'*(-len(r)%4);o=len(r);r+=data;v={'byteOffset':o,'byteLength':len(data),'buffer':0}
  if target:v['target']=target
  self.g['bufferViews'].append(v);return len(self.g['bufferViews'])-1
 def acc(self,a,ty='VEC3',ctype=5126,norm=False,bounds=False,elem=False):
  d=np.asarray(a,dtype=DT[ctype]).reshape(-1,NC[ty]);ac={'bufferView':self.view(d.tobytes(),34963 if elem else 34962),'componentType':ctype,'type':ty,'count':len(d)}
  if bounds:ac.update(min=d.min(0).tolist(),max=d.max(0).tolist())
  if norm:ac['normalized']=True
  self.g['accessors'].append(ac);return len(self.g['accessors'])-1
 def image(self,name,im,jpeg=False):
  s=io.BytesIO();im.save(s,'JPEG',quality=92,subsampling=0) if jpeg else im.save(s,'PNG',compress_level=4);data=s.getvalue();g=self.g
  g['images'].append({'bufferView':self.view(data),'name':name,'mimeType':'image/jpeg' if jpeg else 'image/png'});g['textures'].append({'name':name,'source':len(g['images'])-1,'sampler':0});return len(g['textures'])-1
 def mat(self,name,color='ffffff',rough=.58,metal=0.,coat=0.,baseTex=None,normalTex=None,orm=None,double=False):
  pm={'baseColorFactor':[*linear(rgb(color)).tolist(),1],'metallicFactor':metal,'roughnessFactor':rough};m={'name':name,'pbrMetallicRoughness':pm};g=self.g
  if baseTex is not None:pm['baseColorTexture']={'index':baseTex}
  if orm is not None:pm['metallicRoughnessTexture']={'index':orm}
  if normalTex is not None:m['normalTexture']={'index':normalTex[0],'scale':normalTex[1]}
  if coat:
   m['extensions']={'KHR_materials_clearcoat':{'clearcoatFactor':coat,'clearcoatRoughnessFactor':.20}}
   if 'KHR_materials_clearcoat' not in g['extensionsUsed']:g['extensionsUsed'].append('KHR_materials_clearcoat')
  if double:m['doubleSided']=True
  g['materials'].append(m);self.mt[name]=len(g['materials'])-1;return self.mt[name]
 def compact(self):
  g=self.g;refs=[]
  for m in g['meshes']:
   for p in m['primitives']:
    refs.extend((p['attributes'],k) for k in p['attributes']);refs.append((p,'indices'));refs.extend((t,k) for t in p.get('targets',[]) for k in t)
  for s in g['skins']:refs.append((s,'inverseBindMatrices'))
  for a in g['animations']:
   for s in a['samplers']:refs.extend([(s,'input'),(s,'output')]);
  old=sorted(set(x[k] for x,k in refs));mp={x:i for i,x in enumerate(old)};g['accessors']=[g['accessors'][i] for i in old]
  for x,k in refs:x[k]=mp[x[k]]
  refs2=[(a,'bufferView') for a in g['accessors'] if 'bufferView' in a]+[(i,'bufferView') for i in g['images'] if 'bufferView'in i];old=sorted(set(x[k] for x,k in refs2));mp={x:i for i,x in enumerate(old)};new=bytearray();views=[]
  for i in old:
   v=g['bufferViews'][i].copy();o=v.get('byteOffset',0);data=self.raw[o:o+v['byteLength']];new+=b'\0'*(-len(new)%4);v['byteOffset']=len(new);new+=data;views.append(v)
  g['bufferViews']=views
  for x,k in refs2:x[k]=mp[x[k]]
  self.raw=new
 def write(self,path):
  self.compact();g=self.g;r=self.raw;r+=b'\0'*(-len(r)%4);g['buffers'][0]['byteLength']=len(r);j=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4);Path(path).write_bytes(struct.pack('<III',0x46546c67,2,28+len(r)+len(j))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(r),0x004e4942)+r)
def grid(nr,nc,rev=False):
 y,x=np.mgrid[:nr-1,:nc-1];a=(y*nc+x).ravel();f=np.stack([a,a+1,a+nc,a+nc,a+1,a+nc+1],1).reshape(-1,3);return f[:,::-1] if rev else f
def sphere(f,nlat=28,nlon=56):
 y=np.linspace(-np.pi/2+.001,np.pi/2-.001,nlat);x=np.linspace(-np.pi,np.pi,nlon);X,Y=np.meshgrid(x,y);s,c=np.sin(Y),np.cos(Y);P=f(np.sin(X)*c,s,np.cos(X)*c);U=np.stack([(X+np.pi)/(2*np.pi),(np.pi/2-Y)/np.pi],-1);return np.array(P).reshape(-1,3),grid(nlat,nlon),U.reshape(-1,2)
def bulb(c,r,nlat=18,nlon=36):return sphere(lambda x,y,z:np.stack([c[0]+r[0]*x,c[1]+r[1]*y,c[2]+r[2]*z],-1),nlat,nlon)
def tube(path,radius,rad2=None,ns=10,closed=False):
 P=np.array(path,float);dr=normalize(np.gradient(P,axis=0));ref=np.tile([0.,0.,1.],(len(P),1));ref[np.abs(dr[:,2])>.89]=[0,1,0];A=normalize(np.cross(dr,ref));B=normalize(np.cross(dr,A));t=np.linspace(0,2*np.pi,ns+1);r=np.broadcast_to(radius,(len(P),));r2=np.broadcast_to(rad2 if rad2 is not None else radius,(len(P),));V=P[:,None]+A[:,None]*r[:,None,None]*np.cos(t)[None,:,None]+B[:,None]*r2[:,None,None]*np.sin(t)[None,:,None];u,v=np.meshgrid(t/(2*np.pi),np.linspace(0,1,len(P)));F=grid(len(P),ns+1,False);N=normals(V.reshape(-1,3),F).reshape(len(P),ns+1,3)
 if (N*(V-P[:,None])).sum()<0:F=F[:,::-1]
 return V.reshape(-1,3),F,np.stack([u,v],-1).reshape(-1,2)
class Build:
 def __init__(self,a):self.a=a;self.parts={};self.targets={};self.attach={}
 def add(self,group,mat,geo,col=None,node=5,morph=None,special=None,norm=None):
  P,F,U=geo;P=np.array(P,float);F=np.array(F,int);U=np.array(U,float) if U is not None else None
  N=normals(P,F) if norm is None else normalize(norm)
  if col is not None:
   col=np.broadcast_to(col,(len(P),3)).copy()
  if np.isscalar(node):J=np.full((len(P),4),0,np.uint8);J[:,0]=int(node);W=np.zeros_like(J,np.float32);W[:,0]=1
  else:J,W=node
  self.parts.setdefault((group,mat),[]).append((P,F,U,N,col,J,W,morph or {}))
 def prims(self,group,keys=()):
  a=self.a;ps=[]
  for (gr,mt),all in self.parts.items():
   if gr!=group:continue
   pts,fc,uv,norm,col,js,ws,sh=zip(*all);P=np.concatenate(pts);offset=np.cumsum([0]+[len(q) for q in pts]);F=np.concatenate([q+o for q,o in zip(fc,offset)]);N=np.concatenate(norm);attrs={'POSITION':a.acc(P,bounds=True),'NORMAL':a.acc(N),'JOINTS_0':a.acc(np.concatenate(js),'VEC4',5121),'WEIGHTS_0':a.acc(np.concatenate(ws),'VEC4',5126)};U=np.concatenate([q if q is not None else np.zeros((len(p),2)) for q,p in zip(uv,pts)]);attrs['TEXCOORD_0']=a.acc(U,'VEC2')
   if a.g['materials'][mt].get('extras',{}).get('RikoSurfaceEntiere'):attrs['TEXCOORD_1']=a.acc(U/np.array([6.,3.]),'VEC2')
   rect=a.g['materials'][mt].get('extras',{}).get('RikoRectangleDuVraiTissu');
   if rect is not None:attrs['TEXCOORD_1']=a.acc(U*np.array(rect[:2])+np.array(rect[2:]),'VEC2')
   if any(c is not None for c in col):attrs['COLOR_0']=a.acc(np.column_stack([np.round(linear(np.concatenate([c if c is not None else np.ones((len(p),3)) for c,p in zip(col,pts)]))*255),np.full(len(P),255)]),'VEC4',5121,True)
   if 'normalTexture' in a.g['materials'][mt]:
    dv1=P[F[:,1]]-P[F[:,0]];dv2=P[F[:,2]]-P[F[:,0]];d1=U[F[:,1]]-U[F[:,0]];d2=U[F[:,2]]-U[F[:,0]];det=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];valid=np.abs(det)>1e-10;d=np.where(valid,det,1.);tf=(dv1*d2[:,1,None]-dv2*d1[:,1,None])/d[:,None];bf=(dv2*d1[:,0,None]-dv1*d2[:,0,None])/d[:,None];tf[~valid]=0;bf[~valid]=0;t=np.zeros_like(P);b=np.zeros_like(P)
    for i in range(3):np.add.at(t,F[:,i],tf);np.add.at(b,F[:,i],bf)
    t-=N*np.sum(t*N,1)[:,None];bad=np.linalg.norm(t,axis=1)<1e-7;v=np.tile([0.,1.,0.],(bad.sum(),1));v[np.abs(N[bad,1])>.9]=[1,0,0];t[bad]=np.cross(v,N[bad]);t=normalize(t);sign=np.where(np.sum(np.cross(N,t)*b,1)<0,-1.,1.);attrs['TANGENT']=a.acc(np.column_stack([t,sign]),'VEC4')
   p={'attributes':attrs,'indices':a.acc(F.reshape(-1,1),'SCALAR',5123 if len(P)<65535 else 5125,bounds=True,elem=True),'material':mt}
   if keys:
    # Zero-delta accessors shared inside primitive to limit neutral targets' size.
    zeros=a.acc(np.zeros_like(P),bounds=True) if getattr(self,'version',0)>=9 and group in ('paupieres','langue','front','interieur') else None;ls=[]
    for k in keys:
     if any(k in s for s in sh):d=np.concatenate([s.get(k,np.zeros_like(q)) for s,q in zip(sh,pts)]);idx=a.acc(d,bounds=True)
     else:
      if zeros is None:zeros=a.acc(np.zeros_like(P),bounds=True)
      idx=zeros
     target={'POSITION':idx}
     if getattr(self,'version',0)>=9 and group in ('paupieres','langue','front','interieur') and idx!=zeros:
      dnorm=normals(P+d,F)-N;target['NORMAL']=a.acc(dnorm,bounds=False) if np.max(np.abs(dnorm))>.000002 else zeros
     elif getattr(self,'version',0)>=9 and group in ('paupieres','langue','front','interieur'):target['NORMAL']=zeros
     ls.append(target)
    p['targets']=ls
   ps.append(p)
  return ps
