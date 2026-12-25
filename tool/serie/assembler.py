"""Assemble les 360 épisodes : textes de sNN.txt + leçons de l'application -> JSON complet (script, voix, storyboard)."""
import json,re,sys,os,collections
ICI=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(ICI,'../..')
lis=lambda p:json.load(open(p,encoding='utf8'))
J=lis(R+'/assets/data/ia-enfants.json'); A={a['num']:a for a in J['activites']}
CH=J['chapitres']; MAT={}
for i,c in enumerate(CH): MAT[c['n']]=c['matiere']
CARTES=lis(R+'/assets/data/cartes.json'); VOIX=lis(ICI+'/voix.json')
PROF=dict(francais='Plume',maths='Bruno',histoire='Lupo',geographie='Flore',biologie='Cannelle',techno='Baptiste',logique='Pico',ia='Pixel',monde='Barnabé',temps='Dormette',emc='Laina',securite='Rocky',cuisine='Fraisie',chimie='Citronella',anglais='Myrtillou',espagnol='Tomatina',contes='Potiron',argent='Pommeline',art='Aubergina',sport='Orangine',apprendre='Poirella',citoyennete='Broco',musique='Pisette',terre='Champi',cultures='Barnabé',langues='Barnabé')
MATIERE=dict(francais='Français',maths='Maths',histoire='Histoire',geographie='Géographie',biologie='Sciences de la vie',techno='Technologie',logique='Logique',ia='Intelligence artificielle',monde='Le monde',temps='Le temps',emc='Vivre ensemble',securite='Sécurité',cuisine='Cuisine',chimie='Chimie',anglais='Anglais',espagnol='Espagnol',contes='Contes',argent='Argent',art='Art',sport='Sport',apprendre='Apprendre à apprendre',citoyennete='Citoyenneté',musique='Musique',terre='Terre et espace',cultures='Cultures du monde',langues='Langues du monde')
DECORS=dict(fa=('Forêt d\'automne','decor-foret-automne.jpg'),fp=('Forêt de printemps','decor-foret-printemps.jpg'),fh=('Forêt d\'hiver','decor-foret-hiver.jpg'),fn=('Forêt la nuit','decor-foret-nuit.jpg'),jf=('Jardin de fleurs','decor-jardin-fleurs.jpg'),po=('Potager','decor-potager.jpg'),ri=('Rivière','decor-riviere.jpg'),ci=('Le ciel','decor-ciel.jpg'),te=('Maison-terrier','decor-terrier.jpg'),vc=('Village-champignons','decor-village-champignons.jpg'),ef=('École de la forêt','decor-ecole-foret.jpg'),sf=('Scène de la fête','decor-scene-fete.jpg'),ch=('Château des Brumes','decor-chateau-brumes.jpg'),pt=('Portail du temps','decor-portail-temps.jpg'),an=('Ville antique','decor-ville-antique.jpg'),mo=('Village du Moyen Âge','decor-moyen-age.jpg'),gr=('Grotte aux cristaux','decor-grotte.jpg'),fo=('Forge des inventeurs','decor-forge.jpg'),me=('Bord de mer','decor-mer.jpg'),es=('Espace','decor-espace.jpg'),de=('Désert','decor-desert.jpg'),mg=('Montagne','decor-montagne.jpg'),vi=('Ville','decor-ville.jpg'),bi=('Bibliothèque de l\'Arbre-Livre','decor-bibliotheque.jpg'),tm=('Temple de l\'élément','decor-temple.jpg'),mu=('Musée','decor-musee.jpg'),la=('Laboratoire','decor-laboratoire.jpg'),ma=('Marché','decor-marche.jpg'))
SAISONS=[
('Terre','La forêt qui oubliait ses noms','Une feuille tombe de l\'Arbre-Livre, et la forêt oublie ce qu\'elle est. Lina et Noé réapprennent le vivant, un nom après l\'autre.','Roi Caillasse'),
('Terre','Le voyage dans le temps','Le portail du temps s\'ouvre. De la Préhistoire à nos jours, il faut remettre les siècles dans l\'ordre pour apaiser le Roi Caillasse.','Roi Caillasse'),
('Feu','La forge des inventeurs','Toutes les inventions sont en panne. On répare, on construit, on comprend comment marchent les choses.','Grogne-Braise'),
('Feu','Les machines qui rêvent','Écho, une machine très polie, apprend à créer avec les enfants. Mais qui a vraiment les idées ?','Grogne-Braise'),
('Eau','La ronde de l\'eau','Dame Tempête a mélangé la glace, l\'eau et la vapeur. On suit une goutte nommée Perle.','Dame Tempête'),
('Eau','Le port des larmes','Compter, partager, se parler, s\'entraider : au port, on apprend à vivre ensemble. Et à comprendre une colère.','Dame Tempête'),
('Air','Le pays où l\'on vole les mots','Le Baron Bourrasque souffle les lettres, les points et la fin des contes. Il faut les rattraper.','Baron Bourrasque'),
('Air','Le concert du bout du monde','Musique, anglais, espagnol : pour suivre le château qui voyage, il faut savoir écouter.','Baron Bourrasque'),
('Éther','La clé des étoiles','Le Comte Éclipse a posé un couvercle sur le Soleil. Planètes, ombres et échecs mènent à lui.','Comte Éclipse'),
('Éther','L\'école du ciel','Apprendre à apprendre, choisir ensemble, dire bonjour partout : la dernière porte des cinq éléments.','Comte Éclipse'),
('Amour','Le jardin aux mille tables','Familles, fêtes, voisins, voyages : on entre dans le cœur du Grand Brumeux.','Grand Brumeux'),
('Lumière','La princesse et la septième lumière','Tout ce que l\'on a appris sert maintenant dans la vraie vie. Au bout du chemin : Solène.','La Brume')]
GESTE=dict(Terre='Pouvoir_Terre',Feu='Pouvoir_Feu',Eau='Pouvoir_Eau',Air='Pouvoir_Air',**{'Éther':'Pouvoir_Lumiere','Amour':'Pouvoir_Nature','Lumière':'Pouvoir_Lumiere'})
COULEUR=dict(Terre='poussière d\'or et feuilles',Feu='étincelles orange',Eau='gouttes bleues suspendues',Air='rubans de vent blancs',**{'Éther':'poussière d\'étoiles violette','Amour':'pétales roses','Lumière':'grand halo doré'})
VILAIN={
'Roi Caillasse':["Je suis la pierre. La pierre n'oublie rien… sauf ce que je décide !","Personne ne passera. Asseyez-vous, et devenez des cailloux !","Des noms ? Pourquoi faire ? Moi, je n'en ai plus besoin !","Vous êtes bien petits, pour déplacer une montagne !","Encore vous ? Je vais faire trembler le sol !"],
'Grogne-Braise':["Tout ce que vous réparez, moi, je le brûle !","Grrr ! Il fait trop froid dans ce monde sans moi !","Vos inventions ? De la fumée ! De la fumée !","Ne me dites pas de me calmer ! Je suis très calme !","Encore une idée ? Au feu, les idées !"],
'Dame Tempête':["La mer n'obéit à personne. Et surtout pas à vous.","Je mélange tout. C'est ma façon de ranger.","Pleurer ? Moi ? C'est de la pluie.","Une vague de plus, et vous n'y penserez plus.","Laissez-moi. Je suis très bien toute seule."],
'Baron Bourrasque':["Je n'ai pas le temps ! J'ai des phrases à renverser !","Pfiou ! Envolés, vos beaux mots !","Parlez plus vite ! Encore plus vite !","Mon cher public, admirez : le silence !","Vous m'écoutez ? Personne ne m'écoute jamais."],
'Comte Éclipse':["Bonsoir. Il fera nuit encore un moment.","À quoi bon chercher ? On ne voit rien.","J'ai toujours un coup d'avance.","Les étoiles s'éteignent très bien, vous savez.","Ne levez pas les yeux. Il n'y a rien."],
'Grand Brumeux':["Oubliez… C'est si reposant, d'oublier…","Personne ne se souvient de moi. Pourquoi se souvenir de vous ?","Ce livre sera blanc. Tout blanc.","Qui êtes-vous, déjà ? Et moi ?","Dans la brume, tout le monde est seul."],
'La Brume':["Tu ne te souviens plus, n'est-ce pas ?","Reste ici. Ne bouge plus. Oublie.","Ce n'est pas la peine de demander de l'aide…","Personne ne viendra.","La dernière page restera blanche…"],
'Le Boudeur':["Hmpf ! Je boude, et c'est très bien comme ça !","C'est pas juste ! C'est jamais juste !","J'ai rien fait ! Enfin… presque rien !","Moi, j'aide personne ! Sauf si on me le demande gentiment…","Hmpf ! C'est encore moi, et alors ?"]}
RIKO=["Regarde bien, Lina. La réponse est peut-être sous tes yeux.","Pas de panique ! Un problème, c'est une porte. Il suffit de trouver la poignée.","Ouvre ta page, écoute, et essaie. Moi, je reste à côté.","Je connais quelqu'un qui va pouvoir nous aider !","On respire. Et on commence par ce qu'on sait déjà.","Oh là là, mes oreilles frémissent : il y a une leçon là-dessous !","Personne ne sait tout. Mais ensemble, on sait beaucoup !","Et si on posait la question à notre professeur ?","Tu te trompes ? Parfait, on sait déjà où ne pas chercher !","Vite, à l'école ! Enfin… vite, mais on regarde avant de traverser."]
INTRO=dict(Plume="Ah, les mots ! Approchez, ils ne mordent pas.",Bruno="Asseyez-vous. On va compter tranquillement.",Lupo="Remontons le temps, voulez-vous ?",Flore="Dépliez la carte, on part en voyage !",Cannelle="Chut… observez. La nature nous répond.",Baptiste="Passez-moi les outils, on va comprendre comment ça marche !",Pico="Un indice, une question, une réponse. Allons-y.",Pixel="Bonjour ! On allume l'écran, et surtout, on allume son cerveau.",Barnabé="Le monde est grand, et il a très envie de vous rencontrer.",Dormette="Bâille… pardon ! Le temps passe, profitons-en.",Laina="Installez-vous en rond. Ici, tout le monde peut parler.",Rocky="Attention, on regarde, on réfléchit, et après on agit !",Fraisie="Lavez-vous les mains, on se régale d'abord avec les yeux !",Citronella="Lunettes sur le nez ! La science commence.",Myrtillou="Hello, my friends ! Ready ?",Tomatina="¡Hola, amigos! ¿Listos?",Potiron="Approchez du feu. J'ai une histoire pour vous.",Pommeline="On ouvre son porte-monnaie… et son petit carnet !",Aubergina="Regardez cette couleur. Elle n'attendait que vous.",Orangine="On s'échauffe ! Le corps d'abord, la tête aussi.",Poirella="On a le droit de se tromper, ici. C'est même conseillé.",Broco="Une question, une main levée, et on décide ensemble.",Pisette="Écoutez… vous entendez ? C'est la leçon qui commence.",Champi="Levez la tête. Tout commence là-haut… ou juste sous vos pieds.")
SOLENE=["Lina… Noé… Je vois votre lumière, de ma fenêtre !","Une étoile s’est allumée dans ma tour. Merci !","Les machines tournent à nouveau. J’entends leur chanson.","Il fait moins froid, ici. Le feu est redevenu doux.","L’eau monte jusqu’à moi. Elle sent la mer et le courage.","J’ai bu une goutte de votre pluie… et j’ai retrouvé ma voix !","Tous vos mots sont arrivés. Je les ai rangés près de mon cœur.","J’ai ouvert la fenêtre. Chantez encore !","Je vois le Soleil. Comme il m’avait manqué…","Cinq lumières ! Il ne reste que la porte du cœur.","Il a pris ta main, Lina. Personne ne l’avait fait depuis si longtemps.","La septième lumière, c’est toi qui l’as allumée. Et maintenant, passe-la à quelqu’un !"]
GLB_PRETS=set(collections.OrderedDict.fromkeys('hulotte boulon trinoisette pistache moustache meprise quidonc clairette trois-pistes chutt fraisie carotine pisette citronella myrtillou aubergina cerisette pommeline poirella chataigna'.split()))
FILLES='Awa Sofia Chloé Mei Fatou Inès Emma Priya Aya Jade Lucia Zoé'.split(); GARS='Kenji Adam Ibrahim Lucas Hugo Rayan Tom Léo Malik Nathan Samuel'.split()
AMIS=[x for p in zip(FILLES,GARS+['Samuel']) for x in p][:23]
CPS=14.5
def net(t): return re.sub(r'\s+',' ',re.sub('<[^>]+>','',t or '')).strip()
def slug(t):
    import unicodedata
    return re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFD',t).encode('ascii','ignore').decode().lower()).strip('-')
