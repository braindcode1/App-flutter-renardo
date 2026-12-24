"""Écrit les 1000 scénarios de départ : tool/enfants/lots/<01…20>/<id>.json (25 « com » + 25 « devoir » par lot).
Ne remplace jamais un scénario déjà relu ("relu": true). Tout vient des données vérifiées de l'application ; les sessions améliorent ensuite textes et dessins.
Usage : python3 tool/enfants/scenarios.py [lot…]"""
import json,re,os,sys,html,datetime,collections
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); L=lambda f:json.load(open(f'{R}/{f}',encoding='utf-8')); D=L('assets/data/ia-enfants.json'); A={a['num']:a for a in D['activites']}; CH={c['n']:c for c in D['chapitres']}
M=L('tool/enfants/matieres.json'); K=L('assets/data/kits.json'); T=L('assets/data/tutos-jeux.json')['videos']; C=L('assets/data/cartes.json'); MO=L('assets/data/monde.json'); E={e['id']:e for e in L('tool/enfants/eleves.json')}
net=lambda s:re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',s or ''))).strip()
def phrases(t):
    P=[]; 
    for x in re.split(r'(?<=[.!?…])\s+(?=[A-ZÀÂÇÉÈÊÎÔÙ«0-9])',t):
        if P and (len(P[-1])<28 or P[-1].count('«')>P[-1].count('»')): P[-1]+=' '+x
        else: P.append(x)
    return P
def couper(p,m):
    if len(p)<=m: return [p]
    c=[i.end() for i in re.finditer(r'[;:,]\s|\s(?=et |ou |mais |car |puis |qui |que |pour )',p) if 25<i.end()<len(p)-20]
    if not c: c=[i.end() for i in re.finditer(r'\s',p)]
    k=min(c,key=lambda i:abs(i-len(p)/2)); return couper(p[:k].strip(),m)+couper(p[k:].strip(),m)
def pages(t,m,n):
    R_=[]
    for p in phrases(t):
        q=couper(p,m)
        if R_ and len(R_)+len(q)>n: break
        R_+=q
    return R_
def dessins(P,gras,num):
    """Un dessin par page : l'image du cours, puis les mots importants de la page, sinon l'image vue de plus près."""
    O=[]; zooms=[[30,40],[70,45],[50,70],[25,65],[75,30]]
    for i,p in enumerate(P):
        g=[b for b in gras if b.lower() in p.lower() and len(b)<26][:4]; e=re.findall(r'\d[\d  ,]*\s?[+−×÷:-]\s?\d[\d  ,+−×÷-]*=\s?\d[\d  ,]*',p)
        O.append(dict(type='calcul',etapes=[re.sub(r'\s+',' ',x.strip(' ,')) for x in e[:3]]) if e else dict(type='mots',mots=g) if i and g else dict(type='image',src=num,**({'zoom':zooms[i%5]} if i else {})))
    return O
def eleve(m,i): return M[m]['eleves'][i%3]
PAYS=sorted(MO,key=lambda k:(hash_(k)) ) if False else sorted(MO,key=lambda k:sum(ord(c)*(i*37+11) for i,c in enumerate(k))%197)
def base(num,serie,i):
    a=A[num]; m=CH[a['chap']]['matiere']; return a,m,eleve(m,num+i)
def devoir(i,num):
    a,m,e=base(num,'devoir',0); t=net(a['explication']); g=[net(x) for x in re.findall(r'<b>(.*?)</b>',a['explication'])]; P=pages(t,112,7); n=E[e]['nom']; mat=M[m]['titre']
    pg=[dict(texte=f"Bonjour à tous ! Je m'appelle {n}.",etape='1. Je dis bonjour',dessin=dict(type='question',texte=f"Je regarde la classe et je souris")),
        dict(texte=f"Aujourd'hui, je vous présente : {a['titre'].rstrip('.')}.",etape="2. J'annonce mon sujet",dessin=dict(type='image',src=num,legende=mat))]
    pg+=[dict(texte=p,etape="3. J'explique",dessin=d) for p,d in zip(P,dessins(P,g,num))]
    s=pages(net(a.get('savais')),112,2)
    pg+=[dict(texte=p,etape='4. Le savais-tu ?',dessin=dict(type='question',texte='Le savais-tu ?') if not k else dict(type='image',src=num,zoom=[60,40])) for k,p in enumerate(s)]
    pg+=[dict(texte="Merci de m'avoir écouté ! Avez-vous des questions ?",etape='5. Je conclus',dessin=dict(type='question',texte='Je laisse la classe poser ses questions')),
         dict(texte='À toi ! Présente le devoir avec ces mots.',pause=9,etape='À toi de jouer !',dessin=dict(type='mots',mots=(list(dict.fromkeys(x for x in g if len(x)<24)) or [a['titre'][:24]])[:6]))]
    return dict(id=f'devoir-{i:03}',serie='devoir',lecon=num,matiere=m,eleve=e,titre=a['titre'],badge='Mon devoir : '+mat,accroche=a['titre'],consigne='Lis avec moi, mot après mot !',pages=pg,bravo=dict(texte='Tu sais présenter ton devoir !'),carte=num,fin='Présente ton devoir comme un pro !',relu=False)
