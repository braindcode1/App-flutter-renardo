"""Le fil conducteur de la brochure et des deux vidéos : une journée à l'école de Riko, en sept étapes, sans doublon.
    python3 fil.py <dossier>   -> <dossier>/{ph,vh}.html (les sept cartes d'étape), {pa,va}.html (l'auto-école, une seule page) et {pb,vb}.html (la bibliothèque), à filmer avec filmer.cjs
fil_monter.py remonte ensuite les deux vidéos, fil_pdf.py la brochure. Les voix du fil sont ici : fil-journee.mp3, fil-biblio.mp3 et leurs mots minutés, fil-voix.json.
Le dossier est celui d'auto_ecole.py (écrans e-*.png, permis.png, magique.png). Les couvertures viennent de livres.py.
La page {pl,vl} montre ce qu'on lit (culture, cuisine, savoirs) et l'atelier des mots ; sa voix, fil-lire.mp3, finit par deux voix de tool/livres/voix (mot-citrouille, lire-oui).
La page {pr,vr} dit où nous suivre : les quatre logos (logos.json, tracés libres de simple-icons), puis le rendez-vous de chaque jour (semaine/1 à 7, les couvertures de l'agenda).
Pour remettre une pastille « Bientôt » sur la bibliothèque : BIENTOT = 'Bientôt' (et le dernier passage de fil-biblio.mp3, 15,93 à 17,75)."""
import json, math, os, sys
IPS = 24
VJ, VB, VL = 'fil-journee', 'fil-biblio', 'fil-lire'
# heure, titre, image ronde, décor, durée de la carte (s), passage de la voix fil-journee (de, à)
ETAPES = [
 ('8 h', 'En classe', 'fetes/fete-rentree.webp', 'images/histoires/decor-bibliotheque.webp', 5.0, (0, 3.9)),
 ('10 h', 'La récré', 'jeux/images/icone-foot.webp', 'jeux/images/recre-cour.webp', 3.75, (5.15, 7.8)),
 ('Midi', 'À table !', 'cantine/decor-assiette.webp', 'cantine/decor-cantine.webp', 4.5, (8.8, 12.2)),
 ('14 h', 'L’aventure', 'images/histoires/decor-montagne.webp', 'images/histoires/decor-chateau-brumes.webp', 3.5, (13.13, 15.5)),
 ('16 h', 'Les cartes', 'cartes/ultra/supreme-riko.webp', 'jeux/images/fond-carte.webp', 3.25, (16.45, 18.5)),
 ('Le soir', 'En famille', 'renardeau/renardeau-famille.webp', 'images/histoires/decor-scene-fete.webp', 3.5, (19.45, 21.7)),
 ('Toute l’année', 'On grandit', 'jeux/affiches/affiche-saisons.webp', 'jeux/affiches/affiche-marche-saisons.webp', 4.0, (22.67, 25.45)),
]
SOMMAIRE = ['les leçons, les vidéos, le quiz, le devoir', 'les élèves, les jeux en 3D et en papier', 'la cantine, les recettes, Miamonde', 'le Grand Monde, l’auto-école, les histoires', 'les familles, le duel, la carte suprême', 'les livres de Riko, les parents, les carnets', 'les fêtes, la classe suivante, les vacances']
VOIX_A = .75                       # la voix commence .75 s après le début de la carte
AUTO = [(VJ, .35, 26.42, 31.87), (VJ, 6.0, 32.82, 34.97), (VJ, 8.4, 35.89, 39.6)]   # voix, début, de, à
DUREE_AUTO = 12.5
BIENTOT = ''
BIBLIO = [(VB, .35, 0, 2.7), (VB, 3.15, 4.15, 9.5), (VB, 8.65, 10.55, 14.98)]
DUREE_BIBLIO = 13.5
LIRE = [(VL, .3, 0, 17.6)]; DUREE_LIRE = 18.5
VS = 'fil-suivre'; SUIVRE = [(VS, .3, 0, 21.36)]; DUREE_SUIVRE = 22.5
P_H = [(175 + 262 * k, 790 + (-50 if k % 2 else 35)) for k in range(7)]
P_V = [(190, 810), (540, 810), (890, 810), (715, 1090), (365, 1090), (190, 1370), (540, 1370)]; FIN_V = (890, 1370)

