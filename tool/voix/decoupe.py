"""decoupe.py <mp3> <lot.json> <i> → bornes-i.json : la place de chaque phrase, trouvée par la transcription puis calée sur un silence."""
import json,re,subprocess,sys,unicodedata,difflib,numpy as np
from faster_whisper import WhisperModel
f,lots,i=sys.argv[1:4]; T=json.load(open(lots))[int(i)]
n=lambda s:re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower().replace('œ','oe')).encode('ascii','ignore').decode())
a=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
s=subprocess.run(['ffmpeg','-nostdin','-v','info','-i',f,'-af','silencedetect=noise=-38dB:d=0.09','-f','null','-'],capture_output=True,text=True).stderr
b=[float(x) for x in re.findall(r'silence_start: ([\d.-]+)',s)]; e=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',s)]; fin=len(a)/16000; sil=list(zip(b,e+[fin]*(len(b)-len(e))))
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
mots=[(w.word,w.start,w.end) for x in m.transcribe(a,language='fr',beam_size=3,word_timestamps=True,condition_on_previous_text=False)[0] for w in x.words]
D='';P=[]
for w,x,y in mots:
    c=n(w)
    for k in range(len(c)): P.append(x+(y-x)*k/len(c)); 
    D+=c
A='';F=[]
for _,t in T: A+=n(t); F.append(len(A))
xs=[];ys=[]
for o in difflib.SequenceMatcher(None,A,D,autojunk=False).get_matching_blocks():
    if o.size>=3:
        for k in range(o.size): xs.append(o.a+k); ys.append(P[o.b+k])
xs=np.array(xs);ys=np.maximum.accumulate(np.array(ys))
mil=[p for p in sil if p[0]>.05 and p[1]<fin-.05]
# programmation dynamique : un silence par frontière, dans l'ordre, long et proche du temps attendu
att=[float(np.interp(c-.5,xs,ys)) for c in F[:-1]]; N=len(mil); INF=1e9
cout=lambda j,k:(max(0,abs((mil[k][0]+mil[k][1])/2-att[j])-.25)*1.5)-min(mil[k][1]-mil[k][0],.9)*2
best=np.full(N,INF); hist=[]
for j in range(len(att)):
    c=np.array([cout(j,k) for k in range(N)])
    if j==0: nb=c; pr=np.full(N,-1)
    else:
        pr=np.zeros(N,int); nb=np.full(N,INF); mi=0
        for k in range(1,N):
            if best[k-1]<best[mi]: mi=k-1
            nb[k]=best[mi]+c[k]; pr[k]=mi
    best=nb; hist.append(pr)
k=int(best.argmin()); ch=[]
for pr in hist[::-1]: ch.append(k); k=pr[k]
ch=[mil[k] for k in ch[::-1]]
deb=max([y for x,y in sil if x<.05] or [0]); der=min([x for x,y in sil if y>fin-.05] or [fin])
B=list(zip([deb]+[y for x,y in ch],[x for x,y in ch]+[der]))
json.dump(B,open(f'bornes-{i}.json','w'))
lng=[y-x for x,y in B]; r=[(len(n(t))/d,t,round(d,2)) for (_,t),d in zip(T,lng)]
print(i,len(B),'silences',N,'coupe min',round(min(y-x for x,y in ch),2)); r.sort(); print(r[:6],r[-6:])
