"""Complète les aliases utilisés par les épisodes historiques Miamonde.
Les échantillons de mouvement ne sont jamais dupliqués : seules les descriptions
d'animations qui pointent sur les mêmes buffers viennent en supplément.
"""
import ast,copy,json,struct,sys
from pathlib import Path
ALIASES={'S_Tend':'Donne','S_Parle1':'Parle_Calme','S_Parle2':'Parle_Explique','S_Parle3':'Parle_Joyeux','S_Parle4':'Parle_Fort','Saluer':'Coucou','Hourra':'Crie_Hourra','Danser':'Danse_Pas','LeverLesBras':'Coucou_Deux_Mains','Applaudir':'Applaudit','DeuxPouces':'Pouce_Leve','PouceLeve':'Pouce_Leve','S_Ecoute':'Ecoute','S_Repos':'Repos','S_Marche':'Marche','S_Court':'Court','Coeur':'Amoureux','Non':'Non_Tete','Reflechir':'Reflechit','Surpris':'Surprise'}

# Le manifeste des origines est lu sans importer Blender ou NumPy.
from repo_config import repo_root,studio_output
root=repo_root()
try:
    tree=ast.parse(Path(__file__).with_name('miamonde_hd.py').read_text());CAST=next(ast.literal_eval(n.value) for n in tree.body if isinstance(n,ast.Assign) and any(isinstance(x,ast.Name) and x.id=='CAST' for x in n.targets));ORIGINES={row[0]:row[3] for row in CAST}
    CARTES=json.loads((root/'assets/data/cartes.json').read_text())
except (OSError,ValueError,StopIteration):ORIGINES={};CARTES={}
NOMMES={'fraisie':1,'carotine':2,'pisette':3,'citronella':4,'myrtillou':5,'aubergina':6,'cerisette':7,'pommeline':8,'poirella':9,'chataigna':10}

def compat(p):
    p=Path(p);b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);binchunk=bytearray(b[20+n:]);a=g.get('animations',[])
    if len(a)<163:return False
    pairs={x['name']:x for x in a if x['name'] not in ALIASES};missing=[x for x in ALIASES.values() if x not in pairs];assert not missing,(p,missing)
    for alias,original in ALIASES.items():
        x=copy.deepcopy(pairs[original]);x['name']=alias;pairs[alias]=x
    g['animations']=list(pairs.values())
    if p.stem in ORIGINES:
        source=ORIGINES[p.stem];carte=int(source) if source and source.isdigit() else NOMMES.get(source);src=CARTES.get(str(carte),{}).get('vege',{}) if carte else {}
        for node in g.get('nodes',[]):
            if node.get('name')!=p.stem or 'extras' not in node:continue
            e=node['extras'];e['sourceCartes']=[carte] if carte else [];e['sourceNom']=src.get('nom',e['nom']);
            if e['sourceNom']!=e['nom']:e['cartes']=[]
    # Les anciens exports HD de la même topologie avaient la commissure un peu
    # trop claire. Raffiner une seule fois les 294 sommets de l'anneau des lèvres,
    # contrôlés par les morphs; jamais de retouche des dents, de l'iris ou du corps.
    ae=g['asset'].setdefault('extras',{})
    if ae.get('lipTone')!='v2':
        vis=next(m for m in g['meshes'] if m.get('name')=='Visage');pr=vis['primitives'][0];ac=g['accessors'][pr['attributes']['COLOR_0']];bv=g['bufferViews'][ac['bufferView']]
        count=ac['count'];stride=bv.get('byteStride',4);start=bv.get('byteOffset',0)+ac.get('byteOffset',0)+8
        assert ac['componentType']==5121 and ac['type']=='VEC4' and stride==4 and count>294
        for i in range(count-294,count):
            changed=False
            for target in pr['targets']:
                x=g['accessors'][target['POSITION']];v=g['bufferViews'][x['bufferView']];off=8+v.get('byteOffset',0)+x.get('byteOffset',0)+i*v.get('byteStride',6)
                if any(struct.unpack_from('<3h',binchunk,off)):changed=True;break
            assert changed,(p,'anneau de lèvres non conforme')
            for k in range(3):binchunk[start+i*stride+k]=int(round(binchunk[start+i*stride+k]*.75))
        ae['lipTone']='v2'
    j=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4)
    tmp=p.with_suffix('.compat.tmp');tmp.write_bytes(struct.pack('<4sII',b'glTF',2,20+len(j)+len(binchunk))+struct.pack('<I4s',len(j),b'JSON')+j+binchunk);tmp.replace(p);return True

if __name__=='__main__':
    d=studio_output(sys.argv[1]);n=sum(compat(p) for p in d.glob('*.glb'));print(n,'modèles avec 183 clips dont 20 alias Miamonde')
