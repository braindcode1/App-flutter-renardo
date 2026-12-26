#!/usr/bin/env python3
"""Construit les ateliers complémentaires depuis les leçons officielles, sans IA ni réseau.
Les exercices d'origine restent prioritaires. Les compléments n'utilisent ni les items
vrai/faux ni leurs réponses : traduction, étapes du carnet et phrases du professeur.
Rejouer ce script après modification du catalogue ; vérifier le diff éditorial.
"""
from pathlib import Path
import collections, html, json, random, re, unicodedata
ROOT=Path(__file__).resolve().parents[1]
BASE=ROOT/'lib/data/ateliers_pratiques.dart'
OUT=ROOT/'lib/data/ateliers_complements.dart'
DATA=ROOT/'assets/data/ia-enfants.json'
lessons=json.loads(DATA.read_text())['activites']
manual={int(n) for n in re.findall(r'DefiPratique\s*\(\s*(\d+),',BASE.read_text())}
def clean(s): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',s))).strip()
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn').strip()
def dart(s): return json.dumps(s,ensure_ascii=False).replace('$',r'\$')
def listdart(xs): return '['+', '.join(dart(x) if isinstance(x,str) else str(x) for x in xs)+']'
def shuffled(original,n):
    arr=original.copy(); random.Random(n*1741+31).shuffle(arr)
    if arr==original: arr=arr[1:]+arr[:1]
    return arr,[arr.index(x) for x in original]
