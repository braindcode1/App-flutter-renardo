"""Build the portable studio delivery without duplicating all raw GLBs.
Applies the two validated offline details (nails and proximal hoodie cuffs)
and optionally the experimental fleece (off by default). A full original
150-clip GLB is validated independently before being streamed into one ZIP.
Reproducible, source untouched, one temporary model at a time.
"""
import argparse,copy,hashlib,json,subprocess,tempfile,zipfile,os
from pathlib import Path
import numpy as np
from mains_studio import read_glb,write_glb,finish as mains,array
from poignets_studio import finish as poignets
from tissus_studio import finish as tissus
from mains_teinte import finish as harmoniser_teinte
from verifier_mains_studio import decode

def verify(src_g,src_b,g,b):
    for k in ('animations','skins','nodes','scenes'):assert src_g[k]==g[k],k
    assert len(g['animations'])==150
    assert bytes(b[:len(src_b)])==src_b
    assert g['accessors'][:len(src_g['accessors'])]==src_g['accessors']
    assert len(src_g['meshes'])==len(g['meshes'])
    skin=next(i for i,m in enumerate(src_g['materials']) if m.get('name')=='MainCinqDoigts')
    nails=next(i for i,m in enumerate(g['materials']) if m.get('name')=='OnglesNaturelsStudio')
    hands=0;cuffs=0;tri_count=0;max_nail=0.;max_cuff=0.
    for original,final in zip(src_g['meshes'],g['meshes']):
        assert original['name']==final['name'] and original.get('weights')==final.get('weights')
        bp=iter(final['primitives'])
        for p in original['primitives']:
            q=next(bp)
            if original['name']=='Poignets':
                cuffs+=1
                assert p['indices']==q['indices'] and p['material']==q['material']
                assert {k:v for k,v in p['attributes'].items() if k not in ('POSITION','NORMAL')}=={k:v for k,v in q['attributes'].items() if k not in ('POSITION','NORMAL')}
                oldp=decode(src_g,src_b,p['attributes']['POSITION']);newp=decode(g,b,q['attributes']['POSITION'])
                j=array(src_g,src_b,p['attributes']['JOINTS_0'])
                target={i for i,n in enumerate(src_g['skins'][0]['joints']) if src_g['nodes'][n].get('name') in ('mixamorig:LeftForeArm','mixamorig:RightForeArm')}
                moved=np.linalg.norm(newp-oldp,axis=1)
                assert np.all(moved[~np.isin(j[:,0],list(target))]==0)
                assert moved.max()<.036
                max_cuff=max(max_cuff,float(moved.max()))
                continue
            if p['material']!=skin:
                assert p==q,(original['name'],'primitive étrangère modifiée')
                continue
            r=next(bp);hands+=1
            assert q['material']==skin and r['material']==nails
            assert q['attributes']==p['attributes']
            for name in p['attributes']:
                if name not in ('POSITION','NORMAL'):assert p['attributes'][name]==r['attributes'][name]
            uv=array(src_g,src_b,p['attributes']['TEXCOORD_0'])
            tri=decode(src_g,src_b,p['indices']).reshape(-1,3)
            mask=(uv[tri,0]>.80).all(1)
            assert np.array_equal(decode(g,b,q['indices']).reshape(-1,3),tri[~mask])
            assert np.array_equal(decode(g,b,r['indices']).reshape(-1,3),tri[mask])
            pp=decode(src_g,src_b,p['attributes']['POSITION']);pr=decode(g,b,r['attributes']['POSITION'])
            ids=np.unique(tri[mask]);rest=np.setdiff1d(np.arange(len(pp)),ids)
            assert np.array_equal(pp[rest],pr[rest]);moved=np.linalg.norm(pr[ids]-pp[ids],axis=1)
            assert moved.max()<.0031
            max_nail=max(max_nail,float(moved.max()));tri_count+=len(tri)
        assert next(bp,None) is None
    assert hands==2 and cuffs==1
    return {'clips':len(g['animations']),'mains':hands,'poignets':cuffs,'triangles_mains':tri_count,'ongle_max_mm':round(max_nail*1000,3),'poignet_max_mm':round(max_cuff*1000,3)}

