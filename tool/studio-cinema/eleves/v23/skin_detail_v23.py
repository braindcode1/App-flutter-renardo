"""Portable layered skin detail V23. Subtle real PBR roughness and micro-normal
variation, coherent warm color zones, optional freckles only where original
character specifies them. No photo textures, no skin demographic alteration,
no geometry or animation changes. SSS remains offline Blender only.
"""
import ast,sys
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from sculpt_groom_integrated_cinema_v17_family import GLB,normalize,rgb,lin
from skin_material_v18 import g2,encode_png,stable

def texture(a,C):
 N=512;v,u=np.mgrid[0:N,0:N]/(N-1);rng=np.random.default_rng(stable(C['id'])+2331)
 raw=rng.normal(size=(N,N));lo=gaussian_filter(raw,22,mode='wrap');mid=gaussian_filter(raw,5.0,mode='wrap');fine=gaussian_filter(raw,1.3,mode='wrap')
 norm=lambda x:x/max(np.std(x),1e-8)
 lo,mid,fine=map(norm,(lo,mid,fine));noise=np.clip(.0043*lo+.0028*mid+.0014*fine,-.014,.014)
 # The spherical front atlas maps upper cheeks, nose, chin and forehead
 # to actual skin. Red/pink is a very light spectral multiplier, not makeup.
 cheek=g2(u,v,.385,.615,.068,.060)+g2(u,v,.615,.615,.068,.060);nose=g2(u,v,.50,.578,.045,.039);under=g2(u,v,.42,.528,.060,.025)+g2(u,v,.58,.528,.060,.025);ear=g2(u,v,.235,.51,.035,.075)+g2(u,v,.765,.51,.035,.075);chin=g2(u,v,.50,.725,.052,.033)
 al=np.ones((N,N,3))*(.991+noise[:,:,None]);al[:,:,0]*=1-.004*under;al[:,:,1]*=1-.015*cheek-.018*nose-.006*under-.013*ear-.005*chin;al[:,:,2]*=1-.021*cheek-.022*nose+.004*under-.018*ear-.009*chin
 if C.get('rousseur'):
  # Original characters with freckles get low-contrast, tiny uneven
  # spots in upper cheeks and near nasal bridge. Existing modeled freckles
  # are retained. Spots are diffuse pigment, never dark black holes.
  freckles=np.zeros((N,N))
  for i in range(34):
   side=(-1 if i%2 else 1);cx=.5+side*rng.uniform(.018,.135);cy=.574+rng.uniform(-.025,.035)+.12*abs(cx-.5);rx=rng.uniform(.0013,.00265);ry=rx*rng.uniform(.65,1.25);freckles+=rng.uniform(.045,.115)*g2(u,v,cx,cy,rx,ry)
  f=np.clip(freckles,0,.13);al*=1-f[:,:,None]*np.array([.75,1,1.08])
 # Slightly smoother sebaceous T-zone, satin around nose/forehead, diffuse
 # cheek and jaw. Roughness, not a painted bright highlight.
 forehead=g2(u,v,.5,.28,.105,.085);bridge=g2(u,v,.5,.51,.032,.115);tzone=np.clip(nose+.48*forehead+.42*bridge,0,1)
 rough=np.clip(.625-.095*tzone+.022*cheek+.012*mid+.005*fine,.48,.70);mr=np.stack([np.ones_like(rough),rough,np.zeros_like(rough)],axis=-1)
 # Repeating micro-normal: gentle shallow pore troughs with nonuniform
 # distribution and very low amplitude. No albedo pore speckle/craters.
 S=512;rng=np.random.default_rng(stable(C['id'])+311);raw=rng.normal(size=(S,S));height=.48*gaussian_filter(raw,.75,mode='wrap')+.34*gaussian_filter(raw,2.2,mode='wrap');dots=np.zeros((S,S));idx=rng.integers(0,S,size=(3600,2));np.add.at(dots,(idx[:,0],idx[:,1]),rng.uniform(.15,1,size=len(idx)));dots=gaussian_filter(dots,.62,mode='wrap');height-=.45*dots/max(np.std(dots),1e-8)*.16
 dy,dx=np.gradient(height);p95=max(np.percentile(np.hypot(dx,dy),95),1e-6);normal=normalize(np.stack([-dx*.092/p95,-dy*.092/p95,np.ones_like(height)],axis=-1))*.5+.5
 return (encode_png(a,al,'Peau pigment coherent V23 '+C['id']),encode_png(a,mr,'Peau roughness zones V23 '+C['id']),encode_png(a,normal,'Peau micro relief V23 '+C['id'],repeat=True))
def process(inp,out,C):
 a=GLB(inp);g=a.g;t=next(m for m in g['meshes'] if m['name']=='Tete');p=next(p for p in t['primitives'] if g['materials'][p['material']]['name']=='Peau');mat=g['materials'][p['material']];al,mr,no=texture(a,C);pbr=mat['pbrMetallicRoughness'];pbr['baseColorTexture']={'index':al,'texCoord':1};pbr['metallicRoughnessTexture']={'index':mr,'texCoord':1};pbr['roughnessFactor']=1.;mat['normalTexture']={'index':no,'texCoord':0,'scale':.28}
 # Soft natural vermilion color concentrated in the convex inner bands;
 # boundary to skin unchanged. Source winding/expressions and normals stay.
 m=next(m for m in g['meshes'] if m['name']=='Bouche');pr=next(p for p in m['primitives'] if g['materials'][p['material']]['name']=='Levres');attrs=pr['attributes'];i=attrs['COLOR_0'];co=a.arr(i);row=(np.arange(len(co))%140)//28;t=(np.arange(len(co))%28)/27.;gate=np.sin(np.pi*t)**.65*np.array([.20,.26,.23,.09,0])[row];base=lin(rgb(C['peau']));tone=base*np.array([.91,.47,.45]);tone2=base*np.array([.99,.56,.52]);pigment=np.where((np.arange(len(co))<140)[:,None],tone,tone2);co[:,:3]=np.rint((co[:,:3].astype(float)/255*(1-gate[:,None])+pigment*gate[:,None]).clip(0,1)*255).astype('u1');attrs['COLOR_0']=a.acc(co,g['accessors'][i]);g['materials'][pr['material']]['pbrMetallicRoughness']['roughnessFactor']=.50
 a.save(out);print(C['id'],Path(out).stat().st_size,flush=True)
if __name__=='__main__':
 src,inp,out=sys.argv[1:4];ids=sys.argv[4:]
 for n in ast.parse(Path(src).read_text()).body:
  if isinstance(n,ast.Assign) and any(isinstance(x,ast.Name) and x.id=='ENFANTS' for x in n.targets):
   ns={};exec(compile(ast.Module(body=[n],type_ignores=[]),str(src),'exec'),ns);children=ns['ENFANTS'];break
 for C in children:
  if not ids or C['id'] in ids:
   s=Path(inp)/(C['id']+'.glb')
   if s.exists():process(s,Path(out)/s.name,C)