# Pour les premiers chapitres, dont les explications ne sont que peu balisées,
# des manipulations supplémentaires sont rédigées en fonction du cours lui-même.
# Types : paires explicites, classement, construction ou ordre, jamais le quiz source.
EDIT={
1:('relier','Le laboratoire des machines','Associe chaque expression à ce qu’elle désigne.',['Programme qui apprend avec des exemples','Machine fabriquée pour réaliser des tâches','Être qui ressent des émotions'],['Intelligence artificielle','Robot','Personne'],'Une IA n’éprouve pas de sentiments.','Une IA apprend à réaliser une tâche à partir d’exemples ; un robot est une machine ; une personne peut ressentir des émotions.'),
2:('relier','Robot, logiciel ou les deux ?','Relie les trois descriptions.',['Objet mécanique qui bouge','Programme qui reconnaît une image','Machine mobile qui utilise un programme intelligent'],['Robot','IA','Robot avec IA'],'Un robot peut fonctionner sans IA.','Un robot est une machine ; l’IA est un programme. Une machine peut utiliser de l’IA.'),
4:('relier','Les assistants autour de moi','Relie l’outil numérique à son usage.',['Reconnaître un visage','Suggérer une chanson','Repérer des fautes'],['Déverrouillage du téléphone','Application musicale','Correcteur de texte'],'Pense aux usages de ces outils.','Certains outils peuvent utiliser une IA pour reconnaître, recommander ou corriger.'),
5:('ordonner','Le détective des images','Reconstitue les trois étapes de la reconnaissance.',['Observer beaucoup d’exemples de chats','Repérer les indices communs','Comparer les indices d’une nouvelle image'],[], 'Il faut apprendre à partir d’exemples avant de comparer.', 'Le programme apprend à reconnaître des indices visuels à partir d’exemples, puis les utilise sur de nouvelles images.'),
8:('relier','Les bonnes demandes','Associe l’obstacle à une demande utile.',['Explique avec des mots simples.','Donne un exemple du quotidien.','Propose un dessin que je peux comprendre.'],['Des mots trop difficiles','Une idée trop abstraite','Un schéma me serait utile'],'Une demande précise aide à mieux comprendre.','On peut demander une explication adaptée, un exemple concret ou un dessin, puis vérifier.'),
10:('classer','Le coffre-fort de Riko','Range les éléments par type.',['À garder privé','Sujet général sans donnée personnelle'],['Mon adresse','Le système solaire','Mon numéro de téléphone','Les animaux de la forêt'], 'Une adresse ou un numéro identifient une personne.','Les informations personnelles restent privées. On peut parler de sujets généraux sans révéler son identité.', [0,1,0,1]),
11:('relier','Parler avec respect','Associe chaque intention à une formule.',['S’il te plaît, explique autrement.','Merci pour ton aide.','Je ne comprends pas encore.'],['Une demande polie','Un remerciement','Une difficulté à exprimer'],'Même si une IA ne ressent rien, les bonnes habitudes comptent.','Être clair et poli est une bonne habitude pour les échanges avec les personnes.'),
12:('relier','La loupe de la vérification','Relie chaque situation à un bon réflexe.',['Demander de préciser ce qui est incertain','Vérifier dans un livre fiable','Demander à un adulte de confiance'],['L’IA hésite','Une date historique étonnante','Une information importante pour moi'],'Une réponse assurée peut être inexacte.','On vérifie les informations importantes et on demande de l’aide si nécessaire.'),
13:('assembler','Les cartes de multiplication','Complète chaque opération.',['12','20','18'],['3 × 4','4 × 5','3 × 6'],'Utilise les groupes égaux.','3 × 4 = 12 ; 4 × 5 = 20 ; 3 × 6 = 18.'),
14:('ordonner','La dictée de Riko','Place les étapes de la dictée dans l’ordre.',['Préparer les phrases avec un adulte','Écouter et écrire les mots','Comparer et corriger ensemble'],[], 'On prépare avant d’écrire, puis on corrige.', 'La dictée fait travailler l’écoute, l’écriture et la correction.'),
15:('relier','Trois façons de comprendre','Associe chaque méthode à son activité.',['Raconter une aventure','Trouver un objet ou un exemple familier','Répondre à une devinette'],['Une histoire','Un exemple du quotidien','Un petit jeu de questions'],'On peut revoir une notion de plusieurs façons.','Une histoire, un exemple et une devinette permettent de revoir une même idée.'),
16:('relier','Les questions du détective','Relie chaque question à l’indice recherché.',['Une personne','Un lieu','Un moment','Une cause'],['Qui ?','Où ?','Quand ?','Pourquoi ?'],'Qui parle d’une personne, où parle d’un lieu.','Les questions qui, où, quand et pourquoi aident à comprendre un récit.'),
17:('relier','Les premiers mots','Associe les mots anglais à leur sens.',['Chat','Chien','Pomme'],['Cat','Dog','Apple'],'Cat ressemble au mot chat.','Cat signifie chat, dog signifie chien et apple signifie pomme.'),
20:('ordonner','Quatre cases pour une histoire','Remets les moments d’une petite BD dans l’ordre proposé par le cours.',['Le début','L’action','Le problème','La fin'],[],'Une BD commence par présenter le début.','Une bande dessinée raconte une histoire en cases successives.'),
21:('relier','Les rimes d’hiver','Relie les mots qui se terminent par le même son.',['Matin','Manège','Cadeau'],['Sapin','Neige','Gâteau'],'Écoute la dernière syllabe.','Sapin et matin, neige et manège, gâteau et cadeau riment.'),
24:('assembler','Une carte attentionnée','Compose un message simple en trois parties.',['Bonjour !','Je pense à toi.','Joyeux Noël !'],['Salutation','Message personnel','Souhait de fête'],'Commence par saluer.','Une carte peut saluer, partager une attention et souhaiter une belle fête.'),
25:('relier','Repérer les indices','Relie les observations à ce que tu peux examiner.',['Vérifier les doigts et les formes','Lire les mots visibles','Comparer la direction des ombres'],['Des mains étranges','Des lettres mélangées','Une lumière étrange'],'Un indice n’est pas à lui seul une preuve.','Certaines irrégularités invitent à vérifier une image ; elles ne suffisent pas à prouver qu’elle est truquée.'),
26:('classer','Mon image reste à moi','Range les exemples de contenu.',['Image personnelle : demander à un adulte','Sujet sans photo personnelle'],['Photo de mon visage','Dessin d’un arbre','Photo du visage d’un copain','Dessin d’une lune'],'Le visage d’une personne est une information personnelle.','On ne partage pas les images personnelles sans autorisation et aide adulte.',[0,1,0,1]),
27:('relier','Des moments différents','Relie l’activité au besoin principal.',['Se reposer','Bouger','Lire et imaginer'],['Dormir','Jouer dehors','Lire un livre'],'Ton corps et ton esprit ont plusieurs besoins.','Un équilibre de sommeil, de mouvement, de lecture et d’autres activités compte.'),
28:('relier','À qui demander ?','Associe chaque situation à une personne ou un outil adapté.',['Un adulte de confiance','Un outil numérique avec un adulte','Un ami avec qui jouer'],['Je me sens triste','Je veux une idée de dessin','Je veux partager un jeu'],'Les outils ne remplacent pas les personnes.','Une IA peut proposer des idées, mais un adulte ou un proche peut écouter et soutenir.'),
29:('relier','Le bon réflexe en ligne','Relie le message à une réaction prudente.',['Garder mes informations privées','En parler à un adulte','Ne pas ouvrir le lien inconnu'],['On me demande mon adresse','Un message me met mal à l’aise','Un inconnu m’envoie un lien'],'Même si la personne prétend être un ami, parle à un adulte.','Les règles de prudence s’appliquent aux messages de machines et d’inconnus.'),
30:('relier','Mon pacte en trois gestes','Associe la situation au réflexe.',['Vérifier une source','Protéger mes secrets','Demander l’aide d’un adulte'],['Une information étonnante','Une demande de données personnelles','Une situation inquiétante'],'On protège sa vie privée et on vérifie.','Ces trois réflexes sont essentiels dans l’usage des outils numériques.'),
}
# Exercices supplémentaires, rédigés pour les matières encore peu représentées.
EDIT.update({
34:('relier','Qui fait quoi dans ma commune ?','Relie chaque acteur à son rôle.',['Choisir les conseillers par le vote','Choisir le maire','Travailler avec le conseil à la mairie'],['Les citoyens qui votent','Le conseil municipal','Le maire'],'Les citoyens élisent le conseil municipal.','Les citoyens votent pour leurs conseillers, le conseil élit le maire et le maire travaille à la mairie.'),
35:('ordonner','Le chemin du bulletin','Mets dans l’ordre les étapes du vote secret présentées au cours.',['Prendre les bulletins','Choisir en secret dans l’isoloir','Déposer son bulletin dans l’urne'],[],'Le choix doit rester secret.','L’isoloir permet le secret du vote, puis le bulletin est déposé dans l’urne.'),
37:('relier','Le globe de Riko','Associe chaque représentation à sa forme.',['Une boule','Une carte à plat','De grandes étendues d’eau'],['Globe','Planisphère','Océans'],'Le globe a la forme de la Terre.','Un globe représente la planète en boule, un planisphère sur une carte plane, et les océans sont les grandes étendues d’eau.'),
38:('relier','Le voyage des paysages','Relie chaque paysage à des indices.',['Des sommets et des pentes','Des plages et un port','Des champs et des fermes'],['Montagne','Littoral','Campagne'],'Le littoral est au bord de la mer.','Sommets : montagne ; plages et port : littoral ; champs et fermes : campagne.'),
40:('relier','Le voyage des capitales','Associe chaque pays à sa capitale.',['Paris','Madrid','Rome','Berlin'],['France','Espagne','Italie','Allemagne'],'Paris est la capitale de la France.','France : Paris ; Espagne : Madrid ; Italie : Rome ; Allemagne : Berlin.'),
42:('classer','La Terre tourne','Associe chaque situation au jour ou à la nuit.',['Jour','Nuit'],['Notre région est éclairée par le Soleil','Notre région est tournée à l’opposé du Soleil','La lumière du Soleil atteint notre région'], 'La Terre tourne sur elle-même.', 'La partie de la Terre éclairée par le Soleil est en jour, la partie opposée est en nuit.', [0,1,0]),
43:('ordonner','La semaine de Riko','Range ces jours dans leur ordre dans la semaine.',['Lundi','Mercredi','Vendredi','Dimanche'],[],'La semaine commence ici le lundi.','Du lundi au dimanche, mercredi vient avant vendredi.'),
44:('ordonner','Ma frise du temps','Place ces moments du plus ancien au plus récent.',['Avant-hier','Hier','Aujourd’hui','Demain'],[],'Aujourd’hui est le présent.','Avant-hier et hier sont passés, aujourd’hui est le présent, demain est le futur.'),
179:('ordonner','Le train espagnol','Range les nombres du plus petit au plus grand.',['Uno','Tres','Cinco','Ocho'],[],'Uno veut dire un.','Uno = 1, tres = 3, cinco = 5, ocho = 8.'),
257:('classer','La palette du peintre','Trie les couleurs de la palette traditionnelle du cours.',['Couleur primaire','Couleur obtenue par mélange'],['Rouge','Vert','Jaune','Orange','Bleu','Violet'],'Les primaires du cours sont rouge, jaune et bleu.','Dans ce modèle traditionnel de peinture, rouge, jaune, bleu sont primaires ; orange, vert, violet sont obtenus par mélange.',[0,1,0,1,0,1]),
258:('relier','Le tube de peinture magique','Associe chaque mélange à sa couleur.',['Orange','Vert','Violet'],['Rouge + jaune','Jaune + bleu','Bleu + rouge'],'Imagine les mélanges de peinture du cours.','Dans le modèle de peinture présenté : rouge + jaune = orange ; jaune + bleu = vert ; bleu + rouge = violet.'),
259:('classer','Chaud ou froid ?','Trie les couleurs selon l’impression qu’elles évoquent habituellement.',['Couleur chaude','Couleur froide'],['Rouge','Bleu','Orange','Vert','Jaune','Violet'],'Imagine le soleil et la fraîcheur.','Dans cette classification artistique, les rouges, oranges et jaunes sont chauds ; bleus, verts et violets souvent froids.',[0,1,0,1,0,1]),
260:('relier','La boîte à lignes','Associe les exemples à leur forme.',['Droite','Courbe','Brisée'],['Un fil bien tendu','Un arc-en-ciel','Un éclair en zigzag'],'Une ligne courbe est arrondie.','Le fil tendu illustre la droite, l’arc-en-ciel la courbe, l’éclair la ligne brisée.'),
267:('classer','L’orchestre des animaux','Range chaque instrument dans sa famille.',['Cordes','Vents','Percussions'],['Violon','Flûte','Tambour','Guitare','Trompette','Triangle'],'Les cordes vibrent, les vents utilisent le souffle.','Violon et guitare sont des cordes ; flûte et trompette des vents ; tambour et triangle des percussions.',[0,1,2,0,1,2]),
268:('classer','Sons hauts et bas','Associe ces exemples de sons à leur hauteur habituelle.',['Aigu','Grave'],['Petit sifflet','Grondement de l’orage','Chant de la mésange','Son profond d’une contrebasse'],'Le sifflet est un exemple de son aigu.','Le sifflet et le chant de la mésange sont plutôt aigus ; grondement et contrebasse sont plutôt graves.',[0,1,0,1]),
269:('ordonner','Du murmure au son fort','Range les nuances musicales du plus doux au plus fort.',['Pianissimo','Piano','Forte','Fortissimo'],[],'Pianissimo est très doux.','Les nuances indiquent l’intensité : pianissimo, piano, forte, fortissimo.'),
337:('ordonner','Préparer le corps','Remets dans l’ordre les gestes progressifs de l’échauffement du cours.',['Marcher doucement','Trottiner tranquillement','Bouger progressivement les articulations'],[],'On commence doucement.','Un échauffement prépare progressivement le corps. Faites les mouvements avec un adulte ou un enseignant.'),
338:('relier','Les trois actions du stade','Relie chaque situation à l’action.',['Courir','Sauter','Lancer'],['Avancer rapidement vers une ligne','Passer au-dessus d’une petite marque','Envoyer un ballon vers une cible'],'On peut se déplacer, prendre un élan ou envoyer un objet.','Courir, sauter et lancer sont trois actions différentes de l’athlétisme.'),
341:('classer','L’équipe de Riko','Trie les actions selon qu’elles favorisent le jeu collectif.',['Coopération','Action à éviter'],['Faire une passe','Pousser un camarade','Encourager son équipe','Ignorer volontairement les règles'],'On peut jouer pour gagner tout en respectant les autres.','Les passes et encouragements favorisent la coopération. On évite les comportements dangereux ou contraires aux règles.',[0,1,0,1]),
357:('relier','Une bulle de concentration','Associe chaque distraction à un petit changement.',['Couper le bruit de la télévision','Éloigner les objets qui distraient','Choisir une seule activité à la fois'],['La télévision parle','Des jouets encombrent la table','Je veux faire trois choses ensemble'],'Une chose à la fois.','Réduire les distractions et faire une activité à la fois facilite la concentration.'),
358:('ordonner','Le défi mémoire','Remets les étapes de la révision active dans l’ordre.',['Lire la leçon','Fermer le cahier et répondre de mémoire','Rouvrir le cahier et vérifier'],[],'Essaie de te rappeler avant de vérifier.','Se tester de mémoire et corriger aide à apprendre.'),
359:('relier','Les petites révisions','Associe chaque moment à une action.',['Apprendre une notion','Essayer de se rappeler','Réviser de nouveau après un intervalle'],['Aujourd’hui','Demain','Quelques jours plus tard'],'Les révisions sont espacées.','Revoir une notion à plusieurs moments aide à la retenir.'),
367:('ordonner','Traverser avec un adulte','Remets les gestes prudents du cours dans l’ordre.',['Trouver le passage avec un adulte','S’arrêter et regarder dans les deux sens','Traverser avec l’adulte quand la voie est sûre'],[],'Avant de traverser, on s’arrête.','On traverse accompagnés, après s’être arrêtés et avoir vérifié que c’est sûr.'),
368:('relier','Le feu des piétons','Associe chaque feu au comportement approprié.',['Attendre sur le trottoir','Vérifier que la circulation est arrêtée et traverser avec l’adulte'],['Bonhomme rouge','Bonhomme vert'],'Le rouge signifie attendre.','On attend au rouge. Au vert, on vérifie la circulation et on traverse avec son adulte.'),
371:('relier','Si je ne vois plus mon adulte','Relie les étapes du cours à leur geste.',['S’arrêter','Respirer tranquillement','Demander de l’aide à une personne de confiance'],['Je reste sur place','Je calme ma peur','Je cherche une aide sûre'],'Ne cours pas dans tous les sens.','Si on est perdu, on s’arrête, on respire et on cherche l’aide sûre expliquée par son adulte.'),
397:('ordonner','La carte d’un conte','Replace les grands moments d’un conte.',['Présenter le héros et son univers','Faire apparaître un problème','Raconter les aventures','Résoudre le problème'],[],'On présente le héros avant son problème.','Un conte peut suivre une structure : situation initiale, problème, aventures et résolution.'),
401:('assembler','Fabrique ton conte','Relie chaque élément à la place qu’il occupe.',['Un écureuil courageux','Un grand chêne','Il a perdu ses noisettes','Une taupe l’aide'],['Héros','Lieu','Problème','Aide'],'Qui ? Où ? Quel problème ? Qui aide ?','Un héros, un lieu, un problème et une aide sont des ingrédients pour imaginer un conte.'),
565:('classer','Surprise ou inquiétude ?','Trie les situations fictives.',['Une surprise joyeuse et temporaire','Je peux en parler à un adulte de confiance'],['Un cadeau pour un anniversaire','Un secret qui me fait peur','Un gâteau surprise','Un secret qui me rend triste'],'Tu peux toujours demander de l’aide.','Une surprise joyeuse peut attendre sa fête. Un secret qui inquiète ou fait peur peut être dit à un adulte de confiance.',[0,1,0,1]),
567:('ordonner','Respecter la réponse','Remets les gestes de respect dans l’ordre.',['Demander si l’autre est d’accord','Écouter sa réponse sans insister','Respecter son choix'],[],'Tu demandes avant d’agir.','On demande, on écoute et on respecte le oui ou le non. Chacun peut changer d’avis.'),
630:('relier','Des familles différentes','Associe chaque description à sa situation.',['Vit avec une personne qui prend soin de lui','Vit avec deux parents','Partage son temps entre deux foyers'],['Une famille avec un parent','Une famille avec deux parents','Un enfant qui vit dans deux foyers'],'Il existe différentes façons de vivre en famille.','Les familles peuvent avoir des formes différentes. L’essentiel est le soin et le respect.'),
631:('classer','Les règles autour de moi','Associe chaque exemple à son lieu principal.',['À la maison','Dans la rue'],['Ranger ses jouets dans sa chambre','Marcher sur le trottoir','Se laver les mains avant le repas à la maison','Attendre le feu avec un adulte'],'Chaque lieu a ses règles.','Les règles nous aident à vivre ensemble et à nous protéger.',[0,1,0,1]),
633:('relier','Bonjour autour du monde','Associe le mot à sa langue.',['Anglais','Espagnol','Italien','Allemand'],['Hello','Hola','Ciao','Hallo'],'Hola est espagnol.','Hello : anglais ; hola : espagnol ; ciao : italien ; hallo : allemand.'),
667:('ordonner','Compter en chinois','Range ces nombres du plus petit au plus grand.',['Yī','Èr','Sān','Sì'],[],'Yī signifie un.','Yī = 1 ; èr = 2 ; sān = 3 ; sì = 4.'),
})

