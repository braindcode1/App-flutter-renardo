"""Détails propres aux enseignants hors quatuor : incisives du castor, lamelles du champignon, couronne de myrtille et inflexions d'espèce."""
from surfaces_hd import *
def pre(f):
 orig=f.offset
 leading={'loup':.034,'blaireau':.027,'faon':.026,'herisson':.035,'marmotte':.011,'ecureuil':.007,'raton':.014,'castor':.013,'chat':-.012,'mouton':.009}.get(f.id,0)
 if leading:
  def fn(x,y):
   x0=x-f.cx;return orig(x,y)+leading*G(x0/.126)*G((y-.394)/.106)
  f.offset=fn

def beaver(f):
 for sd in (-1,1):
  # Two gently bevelled incisors, part of the dental arcade. Their motion uses the same eight oral channels as the historical rig.
  def sp(x,p):return np.sign(x)*np.abs(x)**p
  def geo_(shape=None):
   q={'ouvert':.003,'rond':.003,'etire':.002,'sourire':.006,'triste':-.002,'moue':.003,'joues':.002,'apparaitre':.0005}.get(shape,0);base=f.mx-.014+q;x=f.cx+sd*.0162
   def k(a,b,c):
    xx=x+.0150*sp(a,.56)*(1+.075*b);yy=base+.022*sp(b,.47);zz=f.surf(xx,yy)+.0058+.0063*sp(c,.61);return np.stack([xx,yy,zz],-1)
   return sphere(k,21,30)
  geo=geo_();m={k:geo_(k)[0]-geo[0] for k in ['ouvert','rond','etire','sourire','triste','moue','joues','apparaitre']};f.b.add('interieur',f.m['tooth'],geo,np.ones((len(geo[0]),3)),morph=m)
def gills(f):
 top=f.cy+f.ry;yo=top-.067
 for j in range(52):
  t=np.linspace(0,1,14);a=2*pi*j/52;rad=.58+.41*t;xx=f.cx+.496*rad*np.sin(a+.017*np.sin(t*pi));zz=.010+.393*rad*np.cos(a+.017*np.sin(t*pi));yy=yo-.041*np.sqrt(np.maximum(.001,1-rad*rad))-.0021;rr=.0010+.0024*np.sin(t*pi)**.57;f.b.add('Accessoires-HD',f.m['seed'],tube(np.stack([xx,yy,zz],-1),rr,rr*.6,5),rgb('c5a587'))
def crown_berry(f):
 p=np.array([f.cx,f.cy+f.ry-.004,.01]);f.b.add('Accessoires-HD',f.m['seed'],bulb(p,[.043,.012,.043],15,30),rgb('535d85'))
 for i in range(6):
  t=np.linspace(0,1,12);th=i*2*pi/6+.22;rr=.015+.051*t;P=p+np.stack([rr*np.cos(th),.013+.018*np.sin(t*pi)-.020*t,rr*np.sin(th)],1);r=.002+.008*np.sin(t*pi)**.6;f.b.add('Accessoires-HD',f.m['leaf'],tube(P,r,r*.49,7),rgb('606b8f'))
