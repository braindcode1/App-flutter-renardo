"""V23 studio completion: one pupil at a time, V22 originals never modified.
Orbital arc -> real detailed brow primitive with original expression transfer
-> layered POT skin PBR. Validate old and new brow geometry before delivery.
"""
import argparse,ast,os,subprocess,sys,tempfile
from pathlib import Path
here=Path(__file__).resolve().parent
P=argparse.ArgumentParser();P.add_argument('source');P.add_argument('originals');P.add_argument('v22');P.add_argument('out');P.add_argument('--ids',nargs='*');P.add_argument('--resume',action='store_true');args=P.parse_args();source=Path(args.source).resolve();originals=Path(args.originals).resolve();v22=Path(args.v22).resolve();out=Path(args.out).resolve();out.mkdir(parents=True,exist_ok=True)
for n in ast.parse(source.read_text()).body:
 if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='ENFANTS' for t in n.targets):
  ns={};exec(compile(ast.Module(body=[n],type_ignores=[]),str(source),'exec'),ns);children=ns['ENFANTS'];break

def run(script,*args):subprocess.run([sys.executable,str(here/script),*map(str,args)],check=True,cwd=here)
for C in children:
 n=C['id'];f=n+'.glb';dest=out/f
 if args.ids and n not in args.ids:continue
 if args.resume and dest.exists():print('SKIP',n,flush=True);continue
 with tempfile.TemporaryDirectory(prefix='riko-pupil-v23-',dir=here) as tmp:
  a,b,c=[Path(tmp)/x for x in 'abc']
  for p in (a,b,c):p.mkdir()
  run('face_brow_v23.py',source,v22,a,n)
  run('brow_rebuild_v23.py',a,b,originals)
  run('skin_detail_v23.py',source,b,c,n)
  run('validate_brow_v23.py',a,c)
  run('validate_rig.py',originals,c)
  os.replace(c/f,dest)
  print('FINISHED',n,dest.stat().st_size,flush=True)
