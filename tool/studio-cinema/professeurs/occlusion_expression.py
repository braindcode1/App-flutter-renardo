"""Contrôle d'occlusion palpable : la paupière enveloppe la cornée sur tout le trajet.
Une cavité labiale s'approfondit avec la diction, plutôt qu'une bouche peinte sur le museau."""
import numpy as np
from geometrie import smooth,normals

def corriger(f):
 for (gr,mt),parts in f.b.parts.items():
  for i,tup in enumerate(parts):
   P,F,U,N,C,J,W,D=tup
   if gr=='paupieres' and mt==f.m['fine'] and len(P)==12*75:
    key=next(k for k in D if k.startswith(('haut','bas')));side=1 if key.endswith('G') else -1
    x=P[:,0];t=(x-f.cx-side*f.ex)/f.sx;top,low=f.aperture(side,t);kk=np.repeat(np.linspace(0,1,12),75);d=D[key].copy();closed=P+d
    # Drawn from the actual corneal support. The morph interpolates linearly, so the endpoint
    # envelope is constrained at 18 intermediate apertures as well, not just at 100%.
    gap=.011 if key.startswith('haut') else -.017
    closed[:,1]-=gap*(1-t*t)*(1-kk);P=P.copy()
    for alpha in np.linspace(.075,1,18):
     Y=P[:,1]+alpha*(closed[:,1]-P[:,1]);in_eye=(Y<=top+.0018)&(Y>=low-.0018);soft=smooth((top+.022-Y)/.020)*smooth((Y-low+.022)/.020)
     need=f.eyez(side,x,Y)+.0065*(1-.38*kk)
     required=(need-(1-alpha)*P[:,2])/alpha
     closed[:,2]+=np.maximum(0,required-closed[:,2])*np.maximum(in_eye,soft)
    D[key]=closed-P;parts[i]=(P,F,U,N,C,J,W,D)
   elif gr=='paupieres' and mt==f.m['brow'] and len(P)>650:
    key=next((k for k in D if k.startswith('haut')),None)
    if not key:continue
    side=1 if key.endswith('G') else -1;x=P[:,0];t=np.clip((x-f.cx-side*f.ex)/f.sx,-1,1);d=D[key].copy();d[:,1]-=.011*(1-t*t);d[:,2]+=.004;D[key]=d
   elif gr=='visage' and mt==f.m['head']:
    P=P.copy();x,y,z=P.T;xn=(x-f.cx)/f.mw;line=f.mx-.003+.047*xn*xn+.004*xn;dy=y-line;front=smooth((z-.125)/.18);ext=np.exp(-np.power(np.minimum(np.abs(xn)/1.10,3),8))*front
    pocket=.028*ext*np.exp(-(dy/.025)**2);P[:,2]-=pocket
    for key,amount,height in [('ouvert',.090,.061),('rond',.076,.054),('etire',.039,.044),('sourire',.027,.039),('moue',.022,.035),('triste',.015,.034)]:
     if key in D:D[key][:,2]-=amount*ext*np.exp(-((dy+.005)/height)**4)
    parts[i]=(P,F,U,normals(P,F),C,J,W,D)
   elif gr=='interieur' and mt!=f.m['tooth']:
    P=P.copy();P[:,2]+=.004;C=np.asarray(C).copy();C*=np.array([.78,.65,.66])
    for key in ['ouvert','rond','etire','sourire','triste','moue']:
     if key in D:D[key][:,2]+=.006
    parts[i]=(P,F,U,N,C,J,W,D)
