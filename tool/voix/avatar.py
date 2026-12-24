"""Les voix de l'avatar : python3 tool/voix/avatar.py <dossier>  → assets/voix/avatar-<voix>-<mot>.mp3
Le dossier contient fille-1.mp3, fille-2.mp3, garcon-1.mp3 et garcon-2.mp3 (ElevenLabs, eleven_v4) : les phrases de avatar.json
dans l'ordre, les 25 premières puis les autres, séparées par un silence. « Rigolote » et « robot » sont tirées de ces deux voix, sans crédit.
Relancer ensuite tool/bouches.py."""
import json,re,subprocess,sys
from pathlib import Path
R=Path(__file__).resolve().parents[2]; V=R/'assets/voix'; D=Path(sys.argv[1]); T=json.loads((R/'tool/voix/avatar.json').read_text()); ids=list(T)
NORME='loudnorm=I=-18:TP=-1.5:LRA=7,aresample=44100'
EFFETS={'rigolote':('fille','asetrate=44100*1.32,aresample=44100,atempo=0.86'),
        'robot':('garcon',"asetrate=44100*0.9,aresample=44100,atempo=1.08,afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75,treble=g=4:f=3500")}
def ff(*a): return subprocess.run(['ffmpeg','-nostdin','-y','-v','info',*a],capture_output=True,text=True,check=True).stderr
def morceaux(f,n):
    s=ff('-i',str(f),'-af','silencedetect=noise=-36dB:d=0.12','-f','null','-')
    h,m,x=re.search(r'Duration: (\d+):(\d+):([\d.]+)',s).groups(); fin=int(h)*3600+int(m)*60+float(x)
    b=[float(v) for v in re.findall(r'silence_start: ([\d.-]+)',s)]; e=[float(v) for v in re.findall(r'silence_end: ([\d.]+)',s)]
    if len(e)<len(b): e.append(fin)
    sil=list(zip(b,e)); debut=max([y for x,y in sil if x<.05] or [0]); der=min([x for x,y in sil if y>fin-.05] or [fin])
    milieu=sorted([p for p in sil if p[0]>debut and p[1]<der],key=lambda p:p[0]-p[1])[:n-1]; reste=sorted([p for p in sil if p[0]>debut and p[1]<der],key=lambda p:p[0]-p[1])[n-1:]
    print(f.name,'plus petite coupe',round(min(y-x for x,y in milieu),2),'· plus long silence gardé',round(max([y-x for x,y in reste] or [0]),2))
    c=sorted(milieu); return list(zip([debut]+[y for _,y in c],[x for x,_ in c]+[der]))
if __name__=='__main__':
    for v in ('fille','garcon'):
        L=morceaux(D/f'{v}-1.mp3',25)+[None]+morceaux(D/f'{v}-2.mp3',len(ids)-25); k=L.index(None)
        for i,m in enumerate(ids):
            src,(a,b)=(D/f'{v}-1.mp3',L[i]) if i<k else (D/f'{v}-2.mp3',L[i+1])
            a=max(0,a-.05); d=b-a+.12
            for nom,effet in [(v,None)]+[(n,e) for n,(s,e) in EFFETS.items() if s==v]:
                ff('-ss',f'{a:.3f}','-t',f'{d:.3f}','-i',str(src),'-af',(effet+',' if effet else '')+f'afade=t=in:d=0.02,{NORME},apad=pad_dur=0.05','-ac','1','-b:a','48k','-map_metadata','-1',str(V/f'avatar-{nom}-{m}.mp3'))
            if '-v' in sys.argv: print(v,m,round(b-a,2),T[m])
