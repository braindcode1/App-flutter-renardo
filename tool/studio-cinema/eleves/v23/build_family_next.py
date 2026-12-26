"""Reproducible all-pupil studio pipeline: original or V17 GLB -> selected
hair groom -> V18 skin -> V19 mouth contact -> V20 face -> winding repair.
One pupil at a time; temporary stage files cleaned only within own tmpdir.
All original inputs, previous V17 pack and final outputs remain intact.
"""
import argparse,ast,os,shutil,subprocess,sys,tempfile
from pathlib import Path
here=Path(__file__).resolve().parent
P=argparse.ArgumentParser();P.add_argument('source');P.add_argument('originals');P.add_argument('v17');P.add_argument('out');P.add_argument('guides');P.add_argument('--groom',choices=['v20','v21','v22'],default='v20');P.add_argument('--ids',nargs='*');P.add_argument('--v17-guides',default=str(here/'guides_all_28_v17'));P.add_argument('--resume',action='store_true');args=P.parse_args()
source=Path(args.source).resolve();originals=Path(args.originals).resolve();v17=Path(args.v17).resolve();out=Path(args.out).resolve();guides=Path(args.guides).resolve();out.mkdir(parents=True,exist_ok=True);guides.mkdir(parents=True,exist_ok=True)
for n in ast.parse(source.read_text()).body:
 if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='ENFANTS' for t in n.targets):
  ns={};exec(compile(ast.Module(body=[n],type_ignores=[]),str(source),'exec'),ns);children=ns['ENFANTS'];break

def run(script,*args,env=None):subprocess.run([sys.executable,str(here/script),*map(str,args)],check=True,cwd=here,env=env)
for C in children:
 n=C['id'];f=n+'.glb';dest=out/f
 if args.ids and n not in args.ids:continue
 if args.resume and dest.exists():print('SKIP',n,flush=True);continue
 # Only two hair families changed. All other families keep exactly their V17
 # groom; this saves CPU and leaves the existing family identity alone.
 with tempfile.TemporaryDirectory(prefix='riko-pupil-next-',dir=here) as tmp:
  a,b,c,d,e=[Path(tmp)/x for x in 'abcde']
  for p in (a,b,c,d,e):p.mkdir()
  if C['coupe'] in ('boucles','puffs'):
   env=dict(os.environ,RIKO_LOD='studio',RIKO_GUIDES=str(guides))
   run('sculpt_groom_integrated_cinema_'+args.groom+'_family.py',source,originals,a,n,env=env)
   start=a
  else:
   start=v17;g=Path(args.v17_guides).resolve()/f.replace('.glb','.json')
   if g.exists():shutil.copy2(g,guides/g.name)
  run('skin_material_v18.py',source,start,b,n)
  run('mouth_seal_v19.py',source,b,c,n)
  run('face_sculpt_v20.py',source,c,d,n)
  run('fix_lip_winding_v20.py',d,e)
  # Atomic replacement within final output only after every stage succeeded.
  os.replace(e/f,dest)
  print('FINISHED',n,dest.stat().st_size,flush=True)
