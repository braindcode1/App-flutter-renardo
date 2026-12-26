import bpy, numpy as np,sys
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
SRC,OUT=map(Path,args[:2]);SRC=SRC.resolve();OUT=OUT.resolve()
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(SRC))
o=bpy.data.objects['char1'];m=o.data;m.calc_loop_triangles()
V=np.array([v.co[:] for v in m.vertices]);T=np.array([t.vertices[:] for t in m.loop_triangles]);L=np.array([t.loops[:] for t in m.loop_triangles]);UV=np.array([u.uv[:] for u in m.uv_layers.active.data]);I=bpy.data.images['Image_0'];p=np.empty(len(I.pixels),np.float32);I.pixels.foreach_get(p);p=p.reshape(1536,1536,4)
bvh=BVHTree.FromPolygons(V,[tuple(t) for t in T],all_triangles=True)
W,H=600,240;xs=np.linspace(-.27,.25,W);zs=np.linspace(1.05,.81,H)
out=np.zeros((H,W,3),np.uint8);uvs=np.full((H,W,2),-1.,np.float32);positions=np.zeros((H,W,3),np.float32);hits=np.full((H,W),-1,np.int32)
for iy,z in enumerate(zs):
 for ix,x in enumerate(xs):
  hit,n,j,d=bvh.ray_cast(Vector((x*100,-50,z*100)),Vector((0,1,0)),100)
  if hit is None:continue
  A,B,C=V[T[j]];a=B-A;b=C-A;c=np.array(hit)-A
  dot=np.dot;den=dot(a,a)*dot(b,b)-dot(a,b)**2
  if den==0:continue
  l=(dot(b,b)*dot(c,a)-dot(a,b)*dot(c,b))/den;q=(dot(a,a)*dot(c,b)-dot(a,b)*dot(c,a))/den
  uv=np.array([1-l-q,l,q])@UV[L[j]]
  out[iy,ix]=np.round(np.clip(p[int(uv[1]*1535),int(uv[0]*1535),:3],0,1)*255)
  uvs[iy,ix]=[uv[0],1-uv[1]];positions[iy,ix]=np.array(hit)*.01;hits[iy,ix]=j
iv=V[T];iu=UV[L].copy();iu[:,:,1]=1-iu[:,:,1]
np.savez_compressed(OUT,p3=iv*.01,uv=iu,ray_uv=uvs,ray_pos=positions,ray_ids=hits,xs=xs,zs=zs,color=out)
with open(OUT.with_name('eyes_probe.ppm'),'wb') as f:f.write(f'P6\n{W} {H}\n255\n'.encode()+out.tobytes())
