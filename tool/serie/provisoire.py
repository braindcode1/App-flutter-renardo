"""Voix provisoires (un son de la bonne durée) pour régler la mise en scène avant les vraies voix. Jamais livré.
python3 tool/serie/provisoire.py s05e04 $REPLIQUES $STUDIO/prov .   puis  REPLIQUES=$STUDIO/prov VOIR=1 L=230 K=7x node tool/serie/dessin.mjs … """
import json,os,subprocess,sys
ep,rep,out,app=sys.argv[1:5]; os.makedirs(out,exist_ok=True)
for d in os.listdir(rep):
    if not os.path.lexists(f'{out}/{d}') and d!=ep: os.symlink(f'{rep}/{d}',f'{out}/{d}')
so=f'{out}/{ep}'; os.makedirs(so,exist_ok=True); D=json.load(open(f'{app}/tool/serie/dialogues/{ep}.json')); R={}; P=[]
for nom,L in D.items():
    if not isinstance(L,dict): continue
    for k,x in L.items():
        t=x if isinstance(x,str) else x['texte']; w=t.replace(' ?','\u00a0?').replace(' !','\u00a0!').replace(' :','\u00a0:').split(' '); q=[(len(y)+2+4*(y[-1] in '.!?…:'))*.05 for y in w]; s=sum(q); a=0; m=[]
        for y,z in zip(w,q): m.append([y,round(a,2),round(a+z,2)]); a+=z
        R[k]=dict(par=nom,texte=t,mots=m,s=round(s,2))
        P.append(subprocess.Popen(['ffmpeg','-v','error','-y','-f','lavfi','-i',f"aevalsrc='.2*sin(900*t)*abs(sin(9*t))':d={s}",'-b:a','64k',f'{so}/{k}.mp3']))
[p.wait() for p in P]; json.dump(R,open(so+'/mots.json','w'),ensure_ascii=False); print(len(R),round(sum(x['s'] for x in R.values()),1),'s')
