"""Diagnostic du vrai pixel Cycles sur la scène éditable. Arguments : largeur hauteur fichier.json X,Y ..."""
import bpy,sys,json,numpy as np
from pathlib import Path
from mathutils import Vector
w,h,output,*points=sys.argv[sys.argv.index('--')+1:];w,h=int(w),int(h);sc=bpy.context.scene;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.resolution_percentage=100;cam=sc.camera;corners=cam.data.view_frame(scene=sc);minx,maxx=min(v.x for v in corners),max(v.x for v in corners);miny,maxy=min(v.y for v in corners),max(v.y for v in corners);zz=corners[0].z;dg=bpy.context.evaluated_depsgraph_get();out=[]
def cv(p):
 wx,wy,wz=p[0]/100,p[2]/100,-p[1]/100;return [float((wx-.00746)/.6+.0105),float((wy-.6)/.6),float(wz/.6)]
for pp in points:
 x,y=map(int,pp.split(','));v=Vector((minx+(x+.5)/w*(maxx-minx),maxy-(y+.5)/h*(maxy-miny),zz));dire=cam.matrix_world.to_quaternion()@v.normalized();hit,loc,no,ip,obj,M=sc.ray_cast(dg,cam.matrix_world.translation,dire);q={'pixel':[x,y],'objet':obj.name if hit else None}
 if hit:
  orig=obj.original;e=orig.evaluated_get(dg);me=e.data;poly=me.polygons[ip];ix=list(poly.vertices);pm=M.inverted()@loc;tri=np.array([me.vertices[k].co[:] for k in ix]);B=np.array([tri[1]-tri[0],tri[2]-tri[0]]).T;t=np.linalg.lstsq(B,np.array(pm[:])-tri[0],rcond=None)[0];b=np.array([1-t.sum(),t[0],t[1]]);bind=b@np.array([orig.data.vertices[k].co[:] for k in ix]);name=me.materials[poly.material_index].name;q.update(materiau=name,face=int(ip),bind=cv(bind),normale_monde=list(no),cosine_de_face=float(no.dot(-dire)),verts=ix)
  if len(me.uv_layers):
   uv=b@np.array([me.uv_layers[0].data[ix].uv[:] for ix in poly.loop_indices]);q['uv0_blender']=list(uv)
 out.append(q)
open(output,'w').write(json.dumps(out,ensure_ascii=False,indent=2));print('RAYONS',len(out),flush=True)
