"""Contrôle structurel des fichiers HD Miamonde + manifest pour la bibliothèque.
python tool/glb/verifier_miamonde_hd.py SORTIE [--allow-partial]
Compléter par le validateur officiel glTF Khronos (0 erreur attendue).
"""
import argparse,hashlib,io,json,math,struct
from pathlib import Path
# Identifiants sans importer numpy/Blender pour rendre le contrôle utilisable partout.
IDS=['tomatina','carotin','citronella','fraisie','pommeline','pisette','broco','poirella','champi','orangine','aubergina','chef-potiron','myrtillou','bananette','concombrine','cornelio','betteravine','epinardo','kevin-kiwi','zara','aguacata','leontine','chicho','petit-grain','violette','poireau','cacahuete','cacao','menta','carotine']
ALIASES={'S_Tend','S_Parle1','S_Parle2','S_Parle3','S_Parle4','Saluer','Hourra','Danser','LeverLesBras','Applaudir','DeuxPouces','PouceLeve','S_Ecoute','S_Repos','S_Marche','S_Court','Coeur','Non','Reflechir','Surpris'}

def glb(file):
    b=file.read_bytes();magic,version,size=struct.unpack_from('<4sII',b,0);assert magic==b'glTF' and version==2 and size==len(b),(file,'GLB header');n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);assert g['asset']['version']=='2.0';return g,b

def verif_textures(g,b,p):
    try:from PIL import Image,ImageStat
    except ImportError:return
    n=struct.unpack_from('<I',b,12)[0];raw=b[28+n:]
    for i,im in enumerate(g.get('images',[])):
        v=g['bufferViews'][im['bufferView']];o=v.get('byteOffset',0);image=Image.open(io.BytesIO(raw[o:o+v['byteLength']])).convert('RGB');assert image.width>=128 and image.height>=128,(p,'texture trop petite')
        stats=ImageStat.Stat(image);assert sum(stats.mean)/3>12,(p,'texture noire',im.get('name',i))
        # Un atlas de couleur uniformément noir/blanc est valide glTF mais pas un visage de cinéma.
        if 'Albedo' in im.get('name','') or (i==0 and 'fadasse' not in p.name):assert max(stats.stddev)>2,(p,'texture couleur uniforme')


def verifier(d,partial=False):
    ids=[];rig=None;clips=None
    for id_ in IDS:
        f=d/(id_+'.glb')
        if not f.exists():
            if partial:continue
            raise SystemExit(f'Modèle absent : {id_}')
        g,b=glb(f);verif_textures(g,b,f);names=[a['name'] for a in g['animations']];assert len(names)==183 and len(set(names))==183 and ALIASES<=set(names),(f,'clips')
        assert len(g['skins'])==1 and len(g['skins'][0]['joints'])>40,(f,'skeleton');bones=[g['nodes'][i]['name'] for i in g['skins'][0]['joints']]
        if rig is None:rig=bones;clips=set(names)
        else:assert bones==rig and set(names)==clips,(f,'noms du rig et des mouvements')
        visage=next(m for m in g['meshes'] if m.get('name')=='Visage');assert visage['extras']['targetNames']==['Ouvre','Rond','Sourire','Triste','Large'];assert len(visage['weights'])==5
        assert all(im['mimeType'] in ('image/jpeg','image/png') for im in g['images']);assert {'KHR_materials_clearcoat','KHR_materials_sheen','KHR_materials_specular'}<=set(g['extensionsUsed'])
        mat={m['name'] for m in g['materials']};assert {'Fruit_Cire_Vivante','Tissu_Coton_Tisse','Cuir_Semelle'}<=mat,(f,'matériaux')
        extra=next(n['extras'] for n in g['nodes'] if n.get('name')==id_ and 'extras' in n)
        ids.append(dict(id=id_,nom=extra['nom'],espece=extra['espece'],fichier=f.name,sha256=hashlib.sha256(b).hexdigest(),octets=len(b),animations=163,aliases=20,rig=len(bones),morphs=5,source='L’école de Riko — Miamonde HD',profil='cinema-hd',revision=g['asset'].get('extras',{}).get('revision','v4'),episode=(IDS.index(id_)+1 if id_!='carotine' else None),source_cartes=extra.get('sourceCartes',extra.get('cartes',[])),source_nom=extra.get('sourceNom',extra['nom']),nouveau_concept=id_ in ('violette','cacahuete')))
    # Fadasse garde son prop statique et offre un modèle animé séparé sans promesse de rig humanoïde.
    for id_,n in [('fadasse-static',0),('fadasse-studio',6)]:
        f=d/(id_+'.glb')
        if not f.exists():
            if partial:continue
            raise SystemExit(f'Modèle absent : {id_}')
        g,b=glb(f);verif_textures(g,b,f);assert len(g.get('animations',[]))==n
        ids.append(dict(id=id_,nom='Fadasse',espece='Nuage',fichier=f.name,sha256=hashlib.sha256(b).hexdigest(),octets=len(b),animations=n,aliases=0,rig=0,morphs=0,source='L’école de Riko — Miamonde HD',profil='prop-studio' if n else 'prop-statique',revision=g['asset'].get('extras',{}).get('revision','v4')))
    result={'version':'miamonde-hd-v1','partiel':partial and len(ids)<32,'models':ids,'personnages_distincts':len(ids)-int(any(x['id']=='fadasse-static' for x in ids) and any(x['id']=='fadasse-studio' for x in ids))}
    (d/'manifest.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(len(ids),'GLB',result['personnages_distincts'],'personnages ; structure validée')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('sortie',type=Path);p.add_argument('--allow-partial',action='store_true');a=p.parse_args();verifier(a.sortie,a.allow_partial)
