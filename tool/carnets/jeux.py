#!/usr/bin/env python3
"""Le livre des jeux à fabriquer, un PDF par classe, à partir des feuilles dessinées par jeux_test.dart.

python3 tool/carnets/jeux.py DOSSIER [cp ce1 ...]   (DOSSIER contient feuilles/, figma/ et jeux-*.json)
Les scènes peintes DOSSIER/../profs/<matiere>.jpg et DOSSIER/../eleves/eleves-<nom>.jpg sont prises dès qu'elles existent.
Chaque jeu : tutoriel (page impaire), carnet de parties au dos, puis ses feuilles à l'échelle 1, chacune sur une page
impaire ; les feuilles recto verso se suivent, les autres ont un dos vide pour pouvoir être découpées.
"""
import collections, glob, html, json, os, re, subprocess, sys
from PIL import Image, ImageDraw

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
D = os.path.abspath(sys.argv[1])
A = lambda p: os.path.join(RACINE, p)
T = os.path.join(D, 'tmp')
os.makedirs(T, exist_ok=True)
# les pages de prestige, exportées de Figma (page « 7 · Jeux à fabriquer ») : couverture, fonds, mode d'emploi, diplôme, dos
FIG = lambda n: f'file://{D}/figma/{n}.jpg'

# nom, couleur, couleur foncée, pose de Riko, deux profs, phrase de couverture
CLASSES = {
    'cp': ('CP', 6, '#FF9F1C', '#C2410C', 'eleve-marche', ('mouton', 'fraise'), 'Je plie, je découpe, je colle… et je joue !'),
    'ce1': ('CE1', 7, '#2FA866', '#14532D', 'eleve-trophee', ('pomme', 'citron'), 'Des mains habiles et des yeux malins !'),
    'ce2': ('CE2', 8, '#2F7FD6', '#1E3A8A', 'cartable', ('loup', 'faon'), 'Construis tes jeux, invente tes parties !'),
    'cm1': ('CM1', 9, '#8059C8', '#3B2070', 'reflechit', ('ours', 'raton'), 'Chaque jeu cache une leçon. Trouve-la !'),
    'cm2': ('CM2', 10, '#DB3F82', '#831843', 'tableau', ('castor', 'herisson'), 'Bâtisseurs, stratèges : à vos ciseaux !'),
    '6e': ('6e', 11, '#0E8F96', '#134E4A', 'eleve-tablette', ('chat', 'brocoli'), 'Les grands jeux des grands curieux !'),
}

e = lambda t: html.escape(t).replace(' !', '\u00a0!').replace(' ?', '\u00a0?').replace(' :', '\u00a0:').replace(' ;', '\u00a0;').replace(' €', '\u00a0€')


def image(chemin, cote, fond=None):
    """Une copie à la bonne taille : JPEG pour les photos, PNG pour les personnages détourés."""
    alpha = fond is None
    sortie = os.path.join(T, f"{os.path.basename(chemin).rsplit('.', 1)[0]}-{cote}.{'png' if alpha else 'jpg'}")
    if not os.path.exists(sortie) or os.path.getmtime(sortie) < os.path.getmtime(A(chemin)):
        i = Image.open(A(chemin)).convert('RGBA' if alpha else 'RGB')
        i.thumbnail((cote, cote), Image.LANCZOS)
        i.save(sortie, **({} if alpha else {'quality': 84}))
    return 'file://' + sortie


riko = lambda pose, cote=520: image(f'assets/renardeau/renardeau-{pose}.webp', cote)
photo = lambda j, cote=560: image(j['image'], cote, 'jpg')
recto_verso = lambda j: 'recto verso' in j['etapes'][0]

PROF = {m: p for p, m in re.findall(r"Personnage\('(\w+)', \"[^\"]*\", \"[^\"]*\", '(\w+)'", open(A('lib/data/personnages.dart')).read())}
PROF |= {'cultures': PROF['emc'], 'langues': PROF['monde']}
PROF.pop('biologie', None)  # l'écureuil roux se confond avec un renard : Riko le remplace
# la scène d'élèves qui va avec chaque matière
ELEVES = dict(cultures='bravo', langues='monde', francais='lecture', contes='lecture', histoire='lecture', maths='maths', argent='maths', logique='cartes', emc='cartes', biologie='nature', cuisine='nature', temps='nature', terre='sciences', chimie='sciences', techno='sciences', ia='sciences', art='peinture', musique='musique', sport='sport', securite='sport', geographie='monde', monde='monde', anglais='monde', espagnol='monde', apprendre='ecriture', citoyennete='ecriture')