def phrases(t,maxi):
    out='';
    for p in re.split(r'(?<=[.!?…])\s+(?=[A-ZÀ-ÝŒ«¿¡0-9])',net(t)):
        if 'renard' in p.lower(): continue
        if out and len(out)+len(p)>maxi: break
        out+=(' ' if out else '')+p
    return out
brut=[]
for s in range(1,13):
    for l in open(f'{ICI}/s{s:02d}.txt',encoding='utf8').read().strip().split('\n'):
        l=l.replace("'","’").split('|'); brut.append((s,int(l[0]),*l[1:]))
vus=set(); E=[]; communes={}
def commune(qui,t): communes[(qui,t)]=1; return t
for i,(s,num,titre,dec,acc,pb,lina,res) in enumerate(brut):
    ep=i%30+1; elt,_,_,chef=SAISONS[s-1]; a=A[num]; m=MAT[a['chap']]; prof=PROF[m]; c=CARTES[str(num)]
    texte=' '.join([acc,pb,lina,res]); fin_monde=ep==30 and s%2==0
    vil='Le Boudeur' if 'Boudeur' in texte else chef
    if (s==12 and ep>=26) or fin_monde: parle=False
    else: parle=True
    ami=[x for x in AMIS if re.search(r'\b'+x+r'\b',texte)][:1] or [AMIS[i%23]]
    eleves=['Lina','Noé']+ami
    reprise=num in vus; vus.add(num)
    # voix de Simon déjà enregistrée ; écartée quand la phrase parle d'un renard
    vieux=net(a['bulle'])+' '+net(a['voix']); reuse='renard' not in vieux.lower()
    it=a.get('items') or []; rep=a.get('reponses') or []; q=None
    if a['type']=='vraifaux' and it:
        k=next((k for k in range(len(it)) if rep[k]==(i%2==0) and 'renard' not in str(it[k]).lower()),0)
        q=(net(it[k] if isinstance(it[k],str) else it[k].get('texte','')),bool(rep[k]))
    S=[]  # répliques : séquence, qui, texte, voix existante, phrase commune
    def dit(seq,qui,t,exist=None,com=False):
        S.append(dict(seq=seq,qui=qui,texte=t.replace("'","’"),**({'existe':exist} if exist else {}),**({'commune':True} if com else {})))
        if com: communes[(qui,t)]=1
    dit(1,'Narrateur',acc); dit(1,'Narrateur',pb)
    if parle: dit(1,vil,VILAIN[vil][i%5],com=True)
    dit(1,'Riko',RIKO[(i*3)%10],com=True)
    dit(2,prof,INTRO[prof],com=True)
    if reuse: dit(2,'Narrateur',vieux,exist=f'cours-{num}')
    dit(2,prof,phrases(a['explication'],420 if reuse else 560))
    sv=phrases(a.get('savais'),220)
    ami0=ami[0]
    if sv:
        dit(2,ami0,'Le saviez-vous ?',com=True); dit(2,prof,sv)
    dit(3,'Lina',lina)
    if q:
        dit(3,'Riko','À toi ! Vrai ou faux ?',com=True); dit(3,'Noé',q[0]); dit(3,'Riko','C’est vrai ! Bravo !' if q[1] else 'C’est faux ! Bien vu !',com=True)
    else:
        dit(3,'Riko','À toi de jouer, maintenant !',com=True); dit(3,'Noé',net((a.get('etapes') or [a['apprendre']])[0]))
    v=c['vege']
    dit(3,'Narrateur',f"Deux cartes s’allument. {c['nom']}, pouvoir : {c['pouvoir'].rstrip(' ?!.')}. Et son ami du potager, {v['nom']}.")
    dit(3,'Narrateur',res)
    if ep==30: dit(3,'Solène',SOLENE[s-1])
    if i<359: dit(3,'Narrateur',f"Au prochain épisode : {brut[i+1][2]}.")
    # storyboard
    dn,df=DECORS[dec]; dur=lambda t:len(t)/CPS+.5
    T=[dur(r['texte']) for r in S]; gp=GESTE[elt]; P=[]
    def plan(seq,cadre,qui,geste,quoi,son,ids,mini): P.append(dict(seq=seq,cadre=cadre,qui=qui,geste=geste,action=quoi.replace("'",'’').replace('?.','?'),son=son,repliques=ids,s=max(mini,round(sum(T[k] for k in ids)+.8))))
    idx=lambda seq:[k for k,r in enumerate(S) if r['seq']==seq]
    plan(1,'Générique',['Lina','Noé','Riko'],'Vole, Coucou','L’Arbre-Livre s’ouvre, les sept lumières tournent autour du titre.','Thème de la série (toujours le même)',[],12)
    a1,a2,a3=idx(1),idx(2),idx(3)
    plan(1,'Plan large, la caméra descend lentement',[], '—',f'{dn}. On découvre le détail étrange dont parle le narrateur.','Piano et accordéon doux',[a1[0]],7)
    plan(1,'Plan moyen, puis gros plan sur les visages',eleves,'Surprise, Reflechit','Le problème apparaît. Les couleurs du décor pâlissent.','La musique se suspend',[a1[1]],7)
    if parle: plan(1,'Contre-plongée',[vil],'Colere, Pouvoir_Charge',f'{vil} surgit, la lumière baisse.','Grondement, tambour',[a1[2]],6)
    plan(1,'Plan épaule',['Riko','Lina'],'Coucou, Parle_Joyeux','Riko arrive en bondissant et montre l’école.','Pizzicatos joyeux',[a1[-1]],5)
    plan(2,'Travelling latéral',eleves+['Riko'],'Court, Saut, Traverse_Portail','Le trajet jusqu’au professeur : on traverse le monde en courant, un petit gag en chemin.','Musique rapide, bruits de pas',[],10)
    plan(2,'Plan moyen fixe, tableau derrière',[prof]+eleves,'Parle_Joyeux, Reflechit',f'Le cours de {prof}. Les mots importants s’écrivent à l’écran : {a["titre"]}.','Musique calme, basse',a2[:-2] if sv else a2,20)
    if sv: plan(2,'Gros plan sur l’objet de la leçon',[prof,ami0],'Surprise, Applaudit','Une image surprenante illustre le « Le saviez-vous ? ».','Petite clochette',a2[-2:],7)
    q3=4 if q else 3
    plan(3,'Plan rapproché, légère avancée',['Lina'],'Parle_Joyeux, Saut','Lina a compris. Elle explique à voix haute.','Montée des cordes',[a3[0]],6)
    plan(3,'Face caméra, regard vers l’enfant',['Riko','Noé'],'Reflechit, Applaudit','La question s’affiche. Trois secondes de silence pour répondre.','Tic-tac doux puis carillon',a3[1:q3],11)
    plan(3,'Tour de caméra autour des cartes',[c['nom'],v['nom'],'Lina'],f'Tire_Une_Carte, {gp}, Ultra_Transformation',f'{c["nom"]} et {v["nom"]} sortent des cartes. Transformation Ultra : {COULEUR[elt]}.','Orchestre complet, chœur',[a3[q3]],14)
    reste=a3[q3+1:]
    if fin_monde or parle: plan(3,'Ralenti, puis caméra qui tourne',[vil,'Lina',c['nom']],f'Ultra_Attaque, Bouclier, {gp}',(f'Le grand duel : la carte retient la vague de {chef}, et Lina avance, la main tendue.' if fin_monde else f'{vil} souffle sa brume. Le savoir de Lina devient un bouclier de lumière. Personne n’est blessé.'),'Percussions, puis silence d’une seconde',[],16 if fin_monde else 12)
    else: plan(3,'Caméra qui tourne',['Lina',c['nom'],v['nom']],'Ultra_Vol, Danse_Pas','Les deux cartes ouvrent un chemin de lumière dans la brume.','Chœur doux',[],12)
    plan(3,'Plan large, retour des couleurs',eleves+(['Solène'] if ep==30 or(s==12 and ep==29) else []),'Calin, Danse_Pas, Rire','Le problème est résolu. Le décor retrouve ses couleurs.','Thème de la série, piano',reste[:-1] if i<359 else reste,8)
    if i<359: plan(3,'Carton de fin',[], '—','La feuille de l’Arbre-Livre se pose, avec le titre du prochain épisode.','Dernière note d’accordéon',reste[-1:],5)
    plan(3,'Générique de fin',['Lina','Noé','Riko'],'Danse_Pas, Coucou','Les personnages saluent. La carte gagnée s’ajoute à l’album.','Thème de la série',[],9)
    perso=eleves+['Riko',prof]+([vil] if parle or fin_monde else [])
    if s==12 and ep>=28: perso+=['Solène','Orso']
    elif 'Solène' in texte or ep==30: perso.append('Solène')
    def sorte(x):
        if x in('Lina','Noé') or x in AMIS: return 'élève'
        if x in PROF.values(): return 'professeur'
        return 'personnage'
    def pret(x): return x in('Riko','Grand Brumeux') or sorte(x) in('élève','professeur')
    PS=[dict(nom=x,role=sorte(x),glb=pret(x)) for x in dict.fromkeys(perso)]
    PS+=[dict(nom=c['nom'],role=f"carte animal : {c['animal']}",glb=slug(c['nom']) in GLB_PRETS),dict(nom=v['nom'],role=f"carte Végéfruité : {v['animal']}",glb=slug(v['nom']) in GLB_PRETS)]
    neuf=sum(len(r['texte']) for r in S if 'existe' not in r and 'commune' not in r)
    E.append(dict(id=f's{s:02d}e{ep:02d}',n=i+1,saison=s,episode=ep,titre=titre,element=elt,resume=f'{acc} {pb}',fin=res,lecon=dict(num=num,titre=a['titre'].replace("'","’"),matiere=MATIERE[m],objectif=a['apprendre'].replace("'","’"),**({'reprise':True} if reprise else {})),decor=dict(nom=dn,fichier=df),cartes=dict(animal=c['nom'],vege=v['nom'],pouvoir=c['pouvoir']),personnages=PS,script=S,storyboard=P,duree=sum(p['s'] for p in P),aEnregistrer=neuf))
