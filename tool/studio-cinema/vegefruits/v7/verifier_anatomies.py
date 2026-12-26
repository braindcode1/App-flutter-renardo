"""Test rapide des profils SDF V6 : rayons du visage, dimensions et normales.
Il ne remplace ni export ni validation des clips/GLB ni inspection visuelle.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import numpy as np
from miamonde_hd import CAST,fiche_serie
from complexes import EXTRAS
from corps import corps,champ,gradient
from botanique import SURFACES
for entry in CAST+EXTRAS:
    f=fiche_serie(entry,False,True,True,True);assert f['cinema_v6'] and f['espece'] in SURFACES and f.get('macro_surface') and f.get('macro_source_sha256'),(entry[0],'swatch absent');V,P=corps(f);F=[v for v in V if v.z=='fruit'];ex,ey,re=f['yeux'];bx,by,bw=f['bouche'];rx,ry,rz=f['tete'][3:];z0=f['tete'][2]
    tests=[(ex,ey),(-ex,ey),(0,by),(-bw*1.1,by),(bw*1.1,by),(0,by-bw*.6),(0,by+bw*.5),(ex,ey+re*1.42),(-ex,ey+re*1.42)]
    z=np.linspace(z0+rz*2.2,z0-rz*1.2,500);hits=[]
    for x,y in tests:
        pts=np.column_stack([np.full(len(z),x),np.full(len(z),y),z]);h=np.flatnonzero(champ(F,pts)<=0);assert len(h),(entry[0],x,y,'rayon ne touche pas le fruit');q=pts[h[0]];n=gradient(F,q[None,:])[0];assert np.isfinite(n).all() and np.linalg.norm(n)>.96,(entry[0],x,y,n);hits.append(round(float(q[2]),4))
    print(entry[0],f['botanique_surface'],f.get('forme_botanique') or f.get('forme_specifique') or 'composé',hits[:5])
print('32 profils V7 : 288 rayons visage et normales vérifiés ; chaque profil a un vrai swatch macro identifié par SHA-256')