def process(src,tmp,validator,fleece=False,harmonise=False):
    g,b=read_glb(src);old_g,old_b=copy.deepcopy(g),bytes(b)
    hand=mains(g,b);cuff=poignets(g,b)
    textile=tissus(g,b) if fleece else None
    teinte=harmoniser_teinte(g,b) if harmonise else None
    report=verify(old_g,old_b,g,b)
    write_glb(tmp,g,b); del old_b,old_g,g,b
    # Khronos package path explicitly supplied by caller, validated in real GLB.
    js="""const fs=require('node:fs');const v=require(process.argv[1]);v.validateBytes(new Uint8Array(fs.readFileSync(process.argv[2])),{uri:process.argv[2],maxIssues:0}).then(r=>{console.log(JSON.stringify({errors:r.issues.numErrors,warnings:r.issues.numWarnings,codes:[...new Set(r.issues.messages.filter(x=>x.severity===0).map(x=>x.code))]}));process.exit(r.issues.numErrors?1:0)})"""
    c=subprocess.run(['node','-e',js,str(validator.resolve()),str(tmp)],check=True,text=True,capture_output=True)
    strict=json.loads(c.stdout)
    assert strict['errors']==0
    sha=hashlib.sha256(tmp.read_bytes()).hexdigest()
    report.update(eleve=src.stem,octets=tmp.stat().st_size,sha256=sha,khronos=strict,texture_molleton=textile is not None,masque_molleton=textile,harmonisation_peau=teinte)
    return report

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('archive',type=Path);p.add_argument('--validator',type=Path,required=True);p.add_argument('--fleece',action='store_true');p.add_argument('--harmonise-teinte',action='store_true');p.add_argument('--ids',nargs='*');p.add_argument('--keep-pilotes',type=Path)
    a=p.parse_args()
    files=[f for f in sorted(a.source.glob('*.glb')) if not a.ids or f.stem in a.ids]
    if not files:raise ValueError('Aucun GLB')
    if a.archive.exists():raise ValueError('Ne pas écraser une livraison existante')
    a.archive.parent.mkdir(parents=True,exist_ok=True)
    if a.keep_pilotes:a.keep_pilotes.mkdir(parents=True,exist_ok=True)
    reports=[];unfinished=a.archive.with_suffix('.partial.zip')
    if unfinished.exists():raise ValueError('Livraison partielle existante')
    with tempfile.TemporaryDirectory(prefix='riko-finitions-',dir=a.archive.parent) as temp:
        t=Path(temp)
        with zipfile.ZipFile(unfinished,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5,allowZip64=True) as z:
            for src in files:
                tmp=t/src.name;r=process(src,tmp,a.validator,a.fleece,a.harmonise_teinte);reports.append(r)
                z.write(tmp,'GLB/'+src.name)
                if a.keep_pilotes:
                    import shutil
                    shutil.copyfile(tmp,a.keep_pilotes/src.name)
                tmp.unlink()
                print(json.dumps(r,ensure_ascii=False),flush=True)
            z.writestr('VALIDATION.json',json.dumps(reports,indent=2,ensure_ascii=False))
            z.writestr('README.txt','Studio cinéma hors AAB. 150 clips originaux sur chaque modèle. Les GLB gardent l’intégralité des clips. Les variantes source antérieures sont conservées. Mains et poignets contrôlés, rendu textile expérimental facultatif.')
    # Extraction CRC vérifiée sans matérialiser tous les fichiers.
    with zipfile.ZipFile(unfinished) as z:
        assert z.testzip() is None
        for r in reports:
            with z.open('GLB/'+r['eleve']+'.glb') as f:
                h=hashlib.sha256()
                for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
                assert h.hexdigest()==r['sha256']
    unfinished.rename(a.archive);print('ARCHIVE',a.archive,len(reports),a.archive.stat().st_size,flush=True)
if __name__=='__main__':main()
