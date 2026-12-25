"""Voix provisoires (un son de la bonne durée) pour régler la mise en scène avant les vraies voix. Jamais livré.
. $STUDIO/env.sh ; python3 tool/serie/provisoire.py s05e04   puis  REPLIQUES=$STUDIO/prov VOIR=1 L=230 K=7x node tool/serie/dessin.mjs … """
import json,os,subprocess,sys
I=os.path.dirname(os.path.abspath(__file__)); rep=os.environ['REPLIQUES']; out=os.environ['STUDIO']+'/prov'; os.makedirs(out,exist_ok=True)
assert os.path.realpath(rep)!=os.path.realpath(out),'REPLIQUES doit être le dossier des vraies voix (. $STUDIO/env.sh)'
ep=next((f[:-5] for f in os.listdir(I+'/dialogues') if f==sys.argv[1]+'.json'),None) or sys.exit('épisode inconnu')   # le nom vient du dossier, pas de la commande
for d in os.listdir(rep):
    if not os.path.lexists(f'{out}/{d}') and d!=ep: os.symlink(f'{rep}/{d}',f'{out}/{d}')
so=f'{out}/{ep}'; os.makedirs(so,exist_ok=True); D=json.load(open(f'{I}/dialogues/{ep}.json')); R={}; P=[]
for nom,L in D.items():
    if not isinstance(L,dict): continue
    for k,x in L.items():
        t=x if isinstance(x,str) else x['texte']; w=t.replace(' ?','\u00a0?').replace(' !','\u00a0!').replace(' :','\u00a0:').split(' '); q=[(len(y)+2+4*(y[-1] in '.!?…:'))*.05 for y in w]; s=sum(q); a=0; m=[]
        for y,z in zip(w,q): m.append([y,round(a,2),round(a+z,2)]); a+=z
        R[k]={'par':nom,'texte':t,'mots':m,'s':round(s,2)}
        P.append(subprocess.Popen(['ffmpeg','-v','error','-y','-f','lavfi','-i',f"aevalsrc='.2*sin(900*t)*abs(sin(9*t))':d={s:.2f}",'-b:a','64k',f'{so}/{k}.mp3']))
[p.wait() for p in P]; json.dump(R,open(so+'/mots.json','w'),ensure_ascii=False); print(len(R),round(sum(x['s'] for x in R.values()),1),'s')