STOP=set('avec pour dans sont être faire comme cette aussi mais puis quand alors même leur leurs vous nous cela très tout tous plus moins peut peux encore chaque ils elles voici celui celle entre après avant sans veut dire donc près fois ainsi juste grâce parce autre autres dont avoir elle notre votre rien bien ils des les une est que qui sur par pas aux ses ces son moi toi lui car'.split())

def steps(a):
    return [clean(x) for x in a['etapes'] if clean(x) and not re.search(r'vrai\s*ou\s*faux|coche les phrases|réponds aux phrases|réponds au quiz',clean(x),re.I)]

def dialogue(a):
    seen1=set();seen2=set(); pairs=[]
    for p in a.get('anglais',[]):
        x,y=clean(p[0]),clean(p[1]); x=x.split(' · ')[0] # translittération officielle, si présente
        if len(x)>90 or len(y)>110 or norm(x) in seen1 or norm(y) in seen2 or not x or not y:continue
        seen1.add(norm(x));seen2.add(norm(y));pairs.append((x,y))
    return pairs

def phrases(a):
    # Découpage sur les ponctuations de phrase sans couper les balises d'emphase.
    raw=a['explication']; segs=re.split(r'(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÔÙÛÜÇ«])',raw)
    slots=[]
    for ix,s in enumerate(segs):
        text=clean(s)
        terms=[clean(t) for t in re.findall(r'<b>(.*?)</b>',s,re.S)]
        # Évite de masquer les mots-outils, nombres ambigus et expressions trop longues.
        for term in terms:
            if not (2<len(term)<=40) or norm(term) in STOP or not any(c.isalpha() for c in term): continue
            pat=r'(?<!\w)'+re.escape(term)+r'(?!\w)'
            ms=list(re.finditer(pat,text,re.I));
            if len(ms)!=1: continue
            m=ms[0]
            # Une phrase complète est préférable à une citation tronquée ; pour
            # les longues explications, conserver une proposition lisible.
            if len(text)<=180:
                start,end=0,len(text)
            else:
                start=max(0,m.start()-86); end=min(len(text),m.end()+84)
                if start>0:
                    punctuation=list(re.finditer(r'[,;:]\s+',text[start:m.start()]))
                    if punctuation and m.start()-(start+punctuation[0].end())>=12: start+=punctuation[0].end()
                    else: start=text.find(' ',start)+1 or start
                if end<len(text):
                    punctuation=list(re.finditer(r'[,;:]\s+',text[m.end():end]))
                    if punctuation and punctuation[-1].start()>=14: end=m.end()+punctuation[-1].start()
                    else: end=text.rfind(' ',m.end(),end) if ' ' in text[m.end():end] else end
                if end<=m.end():end=len(text)
            before=text[start:m.start()]; after=text[m.end():end]
            if len(before+after)<20: continue
            blank=('… ' if start else '')+before+'___'+after+(' …' if end<len(text) else '')
            orig=('… ' if start else '')+text[start:end]+(' …' if end<len(text) else '')
            slots.append((ix,term,blank,orig))
    # Les mots utiles du titre et de l'objectif favorisent les notions centrales.
    key=norm(a['titre']+' '+a['apprendre']);
    slots.sort(key=lambda t:(0 if norm(t[1]) in key else 1,0 if len(t[2])<110 else 1,t[0],len(t[2])))
    selected=[]; occupied=set()
    for strict in (True,False):
        for s in slots:
            if any(norm(s[1]) in norm(v[1]) or norm(v[1]) in norm(s[1]) for v in selected):continue
            if strict and s[0] in occupied:continue
            if any(norm(s[1]) in norm(v[2]) or norm(v[1]) in norm(s[2]) for v in selected):continue
            selected.append(s);occupied.add(s[0]);
            if len(selected)>=3:return selected
    return selected

