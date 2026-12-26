"""Production dans une copie : un seul GLB brut temporaire à la fois, choix d'espèce via les vrais fichiers d'origine.
python lot_retouches.py Pack_V16.zip GLB_originaux 12-gestes.npz destination --version 22 [--prepared dossier_GLB30 --ids ours,fraise]
Le ZIP contient des diffs exacts zstd, afin de ne pas dupliquer une livraison de 277 Mo. Chaque nouveau GLB est également autonome après assemblage. Contrôle de round-trip des 25 modèles à la fermeture.
"""
from pathlib import Path
import sys,subprocess,zipfile,tempfile,json,time,shutil,argparse,re,os,gc,hashlib
from appliquer_retouches import digest,extraire
from prof_cinema import make
from verifier import check,digest as signature_clips,sha
from geometrie import Asset
from inserer_gestes import inserer
from rendu_cpu import rendre
S=Path(__file__).resolve().parent
def run():
 ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('base',type=Path);ap.add_argument('historiques',type=Path);ap.add_argument('banque',type=Path);ap.add_argument('destination',type=Path);ap.add_argument('--version',type=int,default=22);ap.add_argument('--prepared',type=Path);ap.add_argument('--ids');ap.add_argument('--preuve-pilote',action='store_true');args=ap.parse_args();d=args.destination.resolve();d.mkdir(parents=True,exist_ok=True);qa=d/'validation';qa.mkdir(exist_ok=True);r=d/'apercus-cpu';r.mkdir(exist_ok=True);index=qa/'retouches-index.json';part=d/'Riko_Retouches_Cinema.zip.part';final=d/'Riko_Retouches_Cinema.zip';assert not final.exists();ids=args.ids.split(',') if args.ids else None
 prefix='pilote' if args.preuve_pilote else 'catalogue';ret=json.loads(index.read_text()) if index.exists() else {'version':args.version,'type':prefix,'sha256_pack_V16':digest(args.base),'personnages':{}};assert ret['type']==prefix and ret['version']==args.version and ret['sha256_pack_V16']==digest(args.base);a=ret['personnages']
 with zipfile.ZipFile(args.base) as z:
  m=json.loads(z.read('Manifeste_25_professeurs.json'));assert m['total_GLB']==25;rows={x['id']:x for x in m['modeles']};selection=ids or sorted(rows);assert set(selection)<=set(rows);assert args.preuve_pilote or len(selection)==25
  for i in selection:
   assert re.fullmatch('[a-z]+',i)
   if i in a:
    with zipfile.ZipFile(part) as pack:assert hashlib.sha256(pack.read(a[i]['delta'])).hexdigest()==a[i]['sha256_delta']
    continue
   for _ in range(2400):
    if shutil.disk_usage(d).free>max(245,int(os.environ.get('RIKO_RESERVE_MIO','245')))*1024**2:break
    print('PAUSE_STOCKAGE',shutil.disk_usage(d).free,flush=True);time.sleep(15)
   else:raise RuntimeError('Réserve de production non disponible.')
   rec=rows[i];hist=args.historiques/(i+'.glb');assert rec['sha256_source']==digest(hist) if 'sha256_source' in rec else True
   with tempfile.TemporaryDirectory(prefix='modele-'+i+'-',dir=str(d)) as td:
    t=Path(td);base=t/'v16.glb';e=t/'18.glb';out=t/(i+'.glb');delta=t/'retouche.zst';back=t/'relecture.glb';extraire(z,rec['membre_zip'],base);assert digest(base)==rec['sha256'];prepared=args.prepared/(i+'.glb') if args.prepared else None
    if prepared and prepared.is_file():
     shutil.copyfile(prepared,out)
    else:
     make(hist,e,args.version);check(hist,e);assert inserer(e,args.banque,out)==30
    old,new=Asset(base),Asset(out);A,B=old.g,new.g;assert B['asset']['extras']['rikoProfCinema']['version']==args.version and B['asset']['extras']['rikoProfCinema']['species']==i;assert A['nodes']==B['nodes'] and A['skins'][0]['joints']==B['skins'][0]['joints'] and len(B['skins'][0]['joints'])==52;assert list(A['nodes'])==list(B['nodes']);assert np_equal(old.ac(A['skins'][0]['inverseBindMatrices'],False),new.ac(B['skins'][0]['inverseBindMatrices'],False));dig1,n1=signature_clips(old);dig2,n2=signature_clips(new);assert (dig1,n1)==(dig2,n2) and len(B['animations'])==30;shapes=sum(len(mm.get('extras',{}).get('targetNames',[])) for mm in B['meshes']);assert shapes==32;assert [q.get('extras',{}).get('targetNames',[]) for q in A['meshes']]==[q.get('extras',{}).get('targetNames',[]) for q in B['meshes']];assert all('bufferView' in im for im in B['images']) and all('uri' not in bu for bu in B['buffers'])
    for j in (1,2):
     p,q=A['meshes'][0]['primitives'][j],B['meshes'][0]['primitives'][j];assert p['attributes'].keys()==q['attributes'].keys();assert all(np_equal(old.ac(n,False),new.ac(q['attributes'][k],False)) for k,n in p['attributes'].items());assert np_equal(old.ac(p['indices'],False),new.ac(q['indices'],False))
    tris=sum(B['accessors'][p['indices']]['count']//3 for mm in B['meshes'] for p in mm['primitives']);nbim=len(B['images']);nmat=len(B['materials']);del old,new,A,B;gc.collect();kh=json.loads(subprocess.check_output(['node',str(S/'valider_khronos.mjs'),str(out)],text=True));assert kh['erreurs']==0
    subprocess.run(['zstd','-q','-T1','-12','--patch-from='+str(base),str(out),'-o',str(delta)],check=True);subprocess.run(['zstd','-q','-d','--patch-from='+str(base),str(delta),'-o',str(back)],check=True);h=digest(out);assert h==digest(back) and out.stat().st_size==back.stat().st_size
    membre='Retouches/'+i+'.zst';rh=digest(delta)
    with zipfile.ZipFile(part,'a',compression=zipfile.ZIP_STORED) as pack:
     assert membre not in pack.namelist();pack.write(delta,membre)
    with zipfile.ZipFile(part) as pack:assert hashlib.sha256(pack.read(membre)).hexdigest()==rh
    rendre(out,r/(i+'.jpg'),22,408)
    a[i]={'id':i,'nom':rec['nom'],'role':rec['role'],'delta':membre,'membre_base':rec['membre_zip'],'sha256_base':rec['sha256'],'sha256_delta':rh,'octets_GLB':out.stat().st_size,'octets_retouche':delta.stat().st_size,'sha256_GLB':h,'sha256_source_historique':digest(hist),'signature_30_clips_inchangees':dig2,'samplers_verifies':n2,'triangles':tris,'textures_embarquees':nbim,'materiaux':nmat,'articulations':52,'morphs':shapes,'clips':30,'khronos':kh};note(index,ret);print('GLB30_ZSTD_ROUNDTRIP',i,delta.stat().st_size,flush=True)
  title='Kit pilote' if args.preuve_pilote else 'Complément des 25 professeurs';rd=f'# {title} · retouches cinéma V{args.version}\n\nCes fichiers sont des compléments du lot Riko_25_Professeurs_V16_30_Gestes_GLB.zip. Aucun profil mobile ni modèle d’origine ne doit être écrasé.\n\nExtraire appliquer_retouches.py. Avec Python 3 et zstd disponible :\n\n    python appliquer_retouches.py Riko_25_Professeurs_V16_30_Gestes_GLB.zip Riko_Retouches_Cinema.zip export\n\nAjouter des identifiants en fin de commande pour ne sortir que certains professeurs (par exemple : ours fraise). Chaque GLB obtenu est autonome, avec ses textures, 52 articulations, 32 entrées de morph et ses 30 clips. Le contrôle vérifie les empreintes des trois fichiers avant et après assemblage ; le dossier de sortie ne doit pas déjà contenir de fichiers différents. Les photos de contrôle incluses sont des projections CPU du vrai maillage. Les preuves Cycles, les fibres éditables et la scène filmée sont des livraisons séparées.\n'
  with zipfile.ZipFile(part,'a',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as pack:
   pack.write(S/'appliquer_retouches.py','appliquer_retouches.py');pack.writestr('Retouches_25_professeurs.json',json.dumps(ret,ensure_ascii=False,indent=2));pack.writestr('LIRE-MOI.md',rd)
   for i in selection:pack.write(r/(i+'.jpg'),'Apercus/'+i+'.jpg')
  with zipfile.ZipFile(part) as pack:
   assert not pack.testzip() and len([n for n in pack.namelist() if n.startswith('Retouches/')])==len(selection);assert all(hashlib.sha256(pack.read(a[i]['delta'])).hexdigest()==a[i]['sha256_delta'] for i in selection)
  part.replace(final);note(d/'Retouches_25_professeurs.json',ret);print('KIT_VERIFIE',len(selection),final.stat().st_size,digest(final),flush=True)
def np_equal(a,b):return a.shape==b.shape and a.dtype==b.dtype and a.tobytes()==b.tobytes()
def note(p,data):
 t=p.with_suffix(p.suffix+'.tmp');t.write_text(json.dumps(data,ensure_ascii=False,indent=2));t.replace(p)
if __name__=='__main__':run()
