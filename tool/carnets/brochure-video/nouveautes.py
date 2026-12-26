"""Les nouveautés dans la brochure (pages 23 à 30) et dans les deux vidéos, juste avant la page de fin.
    python3 nouveautes.py <dossier>   -> <dossier>/{p23,v23}.html, à filmer avec filmer.cjs (1920 × 1080, puis 1080 × 1920) ; nouveautes_monter.py ensuite
Le dossier contient voix.mp3, voix1.mp3, voix2.mp3, voix3.mp3 et leurs mots0 à mots3.json (mot à mot), les écrans e-*.png et, pour chaque vidéo, l'image d'avant et celle d'après."""
import json, os, sys
import eleves as E
from eleves import A, F, D, CADRE, tt
# les morceaux de voix, dans l'ordre : fichier, de, à, décalage
VOIX = [(0, 0, 21.95, 0), (2, 0, 9.0, 22.1), (0, 22.0, 43.1, 8.7), (2, 9.2, 28.4, 42.6), (1, 0, 9.4, 71.3), (3, 0, 7.8, 80.9), (1, 9.6, 34.5, 79.4)]
MOTS = [(round(t + d, 3), m) for k, de, a, d in VOIX for t, m in json.load(open(D + f'mots{k}.json')) if de <= t < a]
for k in range(len(MOTS) - 1, 0, -1):                 # « I.A. ! » : le signe rejoint le mot, sinon il ouvre un sous-titre vide
    if MOTS[k][1] in '!?:' and MOTS[k - 1][1][-1] in '.,': MOTS[k - 1] = (MOTS[k - 1][0], MOTS[k - 1][1] + '\u00a0' + MOTS[k][1]); del MOTS[k]
json.dump([(m, a) for a, m in MOTS], open(D + 'mots.json', 'w'), ensure_ascii=False)
def temps(k): return lambda t: round(next(t + d for v, de, a, d in VOIX if v == k and de - .6 <= t < a) + .6, 3)
DUREE = 115.4; w, u, q, y = temps(0), temps(1), temps(2), temps(3)
I = A + 'images/'; AF = A + 'jeux/affiches/affiche-'
tel = lambda id, img, x, y, l, h, r, z=5: f'<div class="tel" id="{id}" style="left:{x}px;top:{y}px;width:{l}px;height:{h}px;transform:rotate({r}deg);z-index:{z}"><img src="{F}e-{img}.png"></div>'
ill = lambda id, src, x, y, l, h, r=0, z=5, b=8: f'<div class="a" id="{id}" style="left:{x}px;top:{y}px;width:{l}px;height:{h}px;transform:rotate({r}deg);z-index:{z};border-radius:26px;border:{b}px solid #FFC83D;background:url({src}) center/cover;box-shadow:0 20px 40px #0009"></div>'
per = lambda id, src, x, y, h, z=9: f'<img class="a" id="{id}" src="{A}{src}.webp" style="left:{x}px;top:{y}px;height:{h}px;z-index:{z};filter:drop-shadow(0 10px 8px #0007)">'
VAC = lambda n, p='': f'{A}livres-vacances/{p}{n}-01.webp'; PER = lambda n: f'{A}cartes/perfect/{n}.webp'
CL = ['cp', 'ce1', 'ce2', 'cm1', 'cm2', 'sixieme']