def prof(m, cote=460):
    return image(f"assets/profs/{PROF.get(m, 'riko')}.webp", cote)


def peinte(f, style=''):
    """Une scène peinte de livre/profs ou livre/eleves, ou rien si elle n'est pas encore arrivée."""
    f = os.path.abspath(os.path.join(os.environ.get('SCENES') or os.path.join(D, '..'), f + '.jpg'))
    return f'<img class=scene style="{style}" src="{image(f, 1000, "jpg")}">' if os.path.exists(f) else ''


def scene(m):
    """Le prof de la matière en grand : sa scène, sinon le personnage sur un fond clair."""
    return (m in PROF and peinte(f'profs/{m}')) or f'<div class="scene perso"><img src="{prof(m, 620)}"></div>'


def eleves(nom, m='apprendre'):
    return peinte(f'eleves/eleves-{nom}') or scene(m)


def duo(m):
    """Le prof et les élèves de sa classe, côte à côte."""
    x = peinte(f'eleves/eleves-{ELEVES.get(m, "bravo")}')
    return f'<div class=duo>{scene(m)}{x}</div>'


# ------------------------------------------------------------------ Les données
jeux = sorted((j for f in glob.glob(f'{D}/jeux-*.json') for j in json.load(open(f))), key=lambda j: j['rang'])
assert len({j['id'] for j in jeux}) == len(jeux)
ia = json.load(open(A('assets/data/ia-enfants.json')))
MAT = {m['id']: m for m in ia['matieres']}
CHAP = {c['n']: c['matiere'] for c in ia['chapitres']}
LECON = {a['num']: a for a in ia['activites']}
for j in jeux:
    j['classe'] = next(c for c, v in reversed(CLASSES.items()) if j['age'] >= v[1] or c == 'cp')
    j['mat'] = MAT.get(CHAP[LECON[j['lecon']]['chap']]) if j['lecon'] else None
    j['fichiers'] = [f"{D}/feuilles/{j['id']}-{n + 1}.jpg" for n in range(j['nb'])]
    for f in j['fichiers']:
        assert os.path.exists(f), f


# ------------------------------------------------------------------ Les réponses
def fil_du_labyrinthe(j):
    """Le chemin du départ à l'étoile, lu sur la feuille dessinée (13 × 13 couloirs de 14 mm)."""
    im = Image.open(j['fichiers'][0]).convert('RGB')
    u, n, c, x0, y0 = im.width / 210, 13, 14, 105 - 13 * 7, 48
    def mur(x, y, dx, dy):
        X, Y = x0 + (x + .5 + dx / 2) * c, y0 + (y + .5 + dy / 2) * c
        r, v, b = im.getpixel((round(X * u), round(Y * u)))
        return r < 200
    vient, file = {(0, 12): None}, collections.deque([(0, 12)])
    while file:
        x, y = file.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            s = (x + dx, y + dy)
            if 0 <= s[0] < n and 0 <= s[1] < n and s not in vient and not mur(x, y, dx, dy):
                vient[s] = (x, y)
                file.append(s)
    ch, p = [], (6, 6)
    while p:
        ch.append(p)
        p = vient[p]
    d = ImageDraw.Draw(im)
    d.line([((x0 + (x + .5) * c) * u, (y0 + (y + .5) * c) * u) for x, y in ch], fill='#D5222F', width=round(2.4 * u), joint='curve')
    im = im.crop([round(v * u) for v in (10, 44, 200, 240)])
    im.thumbnail((620, 640))
    im.save(f'{T}/labyrinthe.jpg', quality=84)
    return f'<img class=laby src="file://{T}/labyrinthe.jpg"><p>Le fil rouge mène à l\'étoile en {len(ch) - 1} pas.</p>'


