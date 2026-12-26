"""Remplace seulement l'atlas d'iris et recompresse la scène autonome.
blender -b Riko_Cinema_Natif.blend -t 2 --python patch_iris_cinema.py -- Riko_Cinema_yeux_projection.png Riko_Cinema_Natif_Final.blend
"""
import bpy,sys
from pathlib import Path
src,dst=map(Path,sys.argv[sys.argv.index('--')+1:]);src=src.resolve();dst=dst.resolve()
old=[i for i in bpy.data.images if i.name.startswith('Riko_Cinema_yeux')]
assert len(old)==1
image=bpy.data.images.load(str(src),check_existing=False);image.pack()
replaced=0
for m in bpy.data.materials:
    if m.use_nodes:
        for node in m.node_tree.nodes:
            if node.type=='TEX_IMAGE' and node.image==old[0]:
                node.image=image;replaced+=1
assert replaced>=4
bpy.data.images.remove(old[0])
bpy.context.scene['Riko_Iris_Projection']='Atlas 3072 / projection barycentrique continue des deux iris sur les triangles'
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(dst),compress=True)
print('IRIS_PATCH_OK',replaced,'matières',dst,flush=True)