def generate(a):
    n=a['num']; title=clean(a['titre']); ss=steps(a); age=int(re.search(r'\d+',a['age'])[0]); practical=ss[0] if ss else ''
    if n in EDIT:
        kind,t,c,ordered,targets,hint,why,*sol=EDIT[n];
        if sol:
            choices=ordered; solution=sol[0]
        else: choices,solution=shuffled(ordered,n)
        return kind,t,c,choices,solution,hint,why,targets,practical,'redige'
    pairs=dialogue(a)
    if len(pairs)>=2:
        nitems=min(len(pairs),3 if age<9 else 4); pairs=pairs[:nitems]; ordered=[p[1] for p in pairs]; choices,solution=shuffled(ordered,n)
        return 'relier','Les mots de Riko : '+title,'Relie chaque expression à sa traduction française.',choices,solution,'Observe les expressions. Tu peux aussi revoir la leçon et écouter les mots.', '\n'.join(x+' = '+y for x,y in pairs),[p[0] for p in pairs],practical,'langue'
    if a['type']!='vraifaux' and len(ss)>=3 and len(set(ss))>=3 and max(map(len,ss[:3]))<=175:
        ordered=ss[:3]; choices,solution=shuffled(ordered,n)
        return 'ordonner','Mon carnet : '+title,'Remets les trois étapes dans l’ordre proposé par ton professeur.',choices,solution,'Pense à ce que tu dois préparer d’abord, puis à ce que tu fais ensuite.', '\n'.join(f'{i+1}. {x}' for i,x in enumerate(ordered)),[], '', 'carnet'
    sl=phrases(a)
    if len(sl)>=2:
        sl=sl[:2 if age<=7 else 3]; ordered=[s[1] for s in sl]; choices,solution=shuffled(ordered,n); kind='relier' if n%3==0 else 'assembler'
        return kind,('Les indices : ' if kind=='relier' else 'Les mots manquants : ')+title,('Relie chaque indice du cours au terme qui complète précisément la phrase.' if kind=='relier' else 'Place les mots dans les phrases du professeur.'),choices,solution,'Lis les mots autour du blanc, puis élimine les choix qui ne conviennent pas.', '\n'.join(s[3] for s in sl),[s[2] for s in sl],practical,'notions'
    # Cas rares : reconstituer le plan des activités explicites du cours (pas le quiz).
    if len(ss)>=2 and len(set(ss))>=2:
        ordered=ss[:min(3,len(ss))];choices,solution=shuffled(ordered,n)
        return 'ordonner','Mon plan : '+title,'Replace les actions dans l’ordre proposé par le professeur.',choices,solution,'Repère la première action à préparer.', '\n'.join(f'{i+1}. {x}' for i,x in enumerate(ordered)),[], '', 'carnet'
    raise ValueError(f'Pas assez de contenu pour {n}: {title}')

