"""Pack mobile des professeurs, à partir des GLB historiques et des atlas studio.

Les modèles source assets/3d/profs/*.bin restent intégralement disponibles pour
scripts/vidéos. Seul assets/3d/profs-mobile est embarqué dans Flutter, avec la
banque originale gestes.bin. Tous les octets, même le JSON et les alignements,
du GLB local choisi sont reconstruits sans perte.

python tool/riko/partager_profs.py assets/3d/profs assets/3d/profs-mobile --textures /tmp/atlas
Le dossier --textures contient les GLB complets produits par
tool/glb/textures_profs.py --preview. Riko vient toujours du modèle officiel.
"""
import argparse, collections, hashlib, json, struct, zlib
from pathlib import Path

H=lambda x: hashlib.sha256(x).hexdigest()
def enveloppe(raw):
    return struct.pack('<4sI',b'RPFZ',len(raw))+zlib.compress(raw,9)
def desempaqueter(raw):
    magic,n=struct.unpack_from('<4sI',raw)
    assert magic==b'RPFZ'
    data=zlib.decompress(raw[8:]);assert len(data)==n
    return data
def infos(data):
    n=struct.unpack_from('<I',data,12)[0]
    return n,json.loads(data[20:20+n])
def reconstruire(packet,commun):
    p=desempaqueter(packet);magic,n,nb=struct.unpack_from('<4sII',p)
    assert magic==b'RPF1';base=12+12*nb;local=p[base:];out=bytearray(n);end=0
    for i in range(nb):
        dest,l,src=struct.unpack_from('<III',p,12+i*12);assert dest==end
        shared=bool(src&0x80000000);offset=src&0x7fffffff
        bloc=commun if shared else local
        assert offset+l<=len(bloc) and dest+l<=n
        out[dest:dest+l]=bloc[offset:offset+l];end+=l
    assert end==n
    return bytes(out)
def comparer_source(original,modifie,gestes):
    na,a=infos(original);nb,b=infos(modifie)
    for k in ('meshes','skins','animations','nodes'):
        assert a[k]==b[k],f'{k} modifié'
    assert len(a['bufferViews'])==len(b['bufferViews'])
    images={i['bufferView'] for i in a['images'] if i['name'] in ('Image_0','Image_1')}
    for i,(v,w) in enumerate(zip(a['bufferViews'],b['bufferViews'])):
        if i in images:continue
        p=v.get('byteOffset',0);q=w.get('byteOffset',0);l=v['byteLength']
        assert l==w['byteLength']
        aa=original[28+na:]+gestes;bb=modifie[28+nb:]+gestes
        assert aa[p:p+l]==bb[q:q+l],f'vue {i} modifiée'
def paquet(source,sortie,textures=None):
    if source.resolve()==sortie.resolve():raise ValueError('Dossiers différents requis')
    sortie.mkdir(parents=True,exist_ok=True)
    gestes=(source/'gestes.bin').read_bytes()
    modeles={};vues=collections.defaultdict(list);manifeste={}
    for f in sorted(source.glob('*.bin')):
        if f.stem=='gestes' or f.stem.startswith('texture-'):continue
        original=f.read_bytes();data=original
        alt=textures/(f.stem+'.glb') if textures else None
        if alt and f.stem!='riko':
            data=alt.read_bytes()
            assert data.endswith(gestes),f'gestes invalides {f.stem}'
            data=data[:-len(gestes)]
            comparer_source(original,data,gestes)
        n,g=infos(data);assert struct.unpack_from('<I',data,8)[0]==len(data)+len(gestes)
        modeles[f.stem]=data
        manifeste[f.stem]={'sourceSha256':H(original),'reconstruitSha256':H(data),'octets':len(data),'textureStudio':data!=original}
        for v in g['bufferViews']:
            start=28+n+v.get('byteOffset',0);l=v['byteLength']
            if start+l>len(data) or l<64:continue
            vues[H(data[start:start+l])].append((f.stem,start,l))
    assert len(modeles)==26,f'{len(modeles)} professeurs'
    commun=bytearray();partages=collections.defaultdict(list)
    for key,rs in sorted(vues.items()):
        if len({r[0] for r in rs})<2:continue
        name,start,l=rs[0];offset=len(commun)
        commun.extend(modeles[name][start:start+l])
        for nom,deb,longueur in rs:
            assert longueur==l
            partages[nom].append((deb,l,offset))
    (sortie/'commun.bin').write_bytes(enveloppe(commun))
    for nom,data in modeles.items():
        local=bytearray();segments=[];end=0
        def prive(a,b):
            if a>=b:return
            segments.append((a,b-a,len(local)));local.extend(data[a:b])
        for start,l,offset in sorted(partages[nom]):
            if start<end:continue
            prive(end,start);segments.append((start,l,offset|0x80000000));end=start+l
        prive(end,len(data))
        paquet=struct.pack('<4sII',b'RPF1',len(data),len(segments))+b''.join(struct.pack('<III',*s) for s in segments)+local
        enc=enveloppe(paquet);assert reconstruire(enc,commun)==data
        (sortie/(nom+'.bin')).write_bytes(enc)
    manifest={'version':1,'gestesSha256':H(gestes),'modeles':manifeste}
    (sortie/'manifeste.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    brut=sum(map(len,modeles.values()));ancien=sum(f.stat().st_size for f in source.glob('*.bin') if f.stem!='gestes')
    pack=sum(f.stat().st_size for f in sortie.glob('*.bin'))
    print(json.dumps({'modeles':len(modeles),'ancienBrut':ancien,'nouveauBrut':brut,'communBrut':len(commun),'packCompresse':pack,'ancienCompresse':sum(len(zlib.compress(f.read_bytes(),9)) for f in source.glob('*.bin') if f.stem!='gestes')},indent=2))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('sortie',type=Path);p.add_argument('--textures',type=Path);a=p.parse_args();paquet(a.source,a.sortie,a.textures)
