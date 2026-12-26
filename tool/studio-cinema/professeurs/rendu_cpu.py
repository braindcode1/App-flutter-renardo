"""Contrôle informatique géométrique léger : raster du vrai GLB avec skin/éclairage PBR simplifié. Ce n'est pas le rendu Blender/Cycles."""
import os,sys,ctypes,subprocess,io,struct
from pathlib import Path
import numpy as np
from PIL import Image
from geometrie import *
from gestes_classe import Rig
def rendre(glb,out,yaw=22,taille=420,hausse=.095,cadre=None):
 glb=Path(glb);a=Asset(glb);g=a.g;rig=Rig(a);matrices=[];skin=g['skins'][0];ib=a.ac(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
 for j,ibm in zip(skin['joints'],ib):
  R,p,s=rig.at(j);m=np.eye(4);m[:3,:3]=R.as_matrix()@np.diag(s);m[:3,3]=p;matrices.append(m@ibm)
 M=np.array(matrices);W=taille*2;H=round(taille*1.1)*2;D=np.zeros((H,W),'f4');gx,gy=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H));col=np.stack([.75-.13*gx+.095*(1-gy),.63-.15*gx+.09*(1-gy),.51-.16*gx+.11*(1-gy)],-1).astype('f4');tgt=np.array([.0,.925,.04]);r=1.99
 if glb.stem=='carotte':tgt[1]+=.04;r+=.18
 if cadre=='macro-bouquet':tgt=np.array([.0,1.096,.037]);r=1.22
 if cadre=='macro-lamelles':tgt=np.array([.0,1.172,.035]);r=1.32
 if cadre=='col':tgt=np.array([.0,.616,.065]);r=1.09
 th=np.deg2rad(yaw);cam=tgt+np.array([np.sin(th)*r,hausse,np.cos(th)*r]);Fw=normalize(tgt-cam);Ri=normalize(np.cross(Fw,[0,1,0]));Up=normalize(np.cross(Ri,Fw));foc=W*78/36
 lib=Path(__file__).with_name('raster_preuve.so')
 if not lib.exists():subprocess.run(['cc','-O3','-fPIC','-shared',str(Path(__file__).with_name('raster_preuve.c')),'-lm','-o',str(lib)],check=True)
 lib=ctypes.CDLL(str(lib.resolve()));ptr=lambda a:ctypes.c_void_p(a.ctypes.data) if a is not None else ctypes.c_void_p();textures={}
 def image(tt):
  if not tt:return None
  tid=tt['index'];tx=g['textures'][tid]['source']
  if tx not in textures:
   v=g['bufferViews'][g['images'][tx]['bufferView']];off=v.get('byteOffset',0);textures[tx]=np.ascontiguousarray(np.array(Image.open(io.BytesIO(a.raw[off:off+v['byteLength']])).convert('RGB'),'u1'))
  return textures[tx]
 def arg(i):return [ptr(i),i.shape[1] if i is not None else 0,i.shape[0] if i is not None else 0]
 for m in g['meshes']:
  for pr in m['primitives']:
   att=pr['attributes'];P=a.ac(att['POSITION']);J=a.ac(att['JOINTS_0']);ws=a.ac(att['WEIGHTS_0']);mw=np.sum(M[J]*ws[:,:,None,None],axis=1);world=np.einsum('nij,nj->ni',mw[:,:3,:3],P)+mw[:,:3,3];N=normalize(np.einsum('nij,nj->ni',mw[:,:3,:3],a.ac(att['NORMAL'])));camP=world-cam;z=camP@Fw;xx=W*.5+camP@Ri/np.maximum(.001,z)*foc;yy=H*.5-camP@Up/np.maximum(.001,z)*foc
   if 'TANGENT' in att:
    tt=a.ac(att['TANGENT']);T=normalize(np.einsum('nij,nj->ni',mw[:,:3,:3],tt[:,:3]));sg=tt[:,3]
   else:T=normalize(np.cross(N,np.broadcast_to([0,1,0],N.shape)));sg=np.ones(len(N))
   C=a.ac(att['COLOR_0'])[:,:3] if 'COLOR_0' in att else np.ones((len(P),3));UV=a.ac(att['TEXCOORD_0']) if 'TEXCOORD_0'in att else np.zeros((len(P),2));U1=a.ac(att['TEXCOORD_1']) if 'TEXCOORD_1' in att else UV;V=np.ascontiguousarray(np.column_stack([xx,yy,z,N,T,sg,UV,U1,C,world,np.zeros((len(P),2))]),'f4');F=np.ascontiguousarray(a.ac(pr['indices']).reshape(-1,3),'i4');mat=g['materials'][pr['material']];pm=mat['pbrMetallicRoughness'];ta=pm.get('baseColorTexture',{});tn=mat.get('normalTexture',{});tr=pm.get('metallicRoughnessTexture',{});al,nr,orm=[image(v) for v in (ta,tn,tr)];settings=np.ascontiguousarray([*pm.get('baseColorFactor',[1,1,1,1])[:3],tn.get('scale',1),pm.get('roughnessFactor',1),pm.get('metallicFactor',1),mat.get('extensions',{}).get('KHR_materials_clearcoat',{}).get('clearcoatFactor',0),int(mat.get('doubleSided',False)),*cam],'f4');lib.raster(W,H,ptr(col),ptr(D),ptr(V),ptr(F),len(F),*arg(al),*arg(nr),*arg(orm),ta.get('texCoord',0),tn.get('texCoord',0),tr.get('texCoord',0),ptr(settings))
 col=np.clip(col,0,1.15);col=np.where(col<.0031308,12.92*col,1.055*np.power(col,1/2.4)-.055);im=Image.fromarray(np.uint8(np.clip(col,0,1)*255+.5)).resize((W//2,H//2),Image.Resampling.LANCZOS);im.save(out,quality=95)
if __name__=='__main__':rendre(sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 22,int(sys.argv[4]) if len(sys.argv)>4 else 420,float(sys.argv[5]) if len(sys.argv)>5 else .095,sys.argv[6] if len(sys.argv)>6 else None)