if __name__ == '__main__':
    import eleves as E
    from eleves import A, F, D, CADRE, tt
    if not os.path.exists(D + 'mots.json'): open(D + 'mots.json', 'w').write('[]')   # eleves_vertical.py le lit ; ses mots sont remplacés juste après
    src = open(os.path.dirname(os.path.abspath(__file__)) + '/eleves_vertical.py').read(); V = {}; exec(src[:src.index('\n# ')], V)
    M = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/fil-voix.json'))
    def mots(f, de, a, inst, fin): V['MOTS'][:] = [(m, t) for m, t in M[f] if de <= t + .05 < a]; return V['groupes'](-1, 99, inst, fin)
    def chemin(P):
        d = f'M{P[0][0]},{P[0][1]}'
        for (a, b), (c, e) in zip(P, P[1:]):
            d += f' C{a + (c - a) * .5},{b} {a + (c - a) * .5},{e} {c},{e}' if b != e or a != c else ''
        return d
    def carte(k, P, r, L, H, vert):
        h, t, im, fd, *_ = ETAPES[k]; pts = P + ([FIN_V] if vert else [])
        o = f'<img class="fd" src="{A}{fd}" style="filter:blur(3px);transform:scale(1.04)"><div class="fd a" style="background:#101A3C;opacity:.5"></div>'
        o += f'<svg class="a" style="left:0;top:0" width="{L}" height="{H}" fill="none" stroke-linecap="round"><path d="{chemin(pts)}" stroke="#0008" stroke-width="{r * .5}"/><path d="{chemin(pts)}" stroke="#FFF1BF" stroke-width="{r * .32}" stroke-dasharray="2 {r * .62}"/><path id="tr{k}" d="{chemin(P[:k + 1])}" stroke="#FFC83D" stroke-width="{r * .32}"/></svg>'
        for i, (x, y) in enumerate(P):
            on = i == k; q = r * (1.18 if on else 1)
            o += f'<div class="a" id="st{k}-{i}" style="left:{x - q}px;top:{y - q}px;width:{2 * q}px;height:{2 * q}px;border-radius:50%;border:{8 if on else 6}px solid {"#FFC83D" if i <= k else "#fff"};background:url({A}{ETAPES[i][2]}) center/{"150%" if i == 4 else "cover"} no-repeat #FFF6DC;box-shadow:0 12px 26px #0008;{"" if i <= k else "filter:saturate(.45) brightness(.8)"}"></div>'
            o += f'<div class="a" style="left:{x - 170}px;top:{y + q + 8}px;width:340px;text-align:center;font:800 {38 if vert else 36}px/1 Baloo2;color:{"#FFC83D" if on else "#fff"};-webkit-text-stroke:9px #101A3C;paint-order:stroke fill">{ETAPES[i][0]}</div>'
        if vert: o += f'<div class="a" style="left:{FIN_V[0] - 70}px;top:{FIN_V[1] - 78}px;font:800 130px/1 Baloo2;color:#FFC83D;-webkit-text-stroke:14px #101A3C;paint-order:stroke fill">★</div>'
        hr = 270 if vert else 280; lr = hr * 379 / 720
        o += f'<img class="a" id="rk{k}" src="{A}renardeau/renardeau-eleve-marche.webp" style="left:{-lr / 2}px;top:{-hr}px;height:{hr}px;z-index:9;filter:drop-shadow(0 12px 12px #0007)">'
        if vert: o += f'<div class="a" id="he{k}" style="left:0;width:1080px;top:120px;text-align:center"><span style="display:inline-block;background:#FFC83D;color:#101A3C;font:800 74px/1 Baloo2;padding:22px 50px 10px;border-radius:60px">{h}</span></div><div class="t" id="ti{k}" style="top:260px;font-size:176px;color:#fff">{t}</div>'
        else: o += f'<div class="a" id="he{k}" style="left:0;width:1920px;top:92px;text-align:center"><span style="display:inline-block;background:#FFC83D;color:#101A3C;font:800 62px/1 Baloo2;padding:18px 46px 8px;border-radius:50px">{h}</span></div><div class="a" id="ti{k}" style="left:0;width:1920px;top:188px;text-align:center;font:800 150px/1 Baloo2;color:#fff;-webkit-text-stroke:26px #101A3C;paint-order:stroke fill;stroke-linejoin:round">{t}</div>' + CADRE
        return f'<div class="pg" id="ca{k}">{o}</div>'
    def jeu(P, r, vert):
        js, d = '', 0; ps = [(P[0][0] - 330, P[0][1])] + P
        for k, e in enumerate(ETAPES):
            (x0, y0), (x1, y1) = ps[k], ps[k + 1]; q = r * 1.18; ob = r * (0 if k == 0 else 1); s = -1 if x1 < x0 else 1
            js += f"tl.set('#ca{k}',{{visibility:'visible'}},{d});" + (f"tl.set('#ca{k - 1}',{{visibility:'hidden'}},{d});" if k else '')
            js += f"tl.from('#he{k}',{{scale:0,duration:.35,ease:'back.out(1.8)'}},{d + .1}).from('#ti{k}',{{scale:1.5,opacity:0,duration:.3,ease:'power3.in'}},{d + .3});"
            js += f"tl.fromTo('#rk{k}',{{x:{x0},y:{y0 - ob * .9},scaleX:{s}}},{{x:{x1},y:{y1 - q * .9},duration:1.25,ease:'sine.inOut'}},{d + .3}).to('#rk{k}',{{rotation:{5 * s},duration:.155,repeat:7,yoyo:true,ease:'sine.inOut'}},{d + .3}).to('#rk{k}',{{y:'-=70',duration:.22,yoyo:true,repeat:1,ease:'power2.out'}},{d + 1.6});"
            js += f"tl.from('#st{k}-{k}',{{scale:.8,duration:.4,ease:'back.out(3)'}},{d + 1.45});" + (f"{{const p=document.getElementById('tr{k}'),n=p.getTotalLength(),u=n/{k};gsap.set(p,{{strokeDasharray:n}});tl.fromTo(p,{{strokeDashoffset:u}},{{strokeDashoffset:0,duration:1.25,ease:'sine.inOut'}},{d + .3})}}" if k else '')
            d += e[4]
        return js, d
    cache = '<style>div.pg[id^=ca]{visibility:hidden}.st{top:1560px}</style>'
    js, d = jeu(P_H, 66, False); E.ecrire('ph', 0, d, cache + ''.join(carte(k, P_H, 66, 1920, 1080, False) for k in range(7)), js)
    js, d = jeu(P_V, 66, True); G, t = [], 0
    for e in ETAPES:
        G += mots(VJ, *e[5], lambda x, t=t, e=e: round(t + VOIX_A + x - e[5][0], 3), t + e[4] - .05)
        t += e[4]
    V['ecrire']('vh', 0, d, cache + ''.join(carte(k, P_V, 66, 1080, 1920, True) for k in range(7)), G, js)

    # ---- la page du sommaire, dans la brochure : la journée d'un coup d'œil
    o = f'<img class="fd" src="{A}cartes/ultra/fin-ciel.webp" style="filter:blur(2px);transform:scale(1.03)"><div class="fd a" style="background:linear-gradient(#101A3CE6,#101A3C99 45%,#101A3CE6)"></div>{CADRE}' + tt(100, 70, 104, 'Une journée à l’école de Riko') + f'<div class="tx" style="left:104px;top:196px;width:1420px;font-size:38px">Suis Riko sur le chemin : sept étapes, du matin au soir, et toute l’année.</div>'
    Y = [(175 + 262 * k, 560 + (-45 if k % 2 else 35)) for k in range(7)]
    o += f'<svg class="a" style="left:0;top:0" width="1920" height="1080" fill="none" stroke-linecap="round"><path d="{chemin(Y)}" stroke="#0008" stroke-width="40"/><path d="{chemin(Y)}" stroke="#FFC83D" stroke-width="24"/></svg>'
    for i, (x, y) in enumerate(Y):
        o += f'<div class="a" style="left:{x - 92}px;top:{y - 92}px;width:184px;height:184px;border-radius:50%;border:9px solid #FFC83D;background:url({A}{ETAPES[i][2]}) center/{"150%" if i == 4 else "cover"} no-repeat #FFF6DC;box-shadow:0 14px 28px #0008"></div><div class="a" style="left:{x - 128}px;top:715px;width:256px;text-align:center;color:#fff"><span style="display:inline-block;background:#FFC83D;color:#101A3C;font:800 32px/1 Baloo2;padding:11px 22px 4px;border-radius:30px;white-space:nowrap">{ETAPES[i][0]}</span><div style="font:800 46px/1.1 Baloo2;margin:16px 0 8px;white-space:nowrap">{ETAPES[i][1]}</div><div style="font:700 28px/1.3 Nunito">{SOMMAIRE[i]}</div></div>'
    o += f'<img class="a" src="{A}renardeau/renardeau-eleve-marche.webp" style="left:1560px;top:96px;height:330px;filter:drop-shadow(0 12px 12px #0007)">'
    E.ecrire('ps', 0, 1, f'<div class="pg">{o}</div>', '')

    # ---- l'auto-école : une page, comme les autres
    I = A + 'images/securite/'; J = A + 'jeux/images/'; PN = ['a1a', 'b1', 'b22a', 'c20a', 'ab4', 'ab25']; st = lambda l, fin: [g for i, (f, d, x, a) in enumerate(l) for g in mots(f, x, a, lambda t, u=d - x: round(t + u, 3), min(d + a - x + .25, fin))]
    tel = lambda id, img, x, y, l, h, r, z=5: f'<div class="tel" id="{id}" style="left:{x}px;top:{y}px;width:{l}px;height:{h}px;transform:rotate({r}deg);z-index:{z}"><img src="{F}e-{img}.png"></div>'
    ill = lambda id, s, x, y, l, h, r, z, b=8: f'<div class="a" id="{id}" style="left:{x}px;top:{y}px;width:{l}px;height:{h}px;transform:rotate({r}deg);z-index:{z};border-radius:26px;border:{b}px solid #FFC83D;background:url({s}) center/cover #fff;box-shadow:0 18px 40px #0009"></div>'
    pan = lambda k, x, y, t, r=0: f'<img class="a" id="p{k}" src="{J}panneau-{PN[k]}.webp" style="left:{x}px;top:{y}px;width:{t}px;transform:rotate({r}deg);z-index:7;filter:drop-shadow(0 12px 12px #0008)">'
    tx = lambda id, y, t, s=38, l=880: f'<div class="tx" id="{id}" style="left:104px;top:{y}px;width:{l}px;font-size:{s}px">{t}</div>'
    c = '#123A6B'; o = f'<img class="fd" src="{I}cours-758.webp" style="filter:blur(4px);transform:scale(1.04)"><div class="fd a" style="background:linear-gradient(90deg,{c}F5 32%,{c}CC 70%,{c}55)"></div>{CADRE}' + tt(100, 62, 112, 'L’auto-école', 't0')
    o += tx('a0', 208, 'Dans le Grand Monde, l’enfant apprend la route en jouant : à trottinette, à vélo, en voiture.')
    o += ''.join(f'<div class="a" id="k{k}" style="left:{104 + k * 224}px;top:380px;width:205px;font:700 28px/1.2 Nunito;color:#fff"><div style="font:800 92px/1 Baloo2;color:#FFC83D">{n}</div>{t}</div>' for k, (n, t) in enumerate([('177', 'panneaux que Riko lit tout haut'), ('5', 'véhicules à conduire'), ('15', 'leçons, du CP à la 6e'), ('1', 'permis<br>à gagner')]))
    o += ''.join(pan(k, 104 + k * 146, 600, 128) for k in range(6)) + tx('a1', 770, 'Le livre du code s’imprime aussi, pour l’enfant et pour les parents.', 38, 820) + tx('a2', 975, 'Un permis pour jouer et apprendre : il ne permet pas de conduire.', 28)
    o += tel('g0', 'panneau-21', 1050, 90, 360, 780, -4) + tel('g1', 'rond-0', 1450, 110, 360, 780, 4, 6) + ill('c1', F + 'permis.png', 1005, 672, 500, 316, -4, 8) + ill('c2', F + 'magique.png', 1500, 560, 270, 413, 5, 9)
    de = lambda s, t, v, d='.5': f"de('{s}',{t},{{{v}}},{d});"
    js = "gsap.set('#c2',{transformPerspective:1600});" + de('#t0', .1, 'x:-260') + de('#a0', .7, 'x:-260') + "for(let i=0;i<4;i++)tl.from('#k'+i,{scale:0,duration:.45,ease:'back.out(1.6)'},1.7+i*.4);" + de('#g0', 1.2, 'y:900') + f"for(let i=0;i<6;i++)tl.from('#p'+i,{{scale:0,rotation:-20,duration:.5,ease:'back.out(1.5)'}},{AUTO[1][1] - .2}+i*.3);" + de('#g1', AUTO[1][1] + .4, 'y:900') + de('#a1', AUTO[1][1] + 1.6, 'x:-260') + de('#c1', AUTO[2][1] + .9, 'scale:1.7', '.35') + de('#c2', AUTO[2][1] + 2.3, 'scale:0,rotationY:-360', '.8') + de('#a2', AUTO[2][1] + 3, 'y:120')
    E.ecrire('pa', 0, DUREE_AUTO, f'<div class="pg">{o}</div>', js)
    fond = lambda s, c, k: f'<img class="fd" src="{s}" style="filter:blur(6px);transform:scale(1.05)"><div class="fd a" style="background:{c};opacity:{k}"></div>'
    ti = lambda id, t, y, s: f'<div class="t" id="{id}" style="top:{y}px;font-size:{s}px;color:#FFC83D">{t}</div>'
    s1, s2 = AUTO[1][1] - .25, AUTO[2][1] - .2
    B = [('s0', fond(I + 'cours-758.webp', c, .55) + ti('u0', 'L’auto-école', 130, 160) + tel('x0', 'rond-0', 270, 370, 540, 1040, -2)),
         ('s1', fond(A + 'jeux/affiches/affiche-panneaux-route.webp', c, .55) + ti('u1', '177 panneaux<br>qui parlent', 110, 130) + tel('x1', 'panneau-21', 270, 430, 540, 980, -2) + ''.join(pan(k, [30, 810][k % 2], 480 + k // 2 * 300, 240, [-7, 7][k % 2]) for k in range(6))),
         ('s2', fond(A + 'jeux/affiches/affiche-permis-riko.webp', '#3A1D5C', .6) + ti('u2', 'Le permis<br>de Riko !', 110, 150) + ill('c1', F + 'permis.png', 60, 430, 960, 607, -3, 8, 10) + ill('c2', F + 'magique.png', 330, 700, 450, 689, 4, 9, 10) + '<div class="a" style="left:0;width:1080px;top:1600px;text-align:center;font:700 34px/1 Nunito;color:#fffc">Un permis pour jouer : il ne permet pas de conduire.</div>')]
    js = "gsap.set('#c2',{transformPerspective:1600});" + ''.join(f"tl.to('#s{k}',{{xPercent:-100,duration:.32,ease:'power2.inOut'}},{t});" for k, t in enumerate([s1, s2])) + ''.join(f"tl.from('#u{k}',{{scale:1.6,opacity:0,duration:.3,ease:'power4.in'}},{t + .1});" for k, t in enumerate([0, s1 + .1, s2 + .1])) + ''.join(f"tl.from('#x{k}',{{y:1750,rotation:-9,duration:.55,ease:'back.out(1.1)'}},{t});" for k, t in enumerate([.5, s1 + .3]))
    js += f"for(let i=0;i<6;i++)tl.from('#p'+i,{{scale:0,rotation:-20,duration:.4,ease:'back.out(1.6)'}},{s1 + .8}+i*.4);tl.from('#c1',{{scale:2.2,opacity:0,duration:.35,ease:'power4.in'}},{AUTO[2][1] + 1.2});tl.from('#c2',{{scale:0,rotationY:-540,duration:.8,ease:'back.out(1.2)'}},{AUTO[2][1] + 2.4});"
    G = st(AUTO, DUREE_AUTO)
    V['ecrire']('va', 0, DUREE_AUTO, ''.join(f'<div class="pg" id="{i}">{h}</div>' for i, h in reversed(B)), G, js)

    # ---- la bibliothèque de Riko : des couvertures du catalogue, un livre qui s'ouvre
    C = 'file://' + os.path.dirname(os.path.abspath(__file__)) + '/livres/'; c = '#143D2A'; b1, b2, b3 = [x[1] for x in BIBLIO]; b4 = 13.2
    couv = lambda i, x, y, l, z=4, r=0: f'<img class="a" id="b{i}" src="{C}{i}.webp" style="left:{x}px;top:{y}px;width:{l}px;height:{l * 4 // 3}px;border-radius:4px 12px 12px 4px;box-shadow:0 12px 24px #0009;z-index:{z};transform:rotate({r}deg)">'
    PAGES = [('decor-jardin-fleurs', f'<img class="a" src="{C}tournesol.webp" style="left:12%;bottom:4%;height:74%"><img class="a" src="{A}renardeau/renardeau-eleve-marche.webp" style="right:12%;bottom:4%;height:62%">', 'Les tournesols<br>baissent la tête.'), ('decor-chateau-brumes', f'<img class="a" src="{A}eleves/aya.webp" style="left:0;right:0;margin:auto;bottom:2%;height:92%">', 'Aya la voit.<br>Aya bâille aussi !')]
    vue = lambda k: f'<div class="a" style="inset:0;background:url({A}images/histoires/{PAGES[k][0]}.webp) center/cover;overflow:hidden">{PAGES[k][1]}</div>'
    txt = lambda k, s: f'<div class="a" style="inset:0;background:linear-gradient(90deg,#E9DCC0,#FFFBF0 14%);display:grid;place-items:center;text-align:center;font:800 {s}px/1.22 Baloo2;color:#4A2E12">{PAGES[k][2]}</div>'
    def livre(x, y, l, h, s):          # page de gauche, page de droite, et la feuille qui tourne
        return f'<div class="a" id="lv" style="left:{x}px;top:{y}px;width:{2 * l}px;height:{h}px;z-index:20;perspective:2600px;filter:drop-shadow(0 24px 34px #000a)"><div class="a" style="inset:-14px;border-radius:18px;background:#C2347B"></div><div class="a" style="left:0;top:0;width:{l}px;height:{h}px;overflow:hidden">{vue(0)}</div><div class="a" style="left:{l}px;top:0;width:{l}px;height:{h}px;overflow:hidden">{txt(1, s)}</div><div class="a" id="fe" style="left:{l}px;top:0;width:{l}px;height:{h}px;transform-origin:0 50%;transform-style:preserve-3d"><div class="a" style="inset:0;backface-visibility:hidden">{txt(0, s)}</div><div class="a" style="inset:0;backface-visibility:hidden;transform:rotateY(180deg)">{vue(1)}</div></div></div>'
    past = lambda x, y, s, r: f'<div class="a" id="bt" style="left:{x}px;top:{y}px;transform:rotate({r}deg);z-index:30;background:#E0315B;color:#fff;border:6px solid #fff;border-radius:60px;padding:{s * .3}px {s * .7}px {s * .08}px;font:800 {s}px/1.1 Baloo2;box-shadow:0 12px 26px #0009">{BIENTOT}</div>' if BIENTOT else ''
    pop = lambda s, t, d='.45': f"tl.from('{s}',{{scale:0,duration:{d},ease:'back.out(1.6)'}},{t});"
    dit = [next(t for m, t in M[VB] if m.startswith(w)) - 4.15 + b2 for w in ('princesses', 'enquêtes', 'dragons', 'étoiles')]
    o = f'<img class="fd" src="{A}images/histoires/decor-bibliotheque.webp" style="filter:blur(4px);transform:scale(1.04)"><div class="fd a" style="background:linear-gradient(90deg,{c}F5 34%,{c}B0 70%,{c}66)"></div>{CADRE}' + tt(100, 66, 92, 'La bibliothèque', 't0') + tt(100, 162, 92, 'de Riko', 't1')
    o += tx('a0', 296, 'Riko lit l’histoire, l’enfant tourne les pages, et il apprend à lire tout seul.', 38, 670)
    o += ''.join(f'<div class="a" id="k{k}" style="left:{[104, 262, 600][k]}px;top:492px;width:{[150, 330, 230][k]}px;font:700 30px/1.2 Nunito;color:#fff"><div style="font:800 80px/1 Baloo2;color:#FFC83D;white-space:nowrap">{n}</div>{t}</div>' for k, (n, t) in enumerate([('28', 'rayons à<br>explorer'), ('+ 1 500', 'livres à lire,<br>à télécharger'), ('3 à 12', 'ans, chacun<br>à son niveau')]))
    o += f'<img class="a" id="rl" src="{A}renardeau/renardeau-eleve-livre.webp" style="left:330px;top:668px;height:350px;filter:drop-shadow(0 12px 12px #0007);z-index:6">' + past(100, 760, 52, -7)
    o += ''.join(couv(i, 830 + i % 6 * 170, 82 + i // 6 * 228, 158) for i in range(12)) + livre(890, 570, 440, 400, 48)
    js = de('#t0', .1, 'x:-260') + de('#t1', .25, 'x:-260') + de('#rl', .5, 'y:420') + ''.join(pop(f'#b{i}', round(.6 + i * .12, 2)) for i in range(12)) + de('#a0', b3, 'x:-260') + ''.join(pop(f'#k{i}', round(b2 + 1 + i * 1.1, 2)) for i in range(3))
    js += ''.join(f"tl.set('#b{i}',{{zIndex:{9 + i}}},{t:.2f}).to('#b{i}',{{x:{1170 - (830 + i * 170 + 79) + i * 0 + 60 * (i - 1.5):.0f},y:380,scale:3.1,rotation:{(i - 1.5) * 3},duration:.4,ease:'back.out(1.2)'}},{t - .15:.2f}).to('#b{i}',{{x:0,y:0,scale:1,rotation:0,duration:.4,ease:'power2.in'}},{b3 - .45});" for i, t in enumerate(dit))
    js += f"tl.from('#lv',{{y:700,rotation:8,duration:.55,ease:'back.out(1.1)'}},{b3 - .1}).to('#fe',{{rotationY:-180,duration:1,ease:'power1.inOut'}},{b3 + .95});" + (f"tl.from('#bt',{{scale:3,opacity:0,duration:.35,ease:'power4.in'}},{b4});" if BIENTOT else '')
    E.ecrire('pb', 0, DUREE_BIBLIO, f'<div class="pg">{o}</div>', js)
    fv = lambda k: f'<img class="fd" src="{A}images/histoires/decor-bibliotheque.webp" style="filter:blur(6px);transform:scale(1.05)"><div class="fd a" style="background:{c};opacity:{k}"></div>'
    s1, s2 = b2 - .2, b3 - .2
    P = [('s0', fv(.45) + ti('u0', 'La bibliothèque<br>de Riko', 120, 136) + f'<div class="a" id="mur" style="left:0;top:0;width:1080px;height:1500px">' + ''.join(couv(i, 60 + i % 4 * 245, 470 + i // 4 * 312, 225).replace(f'id="b{i}"', f'class="a m" id="m{i}"') for i in range(12)) + '</div>' + f'<img class="a" id="rl" src="{A}renardeau/renardeau-eleve-livre.webp" style="left:300px;top:920px;height:520px;filter:drop-shadow(0 14px 14px #0009);z-index:9">'),
         ('s1', fv(.55) + ti('u1', 'Choisis<br>ton histoire !', 120, 140) + ''.join(couv(i, 215 + [-110, 110, -70, 80][i], 480 + i * 24, 620, 4 + i, [-7, 6, -4, 3][i]) for i in range(4))),
         ('s2', fv(.55) + ti('u2', 'Apprends à lire<br>avec Riko', 120, 118) + livre(50, 480, 490, 660, 58) + f'<img class="a" id="r2" src="{A}renardeau/renardeau-lecture.webp" style="left:380px;top:1080px;height:350px;z-index:22;filter:drop-shadow(0 12px 12px #0008)">' + (past(560, 380, 92, 6) if BIENTOT else ''))]
    js = ''.join(f"tl.to('#s{k}',{{xPercent:-100,duration:.32,ease:'power2.inOut'}},{t:.2f});" for k, t in enumerate([s1, s2])) + ''.join(f"tl.from('#u{k}',{{scale:1.6,opacity:0,duration:.3,ease:'power4.in'}},{t + .1:.2f});" for k, t in enumerate([0, s1 + .1, s2 + .1])) + ''.join(f"tl.from('#m{i}',{{scale:0,duration:.4,ease:'back.out(1.5)'}},{.35 + i * .08:.2f});" for i in range(12)) + "tl.from('#rl',{y:900,duration:.55,ease:'back.out(1.1)'},1.1);"
    js += ''.join(f"tl.from('#b{i}',{{y:1500,rotation:{[-40, 40][i % 2]},duration:.5,ease:'back.out(1.1)'}},{t - .25:.2f});" for i, t in enumerate(dit)) + f"tl.from('#lv',{{scale:.3,duration:.5,ease:'back.out(1.2)'}},{s2 + .3}).to('#fe',{{rotationY:-180,duration:1,ease:'power1.inOut'}},{b3 + .95}).from('#r2',{{y:900,duration:.5,ease:'back.out(1.1)'}},{s2 + .8});" + (f"tl.from('#bt',{{scale:3,opacity:0,duration:.35,ease:'power4.in'}},{b4});" if BIENTOT else '')
    V['ecrire']('vb', 0, DUREE_BIBLIO, ''.join(f'<div class="pg" id="{i}" style="isolation:isolate">{h}</div>' for i, h in reversed(P)), st(BIBLIO, DUREE_BIBLIO), js)

    # ---- à lire et à prononcer : trois vrais livres, une histoire et un savoir, puis l'atelier des mots
    W = lambda m, n=0: round([t for x, t in M[VL] if x.startswith(m)][n] + .3, 2); k1, k2, k3, k4 = W('culture'), W('cuisine'), W('savoirs'), W('Et'); ci, tr, mo, ou = W('Ci…'), W('trouille'), W('Citrouille'), W('Oui')
    LV = [('12', 'La culture', '#C2347B', k1), ('menu', 'La cuisine', '#B07A00', k2), ('13', 'Les savoirs', '#0B6FA0', k3)]; vio = '#4A2A86'
    bulle = lambda id, x, y, t, s, f, plus='': f'<div class="a" id="{id}" style="left:{x}px;top:{y}px;background:{f};color:#fff;border:5px solid #fff;border-radius:60px;padding:{s * .3:.0f}px {s * .6:.0f}px {s * .06:.0f}px;font:800 {s}px/1.1 Baloo2;white-space:nowrap;box-shadow:0 10px 20px #0007;{plus}">{t}</div>'
    couvre = lambda id, f, x, y, l, plus='': f'<img class="a" id="{id}" src="{C}{f}.webp" style="left:{x}px;top:{y}px;width:{l}px;height:{l * 4 // 3}px;border-radius:4px 14px 14px 4px;box-shadow:0 14px 28px #0009;{plus}">'
    son = lambda s: f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="#fff"><path d="M3 9v6h4l5 5V4L7 9z"/><path d="M15 8a5 5 0 0 1 0 8M17.5 5a9 9 0 0 1 0 14" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'
    def atelier(x, y, l, s):          # le mot en deux syllabes, puis entier, avec le haut-parleur
        carte = lambda id, xx, ll, m, f: f'<div class="a" id="{id}" style="left:{xx}px;top:{y}px;width:{ll}px;height:{s * 1.5:.0f}px;background:{f};border:6px solid #fff;border-radius:26px;text-align:center;font:800 {s}px/{s * 1.62:.0f}px Baloo2;color:#fff;box-shadow:0 12px 22px #0006">{m}</div>'
        g = round(l * .3)
        return carte('sy0', x, g, 'ci', '#E0315B') + carte('sy1', x + g + 20, l - g - 20, 'trouille', '#1F8A4C') + f'<div class="a" id="mo" style="left:{x}px;top:{y + s * 1.5 + 34:.0f}px;width:{l}px;height:{s * 1.5:.0f}px;background:#fff;border-radius:26px;display:flex;align-items:center;justify-content:center;gap:{s * .3:.0f}px;font:800 {s}px/1 Baloo2;color:{vio};box-shadow:0 12px 22px #0006"><span style="display:grid;place-items:center;width:{s * 1.05:.0f}px;height:{s * 1.05:.0f}px;border-radius:50%;background:#FF8A1E">{son(round(s * .7))}</span><span style="padding-top:{s * .16:.0f}px">citrouille</span></div>'
    dire = pop('#sy0', ci - .15, '.3') + pop('#sy1', tr - .1, '.3') + pop('#mo', mo - .15, '.35') + pop('#oui', ou - .1, '.35')
    o = f'<img class="fd" src="{A}images/histoires/decor-bibliotheque.webp" style="filter:blur(6px);transform:scale(1.05)"><div class="fd a" style="background:{c}E0"></div><div class="a" style="left:1130px;top:0;width:790px;height:1080px;background:linear-gradient({vio},#6B45C6)"></div>{CADRE}' + tt(90, 56, 104, 'Plus de 1 500 livres', 't0') + f'<div class="tx" id="a0" style="left:96px;top:178px;width:1000px;font-size:44px">à lire ou à télécharger</div>'
    o += ''.join(couvre(f'l{i}', f, 96 + i * 340, 300, 290) + bulle(f'e{i}', 96 + i * 340 + 145, 650, n, 40, k, 'transform:translateX(-50%);') for i, (f, n, k, _) in enumerate(LV))
    o += ''.join(couvre(f'h{i}', f, x, 762, 188) + f'<div class="a" id="n{i}" style="left:{x + 208}px;top:{800}px;width:270px;color:#fff;font:800 42px/1.12 Baloo2">{t}</div>' for i, (f, x, t) in enumerate([('menu-histoire', 96, 'Toujours<br>une histoire…'), ('menu-recette', 600, '… et quelque<br>chose à<br>apprendre')]))
    o += tt(1190, 60, 76, 'L’atelier des mots', 't2') + f'<div class="a" id="a1" style="left:1194px;top:152px;width:640px;color:#fff;font:700 36px/1.25 Nunito">Apprendre à lire, et bien prononcer : on lit, on écoute, on répète.</div><img class="a" id="pc" src="{A}profs/citrouille.webp" style="left:1300px;top:270px;height:350px;filter:drop-shadow(0 12px 12px #0007)">' + bulle('oui', 1530, 330, 'Tu sais lire<br>ce mot !', 40, '#E0315B', 'transform:rotate(5deg);') + atelier(1194, 640, 650, 104)
    js = de('#t0', .1, 'x:-260') + de('#a0', .3, 'x:-260') + ''.join(f"tl.from('#l{i}',{{y:900,rotation:{[-30, 25, 30][i]},duration:.55,ease:'back.out(1.1)'}},{t - .25:.2f}).from('#e{i}',{{opacity:0,duration:.2}},{t + .4:.2f});" for i, (*_, t) in enumerate(LV)) + ''.join(f"tl.from('#h{i}',{{y:420,duration:.5,ease:'back.out(1.1)'}},{t}).from('#n{i}',{{opacity:0,duration:.3}},{t + .25});" for i, t in enumerate([W('histoire') - .3, W('quelque') - .2]))
    js += de('#t2', k4 - .1, 'x:260') + de('#a1', W('apprends') - .1, 'x:260') + f"tl.from('#pc',{{y:900,duration:.55,ease:'back.out(1.1)'}},{k4 + .2});" + dire
    E.ecrire('pl', 0, DUREE_LIRE, f'<div class="pg">{o}</div>', js)
    z1, z2 = W('Dans') - .1, k4 - .1
    P = [('s0', fv(.6) + ti('u0', 'Plus de<br>1 500 livres', 110, 150) + bulle('a0', 540, 440, 'à lire ou à télécharger', 62, '#E0315B', 'transform:translateX(-50%);') + ''.join(couvre(f'l{i}', f, 35 + i * 340, 640 + i % 2 * 150, 330) + bulle(f'e{i}', 200 + i * 340, 1050 + i % 2 * 150, n, 54, k, 'transform:translateX(-50%);') for i, (f, n, k, _) in enumerate(LV))),
         ('s1', fv(.6) + ti('u1', 'Toujours<br>une histoire', 110, 150) + couvre('h0', 'menu-histoire', 90, 500, 480, 'transform:rotate(-3deg);') + couvre('h1', 'menu-recette', 500, 720, 480, 'transform:rotate(3deg);z-index:5;') + bulle('n0', 60, 1180, '… et quelque<br>chose à apprendre', 66, '#E0315B', 'z-index:6;transform:rotate(-3deg);')),
         ('s2', f'<div class="fd a" style="background:linear-gradient({vio},#6B45C6)"></div>' + ti('u2', 'L’atelier<br>des mots', 110, 150) + f'<div class="a" id="a1" style="left:0;top:432px;width:1080px;text-align:center;color:#fff;font:800 58px/1.2 Baloo2">Apprendre à lire,<br>et bien prononcer</div><img class="a" id="pc" src="{A}profs/citrouille.webp" style="left:180px;top:590px;height:400px;filter:drop-shadow(0 12px 12px #0007)">' + bulle('oui', 480, 670, 'Tu sais lire<br>ce mot !', 72, '#E0315B', 'transform:rotate(5deg);') + atelier(110, 1010, 860, 116))]
    js = ''.join(f"tl.to('#s{k}',{{xPercent:-100,duration:.32,ease:'power2.inOut'}},{t:.2f});" for k, t in enumerate([z1, z2])) + ''.join(f"tl.from('#u{k}',{{scale:1.6,opacity:0,duration:.3,ease:'power4.in'}},{t + .1:.2f});" for k, t in enumerate([0, z1 + .1, z2 + .1])) + pop('#a0', .9) + ''.join(f"tl.from('#l{i}',{{y:1500,rotation:{[-35, 35, -35][i]},duration:.55,ease:'back.out(1.1)'}},{t - .25:.2f}).from('#e{i}',{{opacity:0,duration:.2}},{t + .4:.2f});" for i, (*_, t) in enumerate(LV))
    js += f"tl.from('#h0',{{y:1500,duration:.5,ease:'back.out(1.1)'}},{z1 + .3}).from('#h1',{{y:1300,duration:.5,ease:'back.out(1.1)'}},{W('quelque') - .3});" + pop('#n0', W('quelque')) + f"tl.from('#a1',{{opacity:0,duration:.3}},{W('apprends')}).from('#pc',{{y:1400,duration:.55,ease:'back.out(1.1)'}},{z2 + .5});" + dire
    V['ecrire']('vl', 0, DUREE_LIRE, ''.join(f'<div class="pg" id="{i}" style="isolation:isolate">{h}</div>' for i, h in reversed(P)), st(LIRE, DUREE_LIRE), js)

    # ---- où nous suivre : les quatre réseaux, le rendez-vous de chaque jour, et l'application à 7 h
    ici = os.path.dirname(os.path.abspath(__file__)); LG = json.load(open(ici + '/logos.json')); SEM = 'file://' + ici + '/semaine/'
    W = lambda m, n=0: round([t for x, t in M[VS] if x.lower().startswith(m)][n] + .3, 2)
    RX = [('tiktok', 'TikTok', '#000', 'L’école de Riko'), ('youtube', 'YouTube', '#F03', '@lecolederiko'), ('instagram', 'Instagram', 'radial-gradient(circle at 30% 108%,#FFD35C 0 10%,#FF7A2F 32%,#E1306C 58%,#8A3AC8 82%,#5B51D8)', '@lecolederiko'), ('facebook', 'Facebook', '#1877F2', 'L’école de Riko')]
    JR = [('Lundi', 'Une astuce', '#D9540B'), ('Mardi', 'Un cours', '#5B2FC0'), ('Mercredi', 'Fait main', '#C2202F'), ('Jeudi', 'Un conseil', '#1B57C9'), ('Vendredi', 'Un quiz', '#B87400'), ('Samedi', 'Un jeu', '#17733F'), ('Dimanche', 'Les parents', '#0E7280')]
    tR, tJ, t7 = [W(x[0]) for x in RX], [W(x[0].lower()) for x in JR], W('l’application') - .3
    logo = lambda i, x, y, q, s1, s2, bas=True: f'<div class="a" id="rx{i}" style="left:{x}px;top:{y}px;width:{q}px;height:{q}px;border-radius:{q * .24:.0f}px;background:{RX[i][2]};border:6px solid #fff;box-shadow:0 14px 28px #0008;overflow:hidden"><svg viewBox="-7 -7 38 38" width="100%" height="100%" fill="#fff"><path d="{LG[RX[i][0]]}"/></svg><i class="a" id="ec{i}" style="left:-{q}px;top:-20%;width:{q * .35:.0f}px;height:140%;background:#fff7;transform:rotate(20deg)"></i></div>'
    noms = lambda i, x, y, l, s1, s2, al: f'<div class="a" id="nx{i}" style="left:{x}px;top:{y}px;width:{l}px;text-align:{al};color:#fff;font:800 {s1}px/1.05 Baloo2">{RX[i][1]}<div style="font:700 {s2}px/1.15 Nunito;color:#FFE08A">{RX[i][3]}</div></div>'
    jour = lambda i, x, y, l, s: f'<div class="a" id="jr{i}" style="left:{x}px;top:{y}px;width:{l}px;border-radius:24px;overflow:hidden;border:6px solid #fff;background:{JR[i][2]};box-shadow:0 14px 26px #0008;text-align:center;color:#fff;font:800 {s}px/1 Baloo2"><div style="padding:{s * .4:.0f}px 0 {s * .1:.0f}px">{JR[i][0]}</div><img src="{SEM}{i + 1}.webp" style="display:block;width:100%;height:{l * 1.12:.0f}px;object-fit:cover;object-position:50% 100%"><div style="padding:{s * .4:.0f}px 0 {s * .1:.0f}px;font-size:{s * .92:.0f}px;white-space:nowrap">{JR[i][1]}</div></div>'
    sept = lambda x, y, l, s, plus='': f'<div class="a" id="h7" style="left:{x}px;top:{y}px;width:{l}px;background:#FFC83D;color:#101A3C;border:6px solid #fff;border-radius:60px;text-align:center;font:800 {s}px/1.12 Baloo2;padding:{s * .35:.0f}px 0 {s * .1:.0f}px;box-shadow:0 14px 26px #0008;{plus}">Dans l’application :<br>le sujet du jour, à 7 h</div>'
    # chaque logo tombe en tournant, rebondit, brille, puis respire ; chaque jour arrive quand la voix le dit
    vie = lambda haut: "for(let i=0;i<4;i++)gsap.set('#rx'+i,{transformPerspective:900});" + ''.join(f"tl.from('#rx{i}',{{y:{haut},rotationY:-360,scale:.4,duration:.7,ease:'back.out(1.4)'}},{t - .35:.2f}).from('#nx{i}',{{opacity:0,x:-40,duration:.25}},{t + .2:.2f}).to('#ec{i}',{{x:{900},duration:.7,ease:'power1.inOut'}},{t + .35:.2f}).to('#rx{i}',{{y:-14,duration:.45,ease:'sine.inOut',yoyo:true,repeat:9}},{t + 1 + i * .12:.2f});" for i, t in enumerate(tR))
    vj = lambda vert: ''.join(f"tl.from('#jr{i}',{{{'x:' + str([-1300, 1300][i % 2]) if vert else 'y:900'},rotation:{[-25, 25][i % 2]},duration:.5,ease:'back.out(1.2)'}},{t - .25:.2f}).to('#jr{i}',{{scale:1.07,duration:.18,yoyo:true,repeat:1,ease:'power2.out'}},{t + .35:.2f});" for i, t in enumerate(tJ))
    s7 = f"tl.from('#h7',{{scale:0,rotation:-8,duration:.5,ease:'back.out(1.8)'}},{t7:.2f}).to('#h7',{{scale:1.05,duration:.3,yoyo:true,repeat:5,ease:'sine.inOut'}},{t7 + .7:.2f});"
    o = f'<img class="fd" src="{A}cartes/ultra/fin-ciel.webp" style="filter:blur(3px);transform:scale(1.03)"><div class="fd a" style="background:linear-gradient(120deg,#101A3CF2,#2B1B66D9)"></div>{CADRE}' + tt(100, 60, 112, 'Où nous suivre ?', 't0') + f'<div class="tx" id="a0" style="left:104px;top:196px;width:1000px;font-size:42px">Chaque jour, un nouveau rendez-vous.</div>'
    o += ''.join(logo(i, 104 + i * 432, 290, 160, 0, 0) + noms(i, 104 + i * 432 + 180, 318, 250, 48, 30, 'left') for i in range(4)) + ''.join(jour(i, 100 + i * 247, 540, 228, 40) for i in range(7)) + sept(1130, 66, 560, 44) + f'<img class="a" id="rk" src="{A}renardeau/renardeau-eleve-marche.webp" style="left:1700px;top:44px;height:250px;filter:drop-shadow(0 12px 12px #0007)">'
    E.ecrire('pr', 0, DUREE_SUIVRE, f'<div class="pg">{o}</div>', de('#t0', .2, 'x:-260') + de('#a0', W('chaque') - .1, 'x:-260') + de('#rk', .4, 'x:500') + vie(-900) + vj(False) + s7)
    nuit = lambda f: f'<img class="fd" src="{A}{f}" style="filter:blur(4px);transform:scale(1.04)"><div class="fd a" style="background:linear-gradient(#101A3CE6,#2B1B66D9)"></div>'
    z1, z2 = W('chaque') - .1, t7 - .35; ciel = 'cartes/ultra/fin-ciel.webp'
    P = [('s0', nuit(ciel) + ti('u0', 'Où nous<br>suivre ?', 110, 150) + ''.join(logo(i, 110, 470 + i * 235, 195, 0, 0) + noms(i, 350, 505 + i * 235, 650, 84, 46, 'left') for i in range(4))),
         ('s1', nuit(ciel) + ti('u1', 'Chaque jour,<br>un rendez-vous', 100, 122) + ''.join(jour(i, x, y, 240, 42) for i, (x, y) in enumerate([(34 + 254 * k, 480) for k in range(4)] + [(161 + 254 * k, 920) for k in range(3)]))),
         ('s2', nuit('images/histoires/decor-chateau-brumes.webp') + ti('u2', 'Le sujet<br>du jour', 120, 160) + f'<div class="a" id="hr" style="left:240px;top:500px;width:600px;height:600px;border-radius:50%;background:#fff;border:22px solid #FFC83D;box-shadow:0 20px 40px #0009"><i class="a" id="ha" style="left:287px;top:150px;width:26px;height:150px;border-radius:13px;background:#101A3C;transform-origin:50% 100%"></i><i class="a" id="ma" style="left:291px;top:60px;width:18px;height:240px;border-radius:9px;background:#E0315B;transform-origin:50% 100%"></i><i class="a" style="left:274px;top:274px;width:52px;height:52px;border-radius:50%;background:#101A3C"></i></div>' + sept(90, 1180, 900, 74) + f'<img class="a" id="rk" src="{A}renardeau/renardeau-eleve-marche.webp" style="left:700px;top:830px;height:330px;z-index:6;filter:drop-shadow(0 12px 12px #0007)">')]
    js = ''.join(f"tl.to('#s{k}',{{xPercent:-100,duration:.32,ease:'power2.inOut'}},{t:.2f});" for k, t in enumerate([z1, z2])) + ''.join(f"tl.from('#u{k}',{{scale:1.6,opacity:0,duration:.3,ease:'power4.in'}},{t:.2f});" for k, t in enumerate([.2, z1 + .2, z2 + .2])) + vie(-2000) + vj(True) + s7.replace(f'{t7:.2f}', f'{t7 + .5:.2f}')
    js += f"tl.fromTo('#ha',{{rotation:-60}},{{rotation:210,duration:1.6,ease:'power2.inOut'}},{z2 + .4:.2f}).fromTo('#ma',{{rotation:0}},{{rotation:1080,duration:1.6,ease:'power2.inOut'}},{z2 + .4:.2f}).from('#rk',{{x:500,duration:.5,ease:'back.out(1.2)'}},{z2 + .9:.2f}).to('#hr',{{rotation:4,duration:.07,yoyo:true,repeat:9}},{z2 + 2.05:.2f});"
    V['ecrire']('vr', 0, DUREE_SUIVRE, ''.join(f'<div class="pg" id="{i}" style="isolation:isolate">{h}</div>' for i, h in reversed(P)), st(SUIVRE, DUREE_SUIVRE), js)
