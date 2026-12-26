"""La brochure de l'école de Riko (20 pages, 1920 × 1080), décrite en calques : le même dessin sert au HTML, au PDF, aux
PNG, au fichier Figma et à la vidéo 16:9.
    python3 tool/carnets/brochure.py <dossier de travail S>      -> S/livre/brochure/{brochure.html,calques.json,img/}
Ensuite : node tool/carnets/brochure-rendre.cjs <dossier brochure>  -> brochure.pdf et pages/*.png"""
import hashlib, html, json, os, sys
from PIL import Image

S = sys.argv[1]; B = S + '/livre/brochure'; E = S + '/enfants'; A = E + '/assets/'; IMG = B + '/img/'; os.makedirs(IMG, exist_ok=True)
C, U, F, Q, V = S + '/livre/cartes/', A + 'cartes/ultra/', S + '/com/fig/', S + '/captures-cartes/', B + '/ecrans/'
NUIT, OR, ORANGE, CREME, ENCRE = '#101A3C', '#F2B32C', '#EA5B1F', '#FFF8EC', '#1D2747'
VERT, VIOLET, BLEU, ROUGE = '#1F6B4A', '#5B3FA8', '#1B5FB4', '#B93226'
FEU, AIR, VENT, TERRE, EAU = '#E8481C', '#8A5BE0', '#2A958B', '#3F9A3A', '#1488BC'
CO = '/home/user/for-t-vote-et-voyages/src/assets/nature/'
PAGES = []

def page(fond, id):
    PAGES.append(dict(id=id, fond=fond, calques=[]))
def add(**k): PAGES[-1]['calques'].append(k)
def R(x, y, w, h, c, r=0, o=1, rot=0, bord=None, b=0, ombre=0, grad=None, g=''):
    add(t='rect', x=x, y=y, w=w, h=h, c=c, r=r, o=o, rot=rot, bord=bord, b=b, ombre=ombre, grad=grad, g=g)
def T(x, y, w, s, taille, c=ENCRE, p='B', al='left', lh=None, g='', rot=0):
    """p : B Baloo 800, N Nunito 700, L Nunito 600 ; y : le haut de la première ligne."""
    add(t='texte', x=x, y=y, w=w, s=s, taille=taille, c=c, p=p, al=al, lh=lh or (1.0 if p == 'B' else 1.36), g=g, rot=rot)
def I(x, y, w, h, src, r=0, rot=0, bord=None, b=0, ombre=0, pos=(.5, .5), mode='cover', o=1, g='', net=1.5):
    im = Image.open(src); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    if im.mode == 'RGBA' and im.getextrema()[3][0] > 250: im = im.convert('RGB')
    if mode == 'trim':  # un personnage détouré : tout entier, posé sur le bas de sa boîte
        im = im.crop(im.split()[3].point(lambda a: 255 if a > 40 else 0).getbbox()); k = min(w / im.width, h / im.height); nw, nh = im.width * k, im.height * k
        x, y, w, h = x + (w - nw) / 2, y + h - nh, nw, nh
    else:
        k = max(w / im.width, h / im.height); cw, ch = w / k, h / k; X, Y = (im.width - cw) * pos[0], (im.height - ch) * pos[1]; im = im.crop((round(X), round(Y), round(X + cw), round(Y + ch)))
    k = min(1, w * net / im.width); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    n = hashlib.md5(f'{src}{os.path.getmtime(src)}{w:.0f}{h:.0f}{pos}{mode}{net}'.encode()).hexdigest()[:10] + ('.png' if im.mode == 'RGBA' else '.jpg')
    if not os.path.exists(IMG + n): im.save(IMG + n, **({'quality': 86} if n.endswith('jpg') else {'optimize': True}))
    add(t='image', x=round(x, 1), y=round(y, 1), w=round(w, 1), h=round(h, 1), src=n, nom=os.path.basename(src).split('.')[0], r=r, rot=rot, bord=bord, b=b, ombre=ombre, o=o, g=g)