# les épisodes déjà mis en scène (episodes/*.mjs) : le vrai script et les vraies scènes remplacent l'ébauche
FAITS=lis(ICI+'/realises.json')
for e in E:
    if e['id'] not in FAITS: continue
    f=FAITS[e['id']]; D=lis(f"{ICI}/dialogues/{e['id']}.json"); qui={k:(n,t if isinstance(t,str) else t['texte']) for n,L in D.items() if isinstance(L,dict) for k,t in L.items()}
    ordre=re.findall(r"dit: '(\w+)'",open(f"{ICI}/episodes/{e['id']}.mjs",encoding='utf8').read()); blocs=open(f"{ICI}/episodes/{e['id']}.mjs",encoding='utf8').read(); blocs=re.split(r'persos: (?:\{|\w+\()',blocs)[1:]
    n=len(f['scenes']); assert set(ordre)<=set(qui),(e['id'],set(ordre)-set(qui)); assert len(blocs)==n,(e['id'],len(blocs))
    S=[];P=[]
    for i,b in enumerate(blocs):
        ids=re.findall(r"dit: '(\w+)'",b); seq=1+i*3//n; a=len(S)
        S+=[dict(seq=seq,qui=qui[k][0],texte=re.sub(r'\[[^\]]*\] ?','',qui[k][1]).replace("'",'’'),enregistre=True) for k in ids]
        P.append(dict(seq=seq,cadre=f'Scène {i+1}',qui=list(dict.fromkeys(r['qui'] for r in S[a:] if r['qui']!='Narrateur')),geste='Marche, parle avec les mains',action=f['scenes'][i],son='Piano et accordéon doux',repliques=list(range(a,len(S))),s=round(sum(len(r['texte'])/CPS+.5 for r in S[a:])+2)))
    noms=list(dict.fromkeys(r['qui'] for r in S if r['qui']!='Narrateur'))
    e.update(resume=f['resume'],fin=f['fin'],decor=dict(nom=f['decor'][0],fichier=f['decor'][1]),script=S,storyboard=P,duree=sum(x['s'] for x in P),aEnregistrer=0,filme=True,personnages=[dict(nom=x,role='élève' if x in('Lina','Noé') else 'professeur' if x in PROF.values() else 'personnage',glb=x!='Solène') for x in noms])
