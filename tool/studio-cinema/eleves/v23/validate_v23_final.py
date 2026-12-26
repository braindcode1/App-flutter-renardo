"""Final V23 proof against stable V22: original groom arrays/morphs preserved,
only original brow triangles replaced; new actual brow primitive and POT
portable skin textures checked on all pupils."""
import sys,struct
from pathlib import Path
import numpy as np
from sculpt_groom_integrated_cinema_v17_family import GLB
for f in sorted(Path(sys.argv[2]).glob('*.glb')):
 a=GLB(Path(sys.argv[1])/f.name);b=GLB(f);mesh=lambda x:next(m for m in x.g['meshes'] if m['name']=='Tete');am,bm=mesh(a),mesh(b);assert len(bm['primitives'])==len(am['primitives'])+1
 hair=lambda x,m:next(p for p in m['primitives'] if x.g['materials'][p['material']]['name']=='Cheveux');p,q=hair(a,am),hair(b,bm)
 for k,i in p['attributes'].items():assert np.array_equal(a.arr(i),b.arr(q['attributes'][k])),(f.name,k)
 for X,Y in zip(p['targets'],q['targets']):
  for k,i in X.items():assert np.array_equal(a.arr(i),b.arr(Y[k])),(f.name,k)
 old=a.arr(p['indices']).reshape(-1,3);new=b.arr(q['indices']).reshape(-1,3);support=np.any(a.arr(p['targets'][0]['POSITION'])!=0,axis=1)|np.any(a.arr(p['targets'][1]['POSITION'])!=0,axis=1)
 assert np.array_equal(new,old[~np.all(support[old],axis=1)])
 z=bm['primitives'][-1];assert b.g['materials'][z['material']]['name']=='Sourcils detail V23';n=b.g['accessors'][z['attributes']['POSITION']]['count'];assert n==4766 and all(b.g['accessors'][i]['count']==n for i in z['attributes'].values())
 assert b.arr(z['indices']).max()<n
 w=b.arr(z['attributes']['WEIGHTS_0']);j=b.arr(z['attributes']['JOINTS_0']);head=next(i for i,k in enumerate(b.g['skins'][0]['joints']) if b.g['nodes'][k]['name']=='mixamorig:Head');assert np.all(w[:,0]==255)&np.all(j[:,0]==head)&np.all(w[:,1:]==0)
 assert len(z['targets'])==6
 for k,t in enumerate(z['targets']):
  d=b.arr(t['POSITION']);assert len(d)==n and (np.any(d!=0) if k<2 else not np.any(d!=0))
 skin=next(p for p in bm['primitives'] if b.g['materials'][p['material']]['name']=='Peau');mat=b.g['materials'][skin['material']];pbr=mat['pbrMetallicRoughness'];refs=[pbr['baseColorTexture'],pbr['metallicRoughnessTexture'],mat['normalTexture']];assert [x.get('texCoord',0) for x in refs]==[1,1,0]
 for ref in refs:
  image=b.g['images'][b.g['textures'][ref['index']]['source']];view=b.g['bufferViews'][image['bufferView']];off=view.get('byteOffset',0);png=bytes(b.bin[off:off+24]);assert png[:8]==b'\x89PNG\r\n\x1a\n';width,height=struct.unpack('>II',png[16:24]);assert width==height==512
 print(f.name,'original groom arrays exact; old brow vertices',int(support.sum()),'new brow vertices',n,'POT skin textures 3x512',flush=True)
