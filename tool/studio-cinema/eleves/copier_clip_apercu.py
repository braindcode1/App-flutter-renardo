"""Private render-only GLB copy with one clip or no animation (rest pose).
It keeps every mesh, material, morph, skin, node and byte of the original
buffer unchanged, only removes other animation descriptions to limit the
importer's RAM. NEVER distribute this as the 150-clip deliverable.
"""
import argparse,copy
from pathlib import Path
from mains_studio import read_glb,write_glb
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('sortie',type=Path);p.add_argument('clip');a=p.parse_args()
    if a.source.resolve()==a.sortie.resolve():raise ValueError('Copie distincte obligatoire')
    g,b=read_glb(a.source);original=copy.deepcopy(g);data=bytes(b)
    g['animations']=[x for x in g['animations'] if x['name']==a.clip]
    if a.clip!='REST' and len(g['animations'])!=1:raise ValueError('Clip absent ou ambigu')
    if a.clip=='REST':g.pop('animations',None)
    g.setdefault('asset',{}).setdefault('extras',{})['previewOnly']=a.clip
    for k in ('meshes','skins','materials','nodes','scenes','accessors','bufferViews'):assert g[k]==original[k]
    assert bytes(b)==data
    a.sortie.parent.mkdir(exist_ok=True,parents=True);write_glb(a.sortie,g,b)
