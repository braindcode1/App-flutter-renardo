"""Écrit les 1000 scénarios de départ : tool/enfants/lots/<01…20>/<id>.json (25 « com » + 25 « devoir » par lot).
Ne remplace jamais un scénario déjà relu ("relu": true). Tout vient des données vérifiées de l'application ; les sessions améliorent ensuite textes et dessins.
Usage : python3 tool/enfants/scenarios.py [lot…]"""
import json,re,os,sys,html,datetime,collections
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); L=lambda f:json.load(open(f'{R}/{f}',encoding='utf-8')); D=L('assets/data/ia-enfants.json'); A={a['num']:a for a in D['activites']}; CH={c['n']:c for c in D['chapitres']}
M=L('tool/enfants/matieres.json'); K=L('assets/data/kits.json'); T=L('assets/data/tutos-jeux.json')['videos']; C=L('assets/data/cartes.json'); MO=L('assets/data/monde.json'); E={e['id']:e for e in L('tool/enfants/eleves.json')}
net=lambda s:re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',s or ''))).strip()
COUP=L('tool/enfants/coupures.json') # phrases très longues partagées à la main (¶ = nouvelle page), sans changer les faits
def texte(a,k):
    t=net(a.get(k))
    for x,y in COUP.get(str(a['num']),[]): t=t.replace(x,y)
    return t
def phrases(t):
    if '¶' in t: return [y for x in t.split('¶') for y in phrases(x.strip())]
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
    """Des pages faites de phrases entières : rien n'est coupé au milieu, rien n'est oublié. Les phrases courtes vont ensemble ; une phrase trop longue se partage seulement à un point-virgule."""
    P=[]
    for p in phrases(t):
        q=re.split(r'\s*;\s+',p) if len(p)>m and '«' not in p else [p]
        if len(q)>1: q=[x.rstrip('.')+'.' if k<len(q)-1 else x for k,x in enumerate(q)]; q=[x[0].upper()+x[1:] for x in q]
        P+=q
    lim=m
    while True:
        O=[]
        for p in P:
            if O and len(O[-1])+len(p)<lim and (len(O[-1])<60 or len(p)<45 or lim>m): O[-1]+=' '+p
            else: O.append(p)
        if len(O)<=n or lim>210: return O
        lim+=10
OUTILS=set('le la les un une des de du et ou à au aux en on il elle ils elles ne pas plus que qui ce cette ces son sa ses mon ma mes ton ta tes avec pour par sur dans est sont a ont se'.split())
def plat(t):
    """Le nom du plat, entier : « Porridge de maïs et légumes » ou « Potica », jamais « Porridge de »."""
    for x in (t.rstrip('.'),re.split(r',\s|\s:\s|\s\(',t)[0].rstrip('.'),re.split(r'\s(?:et|aux?|à la|à)\s',re.split(r',\s',t)[0])[0]):
        if len(x)<=26: return x
    return 'Un plat du pays'
def propre(L):
    """Mots clés propres : sans guillemets ouverts, sans mot de liaison à la fin, sans répétition."""
    O=[]
    for x in L:
        x=re.sub(r'\s+',' ',x).strip(' ,.:;')
        if re.fullmatch(r'«[^«»]*»',x): x=x.strip('« »')
        if not x or x.count('«')!=x.count('»') or x.count('(')!=x.count(')') or not re.match(r'[\w¡¿π-]',x) or len(x)>26: continue
        if ' ' in x and x.split()[-1].lower() in('le','la','les','de','du','des','et','ou','un','une','à','que','qui'): continue
        if x.lower() not in [y.lower() for y in O]: O.append(x)
    return O
def enumere(p):
    """« … : a, b, c et d. » → [a, b, c, d] quand ce sont de petits groupes de mots."""
    m_=re.search(r'\s?:\s([^:.!?]{12,150})[.!?…]',p)
    if not m_: return None
    L=[x.strip(' «»') for x in re.split(r',\s+(?:et |ou |puis )?|\s+(?:et|ou|puis)\s+',m_[1]) if x.strip()]
    if len(propre(L))!=len(L) or any(re.search(r"^(car|c'est|qui|que|donc|mais|puis|enfin)\b|[;=«»\d]",x) for x in L): return None
    s=[re.match(r"(?:l'|le |la |les )|(?:un |une |des |du )|(?:d')|",x)[0].strip() for x in L]; g=[0 if a in("l'",'le','la','les') else 1 if a in('un','une','des','du') else 2 if a else 3 for a in s]
    inf=[bool(re.match(r"(?:se |s'|ne pas |bien |ne jamais )?\w+(?:er|ir|re)\b",x)) for x in L]
    if len(set(g))>1 or (any(inf) and not all(inf)) or (g[0]==3 and not all(inf) and any(' ' in x for x in L)): return None
    return L if 3<=len(L)<=6 and all(2<=len(x)<=26 for x in L) and not any('(' in x or ')' in x for x in L) else None