# ---- la brochure
fd = lambda src, c, k='70%': f'<img class="fd" src="{src}" style="filter:blur(4px);transform:scale(1.04)"><div class="fd a" style="background:linear-gradient(90deg,{c}F5 32%,{c}CC {k},{c}55)"></div>{CADRE}'
tx = lambda id, x, y, l, t: f'<div class="tx" id="{id}" style="left:{x}px;top:{y}px;width:{l}px">{t}</div>'
st = lambda id, x, y, t, s=46: f'<div class="a" id="{id}" style="left:{x}px;top:{y}px;font:800 {s}px/1.1 Baloo2;color:#FFC83D">{t}</div>'
chiffres = lambda y, L, p='k': ''.join(f'<div class="a" id="{p}{k}" style="left:{104 + k * 220}px;top:{y}px;width:210px;font:700 28px/1.2 Nunito;color:#fff"><div style="font:800 92px/1 Baloo2;color:#FFC83D">{n}</div>{t}</div>' for k, (n, t) in enumerate(L))
FETES = [('rentree', 'La rentrée'), ('automne', 'L’automne'), ('noel', 'Noël'), ('hiver', 'L’hiver'), ('nouvel-an', 'Jour de l’an'), ('grands-meres', 'Grands-mères'), ('printemps', 'Le printemps'), ('paques', 'Pâques'), ('meres', 'Fête des mères'), ('peres', 'Fête des pères'), ('ete', 'L’été'), ('annee', 'Fin de l’année'), ('grands-peres', 'Grands-pères'), ('anniversaire', 'Anniversaire')]
P = {
 'p23': fd(I + 'histoires/affiche-s01e01.webp', '#0F3B52') + tt(100, 62, 108, 'Le Grand Monde', 't23') + tx('a0', 104, 214, 860, 'Six pays reliés par des portes magiques. On se promène en liberté, le jour, la nuit, sous la pluie ou dans le vent.')
   + chiffres(440, [('36', 'kilomètres de routes'), ('6', 'circuits de kart'), ('27', 'maisons, une par matière'), ('360', 'missions à réussir')]) + st('a5', 104, 690, 'En kart, en bateau, en montgolfière')
   + tx('a6', 104, 756, 820, 'Des trésors cachés, des habitants qui parlent, et le château de la princesse qui se rapproche à chaque saison finie.')
   + tel('g0', 'carte', 1010, 96, 330, 690, -5) + tel('g1', 'nuit', 1290, 250, 330, 690, 3, 6) + tel('g2', 'ballon-voyage', 1540, 96, 330, 690, 6, 5) + tel('g3', 'bateau-voyage', 1010, 480, 270, 560, 4, 7),
 'p24': fd(I + 'histoires/decor-chateau-brumes.webp', '#2A1D5C') + tt(100, 70, 88, 'Les histoires de Riko', 't24') + tx('b2', 104, 206, 860, 'Un nouveau dessin animé chaque dimanche. Trop pressé ? La mission réussie dans le jeu l’ouvre tout de suite.')
   + ''.join(ill(f'h{k}', f'{I}histoires/affiche-s01e{k + 1:02d}.webp', 104 + k * 214, 420, 200, 282, [-3, 2, -2, 3][k]) for k in range(4))
   + chiffres(740, [('360', 'missions, une par épisode'), ('12', 'saisons, douze voyages')], 'bz') + '<div class="a" id="b5" style="left:560px;top:752px;width:420px;font:700 38px/1.3 Nunito;color:#fff"><b style="font:800 46px/1.2 Baloo2;color:#FFC83D">Et tout au bout ?</b><br>La princesse Solène, à délivrer dans son château.</div>'
   + tel('b3', 'histoires', 1030, 90, 330, 740, -5) + tel('b4', 'histoires3', 1300, 240, 330, 740, 2, 6) + tel('b6', 'mission', 1550, 90, 330, 740, 6, 5),
 'p25': fd(A + 'cantine/decor-cuisine.webp', '#3A1D5C') + tt(100, 62, 108, 'Miamonde', 't25') + tx('c2', 104, 206, 880, 'La chaîne de la cantine : Noé et le chef Potiron cuisinent, les fruits racontent leurs secrets. Avec la recette et la liste de courses.')
   + tt(100, 420, 96, 'La chaîne musicale', 't25b') + tx('d1', 104, 545, 880, 'Onze clips de Riko, les paroles qui s’allument pour chanter, et des jeux pour composer : piano, batterie, orchestre.')
   + ''.join(ill(f'j{k}', AF + n + '.webp', 104 + k * 214, 760, 200, 200, 0, 6, 6) for k, n in enumerate(['piano-magique', 'batterie-tonnerre', 'orchestre-chef', 'rythme-tambour']))
   + tel('c3', 'chaine', 1030, 90, 400, 880, -4) + tel('d2', 'musique', 1450, 130, 380, 840, 5, 6),
 'p26': fd(I + 'ia/page-salle.webp', '#231A66') + tt(100, 62, 116, 'La salle I.A.', 't26') + tx('e1', 104, 220, 900, 'Sept amis I.A., quatre jeux et un film : c’est quoi un prompt, un chatbot, un agent ? Et on ne branche rien sans un adulte.')
   + ''.join(ill(f'z{k}', AF + n + '.webp', 104 + (k % 2) * 440, 420 + (k // 2) * 268, 420, 250, 0, 6, 6) for k, n in enumerate(['amis-ia', 'atelier-prompt', 'chatbot-agent', 'prise-mcp']))
   + '<div class="a" id="e2" style="left:104px;top:978px;font:700 24px/1 Nunito;color:#fffc">Personnages inventés, non officiels.</div>' + ill('e4', I + 'ia/page-film.webp', 1010, 250, 420, 560, -4) + tel('e3', 'ia', 1440, 110, 390, 860, 4, 6),
 'p27': fd(A + 'jeux/images/recre-cour.webp', '#0F4A3A') + tt(100, 62, 92, 'Après la leçon,<br>on pratique', 't27') + st('dv0', 104, 290, '500 devoirs en vidéo', 54) + tx('dv1', 104, 356, 860, 'Coincé ? Le professeur aide, pas à pas.')
   + st('dv2', 104, 446, '750 ateliers de Riko', 54) + tx('dv3', 104, 512, 860, 'Un pour chaque leçon : trier, relier, ranger, assembler, observer, enquêter.') + st('dv4', 104, 660, 'Jouer à deux', 54) + tx('dv5', 104, 726, 560, 'Deux téléphones, un code, et le même Wi-Fi.')
   + ''.join(ill(f'v{k}', f'{A}jeux/images/{n}.webp', 104 + k * 200, 850, 180, 160, 0, 6, 6) for k, n in enumerate(['recre-foot', 'recre-basket', 'recre-tennis', 'recre-billes']))
   + tel('dv6', 'devoir', 1000, 90, 330, 740, -5) + tel('dv7', 'tri', 1230, 250, 320, 720, -1, 6) + tel('dv8', 'relier', 1430, 90, 320, 720, 3, 5) + tel('dv9', 'ordre', 1580, 300, 310, 690, 7, 7),
 'p28': fd(A + 'fetes/fond-noel.webp', '#7A1420') + tt(100, 66, 82, 'L’application s’habille<br>selon la période', 't28') + tx('f1', 104, 276, 880, 'Le décor, la musique, les objectifs et la carte spéciale changent tout seuls. Fêtes, saisons, et même l’anniversaire de l’enfant !')
   + ''.join(ill(f'f2{k}', f'{A}fetes/fete-{n}.webp', 104 + (k % 5) * 176, 446 + (k // 5) * 200, 162, 140, 0, 5, 5) + f'<div class="a" id="f3{k}" style="left:{98 + (k % 5) * 176}px;top:{594 + (k // 5) * 200}px;width:174px;text-align:center;font:800 23px/1 Baloo2;color:#fff">{t}</div>'
             for k, (n, t) in enumerate(FETES))
   + tel('f4', 'n-theme-nouvelAn-1', 1030, 90, 330, 740, -5) + tel('f5', 'n-theme-hiver-1', 1300, 240, 330, 740, 2, 6) + tel('f6', 'n-ma-saison', 1550, 90, 330, 740, 6, 5),
 'p29': fd(A + 'fetes/voute-diplomes.webp', '#7A2E05') + tt(100, 70, 92, 'On monte de classe !', 't29') + tx('l1', 104, 206, 880, 'En juin, un adulte choisit la classe suivante, et la grande fête commence. L’enfant garde ses étoiles et ses cartes.')
   + ''.join(f'<div class="a" id="l2{k}" style="left:104px;top:{372 + k * 62}px;font:800 38px/1.1 Baloo2;color:#fff"><b style="color:#FFC83D">{k + 1}</b>&nbsp;&nbsp;{t}</div>' for k, t in enumerate(['Les cartes de l’année', 'Les pays conquis et les diplômes', 'Le bravo de Riko et des profs', 'La chanson de toute l’école', 'Le coffre-cadeau', 'La nouvelle classe']))
   + '<div class="a" id="l4" style="left:100px;top:780px;width:880px;padding:26px 34px 20px;border-radius:34px;background:#FFC83D;color:#4A1B00;font:800 47px/1.12 Baloo2;box-shadow:0 18px 40px #0008;z-index:10">L’application grandit avec votre enfant, à chaque anniversaire et à chaque rentrée.</div>'
   + tel('m0', 'bravo', 1030, 90, 330, 740, -5) + tel('m1', 'n-anniv-4-ce1', 1300, 240, 330, 740, 2, 6) + tel('m2', 'n-rentree-4-ce2', 1550, 90, 330, 740, 6, 5),
 'p30': fd(VAC('cp'), '#0F4A66') + tt(100, 66, 92, 'Les cahiers de vacances', 't30') + tx('n1', 104, 208, 1000, 'Un par classe : on révise l’année finie, on joue, on prépare la suivante. Dix minutes par jour. Les parents ont le leur, avec les réponses.')
   + ''.join(ill(f'o{k}', VAC(n), 104 + k * 176, 400, 162, 229, 0, 5, 5) + ill(f'q{k}', VAC(n, 'parents-'), 104 + k * 176, 650, 162, 229, 0, 5, 5) for k, n in enumerate(CL))
   + tx('n2', 104, 902, 1050, 'En haut, pour l’enfant. En bas, pour les parents.')
   + tt(1210, 90, 66, 'Les cartes secrètes', 'n3') + tx('n4', 1214, 180, 600, 'Tout en or ? Une carte Perfect apparaît.')
   + ''.join(ill(f'r{k}', PER(n), 1214 + (k % 3) * 204, 330 + (k // 3) * 310, 190, 285, 0, 6, 0) for k, n in enumerate(['cp-lina', 'ce1-adam', 'ce2-zoe', 'cm1-kenji', 'cm2-mei', 'sixieme-malik'])),
}
ORDRE = list(P); FIN = [w(14.0), w(22.25), w(34.05), q(9.4), u(-.35), u(10.2), u(18.35), DUREE - .75]
de = lambda s, t, v, d=None: f"de('{s}',{t},{{{v}}}{',' + str(d) if d else ''});"
def rang(p, n, t, pas, v="scale:0,rotation:-20,duration:.5,ease:'back.out(1.5)'"): return f"for(let i=0;i<{n};i++)tl.from('#{p}'+i,{{{v}}},{t}+i*{pas});"
js = "tourne('#av',.05);" + ''.join(f"tourne('#{p}',{t});" for p, t in zip(ORDRE, FIN))
js += de('#t23', w(3.7), 'x:-260') + de('#a0', w(4.4), 'x:-260') + rang('k', 4, w(5.0), .75, "scale:0,duration:.45,ease:'back.out(1.6)'") + de('#g0', w(5.2), 'y:260') + de('#a5', w(9.2), 'x:-260') + de('#g1', w(9.5), 'y:900') + de('#g3', w(10.4), 'y:700') + de('#g2', w(11.5), 'y:900') + de('#a6', w(12.2), 'x:-260')
js += de('#t24', w(14.5), 'x:-260') + de('#b3', w(15.0), 'y:900') + de('#b2', w(16.2), 'x:-260') + rang('h', 4, w(16.9), .5) + de('#b6', w(19.4), 'y:900') + rang('bz', 2, q(1.4), 1.4, "scale:0,duration:.45,ease:'back.out(1.6)'") + de('#b4', q(3.6), 'y:900') + de('#b5', q(5.8), 'x:-260')
js += de('#t25', w(22.9), 'x:-260') + de('#c3', w(23.4), 'y:900') + de('#c2', w(25.0), 'x:-260') + de('#t25b', w(29.3), 'x:-260') + de('#d2', w(29.6), 'y:900') + de('#d1', w(30.7), 'x:-260') + rang('j', 4, w(32.4), .22)
js += de('#t26', w(34.6), 'x:-260') + de('#e3', w(34.9), 'y:900') + de('#e1', w(36.0), 'x:-260') + rang('z', 4, w(36.7), .28) + de('#e4', w(37.6), 'y:900') + de('#e2', w(38), 'x:-260')
js += de('#t27', q(9.9), 'x:-260') + de('#dv6', q(10.4), 'y:900') + de('#dv0', q(12.1), 'x:-260') + de('#dv1', q(13.6), 'x:-260') + de('#dv2', q(17.2), 'x:-260') + de('#dv3', q(18.6), 'x:-260') + de('#dv7', q(18.9), 'y:900') + de('#dv8', q(19.6), 'y:900') + de('#dv9', q(20.4), 'y:900') + de('#dv4', q(24.5), 'x:-260') + de('#dv5', q(25.5), 'x:-260') + rang('v', 4, q(25.3), .3)
js += de('#t28', u(.2), 'x:-260') + ''.join(rang(p, len(FETES), u(2.8), .42, v) for p, v in (('f2', "scale:0,duration:.45,ease:'back.out(1.5)'"), ('f3', 'opacity:0,duration:.3'))) + de('#f4', y(.1), 'y:900') + de('#f5', y(2.5), 'y:900') + de('#f1', y(3.2), 'x:-260') + de('#f6', y(4.6), 'y:900')
js += de('#t29', u(10.7), 'x:-260') + de('#l1', u(11.4), 'x:-260') + de('#m0', u(12.3), 'y:900') + rang('l2', 6, u(13.6), .5, "x:-300,opacity:0,duration:.35") + de('#m1', u(14.6), 'y:900') + de('#m2', u(15.6), 'y:900') + de('#l4', u(16.6), 'scale:1.5', .35)
js += de('#t30', u(18.9), 'x:-260') + de('#n1', u(19.7), 'x:-260') + rang('o', 6, u(20.3), .28) + rang('q', 6, u(24.3), .22) + de('#n2', u(25.6), 'x:-260') + de('#n3', u(27.4), 'x:260') + de('#n4', u(28.1), 'x:260') + rang('r', 6, u(28.4), .3, "scale:0,rotationY:-360,transformPerspective:1400,duration:.7,ease:'back.out(1.2)'")
E.ecrire('p23', 239.2, DUREE, f'<div class="pg"><img class="fd" src="{F}brochure-ap.png"></div>' + ''.join(f'<div class="pg" id="{p}">{P[p]}</div>' for p in reversed(ORDRE)) + f'<div class="pg" id="av"><img class="fd" src="{F}brochure-av.png"></div>', js)

# ---- la vidéo verticale
class V: pass
src = open(os.path.dirname(os.path.abspath(__file__)) + '/eleves_vertical.py').read(); esp = {}; exec(src[:src.index('\n# ')] if '\n# ' in src else src, esp)       # seulement le style et les fonctions, pas les anciennes scènes
V.groupes, V.ecrire, V.im = esp['groupes'], esp['ecrire'], esp['im']
fond = lambda src, c: f'<img class="fd" src="{src}" style="filter:blur(6px);transform:scale(1.05)"><div class="fd a" style="background:{c};opacity:.6"></div>'
titre = lambda id, t, y=110, s=132: f'<div class="t" id="{id}" style="top:{y}px;font-size:{s}px;color:#FFC83D">{t}</div>'
coins = lambda p, L, y=(600, 1050): ''.join(ill(f'{p}{k}', src, [40, 770, 40, 770][k], y[k // 2], 270, 270, [-6, 6, 5, -5][k], 8) for k, src in enumerate(L))
S = [('s0', fond(AF + 'atelier-prompt.webp', '#101A3C') + titre('u0', 'Les<br>nouveautés', 260, 172) + per('x0', 'profs/riko', 330, 760, 640), .12),
     ('s1', fond(I + 'histoires/affiche-s01e01.webp', '#0F3B52') + titre('u1', 'Le Grand<br>Monde') + tel('g0', 'carte', 270, 440, 540, 980, -2), w(3.75)),
     ('s2', fond(I + 'histoires/affiche-s01e01.webp', '#0F3B52') + titre('u2', 'Kart, bateau,<br>montgolfière', 110, 118) + tel('y0', 'nuit', 50, 460, 440, 920, -5) + tel('y1', 'bateau-voyage', 590, 460, 440, 920, 5) + tel('y2', 'ballon-voyage', 290, 400, 500, 1010, 0, 8), w(9.2)),
     ('s3', fond(I + 'histoires/affiche-s01e02.webp', '#3A1D5C') + titre('u3', 'Les histoires<br>de Riko', 110, 124) + tel('b3', 'histoires', 270, 430, 540, 990, 2) + ''.join(ill(f'h{k}', f'{I}histoires/affiche-s01e{k + 1:02d}.webp', [36, 744, 36, 744][k], [520, 520, 1000, 1000][k], 300, 424, [-6, 6, 5, -5][k], 8) for k in range(4)), w(14.05)),
     ('s4', fond(I + 'histoires/decor-portail-temps.webp', '#0F3B52') + titre('u4', '360<br>missions', 110, 150) + tel('a0', 'mission', 270, 470, 540, 950, -3) + ''.join(ill(f'a1{k}', f'{I}histoires/decor-{n}.webp', [30, 790][k % 2], 480 + (k // 2) * 310, 260, 280, [-5, 5][k % 2], 8, 6) for k, n in enumerate(['foret-automne', 'moyen-age', 'mer', 'espace', 'desert', 'montagne'])), q(-.3)),
     ('s5', fond(I + 'histoires/decor-chateau-brumes.webp', '#2A1D5C').replace('opacity:.6', 'opacity:.15').replace('blur(6px)', 'blur(0)') + titre('u5', 'La princesse<br>Solène', 110, 134) + per('a2', 'profs/riko', 60, 830, 560, 9) + per('a3', 'eleves/lina', 520, 860, 540, 8), q(5.85)),
     ('s6', fond(A + 'cantine/decor-cuisine.webp', '#7A2E05') + titre('u6', 'Miamonde', 150, 170) + tel('c3', 'chaine', 270, 400, 540, 1010, -2), w(22.35)),
     ('s7', fond(I + 'musique/page-scene-concert.webp', '#231A66') + titre('u7', '11 clips<br>de Riko', 110, 136) + tel('d2', 'musique', 270, 430, 540, 990, 2) + coins('j', [AF + n + '.webp' for n in ['piano-magique', 'batterie-tonnerre', 'orchestre-chef', 'rythme-tambour']]), w(29.1)),
     ('s8', fond(I + 'ia/page-salle.webp', '#231A66') + titre('u8', 'La salle I.A.', 170, 150) + tel('e3', 'ia', 270, 400, 540, 970, -2) + coins('z', [AF + n + '.webp' for n in ['amis-ia', 'atelier-prompt', 'chatbot-agent', 'prise-mcp']]) + '<div class="a" id="e2" style="left:0;width:1080px;top:1830px;text-align:center;font:700 34px/1 Nunito;color:#fffc">Personnages inventés, non officiels.</div>', w(34.15)),
     ('s9', fond(AF + 'enquete-lecture.webp' if os.path.exists(AF[7:] + 'enquete-lecture.webp') else I + 'musique/page-salle-instruments.webp', '#7A1420') + titre('u9', '500 devoirs<br>en vidéo', 110, 136) + tel('k6', 'devoir', 270, 430, 540, 990, -2), q(9.45)),
     ('s10', fond(I + 'histoires/decor-laboratoire.webp', '#0F3B2A') + titre('u10', '750 ateliers<br>pratiques', 110, 130) + ''.join(tel(f'k7{k}', n, 270, 430, 540, 990, [-3, 3, -2][k], 5 + k) for k, n in enumerate(['tri', 'relier', 'ordre'])), q(16.7)),
     ('s11', fond(A + 'jeux/images/recre-cour.webp', '#0F3B52') + titre('u11', 'Jouer<br>à deux', 110, 160) + per('k8', 'eleves/noe', 40, 520, 720, 6) + per('k9', 'eleves/awa', 500, 520, 720, 6) + ''.join(ill(f'v{k}', f'{A}jeux/images/{n}.webp', 52 + k * 246, 1200, 226, 200, 0, 9) for k, n in enumerate(['recre-foot', 'recre-basket', 'recre-tennis', 'recre-billes'])), q(24.2)),
     ('s12', fond(A + 'fetes/fond-noel.webp', '#7A1420') + titre('u12', 'Une appli qui<br>suit l’année', 110, 124) + ''.join(tel(f'f{k}', n, 270, 430, 540, 990, [-3, 3, -2, 2][k], 5 + k) for k, n in enumerate(['rentree', 'noel', 'paques', 'meres'])), u(-.35)),
     ('s13', fond(A + 'fetes/fond-nouvel-an.webp', '#101A3C') + titre('u13', 'Fêtes et saisons', 150, 122) + ''.join(tel(f'q1{k}', n, 270, 370, 540, 1040, [-3, 3, -2, 2, -3, 0][k], 5 + k) for k, n in enumerate(['n-theme-nouvelAn-1', 'n-theme-automne-1', 'n-theme-hiver-1', 'n-theme-printemps-1', 'n-theme-ete-1', 'n-ma-saison'])), y(-.3)),
     ('s14', fond(A + 'fetes/voute-diplomes.webp', '#7A2E05') + titre('u14', 'On monte<br>de classe !', 110, 136) + ''.join(tel(f'm{k}', n, 270, 430, 540, 990, [-3, 3, -2, 2, -3][k], 5 + k) for k, n in enumerate(['bravo', 'annee', 'diplomes', 'chanson', 'coffre'])), u(10.2)),
     ('s15', fond(VAC('cp'), '#0F4A66') + titre('u15', 'Les cahiers<br>de vacances', 110, 130) + ''.join(ill(f'o{k}', VAC(n), 70 + (k % 3) * 320, 430 + (k // 3) * 470, 300, 424) for k, n in enumerate(CL)) + ''.join(ill(f'q{k}', VAC(n, 'parents-'), 70 + (k % 3) * 320, 430 + (k // 3) * 470, 300, 424, 0, 7) for k, n in enumerate(CL)), u(18.4)),
     ('s16', fond(A + 'fetes/fond-annee.webp', '#3A2606') + titre('u16', 'Les cartes<br>secrètes', 110, 140) + ''.join(ill(f'r{k}', PER(n), 80 + (k % 3) * 312, 430 + (k // 3) * 480, 296, 444, 0, 6, 0) for k, n in enumerate(['cp-lina', 'ce1-adam', 'ce2-zoe', 'cm1-kenji', 'cm2-mei', 'sixieme-malik'])), u(26.85)),
     ('s17', fond(A + 'fetes/fond-rentree.webp', '#0F3B2A') + titre('u17', 'Elle grandit<br>avec votre enfant', 90, 112) + '<div class="t" id="l4" style="top:340px;font-size:72px">à chaque anniversaire<br>et à chaque rentrée</div>' + tel('v7', 'n-anniv-4-ce1', 60, 540, 440, 860, -4, 6) + tel('v8', 'n-rentree-4-ce2', 580, 540, 440, 860, 4, 6), u(31.05))]
def verticale(nom, scenes, dec, duree, av, ap, sortie):
    """dec : le début coupé (la vidéo courte saute « Et ce n'est pas tout »)."""
    z = lambda t: round(t - dec, 3)
    quand = [.12 if av else 0] + [z(s[2]) for s in scenes[1:]]
    glisse = ([('av', quand[0])] if av else []) + [(scenes[k][0], quand[k + 1]) for k in range(len(scenes) - 1)] + ([(scenes[-1][0], sortie)] if ap else [])
    monte = lambda s, t: f"tl.from('#{s}',{{y:1750,rotation:-9,duration:.55,ease:'back.out(1.1)'}},{z(t)});"
    rg = lambda p, n, t, pas, v="scale:0,rotation:-120,duration:.5,ease:'back.out(1.5)'": f"for(let i=0;i<{n};i++)tl.from('#{p}'+i,{{{v}}},{z(t)}+i*{pas});"
    x = ''.join(f"tl.to('#{a}',{{xPercent:-100,duration:.32,ease:'power2.inOut'}},{t});" for a, t in glisse)
    x += ''.join(f"tl.from('#u{k}',{{scale:1.6,opacity:0,duration:.3,ease:'power4.in'}},{max(0, t + (.25 if t else 0))});" for k, t in enumerate(quand))
    for i, t in [('x0', 1.0 if av else dec + .1), ('g0', w(4.9)), ('y0', w(9.5)), ('y1', w(10.4)), ('y2', w(11.6)), ('b3', w(14.5)), ('a0', q(.5)), ('a2', q(6.2)), ('a3', q(6.7)), ('c3', w(23.0)), ('d2', w(29.5)), ('e3', w(34.7)), ('k6', q(10.3)), ('k70', q(17.2)), ('k71', q(19.6)), ('k72', q(20.4)), ('k8', q(24.6)), ('k9', q(25.1)),
                 ('f0', u(.5)), ('f1', u(3.45)), ('f2', u(4.1)), ('f3', u(4.75)), ('q10', y(.1)), ('q11', y(2.5)), ('q12', y(3.2)), ('q13', y(3.9)), ('q14', y(4.6)), ('q15', y(5.3)), ('m0', u(10.8)), ('m1', u(13.7)), ('m2', u(14.8)), ('m3', u(15.6)), ('m4', u(16.5)), ('v7', u(31.5)), ('v8', u(32.0))]: x += monte(i, t)
    x += rg('h', 4, w(18.6), .6) + rg('a1', 6, q(2.9), .42) + rg('j', 4, w(32.5), .22) + rg('z', 4, w(36.6), .3) + rg('v', 4, q(25.7), .25) + rg('o', 6, u(19.4), .25) + rg('q', 6, u(24.3), .14, "scale:0,duration:.35,ease:'back.out(1.4)'") + rg('r', 6, u(27.2), .3, "scale:0,rotationY:-360,transformPerspective:1600,duration:.7,ease:'back.out(1.2)'") + f"tl.from('#l4',{{scale:1.6,opacity:0,duration:.3,ease:'power4.in'}},{z(u(32.6))});"
    G = V.groupes(0, 999, lambda t: z(t + .6), z(DUREE - .9)); G = [dict(g, m=[m for m in g['m'] if m[1] >= 0], a=max(0, g['a'])) for g in G if g['b'] > 0]
    V.ecrire(nom, 239.2, duree, (V.im(ap, 'ap') if ap else '') + ''.join(f'<div class="pg" id="{i}">{h}</div>' for i, h, _ in reversed(scenes)) + (V.im(av, 'av') if av else ''), [g for g in G if g['m']], x)
verticale('v23', S, 0, DUREE, 'presentation-av', 'presentation-ap', DUREE - .7)
