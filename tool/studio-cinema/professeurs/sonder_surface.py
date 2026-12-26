"""Diagnostic d'un vrai pixel projeté en trois quarts : triangle, matériau et point dans l'espace de liaison."""
from geometrie import *
from gestes_classe import Rig
from pathlib import Path
import sys
p=Path(sys.argv[1]);xys=np.array([[float(q.split(',')[0]),float(q.split(',')[1])] for q in sys.argv[2:]]);a=Asset(p);g=a.g;rig=Rig(a);skin=g['skins'][0];ib=a.ac(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);M=[]
for j,ibm in zip(skin['joints'],ib):
 R,v,s=rig.at(j);m=np.eye(4);m[:3,:3]=R.as_matrix()@np.diag(s);m[:3,3]=v;M.append(m@ibm)
M=np.array(M);yaw=np.deg2rad(22);tgt=np.array([.0,.925,.04]);r=1.99;cam=tgt+np.array([np.sin(yaw)*r,.095,np.cos(yaw)*r]);Fw=normalize(tgt-cam);Ri=normalize(np.cross(Fw,[0,1,0]));Up=normalize(np.cross(Ri,Fw));w=510;h=561;f=w*78/36;out={}
for mesh in g['meshes']:
 for ii,s in enumerate(mesh['primitives']):
  att=s['attributes'];P=a.ac(att['POSITION']);J=a.ac(att['JOINTS_0']);ws=a.ac(att['WEIGHTS_0']);mw=np.sum(M[J]*ws[:,:,None,None],axis=1);world=np.einsum('nij,nj->ni',mw[:,:3,:3],P)+mw[:,:3,3];camP=world-cam;zz=camP@Fw;xx=w*.5+camP@Ri/np.maximum(.001,zz)*f;yy=h*.5-camP@Up/np.maximum(.001,zz)*f;I=a.ac(s['indices']).reshape(-1,3);A=np.stack([xx[I],yy[I]],2);p1,p2,p3=A[:,0],A[:,1],A[:,2];v1=p2-p1;v2=p3-p1;den=v1[:,0]*v2[:,1]-v2[:,0]*v1[:,1];den=np.where(abs(den)<1.e-12,1.e-12,den);
  for xy in xys:
   v=xy-p1;u=(v[:,0]*v2[:,1]-v2[:,0]*v[:,1])/den;vv=(v1[:,0]*v[:,1]-v[:,0]*v1[:,1])/den;mask=(u>=0)&(vv>=0)&(u+vv<=1);ix=np.flatnonzero(mask)
   if not len(ix):continue
   b=np.stack([1-u[ix]-vv[ix],u[ix],vv[ix]],1)/zz[I[ix]];Z=1/b.sum(1);m=np.argmin(Z);q=I[ix[m]];coord=b[m]*Z[m]@P[q];op=b[m]*Z[m]@world[q];key=','.join(str(int(vv)) for vv in xy);o=(float(Z[m]),mesh['name'],g['materials'][s['material']]['name'],ii,ix[m],{k:round(v,5) for k,v in zip('xyz',coord)},{k:round(v,5) for k,v in zip('xyz',op)});
   if key not in out or out[key][0]>Z[m]:out[key]=o
for xy in xys:
 k=','.join(str(int(v)) for v in xy);print(k,out.get(k,'fond'))
