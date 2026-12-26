"""Riko studio V18 — portable procedural skin materials and individual face sculpt.
Post-processes the V17 GLB, no new vertices. Original binary remains a prefix,
all animation tracks, rig, original skin weights, and morph names remain.
The studio Blender script adds SSS; the GLB only carries portable albedo,
roughness and micro-normal texture maps, not a fictional SSS extension.
"""
import ast,io,sys,os
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from sculpt_groom_integrated_cinema_v17_family import GLB,author,asset,normalize,rgb,lin

def stable(id):return sum((i+1)*ord(c) for i,c in enumerate(id))
def params(C,glasses):
    pilots={
      'lina':(-.045,.0038,.0030,.0015,.020,.020,.0008),
      'noe':(-.075,-.0045,.0010,.0025,.040,.015,.0002),
      'awa':(.016,.0008,.0040,.0010,.035,.045,.0010),
      'kenji':(-.055,-.0025,-.0005,.0005,.015,.005,-.0005),
    }
    # Deliberately independent of skin tone or origin; small individual
    # variation in silhouette, not demographic caricatures.
    if C['id'] in pilots:q=np.array(pilots[C['id']])
    else:
      r=np.random.default_rng(stable(C['id'])+118)
      q=np.array([r.uniform(-.060,.025),r.uniform(-.004,.003),r.uniform(-.001,.0035),r.uniform(.0004,.0024),r.uniform(-.025,.035),r.uniform(-.022,.035),r.uniform(-.001,.001)])
    if glasses:q[2]=min(q[2],.0004);q[3]=min(q[3],.0007)
    return q
def g2(x,z,cx,cz,rx,rz):return np.exp(-((x-cx)/rx)**2-((z-cz)/rz)**2)
def sculpt(p,kind,q):
    out=p.copy();x,y,z=p.T;sg=np.where(x<0,-1.,1.)
    jaw,chin,cheek,tip,nwidth,mwidth,eyes=q
    front=np.clip((-y-.09)/.09,0,1)
    if kind in ('Peau','Levres','Bouche'):
      out[:,0]+=x*jaw*g2(x,z,0,.758,.17,.066)*front
      out[:,2]+=chin*g2(x,z,0,.728,.068,.025)*front
      out[:,0]+=x*mwidth*g2(x,z,0,.761,.077,.034)*front
      if kind=='Peau':
        out[:,1]-=cheek*g2(x,z,sg*.102,.795,.057,.042)*front
        out[:,1]-=tip*g2(x,z,0,.818,.025,.023)*front
        out[:,0]+=x*nwidth*g2(x,z,0,.817,.032,.024)*front
    if kind in ('Peau','Oeil','Paupiere','Reflet'):
      E=np.ones(len(p)) if kind!='Peau' else g2(x,z,sg*.075,.868,.064,.057)*front
      out[:,0]+=sg*eyes*E
    return out
def warp(v,kind,q):return asset(sculpt(author(v),kind,q))
def nwarp(v,n,kind,q):
    eps=2e-5;J=np.stack([(warp(v+np.eye(3)[i]*eps,kind,q)-warp(v-np.eye(3)[i]*eps,kind,q))/(2*eps) for i in range(3)],axis=-1)
    return normalize(np.linalg.solve(J.transpose(0,2,1),n[:,:,None])[:,:,0])
def close_mouth(v,kind):
    """Make rest/smile/triste a physical closed 3D seam, not just lower Y.
    Preserve the local lip contour via a decreasing row influence. Fully
    open phoneme endpoints remain untouched.
    """
    q=v.copy()
    if kind=='Bouche' and len(v)==420:
      center=(v[:28]+v[112:140])/2
      # Collapse the dark interior to a true line, including depth.
      q[:140]=np.tile(center,(5,1))
    elif kind=='Levres' and len(v)==280:
      center=(v[:28]+v[140:168])/2
      influence=np.array([1.04,.78,.49,.21,.03])
      for half in (0,1):
       inner=v[140*half:140*half+28];delta=center-inner
       # preserve horizontal lip alignment and gently interlock in depth
       for row,f in enumerate(influence):
        idx=140*half+28*row;q[idx:idx+28]+=delta*f
    return q