def juste(x):
    """Un calcul n'est écrit au tableau que s'il est exact."""
    g,d=x.replace(' ','').replace(',','.').replace('×','*').replace('÷','/').replace('−','-').split('=')
    try: return re.fullmatch(r'[\d.+*/-]+',g) and abs(eval(g)-float(d))<1e-9
    except Exception: return False
def dessins(P,gras,num):
    """Un dessin par page, choisi d'après la phrase : calcul, liste, mots clés, mot à la craie avec l'image, ou l'image du cours."""
    O=[]; zooms=[[50,50],[70,45],[30,45],[25,65],[75,30]]; vus=set(); im=0
    for i,p in enumerate(P):
        e=[re.sub(r'\s+',' ',x.strip(' ,.')) for x in re.findall(r'(?<![\d,])\d[\d ]*(?:,\d+)?(?:\s?[+−×÷-]\s?\d[\d ]*(?:,\d+)?)+\s?=\s?\d[\d ]*(?:,\d+)?(?![\d,]*\s?[+−×÷=/-])',p)]; e=[x.replace(' - ',' − ') for x in e if len(x)<=26 and juste(x)][:3]
        g=[]; [g.append(b.strip(' .,:')) for b in gras if re.search(r'(?<!\w)'+re.escape(b.lower())+r'(?!\w)',p.lower()) and 1<len(b.strip(' .,:'))<=26 and b.lower() not in OUTILS and b.strip(' .,:').lower() not in [x.lower() for x in g]]
        g=propre(g); l=enumere(p); an=re.search(r'\b(1\d{3}|20\d\d)\b',p)
        if e: d=dict(type='calcul',etapes=e)
        elif i and l and max(map(len,l))<=18 : d=dict(type='mots',mots=l)
        elif i and l and len(l)<=5: d=dict(type='liste',lignes=l,puces=True)
        elif i and len(g)>1: d=dict(type='mots',mots=g[:6])
        elif i and g: d=dict(type='mot',mot=g[0],src=num,zoom=zooms[i%5])
        elif i and an: d=dict(type='mot',mot=an[1],src=num,zoom=zooms[i%5])
        elif i and im>=3 and re.search(r'«\s?([^»]{2,26}?)\s?»',p): d=dict(type='mot',mot=re.search(r'«\s?([^»]{2,26}?)\s?»',p)[1],src=num,zoom=zooms[i%5])
        else: d=dict(type='image',src=num,**({'zoom':zooms[i%5]} if i else {})); im+=1
        O.append(d)
    return O
def presente(titre): return titre if titre[-1] in '?!…' else titre.rstrip('.')+'.'
def eleve(m,i): return M[m]['eleves'][i%3]
PAYS=sorted(MO,key=lambda k:(hash_(k)) ) if False else sorted(MO,key=lambda k:sum(ord(c)*(i*37+11) for i,c in enumerate(k))%197)
def base(num,serie,i):
    a=A[num]; m=CH[a['chap']]['matiere']; return a,m,eleve(m,num+i)
def cles(a,g):
    L=[x for x in propre(g) if 2<=len(x)<=24 and x.lower() not in OUTILS]
    if len(L)<2:
        for p in phrases(texte(a,'explication')): L=propre(L+(enumere(p) or []))
    if len(L)<2: L=propre(L+[x for x in re.findall(r'«\s?([^»]{3,24}?)\s?»',net(a['explication']))])
    return (L if len(L)>1 else L+['Mon sujet',"Un exemple","Ce que j'ai appris"])[:6]
