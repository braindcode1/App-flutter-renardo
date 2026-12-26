"""Small structural tests; actual archive index separately executed."""
import unittest,struct,json,tempfile,zipfile
from pathlib import Path
import catalogue_mouvements as c

def simple_glb(duration=1.5,name='Regard_Camera'):
    b=struct.pack('<2f',0,duration)
    g={'asset':{'version':'2.0'},'buffers':[{'byteLength':len(b)}],
       'bufferViews':[{'buffer':0,'byteLength':len(b)}],
       'accessors':[{'bufferView':0,'componentType':5126,'count':2,'type':'SCALAR','min':[0],'max':[duration]}],
       'nodes':[{'name':'Head'}],'meshes':[{'primitives':[]}],
       'skins':[{'joints':[0]}],
       'animations':[{'name':name,'samplers':[{'input':0,'output':0}],'channels':[{'sampler':0,'target':{'node':0,'path':'rotation'}}]}]}
    j=json.dumps(g).encode();j+=b' '*(-len(j)%4)
    return struct.pack('<5I',0x46546C67,2,len(j)+len(b)+28,len(j),0x4E4F534A)+j+struct.pack('<2I',len(b),0x004E4942)+b
class Catalogue(unittest.TestCase):
    def test_duration(self):
        r=c.inspect(simple_glb());self.assertEqual(r['clips'][0]['secondes'],1.5);self.assertEqual(r['clips'][0]['pistes'],{'rotation':1})
    def test_non_croissant(self):
        with self.assertRaises(ValueError):c.inspect(simple_glb(0))
    def test_archives_priorite(self):
        with tempfile.TemporaryDirectory() as d:
            a=Path(d)/'v1.zip';b=Path(d)/'v2.zip'
            for p,n in ((a,1.5),(b,2.0)):
                with zipfile.ZipFile(p,'w') as z:z.writestr('GLB/a.glb',simple_glb(n))
            with self.assertRaises(ValueError):c.catalogue([f'variante:{a}',f'variante:{b}'])
            r=c.catalogue([f'variante:{a}',f'variante:{b}'],True)
            self.assertEqual(r['total_modeles'],1);self.assertEqual(r['modeles'][0]['clips'][0]['secondes'],2);self.assertEqual(r['modeles'][0]['remplace'][0]['source'],'v1.zip')
if __name__=='__main__':unittest.main()
