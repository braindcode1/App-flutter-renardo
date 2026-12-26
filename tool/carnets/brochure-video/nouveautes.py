"""Les nouveautés dans la brochure (pages 23 à 28) et dans les deux vidéos, juste avant la page de fin.
    python3 nouveautes.py <dossier>   -> <dossier>/{p23,v23,court}.html, à filmer avec filmer.cjs (1920 × 1080, puis 1080 × 1920)
Le dossier contient mots0.json et mots1.json (les deux voix, mot à mot), les écrans e-*.png et, pour chaque vidéo, l'image d'avant et celle d'après."""
import json, sys
import eleves as E
from eleves import A, F, D, CADRE, tt
V1 = 43.4                                            # la deuxième voix commence ici, dans le son réuni
MOTS = [(a, m) for a, m in json.load(open(D + 'mots0.json'))] + [(round(a + V1, 3), m) for a, m in json.load(open(D + 'mots1.json'))]
json.dump([(m, a) for a, m in MOTS], open(D + 'mots.json', 'w'), ensure_ascii=False)
DUREE = 79.0; w = lambda t: round(t + .6, 3); u = lambda t: round(t + V1 + .6, 3)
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
chiffres = lambda y, L: ''.join(f'<div class="a" id="k{k}" style="left:{104 + k * 220}px;top:{y}px;width:210px;font:700 28px/1.2 Nunito;color:#fff"><div style="font:800 92px/1 Baloo2;color:#FFC83D">{n}</div>{t}</div>' for k, (n, t) in enumerate(L))
P = {
 'p23': fd(I + 'histoires/affiche-s01e01.webp', '#0F3B52') + tt(100, 62, 108, 'Le Grand Monde', 't23') + tx('a0', 104, 214, 860, 'Six pays reliés par des portes magiques. On se promène en liberté, le jour, la nuit, sous la pluie ou dans le vent.')
   + chiffres(440, [('36', 'kilomètres de routes'), ('6', 'circuits de kart'), ('27', 'maisons, une par matière'), ('360', 'missions à réussir')]) + st('a5', 104, 690, 'En kart, en bateau, en montgolfière')
   + tx('a6', 104, 756, 820, 'Des trésors cachés, des habitants qui parlent, et le château de la princesse qui se rapproche à chaque saison finie.')
   + tel('g0', 'carte', 1010, 96, 330, 690, -5) + tel('g1', 'nuit', 1290, 250, 330, 690, 3, 6) + tel('g2', 'ballon-voyage', 1540, 96, 330, 690, 6, 5) + tel('g3', 'bateau-voyage', 1010, 480, 270, 560, 4, 7),
 'p24': fd(A + 'cantine/decor-cuisine.webp', '#3A1D5C') + tt(100, 62, 92, 'Des dessins animés<br>à chaque étape', 't24') + st('b1', 104, 296, 'Les histoires de Riko') + tx('b2', 104, 356, 800, 'Un nouvel épisode chaque dimanche. Trop pressé ? La mission réussie dans le jeu l’ouvre tout de suite.')
   + ''.join(ill(f'h{k}', f'{I}histoires/affiche-s01e0{k + 1}.webp', 104 + k * 196, 530, 180, 254, [-3, 2, -2, 3][k]) for k in range(4))
   + st('c1', 104, 830, 'Miamonde, la chaîne de la cantine') + tx('c2', 104, 890, 860, 'Noé et le chef Potiron cuisinent, les fruits et les légumes racontent leurs secrets. Avec la recette et la liste de courses.')
   + tel('b3', 'histoires', 1030, 90, 400, 880, -4) + tel('c3', 'chaine', 1450, 130, 380, 840, 5, 6),
 'p25': fd(I + 'musique/page-scene-concert.webp', '#231A66') + tt(100, 62, 108, 'La chaîne musicale', 't25') + tx('d1', 104, 214, 860, 'Les clips de Riko, les paroles qui s’allument pour chanter, et des jeux pour composer : piano, batterie, orchestre.')
   + ''.join(ill(f'j{k}', AF + n + '.webp', 104 + k * 208, 396, 190, 190, 0, 6, 6) for k, n in enumerate(['piano-magique', 'batterie-tonnerre', 'orchestre-chef', 'rythme-tambour']))
   + tt(100, 634, 96, 'La salle I.A.', 't25b') + tx('e1', 104, 758, 860, 'Sept amis I.A., quatre jeux et un film : c’est quoi un prompt, un chatbot, un agent ? Et on ne branche rien sans un adulte.')
   + '<div class="a" id="e2" style="left:104px;top:976px;font:700 24px/1 Nunito;color:#fffc">Personnages inventés, non officiels.</div>' + tel('d2', 'musique', 1030, 90, 400, 880, -4) + tel('e3', 'ia', 1450, 130, 380, 840, 5, 6),
 'p26': fd(A + 'fetes/fond-noel.webp', '#7A1420') + tt(100, 62, 92, 'L’application s’habille<br>selon la période', 't26') + tx('f1', 104, 290, 860, 'Le décor, les couleurs, la musique et les surprises changent tout seuls, au bon moment de l’année.')
   + ''.join(ill(f'f2{k}', f'{A}fetes/fete-{n}.webp', 104 + (k % 4) * 218, 460 + (k // 4) * 268, 204, 170) + f'<div class="a" id="f3{k}" style="left:{104 + (k % 4) * 218}px;top:{640 + (k // 4) * 268}px;width:204px;text-align:center;font:800 27px/1.05 Baloo2;color:#fff">{t}</div>'
             for k, (n, t) in enumerate([('rentree', 'La rentrée'), ('noel', 'Noël'), ('paques', 'Pâques'), ('annee', 'Fin de l’année'), ('grands-meres', 'Grands-mères'), ('meres', 'Fête des mères'), ('peres', 'Fête des pères'), ('grands-peres', 'Grands-pères')]))
   + tel('f4', 'noel', 1030, 90, 330, 740, -5) + tel('f5', 'paques', 1300, 220, 330, 740, 2, 6) + tel('f6', 'meres', 1550, 90, 330, 740, 6, 5),
 'p27': fd(A + 'fetes/voute-diplomes.webp', '#7A2E05') + tt(100, 62, 108, 'On monte de classe !', 't27') + tx('l1', 104, 214, 860, 'En juin, un adulte choisit la classe suivante, et la grande fête commence. L’enfant garde toutes ses étoiles et ses cartes.')
   + ''.join(f'<div class="a" id="l2{k}" style="left:104px;top:{420 + k * 84}px;font:800 42px/1.1 Baloo2;color:#fff"><b style="color:#FFC83D">{k + 1}</b>&nbsp;&nbsp;{t}</div>' for k, t in enumerate(['Les cartes de l’année', 'Les pays conquis et les diplômes', 'Le bravo de Riko et des profs', 'La chanson de toute l’école', 'Le coffre-cadeau', 'La nouvelle classe']))
   + per('l3', 'fetes/riko-diplome', 790, 640, 370) + tel('m0', 'bravo', 1080, 90, 320, 710, -5) + tel('m1', 'diplomes', 1320, 250, 320, 710, 2, 6) + tel('m2', 'coffre', 1560, 90, 320, 710, 6, 5),
 'p28': fd(VAC('cp'), '#0F4A66') + tt(100, 62, 100, 'Les cahiers de vacances', 't28') + tx('n1', 104, 208, 1000, 'Un par classe : on révise l’année finie, on joue, on prépare la suivante. Dix minutes par jour. Les parents ont le leur, avec les réponses.')
   + ''.join(ill(f'o{k}', VAC(n), 104 + k * 176, 400, 162, 229, 0, 5, 5) + ill(f'q{k}', VAC(n, 'parents-'), 104 + k * 176, 650, 162, 229, 0, 5, 5) for k, n in enumerate(CL))
   + tx('n2', 104, 902, 1050, 'En haut, pour l’enfant. En bas, pour les parents. À imprimer.')
   + tt(1210, 90, 66, 'Les cartes secrètes', 'n3') + tx('n4', 1214, 180, 600, 'De l’or à toutes les leçons d’une classe ? Une carte Perfect apparaît.')
   + ''.join(ill(f'r{k}', PER(n), 1214 + (k % 3) * 204, 330 + (k // 3) * 310, 190, 285, 0, 6, 0) for k, n in enumerate(['cp-lina', 'ce1-adam', 'ce2-zoe', 'cm1-kenji', 'cm2-mei', 'sixieme-malik'])),
}
ORDRE = list(P); FIN = [w(14.05), w(29.0), u(-.35), u(10.0), u(18.35), 78.25]
de = lambda s, t, v, d=None: f"de('{s}',{t},{{{v}}}{',' + str(d) if d else ''});"
def rang(p, n, t, pas, v="scale:0,rotation:-20,duration:.5,ease:'back.out(1.5)'"): return f"for(let i=0;i<{n};i++)tl.from('#{p}'+i,{{{v}}},{t}+i*{pas});"
js = "tourne('#av',.05);" + ''.join(f"tourne('#{p}',{t});" for p, t in zip(ORDRE, FIN))
js += de('#t23', w(3.7), 'x:-260') + de('#a0', w(4.4), 'x:-260') + rang('k', 4, w(5.0), .75, "scale:0,duration:.45,ease:'back.out(1.6)'") + de('#g0', w(5.2), 'y:260') + de('#a5', w(9.2), 'x:-260') + de('#g1', w(9.5), 'y:900') + de('#g3', w(10.4), 'y:700') + de('#g2', w(11.5), 'y:900') + de('#a6', w(12.2), 'x:-260')
js += de('#t24', w(14.6), 'x:-260') + de('#b1', w(14.9), 'x:-260') + de('#b3', w(15.0), 'y:900') + de('#b2', w(16.2), 'x:-260') + rang('h', 4, w(17.0), .5) + de('#c1', w(23.7), 'x:-260') + de('#c3', w(23.4), 'y:900') + de('#c2', w(25.2), 'x:-260')
js += de('#t25', w(29.5), 'x:-260') + de('#d2', w(29.6), 'y:900') + de('#d1', w(30.7), 'x:-260') + rang('j', 4, w(32.5), .22) + de('#t25b', w(34.6), 'x:-260') + de('#e3', w(34.8), 'y:900') + de('#e1', w(36.1), 'x:-260') + de('#e2', w(36.6), 'x:-260')
js += de('#t26', u(.3), 'x:-260') + de('#f1', u(1.2), 'x:-260') + ''.join(rang(p, 8, u(2.8), .48, v) for p, v in (('f2', "scale:0,duration:.45,ease:'back.out(1.5)'"), ('f3', 'opacity:0,duration:.3'))) + de('#f4', u(3.4), 'y:900') + de('#f5', u(4.2), 'y:900') + de('#f6', u(5.1), 'y:900')
js += de('#t27', u(10.7), 'x:-260') + de('#l1', u(11.4), 'x:-260') + de('#m0', u(12.4), 'y:900') + rang('l2', 6, u(13.7), .55, "x:-300,opacity:0,duration:.35") + de('#m1', u(14.8), 'y:900') + de('#m2', u(16.6), 'y:900') + de('#l3', u(16.9), 'y:500')
js += de('#t28', u(19.0), 'x:-260') + de('#n1', u(19.8), 'x:-260') + rang('o', 6, u(20.3), .28) + rang('q', 6, u(24.3), .22) + de('#n2', u(25.6), 'x:-260') + de('#n3', u(27.4), 'x:260') + de('#n4', u(28.1), 'x:260') + rang('r', 6, u(28.4), .3, "scale:0,rotationY:-360,transformPerspective:1400,duration:.7,ease:'back.out(1.2)'")
E.ecrire('p23', 239.2, DUREE, f'<div class="pg"><img class="fd" src="{F}brochure-ap.png"></div>' + ''.join(f'<div class="pg" id="{p}">{P[p]}</div>' for p in reversed(ORDRE)) + f'<div class="pg" id="av"><img class="fd" src="{F}brochure-av.png"></div>', js)

# ---- la vidéo verticale
import eleves_vertical as V
V.MOTS[:] = [(m, a) for a, m in MOTS]
fond = lambda src, c: f'<img class="fd" src="{src}" style="filter:blur(6px);transform:scale(1.05)"><div class="fd a" style="background:{c};opacity:.6"></div>'
titre = lambda id, t, y=110, s=132: f'<div class="t" id="{id}" style="top:{y}px;font-size:{s}px;color:#FFC83D">{t}</div>'
S = [('s0', fond(AF + 'atelier-prompt.webp', '#101A3C') + titre('u0', 'Les<br>nouveautés', 260, 190) + per('x0', 'profs/riko', 330, 760, 640), .12),
     ('s1', fond(I + 'histoires/affiche-s01e01.webp', '#0F3B52') + titre('u1', 'Le Grand<br>Monde') + tel('g0', 'carte', 270, 440, 540, 980, -2), w(3.75)),
     ('s2', fond(I + 'histoires/affiche-s01e01.webp', '#0F3B52') + titre('u2', 'Kart, bateau,<br>montgolfière', 110, 118) + tel('y0', 'nuit', 50, 460, 440, 920, -5) + tel('y1', 'bateau-voyage', 590, 460, 440, 920, 5) + tel('y2', 'ballon-voyage', 290, 400, 500, 1010, 0, 8), w(9.2)),
     ('s3', fond(I + 'histoires/affiche-s01e02.webp', '#3A1D5C') + titre('u3', 'Les histoires<br>de Riko', 110, 124) + tel('b3', 'histoires', 270, 430, 540, 990, 2) + ''.join(ill(f'h{k}', f'{I}histoires/affiche-s01e0{k + 1}.webp', [36, 744, 36, 744][k], [520, 520, 1000, 1000][k], 300, 424, [-6, 6, 5, -5][k], 8) for k in range(4)), w(14.05)),
     ('s4', fond(A + 'cantine/decor-cuisine.webp', '#7A2E05') + titre('u4', 'Miamonde', 150, 170) + tel('c3', 'chaine', 270, 400, 540, 1010, -2), w(22.35)),
     ('s5', fond(I + 'musique/page-scene-concert.webp', '#231A66') + titre('u5', 'La chaîne<br>musicale', 110, 136) + tel('d2', 'musique', 270, 430, 540, 990, 2) + ''.join(ill(f'j{k}', AF + n + '.webp', [40, 770, 40, 770][k], [600, 600, 1050, 1050][k], 270, 270, [-6, 6, 5, -5][k], 8) for k, n in enumerate(['piano-magique', 'batterie-tonnerre', 'orchestre-chef', 'rythme-tambour'])), w(29.1)),
     ('s6', fond(I + 'ia/page-salle.webp', '#231A66') + titre('u6', 'La salle I.A.', 170, 150) + tel('e3', 'ia', 270, 400, 540, 970, -2) + ''.join(ill(f'z{k}', AF + n + '.webp', [40, 770, 40, 770][k], [600, 600, 1050, 1050][k], 270, 270, [-6, 6, 5, -5][k], 8) for k, n in enumerate(['amis-ia', 'atelier-prompt', 'chatbot-agent', 'prise-mcp'])) + '<div class="a" id="e2" style="left:0;width:1080px;top:1830px;text-align:center;font:700 34px/1 Nunito;color:#fffc">Personnages inventés, non officiels.</div>', w(34.15)),
     ('s7', fond(A + 'fetes/fond-noel.webp', '#7A1420') + titre('u7', 'Une appli qui<br>suit l’année', 110, 124) + ''.join(tel(f'f{k}', n, 270, 430, 540, 990, [-3, 3, -2, 2][k], 5 + k) for k, n in enumerate(['rentree', 'noel', 'paques', 'meres'])), u(-.35)),
     ('s8', fond(A + 'fetes/voute-diplomes.webp', '#7A2E05') + titre('u8', 'On monte<br>de classe !', 110, 136) + ''.join(tel(f'm{k}', n, 270, 430, 540, 990, [-3, 3, -2, 2, -3][k], 5 + k) for k, n in enumerate(['bravo', 'annee', 'diplomes', 'chanson', 'coffre'])), u(10.2)),
     ('s9', fond(VAC('cp'), '#0F4A66') + titre('u9', 'Les cahiers<br>de vacances', 110, 130) + ''.join(ill(f'o{k}', VAC(n), 70 + (k % 3) * 320, 430 + (k // 3) * 470, 300, 424) for k, n in enumerate(CL)) + ''.join(ill(f'q{k}', VAC(n, 'parents-'), 70 + (k % 3) * 320, 430 + (k // 3) * 470, 300, 424, 0, 7) for k, n in enumerate(CL)), u(18.4)),
     ('s10', fond(A + 'fetes/fond-annee.webp', '#3A2606') + titre('u10', 'Les cartes<br>secrètes', 110, 140) + ''.join(ill(f'r{k}', PER(n), 80 + (k % 3) * 312, 430 + (k // 3) * 480, 296, 444, 0, 6, 0) for k, n in enumerate(['cp-lina', 'ce1-adam', 'ce2-zoe', 'cm1-kenji', 'cm2-mei', 'sixieme-malik'])), u(26.85)),
     ('s11', fond(A + 'fetes/fond-rentree.webp', '#0F3B2A') + titre('u11', 'L’école<br>de Riko', 170, 190) + per('v0', 'profs/riko', 330, 700, 700, 9) + per('v1', 'eleves/lina', 40, 860, 520, 8) + per('v2', 'eleves/noe', 690, 860, 520, 8), u(31.05))]
def verticale(nom, scenes, dec, duree, av, ap, sortie):
    """dec : le début coupé (la vidéo courte saute « Et ce n'est pas tout »)."""
    z = lambda t: round(t - dec, 3)
    quand = [.12 if av else 0] + [z(s[2]) for s in scenes[1:]]
    glisse = ([('av', quand[0])] if av else []) + [(scenes[k][0], quand[k + 1]) for k in range(len(scenes) - 1)] + ([(scenes[-1][0], sortie)] if ap else [])
    monte = lambda s, t: f"tl.from('#{s}',{{y:1500,rotation:-9,duration:.55,ease:'back.out(1.1)'}},{z(t)});"
    rg = lambda p, n, t, pas, v="scale:0,rotation:-120,duration:.5,ease:'back.out(1.5)'": f"for(let i=0;i<{n};i++)tl.from('#{p}'+i,{{{v}}},{z(t)}+i*{pas});"
    x = ''.join(f"tl.to('#{a}',{{xPercent:-100,duration:.32,ease:'power2.inOut'}},{t});" for a, t in glisse)
    x += ''.join(f"tl.from('#u{k}',{{scale:1.6,opacity:0,duration:.3,ease:'power4.in'}},{max(0, t + (.25 if t else 0))});" for k, t in enumerate(quand))
    x += monte('x0', 1.0 if av else dec + .1) + monte('g0', w(4.9)) + monte('y0', w(9.5)) + monte('y1', w(10.4)) + monte('y2', w(11.6)) + monte('b3', w(14.5)) + rg('h', 4, w(18.6), .6) + monte('c3', w(23.0)) + monte('d2', w(29.5)) + rg('j', 4, w(32.5), .22) + monte('e3', w(34.7)) + rg('z', 4, w(36.6), .3)
    x += ''.join(monte(f'f{k}', t) for k, t in enumerate([u(.5), u(3.45), u(4.1), u(4.75)])) + ''.join(monte(f'm{k}', t) for k, t in enumerate([u(10.8), u(13.7), u(14.8), u(15.6), u(16.5)])) + rg('o', 6, u(19.4), .25) + rg('q', 6, u(24.3), .14, "scale:0,duration:.35,ease:'back.out(1.4)'") + rg('r', 6, u(27.2), .3, "scale:0,rotationY:-360,transformPerspective:1600,duration:.7,ease:'back.out(1.2)'") + ''.join(monte(f'v{k}', u(31.4) + k * .25) for k in range(3))
    G = V.groupes(0, 99, lambda t: z(w(t)), z(78.2)); G = [dict(g, m=[m for m in g['m'] if m[1] >= 0], a=max(0, g['a'])) for g in G if g['b'] > 0]
    V.ecrire(nom, 239.2, duree, (V.im(ap, 'ap') if ap else '') + ''.join(f'<div class="pg" id="{i}">{h}</div>' for i, h, _ in reversed(scenes)) + (V.im(av, 'av') if av else ''), [g for g in G if g['m']], x)
verticale('v23', S, 0, DUREE, 'presentation-av', 'presentation-ap', 78.35)
verticale('court', S, 1.55, 79.4 - 1.55, None, None, 0)