def reponses(j):
    m, c = j['modele'], j['contenu']
    lignes = c.split('; ') if c else []
    paires = [l.split(' = ', 1) if ' = ' in l else [l, ''] for l in lignes]
    if j['id'] == 'cocotte':
        paires = [('La Lune est une étoile.', 'FAUX : elle tourne autour de la Terre.'), ('Les araignées ont huit pattes.', 'VRAI : les insectes en ont six.'), ('Paris est la capitale de la France.', 'VRAI'), ('Une I.A. ne se trompe jamais.', 'FAUX : on vérifie toujours.'), ('Un triangle a trois côtés.', 'VRAI : et trois sommets.'), ('La baleine est un poisson.', "FAUX : c'est un mammifère."), ("L'eau gèle à 0 degré.", 'VRAI : elle devient de la glace.'), ('Une année a dix mois.', 'FAUX : elle en a douze.')]
    if j['id'] == 'dominos':
        return "<p>Le nombre du haut compte les parts de pizza qui sont là ; le nombre du bas, toutes les parts de la pizza entière. La grande boucle, dans l'ordre : 1/2, 1/3, 3/4, 1/6, 2/5, 1/4, 5/6, 3/8, 2/3, 1/5, 1/8, 4/5, puis 1/2.</p>"
    if m == 'tri':
        return ''.join(f'<p><b class=boite>{e(b)}</b> {e(t)}</p>' for b, t in (l.split(': ', 1) for l in lignes))
    if m == 'ordre':
        return '<p>Le bon ordre :</p><ol>' + ''.join(f'<li>{e(l)}</li>' for l in lignes) + '</ol>'
    if m == 'drapeaux':
        return '<div class=drap>' + ''.join(f'<span><img src="{image(f"assets/drapeaux/{k}.webp", 120, "jpg")}">{e(n)}</span>' for k, n in zip(lignes, j['pays'])) + '</div>'
    if m == 'sudoku':
        if lignes[0] == 'étoile':
            return "<p>Le secret : laisse toujours 17, 13, 9, 5, puis 1 étoile à l'autre joueur. S'il prend 1, tu prends 3 ; s'il prend 2, tu prends 2 ; s'il prend 3, tu prends 1. Celui qui joue en deuxième peut toujours gagner !</p>"
        g = [(0, 1, 2, 3), (2, 3, 0, 1), (1, 0, 3, 2), (3, 2, 1, 0)]
        return '<p>Une grille juste (il y en a beaucoup d\'autres) :</p><table class=sudo>' + ''.join('<tr>' + ''.join(f'<td>{e(lignes[v])}</td>' for v in r) + '</tr>' for r in g) + '</table>'
    if m == 'labyrinthe':
        return fil_du_labyrinthe(j)
    if m == 'solides':
        return '<p><b class=boite>Le cube</b> 6 faces carrées, 12 arêtes, 8 sommets.</p><p><b class=boite>La pyramide</b> 5 faces (4 triangles et 1 carré), 8 arêtes, 5 sommets.</p>'
    if m == 'cocotte' or j['id'] == 'cocotte' or m in ('eclair', 'roue', 'parcours', 'paires', 'dominos'):
        paires = [p for p in paires if p[1] and p[0] != p[1]]
        if m == 'paires' and paires:
            return '<p>Les paires :</p><ul>' + ''.join(f'<li>{e(a)} <i>et</i> <b>{e(b)}</b></li>' for a, b in paires) + '</ul>'
        return '<ul>' + ''.join(f'<li>{e(a)} {"" if a[-1] in ".?!…" else "<i>=</i> "}<b>{e(b)}</b></li>' for a, b in paires) + '</ul>' if paires else ''
    if m == 'fusee' and '=' in c:
        return '<ul>' + ''.join(f'<li><b>{e(l)}</b></li>' for l in lignes) + '</ul>'
    return ''