def devoir(i,num):
    a,m,e=base(num,'devoir',0); t=texte(a,'explication'); g=[net(x) for x in re.findall(r'<b>(.*?)</b>',a['explication'])]; P=pages(t,125,8); n=E[e]['nom']; mat=M[m]['titre']
    pg=[dict(texte=f"Bonjour à tous ! Je m'appelle {n}.",etape='1. Je dis bonjour',dessin=dict(type='question',texte=f"Je regarde la classe et je souris")),
        dict(texte=f"Aujourd'hui, je vous présente : {presente(a['titre'])}",etape="2. J'annonce mon sujet",dessin=dict(type='image',src=num,legende=mat))]
    pg+=[dict(texte=p,etape="3. J'explique",dessin=d) for p,d in zip(P,dessins(P,g,num))]
    s=pages(texte(a,'savais'),125,2)
    pg+=[dict(texte=p,etape='4. Le savais-tu ?',dessin=dict(type='mot',mot='Le savais-tu ?',src=num,zoom=[60,40]) if not k else dict(type='question',texte='Étonnant, non ?')) for k,p in enumerate(s)]
    pg+=[dict(texte="Merci de m'avoir écouté ! Avez-vous des questions ?",etape='5. Je conclus',dessin=dict(type='question',texte='Je laisse la classe poser ses questions')),
         dict(texte='À toi ! Présente le devoir avec ces mots.',pause=9,etape='À toi de jouer !',dessin=dict(type='mots',mots=cles(a,g)))]
    return dict(id=f'devoir-{i:03}',serie='devoir',lecon=num,matiere=m,eleve=e,titre=a['titre'],badge='Mon devoir : '+mat,accroche=a['titre'],consigne='Lis avec moi, mot après mot !',pages=pg,bravo=dict(texte='Tu sais présenter ton devoir !'),carte=num,fin='Présente ton devoir comme un pro !',relu=False,controle='auto')
def com(i,genre,x):
    pays=PAYS[i%len(PAYS)]
    if genre=='cours':
        a,m,e=base(x,'com',1); t=texte(a,'explication'); g=[net(y) for y in re.findall(r'<b>(.*?)</b>',a['explication'])]; P=pages(t,125,9)[:3]
        return dict(id=f'com-{i:03}',serie='com',genre='cours',lecon=x,matiere=m,eleve=e,titre=a['titre'],badge=f"{E[e]['nom']} présente son cours",accroche=a['titre'],pages=[dict(texte=p,dessin=d) for p,d in zip(P,dessins(P,g,x))]+[dict(texte=(pages(texte(a,'savais'),125,1) or ['Et toi, tu le savais ?'])[0],dessin=dict(type='question',texte='Tu le savais ?'))],bravo=dict(texte='Ton exposé est super clair !'),carte=x,pays=pays,relu=False,controle='auto')
    if genre=='jeu':
        k=x; m='ia'; x=sorted(A)[(i*17)%623]; e=list(E)[(i*7)%25]; prof='riko'
        return dict(id=f'com-{i:03}',serie='com',genre='jeu',lecon=x,matiere=m,eleve=M[m]['eleves'][i%3],titre=k['titre'],badge='Mon jeu préféré',accroche=k['accroche'],pages=[dict(texte=f"Aujourd'hui, je vous montre un jeu de l'école de Riko : {k['titre']} !",dessin=dict(type='question',texte=k['accroche'])),dict(texte=f"{k['accroche'] if k['accroche'][-1] in '.!?' else k['accroche']+'.'} On y joue dès {k['age']} ans !",dessin=dict(type='liste',lignes=[k['titre'][:34],f"Dès {k['age']} ans"],puces=True))],jeu=dict(intro="J'y joue avec Riko !",titre=k['titre'],texte=k['accroche'],kit=k['id'],debut=9,duree=8),bravo=dict(texte='Tu apprends en jouant !'),carte=x,pays=pays,relu=False,controle='auto')
    p=MO[x]; m='monde'; n=sorted(A)[(i*29)%623]
    return dict(id=f'com-{i:03}',serie='com',genre='monde',lecon=n,matiere=m,eleve=eleve(m,i),titre=p['nom'],badge='Je découvre le monde',accroche=f"Direction : {p['nom']} !",pages=[dict(texte=f"Capitale : {p['capitale']}. On y parle : {p['langues']}.",dessin=dict(type='image',src=f'assets/monde/pays-{x}.webp',legende=p['nom'])),dict(texte=couper(p['culture'],110)[0],dessin=dict(type='mots',mots=[p['capitale'].split(' (')[0],p['continent']])),dict(texte=f"À table ! {p['plat'].rstrip('.')}.".replace('..','.'),dessin=dict(type='mots',mots=[plat(p['plat'])]))],bravo=dict(texte='Un vrai globe-trotteur !'),carte=n,pays=x,relu=False,controle='auto')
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
