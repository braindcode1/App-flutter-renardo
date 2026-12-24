import subprocess,re,sys,os
f,out=sys.argv[1:3]; N='devoir-1 devoir-2 devoir-3 lis seul fin-1 fin-2 fin-3 com-1 com-2 jeu carte monde demain'.split()
T=["Bonjour ! Voici le devoir du jour.","Bienvenue en classe ! Aujourd'hui, on apprend à présenter un devoir.","Bonjour les enfants ! Prêts pour le devoir du jour ?","À toi ! Lis le texte au tableau, à voix haute, mot après mot.","C'est bien ! Maintenant, présente ton devoir tout seul, avec ces mots.","Bravo ! Tu sais présenter ton devoir.","Très bien ! Tu as parlé clairement.","Quel bel exposé ! Toute la classe t'applaudit.","Bonjour ! Aujourd'hui, un élève présente son cours.","Chut ! On écoute l'exposé du jour.","Et maintenant, on joue !","Tu as gagné une nouvelle carte !","En route, on découvre un nouveau pays !","À demain, à l'école de Riko !"]
r=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=noise=-38dB:d=0.25','-f','null','-'],capture_output=True,text=True).stderr
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
s=[float(x) for x in re.findall(r'silence_start: ([\d.-]+)',r)]; e=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]+[dur]; sil=[(a,b) for a,b in zip(s,e)]
print(sorted([round(b-a,2) for a,b in sil],reverse=True))
mil=sorted(sorted([x for x in sil if x[0]>.3 and x[1]<dur-.3],key=lambda x:x[0]-x[1])[:13]); deb=[0]+[b for a,b in mil]; fin=[a for a,b in mil]+[dur]
os.makedirs(out,exist_ok=True)
for n,t,a,b in zip(N,T,deb,fin):
    print(n,round(a,2),round(b-a,2),'s',round(len(t)/(b-a),1),'l/s',t); a=max(0,a-.05)
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-t',str(b-a+.15),'-i',f,'-af','loudnorm=I=-17:TP=-2,aresample=44100','-c:a','libmp3lame','-b:a','96k',f'{out}/{n}.mp3'],check=True)