def tel(x, y, w, src, rot=0, g=''):
    im = Image.open(src); I(x, y, w, w * im.height / im.width, src, r=w * .095, rot=rot, bord='#0A1026', b=round(w * .032), ombre=1, g=g, net=1.8)
def carte(x, y, w, nom, rot=0, g=''): I(x, y, w, w * 572 / 410, C + nom + '.jpg', r=w * .07, rot=rot, ombre=1, g=g, net=1.8)
def titre(x, y, w, s, c=ENCRE, t=104): T(x, y, w, s, t, c, g='titre')
def corps(x, y, w, s, c=ENCRE, t=34): T(x, y, w, s, t, c, 'N', g='texte')
def puce(x, y, s, fond, c='#FFFFFF', t=30, w=None, g='puce'):
    w = w or len(s) * t * .56 + 56; R(x, y, w, t * 1.9, fond, r=t * .95, g=g); T(x, y + t * .36, w, s, t, c, al='center', lh=1.2, g=g); return w

# 1 — couverture
page('#7FA6E8', 'couverture')
I(0, 0, 1920, 1080, U + 'fin-ciel.webp', g='fond'); R(0, 0, 1150, 1080, NUIT, grad=('90deg', 'rgba(16,26,60,.92)', 'rgba(16,26,60,0)'), g='fond')
for i, (n, r) in enumerate([('animal-12-r', -16), ('vege-12-r', -8), ('nature-12-r', 0), ('pays-cn-r', 8), ('element-feu-r', 16)]):
    carte(945 + i * 150, 210 + abs(i - 2) ** 2 * 26, 290, n, r, 'carte')
I(1120, 440, 520, 620, F + 'perso-riko.png', mode='trim', g='perso')
titre(110, 250, 900, "L'école\nde Riko", '#FFFFFF', 190)
T(116, 660, 760, "Chaque leçon cache\n5 cartes à collectionner.", 54, OR, lh=1.12, g='texte')
corps(116, 815, 760, "Du CP au CM2, et la 6e en bonus.", '#FFFFFF', 38)

# 2 — en bref
page(CREME, 'bref')
R(1210, 0, 710, 1080, ORANGE, g='fond'); tel(1350, 90, 430, E + '/play/captures/08-accueil.png', 5, 'ecran')
titre(110, 90, 1000, "On apprend, on joue,\non collectionne.", t=88)
T(100, 300, 700, "623", 330, ORANGE, lh=.95, g='nombre'); T(760, 470, 380, "leçons,\ndu CP à la 6e", 48, lh=1.1, g='nombre')
for i, (n, s) in enumerate([('25', 'matières'), ('190', 'jeux en 3D'), ('195', 'pays à découvrir')]):
    T(112 + [0, 270, 620][i], 655, 340, n, 130, [VERT, VIOLET, BLEU][i], g='nombre'); T(118 + [0, 270, 620][i], 790, 340, s, 34, p='N', g='nombre')
R(110, 900, 960, 88, NUIT, r=44, g='bandeau'); T(110, 921, 960, "Sans publicité. Sans compte à créer.", 38, '#FFFFFF', al='center', lh=1.2, g='bandeau')

# 3 — les classes, un escalier de livres jusqu'au collège
page('#BFE3F5', 'classes')
R(0, 900, 1920, 180, '#5DA84F', g='fond')
titre(110, 80, 1150, "Une marche après l'autre,\njusqu'au collège.", t=88)
corps(114, 290, 800, "Chaque classe a ses propres leçons. La 6e est en bonus : on découvre le collège en douceur, sans en avoir peur.")
for i, (n, l, c) in enumerate([('CP', 103, '#D5452F'), ('CE1', 95, ORANGE), ('CE2', 106, '#D9960F'), ('CM1', 100, '#2C8A4B'), ('CM2', 88, BLEU), ('6e', 131, VIOLET)]):
    h = 210 + i * 92; x = 330 + i * 250; y = 960 - h
    R(x, y, 238, h, c, r=16, ombre=1, g='livre'); R(x, y + h - 34, 238, 12, '#FFFFFF', o=.35, g='livre')
    T(x, y + 26, 238, n, 84, '#FFFFFF', al='center', g='livre'); T(x, y + 116, 238, f'{l} leçons', 32, '#FFFFFF', 'N', 'center', g='livre')
