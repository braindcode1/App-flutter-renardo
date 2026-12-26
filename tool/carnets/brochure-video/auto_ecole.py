"""L'auto-école et tous les livres de l'école, dans la brochure (pages 31 à 34) et dans les deux vidéos, juste avant la page de fin.
    python3 auto_ecole.py <dossier>   -> <dossier>/{p31,v31}.html, à filmer avec filmer.cjs (1920 × 1080, puis 1080 × 1920) ; auto_ecole_monter.py ensuite
Aucune voix nouvelle : ce sont les phrases déjà enregistrées de Riko (assets/voix). Le dossier contient mots-voix.json (auto_ecole_mots.py), les écrans e-*.png,
les pages du livre l-*.jpg, permis.png, magique.png, les couvertures des carnets, et pour chaque vidéo l'image d'avant et celle d'après."""
import json, os
import eleves as E
from eleves import A, F, D, CADRE, tt
# les phrases, dans l'ordre : fichier, début (s)
VOIX = [('route-tuto-bienvenue', .7), ('route-tuto-choisir', 5.3), ('route-tuto-panneaux', 11.9), ('route-tuto-rond', 16.7), ('route-tuto-parking', 21.5), ('route-tuto-stop', 26.4),
        ('route-tuto-permis', 31.4), ('route-permis', 38.6), ('carnet-parents', 47.6), ('cahier-vacances', 52.5), ('carnet-livre', 57.5)]