def encode_png(a,pixels,name,linear=True,repeat=False):
    s=io.BytesIO();Image.fromarray(np.uint8(np.rint(np.clip(pixels,0,1)*255)),'RGB').save(s,'PNG',optimize=True)
    view=a.buf(np.frombuffer(s.getvalue(),dtype='u1'));a.g['images'].append({'name':name,'mimeType':'image/png','bufferView':view})
    a.g.setdefault('samplers',[]).append({'magFilter':9729,'minFilter':9987,'wrapS':10497 if repeat else 33071,'wrapT':10497 if repeat else 33071})
    a.g['textures'].append({'name':name,'source':len(a.g['images'])-1,'sampler':len(a.g['samplers'])-1})
    return len(a.g['textures'])-1
def skin_maps(a,C):
    # Spherical face atlas: center is forehead/nose front, left/right cheek
    # are angular offsets; sides and back remain nearly neutral. Images
    # multiply, rather than replace, the character's original skin color.
    N=512;v,u=np.mgrid[0:N,0:N]/(N-1)
    r=np.random.default_rng(stable(C['id'])+883);raw=r.normal(size=(N,N))
    coarse=gaussian_filter(raw,10,mode='wrap');mid=gaussian_filter(raw,2.4,mode='wrap');fine=gaussian_filter(raw,.8,mode='wrap')
    coarse/=max(np.std(coarse),1e-8);mid/=max(np.std(mid),1e-8);fine/=max(np.std(fine),1e-8)
    noise=.0040*coarse+.0025*mid+.0015*fine;noise=np.clip(noise,-.015,.015)
    cheek=g2(u,v,.395,.616,.059,.055)+g2(u,v,.605,.616,.059,.055)
    nose=g2(u,v,.5,.572,.045,.042);fore=g2(u,v,.5,.245,.11,.09)
    under=g2(u,v,.419,.526,.058,.027)+g2(u,v,.581,.526,.058,.027)
    tzone=np.clip(nose+.48*fore+g2(u,v,.5,.52,.034,.105)*.5,0,1)
    al=np.ones((N,N,3))*(.989+noise[:,:,None])
    al[:,:,0]*=1-.009*under
    al[:,:,1]*=1-.010*cheek-.012*nose-.006*under
    al[:,:,2]*=1-.016*cheek-.015*nose+.004*under
    # Avoid dark makeup and speckle. This is a soft, layered color
    # multiplier; texture variation stays within a few percent.
    rough=np.clip(.615-.075*tzone+.017*cheek+.010*mid,.49,.68)
    mr=np.stack([np.ones_like(rough),rough,np.zeros_like(rough)],axis=-1)
    # Fine, soft micro-normal tile. No craters/obvious drawn pores.
    S=256;rng=np.random.default_rng(stable(C['id'])+42);raw=rng.normal(size=(S,S))
    h=.65*gaussian_filter(raw,.75,mode='wrap')+.35*gaussian_filter(raw,2.3,mode='wrap')
    dy,dx=np.gradient(h);p95=max(np.percentile(np.hypot(dx,dy),95),1e-6)
    normal=normalize(np.stack([-dx*.075/p95,-dy*.075/p95,np.ones_like(h)],axis=-1))*.5+.5
    return (
      encode_png(a,al,'Peau albedo doux '+C['id']),
      encode_png(a,mr,'Peau roughness zones '+C['id']),
      encode_png(a,normal,'Peau micro-normal '+C['id'],repeat=True)
    )
