"""Poids articulaires pour le menton, la lèvre inférieure, la langue et la bouche du studio."""
import numpy as np
from geometrie import smooth

def ajouter(f):
 b=f.b
 for (group,mat),parts in b.parts.items():
  if group not in ('visage','interieur','langue'):continue
  for i,tup in enumerate(parts):
   p,ix,u,n,c,J,W,sh=tup;x,y,z=p.T;front=smooth((z-.125)/.18);center=np.exp(-(np.abs(x-f.cx)/.299)**4)
   if f.V>=8:front=smooth((z-.052)/.137)
   if group=='langue':w=.45+.18*smooth((.37-y)/.07)
   elif group=='interieur':
    if mat==f.m['tooth']:w=np.full(len(p),.025) # upper incisors follow the maxilla
    else:w=.24+.23*smooth((f.mx+.022-y)/.051)
   elif mat==f.m['head']:w=(.48*smooth((.409-y)/.135) if f.V>=8 else .40*smooth((.393-y)/.154))*front*center
   else:w=(.12+.30*smooth((f.mx+.010-y)/.039))*front
   J=np.zeros((len(p),4),'u1');J[:,0]=5;J[:,1]=31;W=np.zeros((len(p),4),'f4');W[:,0]=1.-w;W[:,1]=w;J[W<1e-8]=0;parts[i]=(p,ix,u,n,c,J,W,sh)
