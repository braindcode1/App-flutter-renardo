"""Banque facultative. Chorégraphies originales sur l'armature réelle ; deux articulations analytiques, anatomie des doigts, poids des clips d'origine inchangés.
Exemple : python gestes_classe.py carotte.glb gestes-de-classe.npz ; python inserer_gestes.py Bruno.glb gestes-de-classe.npz Bruno-cours.glb
"""
import sys,json,hashlib,copy
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as R
from geometrie import Asset,smooth,normalize
NAMES=['Ecrire_au_tableau','Dessiner_un_cercle','Presenter_un_livre','Tourner_une_page','Indiquer_le_tableau','Inviter_a_prendre_la_parole','Compter_sur_ses_doigts','Ecouter_une_question','Ajuster_les_lunettes','Montrer_une_dimension','Annoter_un_cahier','Feliciter_du_pouce']
TITLES=['Écrire au tableau','Dessiner un cercle','Présenter un livre','Tourner une page','Indiquer le tableau','Inviter à prendre la parole','Compter sur ses doigts','Écouter une question','Ajuster les lunettes','Montrer une dimension','Annoter un cahier','Féliciter du pouce']
DUREES=[3.35,3.20,3.35,3.48,2.77,3.22,4.52,3.32,2.63,3.23,3.95,2.83]
def unit(x):
 n=np.linalg.norm(x);return x/max(1e-10,n)
def between(u,v):
 u,v=unit(u),unit(v);dot=np.clip(u@v,-1,1);a=np.cross(u,v);n=np.linalg.norm(a)
 if n<1e-7:return R.identity() if dot>0 else R.from_rotvec(unit(np.cross(u,[0,1,0]) if abs(u[1])<.9 else np.cross(u,[1,0,0]))*np.pi)
 return R.from_rotvec(a*(np.arctan2(n,dot)/n))
def short(a,b,t):
 return R.from_rotvec((b*a.inv()).as_rotvec()*t)*a
class Rig:
 def __init__(self,a):
  g=a.g;self.g=g;no=g['nodes'];self.no=no;self.idx={n['name']:i for i,n in enumerate(no) if 'name' in n};self.pa={c:i for i,n in enumerate(no) for c in n.get('children',[])};self.joint=list(g['skins'][0]['joints']);self.joint_names=[no[i]['name'] for i in self.joint];self.root=self.idx['mixamorig:Hips']
  self.T=np.array([n.get('translation',[0,0,0]) for n in no],float);self.baseQ=np.array([n.get('rotation',[0,0,0,1]) for n in no],float);self.scale=np.array([n.get('scale',[1,1,1]) for n in no],float);idle=next(an for an in g['animations'] if an['name']=='Idle_11')
  for ch in idle['channels']:
   n=ch['target']['node'];k=ch['target']['path'];s=idle['samplers'][ch['sampler']]
   if k=='weights':continue
   time=a.ac(s['input']).ravel();d=a.ac(s['output']).reshape(len(time),-1);j=min(len(time)-1,np.searchsorted(time,.33));val=d[j]
   if k=='rotation':self.baseQ[n]=val
   if k=='translation':self.T[n]=val
   if k=='scale':self.scale[n]=val
  self.base=[R.from_quat(q) for q in self.baseQ];self.q=self.base.copy();self.cache={};self.palm={}
  for side,sign in [('Left',1),('Right',-1)]:
   w=self.n('mixamorig:'+side+'Hand');ind=self.n(side+'HandIndex1');mid=self.n(side+'HandMiddle1');pink=self.n(side+'HandPinky1')
   norm=unit(np.cross(self.pos(mid)-self.pos(w),self.pos(pink)-self.pos(ind)));norm*=1 if norm[0]*sign<0 else -1;self.palm[side]=self.at(w)[0].inv().apply(norm)
 def n(self,s):return self.idx[s]
 def at(self,i):
  if i not in self.cache:
   if i in self.pa:
    qr,ps,sc=self.at(self.pa[i]);self.cache[i]=(qr*self.q[i],ps+qr.apply(self.T[i]*sc),sc*self.scale[i])
   else:self.cache[i]=self.q[i],self.T[i].copy(),self.scale[i]
  return self.cache[i]
 def pos(self,i):return self.at(i)[1]
 def global_delta(self,i,r):
  par=self.at(self.pa[i])[0] if i in self.pa else R.identity();self.q[i]=par.inv()*r*par*self.q[i];self.cache.clear()
 def nod(self,pitch,turn,roll):
  self.global_delta(self.n('mixamorig:Spine2'),R.from_euler('xyz',[pitch*.25,turn*.23,roll*.22]))
  self.global_delta(self.n('mixamorig:Neck'),R.from_euler('xyz',[pitch*.34,turn*.31,roll*.29]))
  self.global_delta(self.n('mixamorig:Head'),R.from_euler('xyz',[pitch*.52,turn*.52,roll*.48]))
 def arm(self,side,target,point,curl,weight,poleout=1.,palmturn=0):
  sig=1 if side=='Left' else -1;m=self.n
  h,e,w=[m('mixamorig:'+side+k) for k in ('Arm','ForeArm','Hand')];A=self.pos(h);B=self.pos(e);C=self.pos(w);D=C+(np.array(target)-C)*weight;L1=np.linalg.norm(B-A);L2=np.linalg.norm(C-B);v=unit(D-A);ds=np.clip(np.linalg.norm(D-A),abs(L1-L2)+.003,L1+L2-.0015);end=A+v*ds;x=(L1**2-L2**2+ds**2)/(2*ds);z=np.sqrt(max(0,L1**2-x*x));pole=A+np.array([sig*(.20+.13*poleout),-.145,-.113]);plane=unit((pole-A)-v*((pole-A)@v));des=A+x*v+z*plane
  # The exact neutral arm is maintained at frame 0, even though its elbow lies in another pole plane.
  neutral=unit((B-A)-v*((B-A)@v));plane=unit((1-weight)*neutral+weight*plane);des=A+x*v+z*plane
  self.global_delta(h,between(B-A,des-A));B=self.pos(e);C=self.pos(w);self.global_delta(e,between(C-B,end-B));forward=self.pos(m(side+'HandMiddle1'))-self.pos(w);self.global_delta(w,short(R.identity(),between(forward,point),weight));self.global_delta(w,R.from_rotvec(unit(point)*palmturn*weight))
  pw=self.at(w)[0].apply(self.palm[side]);fv=['Thumb','Index','Middle','Ring','Pinky']
  for name,k in zip(fv,curl):
   if k==0 or weight<1e-5:continue
   b=m(side+'Hand'+name+'1');b2=m(side+'Hand'+name+'2');v=unit(self.pos(b2)-self.pos(b));ax=unit(np.cross(v,pw))
   self.global_delta(b,R.from_rotvec(ax*(.64 if name=='Thumb' else .79)*k*weight));ax=self.at(b)[0].apply(self.at(b)[0].inv().apply(ax));self.global_delta(b2,R.from_rotvec(ax*(.58 if name=='Thumb' else .91)*k*weight))
  return float(np.linalg.norm(self.pos(w)-end))
