"""Repère le début de chaque phrase dans les voix de cours déjà enregistrées → voix-temps.json {leçon: [[phrase, début, fin], …]}.
Sert à caler le texte sur la voix du professeur et à rejouer la phrase clé quand l'élève demande de l'aide. Usage : python3 tool/enfants/voix-temps.py"""
import json,os,re,subprocess
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__)); R=D+'/../..'; A=json.load(open(R+'/assets/data/ia-enfants.json'))['activites']
def un(a):
    f=f"{R}/assets/voix/cours-{a['num']:02}.mp3"
    if not os.path.exists(f): return a['num'],None
    P=[]
    for p in re.split(r'(?<=[.!?…])\s+',a['voix'].strip()):
        if P and len(P[-1])<14: P[-1]+=' '+p
        else: P.append(p)
    s=subprocess.run(['ffmpeg','-nostdin','-i',f,'-af','silencedetect=noise=-38dB:d=0.16','-f','null','-'],capture_output=True,text=True).stderr
    h,m,x=re.search(r'Duration: (\d+):(\d+):([\d.]+)',s).groups(); T=int(h)*3600+int(m)*60+float(x)
    sil=[(float(b),float(c)) for b,c in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)',s) if .4<float(b)<T-.4]
    n=sum(map(len,P)); c=0; bornes=[0.0]; ok=True
    for p in P[:-1]:
        c+=len(p); att=T*c/n; k=[x for x in sil if x[0]>bornes[-1]+.5 and abs(x[0]-att)<max(1.3,T*.16)]
        if k: bornes.append(max(k,key=lambda x:x[1]*2.2-abs(x[0]-att)*.45)[0])
        else: bornes.append(att); ok=False
    return a['num'],([[p,round(b,2),round(e,2)] for p,b,e in zip(P,bornes,bornes[1:]+[T])],ok)
with ThreadPoolExecutor(4) as x: L=list(x.map(un,A))
json.dump({str(n):v[0] for n,v in L if v},open(D+'/voix-temps.json','w'),ensure_ascii=False,separators=(',',':'))
print(len([1 for _,v in L if v]),'voix ;',[n for n,v in L if v and not v[1]],'sans silence net ;',[n for n,v in L if v and any(e-b<.5 for _,b,e in v[0])],'trop courtes')
print('phrases :',[sum(1 for _,v in L if v and len(v[0])==k) for k in range(1,7)])