rows=[]; counts=collections.Counter(); examples={}
for a in lessons:
    if a['num'] in manual:continue
    kind,t,c,choices,sol,hint,why,targets,practical,source=generate(a)
    assert len(set(map(norm,choices)))==len(choices) and all(0<=i<len(choices) for i in sol)
    if kind in {'relier','assembler','classer'}:assert len(targets)==len(sol), (a['num'],targets,sol)
    assert t and c and hint and why
    counts[source]+=1
    examples.setdefault(source,[]).append(a['num'])
    attrs=[]
    if targets:attrs.append('cibles: '+listdart(targets))
    if practical:attrs.append('prolongement: '+dart(practical))
    attrs.append('origine: OrigineAtelier.'+source)
    args=[str(a['num']),'GestePratique.'+kind,dart(t),dart(c),listdart(choices),listdart(sol),dart(hint),dart(why)]+attrs
    rows.append('  DefiPratique('+', '.join(args)+'),')
assert len(rows)+len(manual)==len(lessons)==765
OUT.write_text('// Généré par tool/generer_ateliers.py à partir du catalogue officiel.\npart of \'ateliers_pratiques.dart\';\n\nconst ateliersComplements = <DefiPratique>[\n'+'\n'.join(rows)+'\n];\n')
print('Manuels initiaux:',len(manual),'Compléments:',len(rows),'Total:',len(lessons),'Types:',dict(counts));print({k:v[:12] for k,v in examples.items()})