puce(1628, 208, 'En bonus', NUIT, OR, 30, 146 + 34, g='bonus'); I(60, 560, 260, 410, A + 'renardeau/renardeau-eleve-marche.webp', mode='trim', g='perso')

# 4 — les professeurs
page(VERT, 'profs')
titre(110, 64, 1500, "Un professeur pour chaque matière.", '#FFFFFF', 86); corps(114, 170, 1560, "Riko le conseiller, Carotin le proviseur, et 24 professeurs qui ont chacun leur caractère.", '#DDF3E6', 34)
P = [l.split('|') for l in """riko|Riko|Conseiller
carotte|Carotin|Proviseur
souris|Plume|Français
ours|Bruno|Maths
loup|Lupo|Histoire
faon|Flore|Géographie
ecureuil|Cannelle|Biologie
castor|Baptiste|Techno
herisson|Pico|Logique
chat|Pixel|I.A.
blaireau|Barnabé|Le monde
marmotte|Dormette|Le temps
mouton|Laina|Vie ensemble
raton|Rocky|Sécurité
fraise|Fraisie|Cuisine
citron|Citronella|Chimie
myrtille|Myrtillou|Anglais
tomate|Tomatina|Espagnol
citrouille|Potiron|Contes
pomme|Pommeline|Argent
aubergine|Aubergina|Art
orange|Orangine|Sport
poire|Poirella|Méthodes
brocoli|Broco|Citoyenneté
petitpois|Pisette|Musique
champignon|Champi|La Terre""".split('\n')]
for i, (id, n, m) in enumerate(P):
    x, y = 74 + (i % 13) * 137, 250 + (i // 13) * 400
    I(x - 21, y - 20, 176, 300, F + f'perso-{id}.png', mode='trim', g='prof', net=2); T(x - 10, y + 290, 154, n, 25, '#FFFFFF', al='center', lh=1.15, g='prof'); T(x - 10, y + 322, 154, m, 21, '#BFE8D0', 'N', 'center', lh=1.2, g='prof')

# 5 — la leçon en vidéo
page(NUIT, 'lecons')
I(0, 0, 1920, 1080, A + 'jeux/affiches/affiche-voyage-planetes.webp', pos=(.5, .25), g='fond'); R(0, 0, 1300, 1080, NUIT, grad=('90deg', 'rgba(16,26,60,.94)', 'rgba(16,26,60,0)'), g='fond')
tel(1290, 70, 450, E + '/play/captures/04-lecon.png', 4, 'ecran')
T(110, 120, 900, "525", 300, OR, lh=.95, g='nombre'); titre(110, 420, 1050, "leçons expliquées\nen vidéo.", '#FFFFFF', 108)
corps(114, 675, 820, "Le professeur de la matière parle, montre, explique. On met pause, on recommence, autant de fois qu'on veut. Une vraie voix enregistrée lit les textes.", '#E4E9F7', 36)

# 6 — le quiz et les révisions
page(ORANGE, 'quiz')
tel(1330, 76, 450, V + 'quiz.png', -4, 'ecran')
titre(110, 100, 1150, "Se tromper aide\nà retenir.", '#FFFFFF', 124)
corps(114, 385, 1000, "Une question ratée au quiz n'est pas perdue. Elle revient au bon moment, jusqu'à être acquise.", '#FFFFFF', 38)
R(150, 716, 1000, 8, '#FFFFFF', o=.5, g='frise')
for i, (a, b) in enumerate([("Aujourd'hui", "La question\nest ratée"), ("Demain", "Elle revient"), ("3 jours après", "Encore une fois"), ("7 jours après", "Elle est\nacquise !")]):
    x = 110 + i * 285; R(x + 72, 684, 72, 72, [ROUGE, '#FFFFFF', '#FFFFFF', '#2C8A4B'][i], r=36, bord='#FFFFFF', b=6, g='frise'); T(x - 20, 630, 256, a, 32, '#FFFFFF', al='center', g='frise'); T(x - 20, 778, 256, b, 30, '#FFFFFF', 'N', 'center', lh=1.25, g='frise')

# 7 — le devoir
page('#FBE3C8', 'devoirs')
titre(110, 90, 1000, "Un devoir\npar leçon.", ROUGE, 124)
for i, (a, b) in enumerate([("J'écoute", "Le professeur donne l'objectif."), ("Je lis", "À voix haute, phrase après phrase."), ("Je présente", "Avec mes mots, à voix haute.")]):
    y = 400 + i * 128; R(114, y, 92, 92, ROUGE, r=46, g='etape'); T(114, y + 18, 92, str(i + 1), 56, '#FFFFFF', al='center', g='etape'); T(238, y + 2, 760, a, 50, g='etape'); T(238, y + 52, 760, b, 30, p='N', g='etape')
R(110, 830, 900, 130, ORANGE, r=30, g='aide'); T(150, 852, 820, "Bloqué ? « Demander de l'aide »", 44, '#FFFFFF', g='aide'); T(150, 902, 820, "Le professeur réexplique, avec les mots à retenir.", 28, '#FFFFFF', 'N', g='aide')
tel(1080, 110, 370, Q + '30-devoir.png', -4, 'ecran'); tel(1480, 150, 370, Q + '31-aide.png', 4, 'ecran')

# 8 — l'I.A.
page(VIOLET, 'ia')
tel(1260, 70, 455, V + 'ia.png', 4, 'ecran'); I(960, 620, 330, 440, F + 'perso-chat.png', mode='trim', g='perso')
titre(110, 100, 1080, "L'I.A. expliquée,\npas à pas.", '#FFFFFF', 112)
corps(114, 370, 960, "Les réponses de l'I.A. sont préparées, relues, puis enregistrées dans l'application. L'enfant apprend à les lire avec un œil critique.", '#F0EAFE', 36)
for i, s in enumerate(["Aucune I.A. en direct dans l'application", "Rien à copier, rien à taper", "Une I.A. peut se tromper : on vérifie !"]):
    R(114, 640 + i * 96, 790, 78, '#FFFFFF', r=39, o=.16, g='point'); T(152, 660 + i * 96, 740, s, 34, '#FFFFFF', lh=1.15, g='point')

# 9 — les jeux
page('#2E8E57', 'jeux')
titre(110, 66, 1000, "190 jeux en 3D.", '#FFFFFF', 124); T(116, 205, 1300, "On apprend d'abord, on joue ensuite.", 48, '#FFE08A', g='texte')
X = A + 'jeux/ecrans/ecran-'
for i, f in enumerate([X + 'voyage-planetes-2.webp', X + 'kart-2.webp', E + '/play/captures/06-jeu-pizzas.png', X + 'chateau-3.webp', X + 'xylophone-couleurs-3.webp']):
    tel(105 + i * 350, [340, 300, 270, 300, 340][i], 310, f, [-4, -2, 0, 2, 4][i], 'ecran')

# 10 — les jeux à fabriquer
page(CREME, 'manuels')
K = A + 'kits/kit-'
for i, n in enumerate(['chateau', 'gobelet', 'montgolfiere-anglais', 'maison-dangers', 'dictee-rythmes', 'echec-et-mat', 'metamorphose', 'tri', 'musee-renardeau']):
    I(840 + (i % 3) * 360, (i // 3) * 360, 360, 360, f'{K}{n}.webp', g='kit')
R(832, 0, 8, 1080, ORANGE, g='fond')
T(100, 100, 700, "190", 250, ORANGE, lh=.95, g='nombre'); titre(110, 350, 700, "jeux à fabriquer\nà la maison.", t=84)
for i, (a, b) in enumerate([("On imprime", BLEU), ("On découpe", ORANGE), ("On plie", VERT), ("On joue en famille", VIOLET)]): puce(110, 580 + i * 92, a, b, t=38, w=[300, 310, 230, 440][i])
corps(114, 965, 680, "Chaque jeu a son tutoriel et son patron.", t=30)

# 11 — l'aventure
page('#0E3A5C', 'aventure')
I(0, 0, 1920, 1080, A + 'jeux/aventure/carte.webp', pos=(.5, .3), g='fond'); R(0, 0, 1920, 1080, NUIT, grad=('90deg', 'rgba(10,20,52,.94)', 'rgba(10,20,52,.12)'), g='fond')
tel(1130, 90, 380, E + '/play/captures/01-aventure.png', -4, 'ecran'); tel(1510, 180, 350, E + '/play/captures/02-course.png', 5, 'ecran')
titre(110, 90, 1000, "L'aventure des\n6 éléments.", '#FFFFFF', 120); corps(114, 360, 900, "Des mondes en 3D à explorer, des énigmes à résoudre, des courses de kart et des habitants à aider.", '#E4EEFA', 36)
for i, (n, s, c) in enumerate([('terre', 'Terre', TERRE), ('feu', 'Feu', FEU), ('eau', 'Eau', EAU), ('vent', 'Vent', VENT), ('air', 'Air', AIR)]):
    I(110 + i * 194, 640, 172, 172, U + f'element-{n}.webp', r=86, bord='#FFFFFF', b=6, ombre=1, g='element'); T(100 + i * 194, 830, 192, s, 46, '#FFFFFF', al='center', g='element')

# 12 — la famille de cartes
page(NUIT, 'famille')
titre(110, 74, 1700, "Chaque leçon cache une famille de 5 cartes.", '#FFFFFF', 82)
for i, (n, a, b, c) in enumerate([('animal-1-r', '1 étoile', "L'animal", OR), ('vege-1-r', '2 étoiles', 'Le Végéfruité', OR), ('pays-fr-r', '3 étoiles', 'Le pays', OR), ('nature-1-r', 'Le devoir', 'La nature', '#8FE0B0'), ('element-feu-r', 'Le jeu du cours', "L'élément", '#FF9B6B')]):
    x = 92 + i * 354; carte(x, 250, 322, n, 0, 'carte'); T(x, 735, 322, a, 46, c, al='center', g='carte'); T(x, 790, 322, b, 34, '#FFFFFF', 'N', 'center', g='carte')
corps(114, 915, 1690, "Plus on gagne d'étoiles, plus les cartes se transforment : Éveil, Énergie, puis Super.", '#C9D3EE', 36)

# 13 — Ultra Instinct
page('#C93A12', 'ultra')
I(0, 0, 1920, 1080, U + 'ultra-feu.webp', pos=(.5, .5), g='fond'); R(0, 0, 1050, 1080, '#5C1206', grad=('90deg', 'rgba(74,14,4,.95)', 'rgba(74,14,4,0)'), g='fond')
for n, x, y, r in [('animal-12-r', 1010, 90, -14), ('vege-12-r', 1600, 80, 13), ('nature-12-r', 985, 610, 9), ('pays-cn-r', 1625, 620, -10), ('element-feu-r', 960, 360, -5)]: carte(x, y, 230, n, r, 'petite')
carte(1190, 140, 480, 'ultra-12-r', 0, 'grande')
titre(110, 150, 900, "La famille\nest réunie ?", '#FFFFFF', 124); T(110, 430, 900, "Perfect !", 190, OR, g='nombre')
corps(114, 665, 720, "Les cinq cartes tournent, fusionnent, et la plus forte apparaît : la carte Ultra Instinct.", '#FFFFFF', 40)

# 14 — les élèves
page(NUIT, 'eleves')
EL = {'terre': 'Noé Hugo Aya Samuel Rayan', 'feu': 'Kenji Chloé Emma Nathan Fatou', 'eau': 'Adam Lucas Malik Jade Mei', 'air': 'Awa Inès Léo Zoé Priya', 'vent': 'Lina Ibrahim Lucía Tom Sofia'}
import unicodedata
sans = lambda t: ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if unicodedata.category(c) != 'Mn')
titre(110, 60, 1700, "25 élèves, et chacun a son élément.", '#FFFFFF', 86)
for i, (e, noms) in enumerate(EL.items()):
    c = dict(terre=TERRE, feu=FEU, eau=EAU, air=AIR, vent=VENT)[e]; x = 110 + i * 344; R(x, 190, 324, 800, c, r=28, g='colonne'); T(x, 212, 324, e.capitalize(), 52, '#FFFFFF', al='center', g='colonne')
    for k, n in enumerate(noms.split()):
        big = k == 4; I(x + (12 if big else 12 + (k % 2) * 154), 285 + (0 if big else 292 + (k // 2) * 162), 300 if big else 146, 280 if big else 150, U + f'eleve-{sans(n)}.webp', r=18, pos=(.5, .16), g='colonne', net=2)
    T(x + 8, 908, 308, ', '.join(noms.split()), 24, '#FFFFFF', 'N', 'center', lh=1.3, g='colonne')

# 15 — le duel
page('#0F2A4A', 'duel')
titre(110, 80, 1150, "Un duel contre Riko.", '#FFFFFF', 112); corps(114, 215, 1000, "Savoir, Courage ou Vitesse : on choisit sa carte, puis sa force. Le premier à 3 points gagne, et on ne perd jamais ses cartes.", '#D7E4F5', 36)
tel(1370, 70, 440, Q + '12-duel-manche.png', 4, 'ecran')
for i, (n, a, b, c) in enumerate([('eau', "L'eau", 'éteint le feu', EAU), ('feu', 'Le feu', "réchauffe l'air", FEU), ('air', "L'air", 'calme le vent', AIR), ('vent', 'Le vent', 'emporte la terre', VENT), ('terre', 'La terre', "boit l'eau", TERRE)]):
    x, y = (110 + i * 400, 430) if i < 3 else (310 + (i - 3) * 400, 730); R(x, y, 380, 270, c, r=30, g='element'); I(x + 120, y + 20, 140, 140, U + f'element-{n}.webp', r=70, bord='#FFFFFF', b=5, g='element'); T(x, y + 172, 380, a, 42, '#FFFFFF', al='center', g='element'); T(x, y + 214, 380, b, 30, '#FFFFFF', 'N', 'center', g='element')

# 16 — cartes magiques et carte suprême
page('#1A0F45', 'supreme')
MG = 'ia maths francais histoire geographie biologie chimie terre anglais espagnol art musique techno sport logique emc apprendre securite argent cuisine contes monde citoyennete temps'.split()
for i, m in enumerate(MG):
    k = i % 12; x = (34 if i < 12 else 1262) + (k % 4) * 158; carte(x, 80 + (k // 4) * 252, 148, f'magie-{m}-r', 0, 'magie')
carte(702, 72, 516, 'supreme-r', 0, 'grande')
T(40, 862, 1840, "24 cartes magiques, 1 carte suprême.", 84, OR, al='center', g='titre'); T(160, 960, 1600, "Une matière complète donne sa carte magique. Toutes les matières : Riko se transforme.", 36, '#FFFFFF', 'N', 'center', g='texte')

# 17 — la règle
page(OR, 'rituel')
for i, s in enumerate(["1 jour,", "1 cours,", "1 jeu."]): T(110, 80 + i * 225, 1100, s, 250, [ENCRE, ROUGE, VERT][i], lh=.95, g='nombre')
corps(116, 800, 960, "C'est le défi du jour : une leçon, puis un jeu. Un petit pas chaque jour, avec un rappel à 17 h si les parents le souhaitent.", t=38)
tel(1300, 80, 450, V + 'classe.png', 4, 'ecran')

# 18 — les parents
page(CREME, 'parents')
titre(110, 90, 950, "Les parents\ngardent la main.", VERT, 112)
for i, (a, b) in enumerate([("Un code à 4 chiffres", "Il protège les réglages."), ("Une limite de temps par jour", "15, 30, 45 ou 60 minutes, pour chaque enfant."), ("Un bilan chaque semaine", "Ce qui est fait, et ce qui est bien retenu."), ("Des cartes qui se méritent", "Elles ne s'achètent pas : on les gagne en apprenant.")]):
    y = 380 + i * 142; R(114, y + 4, 12, 104, [ORANGE, BLEU, VERT, VIOLET][i], r=6, g='point'); T(156, y, 850, a, 50, g='point'); T(156, y + 58, 850, b, 31, p='N', g='point')
R(1080, 0, 840, 1080, VERT, g='fond2'); tel(1120, 140, 360, V + 'temps.png', -4, 'ecran'); tel(1510, 90, 370, V + 'bilan.png', 4, 'ecran')

# 19 — les carnets
page('#BFE3F5', 'carnets')
titre(110, 60, 1700, "Et sans téléphone ? On continue !", t=92)
CL = [('cp', 'CP', '#D5452F'), ('ce1', 'CE1', ORANGE), ('ce2', 'CE2', '#D9960F'), ('cm1', 'CM1', '#2C8A4B'), ('cm2', 'CM2', BLEU), ('6e', '6e', VIOLET)]
def carnet(x, y, w, titre_, sous, c, img, vraie, g, kt=.17):
    h = w * 1.414; f = CO + vraie + '.jpg'
    if os.path.exists(f): I(x, y, w, h, f, r=12, ombre=1, g=g, net=2)
    else: R(x, y, w, h, c, r=14, ombre=1, g=g); I(x + w * .08, y + w * .44, w * .84, w * .9, img, r=10, mode='trim' if 'renardeau' in img else 'cover', g=g)
    R(x, y, w * .055, h, '#000000', o=.18, g=g)
    if not os.path.exists(f): T(x + w * .06, y + w * .07, w * .92, titre_, w * kt, '#FFFFFF', al='center', g=g); T(x + w * .06, y + w * .25, w * .92, sous, w * .1, '#FFFFFF', 'N', 'center', g=g)
    else: R(x + w * .055, y + w * .06, w * .945, w * .3, c, g=g); T(x + w * .06, y + w * .085, w * .92, titre_, w * kt * .88, '#FFFFFF', al='center', g=g); T(x + w * .06, y + w * .235, w * .92, sous, w * .085, '#FFFFFF', 'N', 'center', lh=1.1, g=g)
IL = ['eleve-marche', 'lecture', 'eleve-livre', 'applaudit', 'eleve-tablette', 'eleve-trophee']
for i, (k, n, c) in enumerate(CL): carnet(110 + (i % 3) * 262, 200 + (i // 3) * 375, 240, 'Mon carnet', n, c, A + f'renardeau/renardeau-{IL[i]}.webp', 'carnet-' + k, 'carnet')
carnet(1010, 220, 440, 'Carnet des parents', 'Avec les réponses', VERT, A + 'renardeau/renardeau-famille.webp', 'carnet-parent', 'parent', .1)
for i, (n, r) in enumerate([('animal-1-r', -8), ('vege-1-r', 6), ('ultra-1-r', -3)]): carte([1520, 1690, 1590][i], [215, 270, 500][i], 200, n, r, 'carte')
T(1490, 800, 400, "Cartes à découper,\nà coller.", 42, al='center', lh=1.1, g='carte')
corps(1012, 860, 460, "On compare, puis on met une note.", t=32); corps(114, 965, 780, "Le carnet de l'élève, classe par classe.", t=34)

# 20 — la fin
page('#7FA6E8', 'fin')
I(0, 0, 1920, 1080, U + 'fin-ciel.webp', g='fond')
ordre = [p[0] for p in P if p[0] != 'riko']
for i, id in enumerate(ordre):
    l = 0 if i < 13 else 1; k = i if l == 0 else i - 13; x = (40 + k * 141) if l == 0 else (105 + k * 141 + (0 if k < 6 else 0)); I(x, 470 + l * 170, 150, 290, F + f'perso-{id}.png', mode='trim', g='prof', net=2)
I(800, 590, 320, 470, F + 'perso-riko.png', mode='trim', g='perso')
T(110, 70, 1700, "On commence ?", 190, '#FFFFFF', al='center', g='titre'); T(110, 280, 1700, "L'école de Riko : un jour, un cours, de nouvelles cartes à gagner.", 48, NUIT, al='center', lh=1.15, g='texte')

# ——— HTML
SOMBRE = 'rgba(8,12,32,.38)'
def css(k, d):
    st = f"left:{d['x']}px;top:{d['y']}px;width:{d['w']}px;"
    if d.get('rot'): st += f"rotate:{d['rot']}deg;"
    if d['t'] == 'texte':
        f = {'B': "font:800 {0}px/{1} Baloo2", 'N': "font:700 {0}px/{1} Nunito", 'L': "font:600 {0}px/{1} Nunito"}[d['p']].format(d['taille'], d['lh'])
        return f'<div class="c t" data-g="{d["g"]}" style="{st}{f};color:{d["c"]};text-align:{d["al"]}">{html.escape(d["s"]).replace(chr(10), "<br>")}</div>'
    st += f"height:{d['h']}px;border-radius:{d['r']}px;"
    if d.get('o', 1) != 1: st += f"opacity:{d['o']};"
    om = []
    if d.get('b'): om.append(f"0 0 0 {d['b']}px {d['bord']}")
    if d.get('ombre'): om.append(f"0 18px 44px {d['b'] if d.get('b') else 0}px {SOMBRE}")
    if om: st += 'box-shadow:' + ','.join(om) + ';'
    if d['t'] == 'image': return f'<img class="c" data-g="{d["g"]}" src="img/{d["src"]}" style="{st}">'
    st += f"background:linear-gradient({d['grad'][0]},{d['grad'][1]},{d['grad'][2]})" if d.get('grad') else f"background:{d['c']}"
    return f'<div class="c" data-g="{d["g"]}" style="{st}"></div>'
polices = ''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url('{E}/assets/fonts/{n}-{w}.ttf')}}" for n, w in [('Baloo2', 800), ('Nunito', 600), ('Nunito', 700)])
doc = f"""<!doctype html><html lang="fr"><meta charset="utf-8"><title>L'école de Riko</title><style>{polices}
@page{{size:1920px 1080px;margin:0}}*{{box-sizing:border-box}}body{{margin:0;background:#222}}.p{{position:relative;width:1920px;height:1080px;overflow:hidden;break-after:page}}.c{{position:absolute;display:block}}.t{{white-space:pre-line}}</style>
{''.join(f'<section class="p" id="{p["id"]}" style="background:{p["fond"]}">' + ''.join(css(i, d) for i, d in enumerate(p['calques'])) + '</section>' for p in PAGES)}</html>"""
open(B + '/brochure.html', 'w').write(doc); json.dump(PAGES, open(B + '/calques.json', 'w'), ensure_ascii=False)
print(len(PAGES), 'pages', sum(len(p['calques']) for p in PAGES), 'calques', len(os.listdir(IMG)), 'images')
