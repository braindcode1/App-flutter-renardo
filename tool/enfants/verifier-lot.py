"""Contrôle un lot : python3 tool/enfants/verifier-lot.py 07 → 0 erreur attendu."""
import json,glob,os,re,sys
D=os.path.dirname(os.path.abspath(__file__)); R=D+'/../..'; lot=f'{int(sys.argv[1]):02}'; A={a['num']:a for a in json.load(open(R+'/assets/data/ia-enfants.json'))['activites']}; M=json.load(open(D+'/matieres.json')); MO=json.load(open(R+'/assets/data/monde.json')); T=json.load(open(R+'/assets/data/tutos-jeux.json'))['videos']; ch={c['n']:c['matiere'] for c in json.load(open(R+'/assets/data/ia-enfants.json'))['chapitres']}
E=[]; F=sorted(glob.glob(f'{D}/lots/{lot}/*.json')); LIM=dict(mots=(1,6,26),liste=(2,5,34),etapes=(2,4,24),cycle=(3,5,16))
def dessin(i,k,d):
    e=lambda m:E.append(f'{i} page {k} : {m}'); t=d.get('type')
    if t in('image','mot'):
        if t=='mot' and not 1<len(d.get('mot') or '')<=26: e('mot : 2 à 26 lettres')
        s=str(d.get('src','')); f=A.get(int(s),{}).get('image') if s.isdigit() else s
        if s and not (f and os.path.exists(f'{R}/{f}')): e(f'image absente {s}')
        if len(d.get('legende') or '')>34: e('légende trop longue (34)')
    elif t in LIM:
        a,b,c=LIM[t]; L=d.get('mots' if t=='mots' else 'lignes') or []
        if not a<=len(L)<=b: e(f'{t} : {a} à {b} éléments, il y en a {len(L)}')
        for x in L:
            if len(x)>c: e(f'{t} : « {x} » dépasse {c} lettres')
    elif t=='compare':
        for q in(d.get('gauche') or {},d.get('droite') or {}):
            if not q.get('titre') or len(q['titre'])>18 or len(q.get('lignes',[]))>3 or any(len(l)>26 for l in q.get('lignes',[])): e('compare : titre ≤ 18, 3 lignes ≤ 26')
        if len(d.get('signe') or '')>3: e('compare : signe ≤ 3 lettres')
    elif t=='calcul':
        if not 1<=len(d.get('etapes') or [])<=4 or any(len(x)>26 for x in d['etapes']): e('calcul : 1 à 4 étapes ≤ 26')
    elif t=='frise':
        L=d.get('dates') or []
        if not 2<=len(L)<=4 or any(len(x['date'])>12 or len(x['texte'])>30 for x in L): e('frise : 2 à 4 dates, date ≤ 12, texte ≤ 30')
    elif t=='parts':
        if not 2<=d.get('total',0)<=12 or not 0<=d.get('prises',-1)<=d['total']: e('parts : total 2 à 12')
    elif t=='question':
        if not d.get('texte') or len(d['texte'])>60: e('question : texte ≤ 60')
    else: e(f'dessin inconnu {t}')
for f in F:
    v=json.load(open(f)); i=v['id']; P=v['pages']; e=lambda m:E.append(f'{i} : {m}')
    if v['lecon'] not in A: e('leçon inconnue')
    if v['eleve'] not in M[v['matiere']]['eleves']: e("l'élève n'a pas de scène avec ce professeur (matieres.json)")
    if v.get('genre') in(None,'cours') and ch[A[v['lecon']]['chap']]!=v['matiere']: e('matière changée')
    if v.get('jeu') and v['jeu']['kit'] not in T: e('jeu sans vidéo')
    if v.get('pays') and v['pays'] not in MO: e('pays inconnu')
    if not v.get('relu') and v.get('controle')!='auto': e('pas relu')
    if len(v['accroche'])>70: e('accroche > 70 lettres')
    if v['serie']=='com' and not 2<=len(P)<=6: e('com : 2 à 6 pages')
    if v['serie']=='devoir' and not 7<=len(P)<=15: e('devoir : 7 à 15 pages')
    if v['serie']=='devoir' and not P[-1].get('pause'): e('la dernière page doit être « à toi » avec pause')
    if sum(p['dessin'].get('type')=='image' and str(p['dessin'].get('src',v['lecon']))==str(v['lecon']) for p in P)>(6 if v['serie']=='devoir' else 3): e("image du cours répétée : mettre de vrais dessins animés")
    for k,p in enumerate(P):
        if len(p['texte'])>215: E.append(f'{i} page {k} : {len(p["texte"])} lettres (215 au plus)')
        if re.search(r'<|&nbsp|\*\*|renardeau',p['texte'],re.I): E.append(f'{i} page {k} : balise ou ancien nom')
        if re.search(r'[,:;]$',p['texte']) or not re.search(r'[.!?…»)]$',p['texte']): E.append(f'{i} page {k} : phrase coupée')
        dessin(i,k,p['dessin'])
print('\n'.join(E)); print(f'lot {lot} : {len(F)} vidéos, {len(E)} erreur(s)'); sys.exit(bool(E))