def actor(i,p):
 # p = gestural phase; points and vectors are based on the source skeleton (metres, Y up, Z forward).
 w=float(smooth(p/.21)*smooth((1-p)/.22));t=float(np.clip((p-.17)/.64,0,1));si=np.sin;pi=np.pi;tw=2*pi;hands={};head=(.0,.0,.0);open_=(.12,.06,.10,.14,.20);point=(.30,.025,.79,.90,.86);pinch=(.48,.37,.45,.52,.52);book=(.43,.34,.47,.52,.49);loose=(.23,.20,.27,.34,.34)
 def H(side,pos,dir,gr,amp=1.,pole=1.,turn=0):hands[side]=(pos,dir,gr,w*amp,pole,turn)
 if i==0:
  H('Right',[-.225+.100*t,.703+.024*si(5.2*pi*t)+.014*si(tw*t),.304],[.16,.16,1.],pinch,turn=.25);H('Left',[.127,.481,.271],[-.25,.04,1.],book,.74);head=(.08,-.13,-.035)
 elif i==1:
  H('Right',[-.146+.067*np.cos(tw*t),.688+.065*si(tw*t),.306],[.1,.08,1.],point);head=(.06-.025*si(tw*t),-.14+.08*np.cos(tw*t),-.036)
 elif i==2:
  H('Right',[-.112-.031*si(pi*t),.526+.024*si(pi*t),.317],[.21,.83,.30],book,turn=.30);H('Left',[.111+.032*si(pi*t),.531+.022*si(pi*t),.314],[-.18,.81,.30],book,turn=-.30);head=(.15-.13*si(pi*t),.06,-.024)
 elif i==3:
  H('Left',[.122,.524,.304],[-.34,.57,.60],book,turn=-.33);H('Right',[.050-.190*t,.546+.064*si(pi*t),.325+.025*si(pi*t)],[.12-.56*t,.31,1.],pinch,turn=.33);head=(.19,.12-.23*t,-.04)
 elif i==4:
  H('Left',[.307,.707,.255],[1.,.28,.25],point,pole=1.30,turn=-.18);H('Right',[-.10,.454,.256],[.06,-.55,.61],loose,.5);head=(-.038,.234,.10)
 elif i==5:
  H('Right',[-.25+.031*t,.566+.036*si(pi*t),.322],[.01,.70,.70],open_,turn=.42);H('Left',[.134,.452,.235],[-.31,-.50,.65],loose,.35);head=(.10*si(tw*t),-.12+.08*t,-.065)
 elif i==6:
  ext=lambda d:1.-float(smooth((t-d)/.16));c=(.30,ext(.02),ext(.27),ext(.55),ext(.79));H('Left',[.11,.622,.302],[0,.91,.44],c,turn=-.43);H('Right',[-.040+.054*t,.547+.026*t,.308],[.51,.64,.20],point,.92,turn=.22);head=(.14,.085+.078*t,-.025)
 elif i==7:
  H('Left',[.219,.76,.232],[.08,.97,.20],(.25,.13,.20,.32,.37),pole=1.25,turn=-.31);head=(-.034,.095,.113);H('Right',[-.13,.442,.222],[-.16,-.52,.62],loose,.35)
 elif i==8:
  H('Right',[-.142,.759+.015*si(pi*t),.284],[.01,.952,.245],(.41,.14,.38,.72,.70),pole=1.23,turn=.14);head=(-.08*si(pi*t),-.054,.05)
 elif i==9:
  x=.125+.170*float(smooth(t/.73));H('Left',[x,.579,.286],[.05,.94,.33],open_,turn=-.34);H('Right',[-x,.579,.286],[-.02,.92,.35],open_,turn=.34);head=(-.028,.156*si(tw*t),.018)
 elif i==10:
  H('Left',[.115,.480,.301],[-.32,.42,.70],book,turn=-.27);H('Right',[-.066+.068*t,.52+.016*si(tw*2.7*t),.293+.018*si(tw*t)],[.27,-.52,.72],pinch,turn=.23);head=(.226,.022+.082*t,-.055)
 else:
  H('Right',[-.164,.618+.020*si(pi*t),.298],[.14,.86,.27],(.0,.91,1.,1.,.9),turn=.37);head=(.105*si(tw*t),-.075,-.029)
 return w,head,hands