def com(i,genre,x):
    pays=PAYS[i%len(PAYS)]
    if genre=='cours':
        a,m,e=base(x,'com',1); t=net(a['explication']); g=[net(y) for y in re.findall(r'<b>(.*?)</b>',a['explication'])]; P=pages(t,104,3)
        return dict(id=f'com-{i:03}',serie='com',genre='cours',lecon=x,matiere=m,eleve=e,titre=a['titre'],badge=f"{E[e]['nom']} présente son cours",accroche=a['titre'],pages=[dict(texte=p,dessin=d) for p,d in zip(P,dessins(P,g,x))]+[dict(texte=(pages(net(a.get('savais')),104,1) or ['Et toi, tu le savais ?'])[0],dessin=dict(type='question',texte='Tu le savais ?'))],bravo=dict(texte='Ton exposé est super clair !'),carte=x,pays=pays,relu=False)
    if genre=='jeu':
        k=x; m='ia'; x=1+(i*17)%623; e=list(E)[(i*7)%25]; prof='riko'
        return dict(id=f'com-{i:03}',serie='com',genre='jeu',lecon=x,matiere=m,eleve=M[m]['eleves'][i%3],titre=k['titre'],badge='Mon jeu préféré',accroche=k['accroche'],pages=[dict(texte=f"Aujourd'hui, je vous montre un jeu de l'école de Riko : {k['titre']} !",dessin=dict(type='question',texte=k['accroche'])),dict(texte=f"{k['accroche'] if k['accroche'][-1] in '.!?' else k['accroche']+'.'} On y joue dès {k['age']} ans !",dessin=dict(type='mots',mots=[k['titre'],f"dès {k['age']} ans"]))],jeu=dict(intro="J'y joue avec Riko !",titre=k['titre'],texte=k['accroche'],kit=k['id'],debut=9,duree=8),bravo=dict(texte='Tu apprends en jouant !'),carte=x,pays=pays,relu=False)
    p=MO[x]; m='monde'; n=1+(i*29)%623
    return dict(id=f'com-{i:03}',serie='com',genre='monde',lecon=n,matiere=m,eleve=eleve(m,i),titre=p['nom'],badge='Je découvre le monde',accroche=f"Direction : {p['nom']} !",pages=[dict(texte=f"Capitale : {p['capitale']}. On y parle : {p['langues']}.",dessin=dict(type='image',src=f'assets/monde/pays-{x}.webp',legende=p['nom'])),dict(texte=couper(p['culture'],110)[0],dessin=dict(type='mots',mots=[p['capitale'],p['continent']])),dict(texte=f"À table ! {couper(p['plat'],80)[0]}.".replace('..','.'),dessin=dict(type='mots',mots=[couper(p['plat'],24)[0]]))],bravo=dict(texte='Un vrai globe-trotteur !'),carte=n,pays=x,relu=False)
def tout():
    nums=sorted(A); O=[devoir(i,n) for i,n in enumerate(nums[:500],1)]
    # communication : 7 jours = 4 cours, 2 jeux, 1 pays. Les 123 leçons sans devoir passent d'abord, puis une leçon sur trois.
    cours=nums[500:]+nums[0:500:3]+nums[1:500:3]; jeux=[k for k in K if k['id'] in T]; pays=[p for p in PAYS if MO[p].get('culture') and MO[p].get('plat')]; c=j=p=0
    # mélange régulier des matières
    par=collections.OrderedDict(); [par.setdefault(CH[A[n]['chap']]['matiere'],[]).append(n) for n in cours[:300]]; mel=[]
    while any(par.values()): [mel.append(v.pop(0)) for v in par.values() if v]
    for i in range(1,501):
        r=(i-1)%7
        if r in(1,5): O.append(com(i,'jeu',jeux[j%len(jeux)])); j+=1
        elif r==6: O.append(com(i,'monde',pays[p%len(pays)])); p+=1
        else: O.append(com(i,'cours',mel[c%len(mel)])); c+=1
    d0=datetime.date(2027,1,1)
    for v in O: v['date']=str(d0+datetime.timedelta(int(v['id'][-3:])-1))
    return O
if __name__=='__main__':
    lots={f'{int(x):02}' for x in sys.argv[1:]}; n=0
    for v in tout():
        lot=f"{(int(v['id'][-3:])-1)//25+1:02}"
        if lots and lot not in lots: continue
        d=f'{R}/tool/enfants/lots/{lot}'; os.makedirs(d,exist_ok=True); f=f"{d}/{v['id']}.json"
        if os.path.exists(f) and json.load(open(f)).get('relu'): continue
        json.dump(v,open(f,'w'),ensure_ascii=False,indent=1); n+=1
    print(n,'scénarios écrits')
