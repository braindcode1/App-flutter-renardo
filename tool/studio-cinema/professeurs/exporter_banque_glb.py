"""GLB d'animations seul, sans personnage, filet caché ni textures. Three.js peut appliquer ses pistes à un autre professeur."""
from pathlib import Path
import struct,json,copy,sys
from geometrie import Asset
def exporter(src,out):
 a=Asset(src);g=a.g;g['animations']=[q for q in g['animations'] if q['name'].startswith('Classe_')];assert len(g['animations'])==12
 keep={c['target']['node'] for q in g['animations'] for c in q['channels']};pa={c:i for i,n in enumerate(g['nodes']) for c in n.get('children',[])}
 for i in list(keep):
  while i in pa:i=pa[i];keep.add(i)
 ids=sorted(keep);mp={i:j for j,i in enumerate(ids)};old=g['nodes'];new=[]
 for i in ids:
  n={k:copy.deepcopy(v) for k,v in old[i].items() if k in ('name','translation','rotation','scale','matrix')};children=[mp[c] for c in old[i].get('children',[]) if c in mp]
  if children:n['children']=children
  new.append(n)
 for q in g['animations']:
  for c in q['channels']:c['target']['node']=mp[c['target']['node']]
 g['nodes']=new;g['scenes']=[{'name':'Banque sans maillage · L’École de Riko','nodes':[mp[i] for i in ids if i not in pa]}];g['scene']=0;g['meshes']=[];g['skins']=[];g['images']=[];a.compact()
 for k in ['meshes','skins','images','materials','textures','samplers','extensions','extensionsUsed','extensionsRequired','cameras']:g.pop(k,None)
 g['asset']={'version':'2.0','generator':'L’École de Riko • banque de chorégraphies de classe','extras':{'usage':'12 animations squelettiques, aucun maillage ; clips à appliquer aux noms de joints correspondants','source_historique':'52 articulations des GLB professeurs'}};g['buffers']=[{'byteLength':len(a.raw)}];j=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4);raw=a.raw;raw+=b'\0'*(-len(raw)%4);f=struct.pack('<III',0x46546c67,2,28+len(raw)+len(j))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(raw),0x004e4942)+raw;out.write_bytes(f);print('BANQUE_GLB_OK',len(g['animations']),len(g['nodes']),len(f))
if __name__=='__main__':exporter(*map(Path,sys.argv[1:]))