if __name__=='__main__':
    dest=sys.argv[1]; os.makedirs(dest,exist_ok=True)
    com=sum(len(t) for _,t in communes)
    for s in range(1,13):
        with open(f'{dest}/s{s:02d}.json','w',encoding='utf8') as f: f.write('[\n'+',\n'.join(json.dumps(e,ensure_ascii=False,separators=(',',':')) for e in E if e['saison']==s)+'\n]\n')
    ix=dict(titre='L’école de Riko et les 7 éléments',phrasesCommunes=com,aEnregistrer=sum(e['aEnregistrer'] for e in E),
      saisons=[dict(n=k+1,element=x[0],titre=x[1].replace("'","’"),resume=x[2].replace("'","’"),adversaire=x[3],duree=sum(e['duree'] for e in E if e['saison']==k+1),aEnregistrer=sum(e['aEnregistrer'] for e in E if e['saison']==k+1)) for k,x in enumerate(SAISONS)],
      voix=[dict(personnage=k,voix=v[0],id=v[1],jeu=v[2].replace("'","’")) for k,v in VOIX.items()],
      decors=[dict(nom=a,fichier=b,episodes=sum(e['decor']['nom']==a.replace("'","’") or e['decor']['nom']==a for e in E)) for a,b in DECORS.values()],
      phrases=[dict(qui=q,texte=t.replace("'","’")) for q,t in communes],
      episodes=[dict(id=e['id'],n=e['n'],titre=e['titre'],matiere=e['lecon']['matiere'],lecon=e['lecon']['num'],decor=e['decor']['nom']) for e in E])
    json.dump(ix,open(f'{dest}/index.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
    d=[e['duree'] for e in E]; print('durée',min(d),sum(d)/360,max(d)); print('à enregistrer',ix['aEnregistrer'],'communes',com, 'existant',sum(len(r['texte']) for e in E for r in e['script'] if 'existe' in r))
    print('narrateur neuf',sum(len(r['texte']) for e in E for r in e['script'] if r['qui']=='Narrateur' and 'existe' not in r), 'profs',sum(len(r['texte']) for e in E for r in e['script'] if r['qui'] in PROF.values() and 'commune' not in r))
    print([e['id'] for e in E if any(not r['texte'] for r in e['script'])], [e['id'] for e in E if 'renard' in json.dumps(e['script']).lower()])
    print('ép1',E[0]['aEnregistrer'],E[0]['duree'],'s1',ix['saisons'][0])