# ------------------------------------------------------------------ Les pages
CSS = '''
@page{size:210mm 297mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
''' + ''.join(f"@font-face{{font-family:{f};font-weight:{p};src:url('file://{A(f'assets/fonts/{f}-{p}.ttf')}')}}" for f, ps in (('Baloo2', (600, 700, 800)), ('Nunito', (400, 600, 700, 800))) for p in ps) + '''
body{font-family:Nunito;font-weight:700;color:#23324A;font-size:var(--t);line-height:1.3;-webkit-print-color-adjust:exact}
h1,h2,h3,.b{font-family:Baloo2;font-weight:800;line-height:1.05}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;break-after:page;background:#fff}
.feuille img,.plein>.fig{width:210mm;height:297mm;display:block}
.plein>.scene{position:absolute;flex:none}
.dos p{position:absolute;bottom:9mm;width:100%;text-align:center;color:#B9C1CC;font-size:3.4mm}
.nn{position:absolute;bottom:9.5mm;right:16mm;font-family:Baloo2;font-weight:800;font-size:5.4mm;line-height:1;color:var(--f)}.nn.g{right:auto;left:16mm}
.dedans{padding:39mm 15mm 0;background-size:210mm 297mm}
.or{color:#FFD65C;-webkit-text-stroke:2mm #101A3C;paint-order:stroke fill;stroke-linejoin:round}
h2.t{position:absolute;top:10.5mm;left:12mm;right:12mm;text-align:center;font-size:14mm;line-height:1;white-space:nowrap}
.corps{height:236mm;display:flex;flex-direction:column;gap:4.5mm}
.carte{background:#fff;border:.8mm solid color-mix(in srgb,var(--c) 55%,#fff);border-radius:6mm;padding:3.6mm 5.5mm;box-shadow:0 .9mm 0 color-mix(in srgb,var(--f) 22%,#fff)}
h3{font-size:7.4mm;color:var(--f);margin-bottom:1mm}
.num{flex:none;width:10mm;height:10mm;border-radius:50%;background:var(--f);color:#fff;font-family:Baloo2;font-weight:800;font-size:6.6mm;line-height:11.2mm;text-align:center}
.pas{display:flex;gap:4mm;align-items:center;margin-bottom:2.2mm}.pas:last-child{margin-bottom:0}
.ligne{border-bottom:.45mm dotted #7C8799;height:9.5mm}
.scene{flex:1 1 0;min-height:0;min-width:0;width:100%;object-fit:cover;object-position:50% 30%;border-radius:7mm;border:1.4mm solid #FFC83E;display:block}
.duo{flex:1 1 0;min-height:0;display:flex;gap:4mm}.duo .scene{height:100%}
.perso{background:linear-gradient(135deg,color-mix(in srgb,var(--c) 45%,#fff),color-mix(in srgb,var(--c) 15%,#fff));text-align:center}.perso img{height:100%;width:100%;object-fit:contain;padding:2mm}
.som{display:grid;grid-template-columns:1fr 1fr;gap:3mm 5mm}
.som div{display:flex;align-items:center;gap:3mm;height:31mm;background:#fff;border-radius:5mm;border:.8mm solid color-mix(in srgb,var(--c) 45%,#fff);padding-right:3mm}
.som img{width:29.4mm;height:29.4mm;border-radius:4.2mm 0 0 4.2mm}.som span{flex:1;min-width:0;font-size:4.6mm;line-height:1.12}.som b{display:block;font-family:Baloo2;font-weight:800;font-size:5.5mm;line-height:1;margin-bottom:1mm;color:var(--f)}
.som i{font-family:Baloo2;font-style:normal;font-weight:800;font-size:7mm;color:var(--f)}
.tuto{padding-top:12mm}.tuto .tete{display:flex;gap:6mm;margin-bottom:4.5mm;min-height:var(--ph,92mm)}
.tuto .photo{flex:none;width:var(--ph,92mm);height:var(--ph,92mm);border-radius:8mm;border:1.6mm solid #FFC83E;box-shadow:0 1.2mm 0 rgba(16,26,60,.35);display:block}
.tuto .nom{height:49mm;display:flex;flex-direction:column;justify-content:center;margin-bottom:8.5mm;color:#fff}.tuto .nom p{color:#fff;font-weight:800;line-height:1.15}
.tuto h2{font-size:12mm;line-height:.98;margin:2mm 0}
.pastille{display:inline-block;border-radius:4mm;padding:.9mm 3.4mm 0;font-family:Baloo2;font-weight:800;font-size:4.6mm;color:var(--f);background:#fff;margin-right:1.4mm;white-space:nowrap}
.joue{display:flex;gap:3mm;align-items:flex-end;margin-top:4.5mm}.regle{flex:1;background:#FFF3CF;border:.8mm solid #FFC83E;border-radius:6mm;padding:3.6mm 5.5mm;align-self:center}.joue .prof{flex:none;height:52mm;max-width:42mm;object-fit:contain}
.impr{position:absolute;left:16mm;bottom:9mm;font-size:4.6mm;line-height:1.1;white-space:nowrap}
table.score{width:100%;border-collapse:collapse}table.score td,table.score th{border:.45mm solid color-mix(in srgb,var(--c) 60%,#fff);height:8.6mm;padding:0 2mm;text-align:left;background:#fff}table.score th{font-family:Baloo2;font-weight:800;background:color-mix(in srgb,var(--c) 24%,#fff)}
.etoiles{font-size:9mm;letter-spacing:1.5mm;color:#E0A11B;line-height:.95}
.cols{display:flex;gap:5mm;height:236mm}.col{width:87.5mm;height:100%;display:flex;flex-direction:column;gap:3mm}
.rep{flex:none;background:#fff;border:.7mm solid color-mix(in srgb,var(--c) 50%,#fff);border-radius:4.5mm;padding:2.6mm 3.8mm;line-height:1.22}
.rep h3{font-size:6.2mm;display:flex;justify-content:space-between;gap:2mm}.rep h3 small{font-size:4.6mm;white-space:nowrap}
.rep ol{padding-left:8mm}.rep ul{list-style:none}.rep li{margin-bottom:.8mm}.rep b{font-weight:800;color:var(--f)}.rep i{color:var(--c);font-style:normal;font-weight:800}.boite{color:var(--f)}
.laby{width:78mm;display:block;margin:1mm auto}.drap{display:grid;grid-template-columns:1fr 1fr;gap:1.4mm}.drap span{display:flex;gap:2mm;align-items:center}.drap img{width:11mm;height:7.4mm;border:.2mm solid #9AA5B1}
.sudo{border-collapse:collapse;margin:1mm auto}.sudo td{border:.3mm solid #23324A;padding:1mm .7mm;letter-spacing:-.1mm;text-align:center}.sudo td:nth-child(2){border-right-width:.9mm}.sudo tr:nth-child(2) td{border-bottom-width:.9mm}
'''
# les réponses se rangent en deux colonnes par page, sans jamais couper un jeu ; le tutoriel garde ses grandes lettres et c'est la photo qui cède
JS = '''
(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
const mm=document.querySelector('.page').getBoundingClientRect().width/210;
for(const p of document.querySelectorAll('.tuto')){const N=p.querySelector('.nom'),H=p.querySelector('h2');let z=parseFloat(H.style.fontSize);const haut=()=>[...N.children].reduce((a,x)=>a+x.getBoundingClientRect().height,0)/mm+4;while((haut()>48||H.scrollWidth>H.clientWidth+1)&&z>7){z-=.25;H.style.fontSize=z+'mm'}if(haut()>48.5)window.serre=(window.serre||0)+1;const bas=()=>(p.querySelector('.joue').getBoundingClientRect().bottom-p.getBoundingClientRect().top)/mm;let h=98;const pose=()=>p.style.setProperty('--ph',h+'mm');pose();while(bas()>274&&h>78){h-=2;pose()}
if(bas()>274)p.querySelector('.joue .prof').remove();h=98;pose();while(bas()>274&&h>60){h-=2;pose()}
let g=parseFloat(getComputedStyle(p).fontSize)/mm;const g0=g;while(bas()<272&&haut()<48&&g<6.5){g+=.1;p.style.fontSize=g+'mm'}g=Math.max(g0,g-.1);p.style.fontSize=g+'mm'}
const m=document.querySelector('#modele'),b=[...document.querySelectorAll('#stock>.rep')];let n=+m.dataset.page,col=null,page=null;
const neuve=()=>{page=m.content.firstElementChild.cloneNode(true);page.querySelector('.nn').textContent=n;if(n%2==0)page.querySelector('.nn').classList.add('g');n++;m.before(page);col=page.querySelector('.col')};
const plein=()=>col.lastElementChild&&col.lastElementChild.getBoundingClientRect().bottom>col.getBoundingClientRect().bottom+1;
for(const r of b){if(!page)neuve();col.append(r);if(plein()){if(col.nextElementSibling)col=col.nextElementSibling;else neuve();col.append(r)}}
// un prof ou des élèves dans chaque grand vide des pages de réponses
const profs=[...document.querySelectorAll('#profs>*')];let q=0;
for(const c of document.querySelectorAll('.col')){const l=c.lastElementChild,v=(c.getBoundingClientRect().bottom-(l?l.getBoundingClientRect().bottom:c.getBoundingClientRect().top))/mm;if(v>42&&profs.length)for(const k of l||v<200?[Math.min(v-4,100)]:[112,112]){const x=profs[q++%profs.length].cloneNode(true);x.style.flex='none';x.style.height=k+'mm';c.append(x)}}
await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
document.querySelector('#stock').remove();document.querySelector('#profs').remove();
// le diplôme sur une page impaire, le dos du livre derrière lui
const t=document.querySelector('#dessin');if(n%2==0){const x=t.content.firstElementChild.cloneNode(true);x.querySelector('.nn').textContent=n;t.before(x)}
window.defauts=[...document.querySelectorAll('.page')].flatMap((p,i)=>{const P=p.getBoundingClientRect(),o=[];if(!p.matches('.feuille,.dos,.plein'))for(const x of p.querySelectorAll('*')){const r=x.getBoundingClientRect();const bas=x.closest('.nn,.impr')?289:276.5;if(r.width&&(r.bottom>P.top+bas*mm||r.right>P.left+199*mm||r.left<P.left+11*mm))o.push((i+1)+' '+x.tagName+' '+x.textContent.slice(0,30));if(x.scrollWidth>x.clientWidth+2&&x.clientWidth&&getComputedStyle(x).display!='inline')o.push((i+1)+' large '+x.textContent.slice(0,30))}
const im=p.querySelector('.impr'),nb=p.querySelector('.nn');if(im&&nb&&im.getBoundingClientRect().right>nb.getBoundingClientRect().left)o.push((i+1)+' numéro caché');
const s=p.querySelector('.corps .scene');if(s&&s.getBoundingClientRect().height<38*mm)o.push((i+1)+' image petite '+Math.round(s.getBoundingClientRect().height/mm));return o});
window.petits=[...document.querySelectorAll('.tuto p,.tuto span,.tuto .regle,.rep p,.rep li,.rep td,.corps p')].filter(x=>!x.closest('.impr,.pastille')&&x.textContent.trim()&&parseFloat(getComputedStyle(x).fontSize)/96*72<+document.body.dataset.pt).map(x=>x.className+' '+x.textContent.slice(0,20));
window.pret=document.querySelectorAll('.page').length})()'''
RENDU = '''const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();p.setDefaultTimeout(240000);
await p.goto('file://'+process.argv[2],{timeout:240000});await p.waitForFunction('window.pret');console.log(JSON.stringify(await p.evaluate('({pages:pret,defauts,petits,serre:window.serre||0})')));
await p.pdf({path:process.argv[3],width:'210mm',height:'297mm',printBackground:true,timeout:240000});await b.close()})()'''



