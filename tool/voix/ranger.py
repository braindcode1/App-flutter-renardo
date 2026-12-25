"""ranger.py <mp3> <lots.json> <i> : après decoupe.py, écrit assets/voix/<clip>.mp3 et le texte dans index.json et phrases.json.
lots.json = [[[clip, phrase], …], …]. Relancer ensuite tool/bouches.py et tool/voix/a_enregistrer.py."""
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
R=Path(__file__).resolve().parents[2]; V=R/'assets/voix'; f,lots,i=sys.argv[1:4]
T=json.load(open(lots))[int(i)]; B=json.load(open(f'bornes-{i}.json'))
def fait(x):
    (k,t),(a,b)=x; a=max(0,a-.05)
    subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-ss',f'{a:.3f}','-t',f'{b-a+.12:.3f}','-i',f,'-af','afade=t=in:d=0.02,loudnorm=I=-18:TP=-1.5:LRA=7,aresample=44100,apad=pad_dur=0.05','-ac','1','-b:a','48k','-map_metadata','-1',str(V/f'{k}.mp3')],check=True)
list(ThreadPoolExecutor(4).map(fait,zip(T,B,strict=True)))
for p in (V/'index.json',R/'tool/voix/phrases.json'):
    s=p.read_text(); d=json.loads(s); d.update(dict(T)); p.write_text(json.dumps(d,ensure_ascii=False,indent=1)+('\n' if s.endswith('\n') else ''))
print(i,len(T),'voix rangées')
