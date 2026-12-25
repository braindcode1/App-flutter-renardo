"""Create a SEPARATE opt-in studio GLB with one new clip Regard_Camera.
The original 150 animations and the entire source BIN prefix are retained
byte-for-byte. The new clip reuses Idle_11 body tracks, corrects only head
pitch and the four gaze weights to a fixed horizontal camera azimuth,
retains real blinks/smile, with mild lid rest adjustment. Do not replace
production 150-clip files with this 151-clip variant.
"""
import argparse,copy,math
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation,Slerp
from sculpt_groom_integrated_cinema_v17_family import GLB

def norm(x):return x/max(np.linalg.norm(x),1e-10)
def rot_between(a,b):
 a=norm(a);b=norm(b);cross=np.cross(a,b);s=np.linalg.norm(cross);c=np.clip(a@b,-1,1)
 if s<1e-9:return Rotation.identity() if c>0 else Rotation.from_rotvec(norm(np.cross(a,[1,0,0] if abs(a[0])<.9 else [0,1,0]))*np.pi)
 return Rotation.from_rotvec(cross/s*math.atan2(s,c))
def compute(inp,out,yaw=9.,kenji=False,lid_rest=None):
 a=GLB(inp);g=a.g;assert len(g['animations'])==150,'Require an original 150-clip studio model';old=next(v for v in g['animations'] if v['name']=='Idle_11');new=copy.deepcopy(old);new['name']='Regard_Camera';new['extras']={'purpose':'Opt-in studio reference, keep original clips','sourceClip':'Idle_11','cameraYawDegrees':yaw,'cameraHeight':'eye-level','bodyTracks':'original','headPitch':'horizontal with 0.4 degree natural breathing'}
 parents={j:i for i,n in enumerate(g['nodes']) for j in n.get('children',[])};head=next(i for i,n in enumerate(g['nodes']) if n.get('name')=='mixamorig:Head');chain=[];j=head
 while j is not None:chain.append(j);j=parents.get(j)
 chain=chain[::-1];tracks={}
 for c in old['channels']:
  t=c['target'];s=old['samplers'][c['sampler']];times=a.arr(s['input']).ravel().astype(float);values=a.arr(s['output']).astype(float);tracks[(t['node'],t['path'])]=(times,values,s)
 def local(i,t=None):
  default=Rotation.from_quat(g['nodes'][i].get('rotation',[0,0,0,1]));tr=tracks.get((i,'rotation'))
  if t is None or tr is None:return default
  tt,qq,_=tr
  if len(tt)==1:return Rotation.from_quat(qq[0])
  return Slerp(tt,Rotation.from_quat(qq))(np.clip(t,tt[0],tt[-1]))
 def world(t=None,override=None):
  r=Rotation.identity();parent=None
  for i in chain:
   if i==head:parent=r
   r=r*(override if i==head and override is not None else local(i,t))
  return r,parent
 rest,_=world();headt,headq,headsam=tracks[(head,'rotation')];duration=float(headt[-1]);changed=[]
 for t,q in zip(headt,headq):
  current,parent=world(t);d=current*rest.inv();forward=d.apply([0,0,1.]);horizontal=norm(np.array([forward[0],0.,forward[2]]));pitch=math.radians(.4)*math.sin(2*math.pi*float(t)/max(duration,1e-4));desired=norm(horizontal*math.cos(pitch)+np.array([0,1,0])*math.sin(pitch));target=rot_between(forward,desired)*current;localq=(parent.inv()*target).as_quat();
  if changed and np.dot(changed[-1],localq)<0:localq=-localq
  changed.append(localq)
 changed=np.asarray(changed,dtype='f4');interp=Slerp(headt,Rotation.from_quat(changed));
 def replace(node,path,values):
  c=next(c for c in new['channels'] if c['target']['node']==node and c['target']['path']==path);s=copy.deepcopy(new['samplers'][c['sampler']]);s['output']=a.acc(values,g['accessors'][s['output']]);g['bufferViews'][g['accessors'][s['output']]['bufferView']].pop('target',None);new['samplers'].append(s);c['sampler']=len(new['samplers'])-1
 replace(head,'rotation',changed)
 tete=next(i for i,n in enumerate(g['nodes']) if n.get('name')=='Tete');tt,ww,_=tracks[(tete,'weights')];ww=ww.reshape(-1,6).copy();cam=np.array([math.sin(math.radians(yaw)),0,math.cos(math.radians(yaw))]);angles=[]
 for i,t in enumerate(tt):
  current,_=world(t,interp(np.clip(t,headt[0],headt[-1])));d=current*rest.inv();R,F,U=d.apply([1,0,0]),d.apply([0,0,1]),d.apply([0,1,0]);h=math.degrees(math.atan2(cam@R,cam@F));v=math.degrees(math.atan2(cam@U,math.hypot(cam@R,cam@F)));angles.append((h,v));ww[i,2:]=[np.clip(h/10.5,0,1),np.clip(-h/10.5,0,1),np.clip(v/5.5,0,1),np.clip(-v/5.5,0,1)]
 replace(tete,'weights',ww.reshape(-1,1).astype('f4'))
 lid=next(i for i,n in enumerate(g['nodes']) if n.get('name')=='Paupieres');lt,lw,_=tracks[(lid,'weights')];lw=lw.reshape(-1,3).copy();offset=(-.085 if kenji else .018) if lid_rest is None else float(lid_rest);assert -.18<=offset<=.08;new['extras']['lidRestAdjustment']=offset;closure=np.max(np.clip(lw,0,1),axis=1);lw[:,0]=lw[:,0]+offset*(1-closure)**2;replace(lid,'weights',lw.reshape(-1,1).astype('f4'))
 g['animations'].append(new);a.save(out);print(Path(out).name,'original 150 retained, extra clip',new['name'],'duration',duration,'gaze_h/v extrema',np.round(np.asarray(angles).min(axis=0),3).tolist(),np.round(np.asarray(angles).max(axis=0),3).tolist(),flush=True)
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('input');p.add_argument('output');p.add_argument('--camera-yaw',type=float,default=9.);p.add_argument('--kenji-alert',action='store_true');p.add_argument('--lid-rest',type=float,help='Optional portrait-only lid rest adjustment (-.18 to .08).');args=p.parse_args();compute(args.input,args.output,args.camera_yaw,args.kenji_alert,args.lid_rest)