def livre(cle):
    nom, _, coul, fonce, pose, profs, phrase = CLASSES[cle]
    pt, t = (15, 5.35) if cle in ('cp', 'ce1') else (13, 4.7)
    ici = sorted((j for j in jeux if j['classe'] == cle), key=lambda j: (list(MAT).index(j['mat']['id']) if j['mat'] else 99, j['lecon'] or 0, j['rang']))
    pages = []

    def ajoute(corps, titre=None, classe=''):
        n = len(pages) + 1
        for x in '!?:»':
            corps = corps.replace(' ' + x, '\u00a0' + x)
        corps = corps.replace('« ', '«\u00a0')
        fond = 'tutoriel' if 'tuto' in classe else 'page'
        tete = f'<h2 class="t or">{titre}</h2><div class=corps>{corps}</div>' if titre else corps
        pages.append(f'<section class="page dedans {classe}" style="background-image:url({FIG(f"{fond}-{cle}")})">{tete}<div class="nn{"" if n % 2 else " g"}">{n}</div></section>')
    plein = lambda n, x='': f'<section class="page plein"><img class=fig src="{FIG(n)}">{x}</section>'
    dos = lambda: pages.append('<section class="page dos"><p>Dos de la feuille à découper : cette page reste vide exprès.</p></section>')

    nsom = -(-len(ici) // 14)
    PAR = -(-len(ici) // nsom)
    debut = 4 + nsom + (nsom % 2 == 1) + 1  # couverture, bienvenue, mode d'emploi, comment faire, sommaire
    n = debut
    for j in ici:
        j['page'] = n
        n += 2 + (2 if recto_verso(j) else 2 * j['nb'])
    fin = n
    mats = list(dict.fromkeys(j['mat']['id'] for j in ici if j['mat']))

    pages.append(plein(f'couverture-{cle}'))
    ajoute(f'''<div class=carte><h3>Ce livre appartient à</h3><div class=ligne></div><p style="margin-top:3mm">Mes compagnons d'atelier :</p><div class=ligne></div></div>
<div class=carte><h3>Un mot pour les parents</h3><p>Voici {len(ici)} jeux que votre enfant peut fabriquer de ses mains, sans écran. Chacun reprend une leçon de L'école de Riko : on apprend, on construit, puis on joue ensemble.</p><p style="margin-top:2mm">Un jeu par jour suffit. Après la partie, remplissez ensemble le « carnet de parties » et laissez un petit mot. Les réponses sont à la fin, page {fin}.</p></div>
<div style="display:flex;gap:5mm;align-items:center;flex:1;min-height:0"><img src="{riko('famille', 760)}" style="width:66mm;object-fit:contain"><div class=carte style="flex:1"><h3>Les règles d'or</h3>{''.join(f'<div class=pas><div class=num>{i}</div><span>{x}</span></div>' for i, x in enumerate(["Je lis tout avant de couper.", "Je découpe assis, près d'un adulte.", "Je range et je trie mes chutes.", "Je joue d'abord pour rire !"], 1))}</div></div>''', "Bienvenue à l'atelier\u00a0!")
    pages.append(plein('mode', peinte('eleves/eleves-decoupage', 'left:124.5mm;top:39.5mm;width:71.5mm;height:92mm;object-position:50% 50%') + '<div class=nn>3</div>'))
    ajoute(''.join(f'<div class=carte style="display:flex;gap:5mm;align-items:center"><div class=num>{i}</div><div><h3>{x}</h3><p>{y}</p></div></div>' for i, (x, y) in enumerate([("Je choisis", "Je regarde les photos du sommaire et je prends le jeu qui me fait envie."), ("Je lis le tutoriel", "La grande photo montre le résultat. Puis je suis les étapes, une par une."), ("Je fabrique", "Les feuilles viennent juste après. Leur dos est vide : je coupe sans rien perdre."), ("Je joue et je vérifie", f"Les réponses sont page {fin}. Je cherche d'abord, sans tricher !"), ("Je garde un souvenir", "J'écris nos scores, puis je range mon jeu dans une enveloppe à son nom.")], 1)) + eleves('cartes'), 'Comment faire\u00a0?')
    for s in range(nsom):
        bout = ici[s * PAR:s * PAR + PAR]
        ajoute('<div class=som>' + ''.join(f'<div><img src="{photo(j, 260)}"><span><b>{e(j["titre"])}</b>{e(j["accroche"])}</span><i>{j["page"]}</i></div>' for j in bout) + '</div>' + (eleves('lecture', mats[-1]) if len(bout) <= 10 else ''), 'Le sommaire' + (' (suite)' if s else ''))
    if len(pages) % 2:
        ajoute(f'<div class=carte><h3>Mes trois jeux préférés</h3>{"<div class=ligne></div>" * 3}</div><div class=carte style="flex:1.2"><h3>Je dessine le jeu que j\'aimerais inventer</h3></div>' + eleves('peinture', mats[0]), 'Mes idées de jeux')

    for j in ici:
        assert len(pages) + 1 == j['page'], (j['id'], len(pages) + 1, j['page'])
        l = LECON.get(j['lecon'])
        m = j['mat']['id'] if j['mat'] else None
        p1, rv = j['page'] + 2, recto_verso(j)
        ns = [str(p1 + 2 * n) for n in range(j['nb'])]
        ou = f'pages {p1} et {p1 + 1}, en recto verso (bord long)' if rv else 'page ' + ns[0] if j['nb'] == 1 else 'pages ' + ', '.join(ns[:-1]) + ' et ' + ns[-1]
        mot = max(map(len, re.split(r"[ ']", j['titre'])))
        taille = 9 if mot > 11 else 10 if mot > 9 or len(j['titre']) > 26 else 12
        ajoute(f'''<div class=tete><img class=photo src="{photo(j)}"><div style="flex:1;min-width:0"><div class=nom><div>{f"<span class=pastille>{e(j['mat']['titre'])}</span>" if j['mat'] else ''}<span class=pastille>{e(j['fabrique'])}</span></div><h2 class=or style="font-size:{taille}mm">{e(j['titre'])}</h2><p>{e(j['accroche'])}</p></div><h3>Il te faut <span style="font-size:5.4mm">({j['minutes']} min)</span></h3><p>{e(', '.join(j['materiel']).removesuffix(' !'))}, et {'les 2 pages' if rv else 'la feuille' if j['nb'] == 1 else f"les {j['nb']} feuilles"} du jeu.</p></div></div>
<div class=carte><h3>Je fabrique</h3>{''.join(f'<div class=pas><div class=num>{i}</div><span>{e(x)}</span></div>' for i, x in enumerate(j['etapes'], 1))}</div><div class=joue><div class=regle><h3>Je joue</h3>{e(j['regle'])}</div><img class=prof src="{prof(m)}"></div><p class=impr><b>À imprimer</b> à 100 % : {ou}.</p>''', None, 'tuto')
        ajoute((f'''<div class=carte><h3>{e(j['titre'])}</h3><p>{e(l['apprendre'])}</p><p style="margin-top:1.6mm"><b>Le savais-tu ?</b> {e(l['savais'])}</p><p style="margin-top:1.6mm;color:var(--f)">Leçon {l['num']} de l'application : {e(l['titre'])}</p></div>''' if l else f'<div class=carte><h3>{e(j["titre"])}</h3><p>{e(j["accroche"])}</p></div>') + duo(m)
               + f'''<table class=score><tr><th style="width:30mm">Date</th><th>Joueurs</th><th style="width:28mm">Points</th><th style="width:44mm">Gagnant</th></tr>{'<tr><td></td><td></td><td></td><td></td></tr>' * 3}</table>
<div style="display:flex;gap:4mm">{''.join(f'<div class=carte style="flex:1;text-align:center;padding:2.4mm 1mm"><p style="font-weight:800">{x}</p><div class=etoiles>☆☆☆</div></div>' for x in ("Je découpe", "Je monte", "Je joue"))}</div>
<div class=carte><div style="display:flex;justify-content:space-between"><h3>Le mot du parent</h3><span class=b style="font-size:6.4mm">Note : ……… / 10</span></div><div class=ligne></div></div>''', 'Notre carnet de parties')
        for f in j['fichiers']:
            pages.append(f'<section class="page feuille" data-jeu="{j["id"]}"><img src="file://{f}"></section>')
            if not rv:
                dos()

    assert len(pages) + 1 == fin
    rep = [(j, reponses(j)) for j in ici]
    sans = [j['titre'] for j, r in rep if not r]
    stock = ''.join(f'<div class=rep><h3><span>{e(j["titre"])}</span><small>p. {j["page"]}</small></h3>{r}</div>' for j, r in rep if r)
    if sans:
        stock += f'<div class=rep><h3><span>Les jeux sans réponse</span></h3><p>Ici, on construit, on invente ou on s\'amuse. Le résultat à obtenir est la photo du tutoriel : {e(", ".join(sans))}.</p></div>'
    fond = f'style="background-image:url({FIG(f"page-{cle}")})"'
    modele = f'<template id=modele data-page={fin}><section class="page dedans" {fond}><h2 class="t or">Résultats et réponses</h2><div class=cols><div class=col></div><div class=col></div></div><div class=nn></div></section></template>'
    dessin = f'<template id=dessin><section class="page dedans" {fond}><h2 class="t or">Mon plus beau jeu</h2><div class=corps><div class=carte style="flex:1.4"><h3>Je colle une photo ou je dessine</h3></div>{eleves("ecriture", mats[0])}<div class=carte><h3>Je raconte notre meilleure partie</h3>{"<div class=ligne></div>" * 3}</div></div><div class="nn g"></div></section></template>'
    decor = ''.join(x for x in dict.fromkeys(x for m in mats[:7] for x in (eleves(ELEVES.get(m, 'bravo'), m), scene(m))))
    bravo = peinte('eleves/eleves-bravo', 'left:49mm;top:82mm;width:112mm;height:85mm;object-position:50% 50%')
    open(f'{T}/{cle}.html', 'w').write(f'<!doctype html><html lang=fr><meta charset=utf-8><title>Le livre des jeux à fabriquer, classe de {nom}</title><style>:root{{--c:{coul};--f:{fonce};--t:{t}mm}}{CSS}</style><body data-pt={pt}>{"".join(pages)}{modele}{dessin}{plein(f"diplome-{cle}", bravo)}{plein("dos")}<div id=stock style="width:87.5mm">{stock}</div><div id=profs>{decor}</div><script>{JS}</script></body></html>')
    open(f'{T}/rendu.js', 'w').write(RENDU)
    r = subprocess.run(['node', f'{T}/rendu.js', f'{T}/{cle}.html', f'{D}/jeux-{cle}.pdf'], capture_output=True, text=True, timeout=500)
    if r.returncode:
        sys.exit(r.stderr[-1500:])
    b = json.loads(r.stdout)
    print(cle, len(ici), 'jeux,', sum(j['nb'] for j in ici), 'feuilles,', b['pages'], 'pages,', round(os.path.getsize(f'{D}/jeux-{cle}.pdf') / 1e6, 1), 'Mo ; textes trop petits :', len(b['petits']), b['petits'][:4], '; titres serrés :', b['serre'], '; défauts :', len(b['defauts']), b['defauts'][:9], flush=True)


for c in sys.argv[2:] or CLASSES:
    livre(c)