def build(src,bank):
 a=Asset(src);r=Rig(a);pack={};spec=[];names=r.joint_names;fingerprint=hashlib.sha256(json.dumps(names).encode()).hexdigest()
 for i,(name,title,seconds) in enumerate(zip(NAMES,TITLES,DUREES)):
  times=np.linspace(0,seconds,int(np.ceil(seconds*18))+1);qs=[];err=[];markers=[]
  for t in times:
   r.q=r.base.copy();r.cache.clear();w,head,hs=actor(i,t/seconds);r.nod(*(w*np.array(head)))
   for side,h in hs.items():err.append(r.arm(side,*h))
   qr=np.array([r.q[j].as_quat() for j in r.joint]);qs.append(qr);markers.append([r.pos(r.n('mixamorig:'+sd+'Hand')).copy() for sd in ('Right','Left')])
  qs=np.array(qs)
  for t in range(1,len(qs)):qs[t]*=np.where((qs[t]*qs[t-1]).sum(1)<0,-1.,1.)[:,None]
  markers=np.array(markers);span=np.max(np.linalg.norm(markers-markers[:1],axis=2),axis=0);assert np.max(span)>.095 and max(err)<2e-5,(name,span,max(err));assert np.allclose(qs[0],qs[-1],atol=2e-5) or np.max(np.abs(np.abs(np.sum(qs[0]*qs[-1],axis=1))-1))<2e-5
  pack[f'time{i}']=times.astype('<f4');pack[f'quats{i}']=qs.astype('<f4');spec.append({'nom':'Classe_'+name,'titre':title,'duree_s':float(seconds),'cles':len(times),'deplacement_max_poignet_m':span.tolist(),'erreur_ik_max_m':max(err),'evolution_doigts':float(np.max(np.abs(qs[:,32:]-qs[0:1,32:])))});print('GESTE_IK_OK',title,round(float(np.max(span)),3),round(max(err),8),flush=True)
 pack['position_bassin']=r.T[r.root].astype('<f4');pack['meta']=np.array(json.dumps({'profils':names,'empreinte':fingerprint,'clips':spec},ensure_ascii=False));np.savez_compressed(bank,**pack)
if __name__=='__main__':build(Path(sys.argv[1]),Path(sys.argv[2]))