def process(source,dest,C):
    a=GLB(source);g=a.g
    t=next(m for m in g['meshes'] if m['name']=='Tete')
    glasses=any(g['materials'][p['material']]['name']=='Lunettes' for p in t['primitives']) or any(m.get('name','').startswith('acc_yeux_') for m in g['meshes'])
    q=params(C,glasses)
    for m in g['meshes']:
     if m['name'] not in ('Tete','Paupieres','Bouche'):continue
     for pr in m['primitives']:
      mat=g['materials'][pr['material']];kind=mat['name']
      if kind not in ('Peau','Oeil','Paupiere','Reflet','Bouche','Levres'):continue
      attrs=pr['attributes'];pos=a.arr(attrs['POSITION']);nor0=a.arr(attrs['NORMAL']).astype(float)/127.
      new=warp(pos,kind,q)
      newnor=nwarp(pos,nor0,kind,q)
      if kind in ('Bouche','Levres'):new=close_mouth(new,kind)
      for ti,target in enumerate(pr.get('targets',[])):
       old=a.arr(target['POSITION']).astype(float);srcend=pos+old;end=warp(srcend,kind,q)
       if kind in ('Bouche','Levres') and ti>=4:end=close_mouth(end,kind)
       delta=end-new
       delta[np.linalg.norm(delta,axis=1)<1e-8]=0
       if kind not in ('Bouche','Levres'):delta[~np.any(old!=0,axis=1)]=0
       i=target['POSITION'];target['POSITION']=a.acc(delta,g['accessors'][i],position=True,sparse=True)
       if 'NORMAL' in target:
        i=target['NORMAL'];oldn=a.arr(i);n0=normalize(nor0+oldn);nn=nwarp(srcend,n0,kind,q)-newnor
        nn[np.linalg.norm(nn,axis=1)<1e-6]=0
        nn[~np.any(oldn!=0,axis=1)&~np.any(old!=0,axis=1)]=0
        target['NORMAL']=a.acc(nn,g['accessors'][i],sparse=True)
      i=attrs['POSITION'];attrs['POSITION']=a.acc(new,g['accessors'][i],position=True)
      i=attrs['NORMAL'];attrs['NORMAL']=a.acc(np.rint(np.clip(newnor,-1,1)*127),g['accessors'][i])
      if kind=='Peau':
       v=author(new);u=(np.arctan2(v[:,0],-(v[:,1]+.035))+np.pi)/(2*np.pi)
       vv=np.clip((1.13-v[:,2])/.55,0,1);uv=np.c_[u,vv]
       attrs['TEXCOORD_1']=a.acc(uv,{'componentType':5126,'type':'VEC2','count':len(uv)})
       al,mr,no=skin_maps(a,C)
       p=mat['pbrMetallicRoughness'];p['baseColorTexture']={'index':al,'texCoord':1};p['metallicRoughnessTexture']={'index':mr,'texCoord':1};p['roughnessFactor']=1.;p['metallicFactor']=0.
       mat['normalTexture']={'index':no,'texCoord':0,'scale':.20}
      elif kind=='Bouche' and len(pos)==420:
       co=a.arr(attrs['COLOR_0']);tone=lin(rgb(C['peau']))*np.array([.25,.12,.10])*255
       co[:140,:3]=np.rint(.68*co[:140,:3]+.32*tone).clip(0,255).astype('u1')
       i=attrs['COLOR_0'];attrs['COLOR_0']=a.acc(co,g['accessors'][i])
    a.save(dest)
    print(C['id'],'shape',np.round(q,4).tolist(),'bytes',Path(dest).stat().st_size,flush=True)
def main(src,input_dir,output_dir,ids):
    for n in ast.parse(Path(src).read_text()).body:
     if isinstance(n,ast.Assign) and any(isinstance(x,ast.Name) and x.id=='ENFANTS' for x in n.targets):
      ns={};exec(compile(ast.Module(body=[n],type_ignores=[]),str(src),'exec'),ns);children=ns['ENFANTS'];break
    for C in children:
     if ids and C['id'] not in ids:continue
     s=Path(input_dir)/(C['id']+'.glb')
     if s.exists():process(s,Path(output_dir)/s.name,C)
if __name__=='__main__':main(*sys.argv[1:4],sys.argv[4:])