CHANSON = (37.3, 47.0, 89.2)         # de, à : le refrain du permis de Riko remplace la musique de fond ; son début dans la chanson
DUREE = 62.5
if __name__ == '__main__':
    M = json.load(open(D + 'mots-voix.json')); T0 = 353.875
    json.dump([(m, round(t + d, 3)) for f, d in VOIX for m, t in M[f]], open(D + 'mots.json', 'w'), ensure_ascii=False)
    q = lambda k, mot='': round(VOIX[k][1] + (next(t for m, t in M[VOIX[k][0]] if mot in m.lower()) if mot else 0), 3)
    I = A + 'images/'; AF = A + 'jeux/affiches/affiche-'; S_ = I + 'securite/'; J_ = A + 'jeux/images/'
    VAC = lambda n, p='': f'{A}livres-vacances/{p}{n}-01.webp'; CL = ['cp', 'ce1', 'ce2', 'cm1', 'cm2', 'sixieme']; CC = ['cp', 'ce1', 'ce2', 'cm1', 'cm2', '6e']
    tel = lambda id, img, x, y, l, h, r, z=5: f'<div class="tel" id="{id}" style="left:{x}px;top:{y}px;width:{l}px;height:{h}px;transform:rotate({r}deg);z-index:{z}"><img src="{F}e-{img}.png"></div>'
    ill = lambda id, src, x, y, l, h, r=0, z=5, b=8, c='': f'<div class="a" id="{id}" style="left:{x}px;top:{y}px;width:{l}px;height:{h}px;transform:rotate({r}deg);z-index:{z};border-radius:26px;border:{b}px solid #FFC83D;background:url({src}) center/cover #fff;box-shadow:0 18px 40px #0009;{c}"></div>'
    pan = lambda id, n, x, y, t, r=0, z=7: f'<img class="a" id="{id}" src="{J_}panneau-{n}.webp" style="left:{x}px;top:{y}px;width:{t}px;transform:rotate({r}deg);z-index:{z};filter:drop-shadow(0 12px 12px #0008)">'
    tx = lambda id, x, y, l, t, s=38: f'<div class="tx" id="{id}" style="left:{x}px;top:{y}px;width:{l}px;font-size:{s}px">{t}</div>'
    fd = lambda src, c, k='70%': f'<img class="fd" src="{src}" style="filter:blur(4px);transform:scale(1.04)"><div class="fd a" style="background:linear-gradient(90deg,{c}F5 32%,{c}CC {k},{c}55)"></div>{CADRE}'
    nb = lambda y, L: ''.join(f'<div class="a" id="k{k}" style="left:{104 + k * 224}px;top:{y}px;width:200px;font:700 28px/1.2 Nunito;color:#fff"><div style="font:800 92px/1 Baloo2;color:#FFC83D">{n}</div>{t}</div>' for k, (n, t) in enumerate(L))
    PN = ['a1a', 'b1', 'b22a', 'c20a', 'ab4', 'ab25']
    LE = ['cours-751', 'cours-753', 'cours-754', 'cours-758', 'cours-761', 'cours-765']
    LIV = [('Les carnets de l’école', [f'{F}carnet-{c}-eleve.webp' for c in CC]), ('Les cahiers de vacances', [VAC(c) for c in CL])]
    P = {
     'p31': fd(S_ + 'cours-758.webp', '#123A6B') + tt(100, 62, 112, 'L’auto-école', 't31') + tx('a0', 104, 214, 860, 'Dans le Grand Monde, on apprend la route en jouant : à trottinette, à vélo, puis au volant avec Riko.')
       + nb(400, [('177', 'panneaux à reconnaître'), ('5', 'véhicules à conduire'), ('18', 'missions, du CP à la 6e'), ('1', 'permis<br>à gagner')]) + ''.join(pan(f'p{k}', n, 104 + k * 146, 620, 128) for k, n in enumerate(PN)) + tx('a1', 104, 790, 860, 'On passe devant un panneau : Riko dit son nom, et il entre dans le carnet. Ronds-points, stops et parkings se jouent en 3D.')
       + tel('g0', 'vehicules', 1010, 96, 330, 690, -5) + tel('g1', 'rond-0', 1290, 250, 330, 690, 3, 6) + tel('g2', 'carnet', 1540, 96, 330, 690, 6, 5) + tel('g3', 'parking', 1010, 500, 270, 560, 4, 7),
     'p32': fd(S_ + 'voiture-jouet.webp', '#7A2E05') + tt(100, 62, 98, 'Le code, en jouant', 't32') + tx('b0', 104, 206, 880, '15 leçons, du CP à la 6e : cours, quiz, devoirs, atelier et jeu. Et 40 questions pour s’entraîner.')
       + ''.join(ill(f'l{k}', f'{S_}{n}.webp', 104 + (k % 3) * 292, 380 + (k // 3) * 190, 276, 172, 0, 6, 6) for k, n in enumerate(LE)) + tx('b1', 104, 790, 880, 'En voiture avec papa ou maman ? L’enfant joue au copilote, assis derrière : il cherche les panneaux dehors.')
       + tel('b2', 'voiture', 1050, 96, 370, 820, -4) + tel('b3', 'salle', 1450, 130, 370, 820, 5, 6),
     'p33': fd(AF + 'permis-riko.webp', '#3A1D5C') + tt(100, 62, 104, 'Le permis de Riko', 't33') + tx('c0', 104, 212, 880, 'Des missions chaque année, un examen de vingt questions, et la fête commence : son permis, sa carte magique et sa chanson.')
       + ill('c1', F + 'permis.png', 104, 420, 790, 500, -2, 7, 8) + ill('c2', F + 'magique.png', 930, 360, 380, 581, 4, 8, 8) + tel('c3', 'feu', 1400, 96, 400, 860, 4, 6)
       + tx('c4', 104, 962, 1230, 'Un permis pour jouer et apprendre : il ne permet pas de conduire.', 30),
     'p34': fd(A + 'fetes/fond-rentree.webp', '#0F3B52') + tt(100, 58, 92, 'Tous les livres de l’école', 't34') + tx('d0', 104, 178, 1180, 'À imprimer, ou à lire à l’écran : la page se tourne avec le doigt. Les parents ont les leurs, avec les réponses.')
       + ''.join(f'<div class="a" id="e{r}" style="left:104px;top:{312 + r * 330}px;font:800 42px/1 Baloo2;color:#FFC83D">{t}</div>' + ''.join(ill(f'{"mn"[r]}{k}', s, 104 + k * 178, 366 + r * 330, 164, 232, 0, 6, 5) for k, s in enumerate(L)) for r, (t, L) in enumerate(LIV))
       + '<div class="a" id="e2" style="left:1210px;top:312px;font:800 42px/1 Baloo2;color:#FFC83D">Le code</div>' + ill('o0', VAC('code'), 1210, 366, 164, 232, 0, 6, 5) + ill('o1', VAC('code-parents'), 1210, 696, 164, 232, 0, 6, 5) + tel('o2', 'tourne', 1430, 110, 380, 844, 4, 7)
       + tx('d1', 104, 958, 1230, 'Et aussi : le livre des recettes et le grand livre des cartes.', 32),
    }
    ORDRE = list(P); FIN = [25.95, 30.85, 47.05, DUREE - .7]
    de = lambda s, t, v, d=None: f"de('{s}',{t},{{{v}}}{',' + str(d) if d else ''});"
    def rang(p, n, t, pas, v="scale:0,rotation:-20,duration:.5,ease:'back.out(1.5)'"): return f"for(let i=0;i<{n};i++)tl.from('#{p}'+i,{{{v}}},{t}+i*{pas});"
    js = "tourne('#av',.05);" + ''.join(f"tourne('#{p}',{t});" for p, t in zip(ORDRE, FIN))
    js += de('#t31', .75, 'x:-260') + de('#a0', 1.4, 'x:-260') + rang('k', 4, 2.4, .5, "scale:0,duration:.45,ease:'back.out(1.6)'") + de('#g0', q(1), 'y:900') + rang('p', 6, q(2), .3) + de('#g2', q(2, 'carnet') - .6, 'y:900') + de('#a1', q(2, 'nom'), 'x:-260') + de('#g1', q(3), 'y:900') + de('#g3', q(4), 'y:900')
    js += de('#t32', 26.5, 'x:-260') + de('#b0', 26.9, 'x:-260') + rang('l', 6, 27.2, .2) + de('#b3', 27.4, 'y:900') + de('#b2', 28.2, 'y:900') + de('#b1', 28.6, 'x:-260')
    js += "gsap.set('#c2',{transformPerspective:1600});" + de('#t33', q(6), 'x:-260') + de('#c0', q(6) + .7, 'x:-260') + de('#c3', q(6, 'examen'), 'y:900') + de('#c1', q(7, 'permis') - .2, 'scale:1.7', .35) + de('#c2', q(7, 'carte') - .1, "scale:0,rotationY:-360", .8) + de('#c4', q(7, 'magique') + .5, 'y:120')
    js += de('#t34', 47.7, 'x:-260') + de('#d0', 48.4, 'x:-260') + de('#e0', q(8, 'carnets') - .2, 'x:-260') + rang('m', 6, q(8, 'carnets'), .25) + de('#e1', q(9, 'cahier') - .2, 'x:-260') + rang('n', 6, q(9, 'cahier'), .25) + de('#e2', 55.6, 'x:260') + rang('o', 2, 55.8, .4) + de('#o2', 56.4, 'y:900') + de('#d1', q(10), 'x:-260')
    E.ecrire('p31', T0, DUREE, f'<div class="pg"><img class="fd" src="{F}brochure-ap.png"></div>' + ''.join(f'<div class="pg" id="{p}">{P[p]}</div>' for p in reversed(ORDRE)) + f'<div class="pg" id="av"><img class="fd" src="{F}brochure-av.png"></div>', js)

    # ---- la vidéo verticale
    src = open(os.path.dirname(os.path.abspath(__file__)) + '/eleves_vertical.py').read(); V = {}; exec(src[:src.index('\n# ')], V)
    fond = lambda src, c, o=.6: f'<img class="fd" src="{src}" style="filter:blur(6px);transform:scale(1.05)"><div class="fd a" style="background:{c};opacity:{o}"></div>'
    titre = lambda id, t, y=110, s=132: f'<div class="t" id="{id}" style="top:{y}px;font-size:{s}px;color:#FFC83D">{t}</div>'
    six = lambda p, L, y=430, r=0: ''.join(ill(f'{p}{k}', s, 70 + (k % 3) * 320, y + (k // 3) * 470, 300, 424, r, 6) for k, s in enumerate(L))
    note = lambda t: f'<div class="a" style="left:0;width:1080px;top:1830px;text-align:center;font:700 34px/1 Nunito;color:#fffc">{t}</div>'
    B = '#123A6B'; S = [
     ('s0', fond(S_ + 'cours-758.webp', B) + titre('u0', 'L’auto-école', 120, 160) + tel('x0', 'salle', 270, 400, 540, 1000, -2), .12),
     ('s1', fond(S_ + 'cours-764.webp', B) + titre('u1', 'Cinq<br>véhicules', 110, 144) + tel('x1', 'vehicules', 270, 440, 540, 980, 2) + ''.join(ill(f'y{k}', f'{J_}route-{n}.webp', [30, 790, 30, 790, 30][k], [470, 560, 800, 890, 1130][k], 260, 196, [-6, 6, 5, -5, -4][k], 8, 8, 'background-size:92%;background-repeat:no-repeat') for k, n in enumerate(['trottinette', 'velo', 'moto', 'voiture', 'camion'])), q(1) - .2),
     ('s2', fond(AF + 'panneaux-route.webp', B) + titre('u2', 'Les panneaux<br>parlent', 110, 130) + tel('x2', 'panneau-21', 270, 430, 540, 990, -2) + ''.join(pan(f'p{k}', n, [30, 810][k % 2], 480 + (k // 2) * 300, 240, [-7, 7][k % 2], 8) for k, n in enumerate(PN)), q(2) - .2),
     ('s3', fond(S_ + 'cours-758.webp', B) + titre('u3', 'Le rond-point', 160, 142) + tel('x3', 'rond-0', 240, 390, 600, 1030, 2), q(3) - .2),
     ('s4', fond(S_ + 'cours-761.webp', B) + titre('u4', 'Le parking', 160, 160) + tel('x4', 'parking', 240, 390, 600, 1030, -2), q(4) - .2),
     ('s5', fond(S_ + 'voiture-jouet.webp', '#7A2E05') + titre('u5', '15 leçons,<br>40 questions', 110, 130) + ''.join(ill(f'l{k}', f'{S_}{n}.webp', 60 + (k % 2) * 490, 440 + (k // 2) * 320, 470, 294, 0, 6) for k, n in enumerate(LE)), q(5) - .3),
     ('s6', fond(S_ + 'cours-753.webp', '#7A2E05') + titre('u6', 'Copilote<br>en voiture', 110, 140) + tel('x6', 'voiture', 270, 430, 540, 990, 2), q(5, 'repart') - .2),
     ('s7', fond(AF + 'permis-riko.webp', '#3A1D5C') + titre('u7', 'Une mission,<br>un examen', 110, 130) + tel('x7', 'missions', 270, 430, 540, 990, -2), q(6) - .3),
     ('s8', fond(A + 'fetes/fond-nouvel-an.webp', '#3A1D5C', .72) + titre('u8', 'Le permis<br>de Riko !', 110, 150) + tel('x8', 'feu', 300, 440, 480, 960, 0, 5) + ill('c1', F + 'permis.png', 60, 560, 960, 607, -3, 8, 10) + ill('c2', F + 'magique.png', 290, 640, 500, 765, 4, 9, 10) + note('Un permis pour jouer : il ne permet pas de conduire.'), 37.4),
     ('s9', fond(A + 'fetes/fond-rentree.webp', '#0F3B52') + titre('u9', 'Les carnets<br>de l’école', 110, 136) + six('m', LIV[0][1]) + ill('z0', F + 'carnet-cp-parent.webp', 290, 560, 500, 706, -4, 9), 47.2),
     ('s10', fond(VAC('cp'), '#0F4A66') + titre('u10', 'Les cahiers<br>de vacances', 110, 130) + six('n', LIV[1][1]), q(9) - .2),
     ('s11', fond(S_ + 'cours-764.webp', '#0F3B52') + titre('u11', 'Tous les livres<br>de l’école', 110, 122) + ''.join(ill(f'o{k}', s, [70, 390, 710][k], 470, 300, 424, [-4, 0, 4][k], 7) for k, s in enumerate([VAC('code'), f'{F}le-grand-livre-des-cartes-de-riko.webp', f'{F}recettes-1.webp'])) + tel('x9', 'tourne', 320, 800, 440, 640, 2, 8) + '<div class="t" id="u12" style="top:1660px;font-size:76px">à lire ou à imprimer</div>', q(10) - .2),
    ]
    quand = [s[2] for s in S]
    monte = lambda s, t: f"tl.from('#{s}',{{y:1750,rotation:-9,duration:.55,ease:'back.out(1.1)'}},{t});"
    x = "gsap.set('#c2',{transformPerspective:1600});tl.to('#av',{xPercent:-100,duration:.32,ease:'power2.inOut'},.12);" + ''.join(f"tl.to('#{S[k][0]}',{{xPercent:-100,duration:.32,ease:'power2.inOut'}},{(quand + [DUREE - .7])[k + 1]});" for k in range(len(S)))
    x += ''.join(f"tl.from('#u{k}',{{scale:1.6,opacity:0,duration:.3,ease:'power4.in'}},{t + .25});" for k, t in enumerate(quand))
    for i, k in [('x0', 0), ('x1', 1), ('x2', 2), ('x3', 3), ('x4', 4), ('x6', 6), ('x7', 7), ('x8', 8)]: x += monte(i, quand[k] + .45)
    x += rang('y', 5, q(1, 'trottinette') - .1, .85) + rang('p', 6, q(2) + .5, .5) + rang('l', 6, quand[5] + .4, .2) + rang('m', 6, quand[9] + .5, .22) + f"tl.from('#z0',{{scale:0,rotation:-40,duration:.5,ease:'back.out(1.4)'}},{q(8, 'vous') - .1});" + rang('n', 6, quand[10] + .5, .3) + rang('o', 3, quand[11] + .4, .4) + monte('x9', quand[11] + 1.7)
    x += f"tl.from('#u12',{{scale:0,duration:.35,ease:'back.out(2)'}},{quand[11] + 2.4});tl.from('#c1',{{scale:2.2,opacity:0,duration:.35,ease:'power4.in'}},{q(7, 'permis') - .3}).to('#c1',{{y:-150,scale:.8,duration:.5,ease:'power2.inOut'}},{q(7, 'carte') - .5});tl.from('#c2',{{scale:0,rotationY:-540,duration:.9,ease:'back.out(1.2)'}},{q(7, 'carte') - .1}).to('#c2',{{rotationY:360,duration:1.6,ease:'power1.inOut'}},44.6);"
    G = []
    for f, d in VOIX:            # une phrase à la fois : un sous-titre ne déborde jamais sur la suivante
        V['MOTS'][:] = [(m, t) for m, t in M[f]]; fin = d + V['MOTS'][-1][1] + .9
        G += V['groupes'](-1, 99, lambda t, d=d: round(t + d, 3), fin)
    V['ecrire']('v31', T0, DUREE, V['im']('presentation-ap', 'ap') + ''.join(f'<div class="pg" id="{i}">{h}</div>' for i, h, _ in reversed(S)) + V['im']('presentation-av', 'av'), G, x)
