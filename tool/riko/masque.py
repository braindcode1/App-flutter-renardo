# Le maillage de départ (tool/riko/origine.glb) a été retiré du dépôt : les personnages finis sont dans assets/3d/profs.
import bpy
from PIL import Image,ImageDraw
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath='tool/riko/origine.glb')
c=max((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices)); W=c.matrix_world; uv=c.data.uv_layers[0].data; N=1024; m=Image.new('L',(N,N)); d=ImageDraw.Draw(m); n=0
for f in c.data.polygons:
    p=W@f.center
    if f.material_index==0 and .33<p.z<.555 and p.y<-.03 and abs(p.x)<.17: d.polygon([(uv[l].uv.x*N,(1-uv[l].uv.y)*N) for l in f.loop_indices],fill=255,outline=255); n+=1
m.save('masque.png'); print('faces',n)
