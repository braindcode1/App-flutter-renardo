"""La cantine dans la brochure et dans les deux vidéos : les pages 16 et 17, et une scène de 31,17 s après la récré.
    python3 cantine.py <dossier>   -> <dossier>/{p16,v16}.html, à filmer avec filmer.cjs (1920 × 1080 et 1080 × 1920)
Le dossier contient voix.mp3, les écrans e-*.png, les feuilles f-*.png et, pour chaque vidéo, l'image d'avant et celle d'après."""
import json
import eleves as E
from eleves import A, F, CADRE, tt
DUREE = 31.1667; w = lambda t: round(t + .6, 3)  # la voix commence à 0,6 s
# la voix, mot à mot : (début, texte)
MOTS = [(.16, 'Et'), (.28, 'maintenant…'), (1.04, 'à'), (1.32, 'table'), (1.84, '!'), (1.92, 'Voici'), (2.28, 'la'), (2.4, 'cantine'), (2.8, 'FoodEatUp.'), (3.84, 'Chaque'), (4.08, 'jour,'), (4.52, 'un'), (4.64, 'menu'), (4.96, 'équilibré.'),
        (5.96, 'Et'), (6.13, '1 500'), (6.64, 'recettes'), (7.0, 'à'), (7.08, 'cuisiner'), (7.48, 'en'), (7.6, 'famille,'), (8.16, 'de'), (8.32, 'Noël'), (8.76, 'aux'), (8.88, 'recettes'), (9.28, 'du'), (9.44, 'monde'), (10.0, '!'),
        (10.16, 'Les'), (10.28, 'fruits,'), (10.67, 'les'), (10.76, 'légumes'), (11.16, 'et'), (11.28, 'leurs'), (11.52, 'amis'), (11.76, 'se'), (11.92, 'présentent,'), (12.56, 'avec'), (12.92, 'leurs'), (13.2, 'super-pouvoirs.'),
        (14.3, 'Dans'), (14.36, 'le'), (14.48, 'grand'), (14.72, 'jeu,'), (15.12, 'on'), (15.24, 'trouve'), (15.48, 'les'), (15.6, 'ingrédients,'), (16.32, 'on'), (16.44, 'mélange'), (16.76, 'la'), (16.88, 'marmite,'), (17.48, 'et'), (17.6, 'on'), (17.68, 'sert'), (17.92, 'ses'), (18.08, 'copains.'),
        (18.76, 'Chaque'), (19.08, 'recette'), (19.32, 'cuisinée'), (19.84, 'donne'), (20.08, 'une'), (20.24, 'carte'), (20.88, '!'), (20.96, 'La'), (21.16, 'liste'), (21.36, 'de'), (21.52, 'courses'), (21.84, 'se'), (22.0, 'prépare'), (22.37, 'toute'), (22.56, 'seule'), (23.04, ':'),
        (23.09, 'on'), (23.2, 'la'), (23.36, 'coche'), (23.56, 'en'), (23.68, 'famille,'), (24.2, 'ou'), (24.32, 'on'), (24.4, "l'imprime."), (25.16, 'Et'), (25.24, 'le'), (25.36, 'livre'), (25.64, 'de'), (25.76, 'recettes'), (26.12, 'de'), (26.21, "l'école"), (26.52, 'de'), (26.64, 'Riko'), (27.04, 'se'), (27.2, 'télécharge,'),
        (27.96, 'pour'), (28.08, 'cuisiner'), (28.69, 'tous'), (28.88, 'ensemble'), (29.4, '!')]
C = A + 'cantine/'
PLATS = [('fete-noel-53', 'Noël'), ('monde-france-12', 'France'), ('monde-pologne-08', 'Pologne'), ('persil-frise-01', 'Liban')]
AMIS = ['carotte', 'brocoli', 'tomate-ronde', 'fraise', 'oeuf', 'pates']
tel = lambda id, img, x, y, l, h, r, z=5: f'<div class="tel" id="{id}" style="left:{x}px;top:{y}px;width:{l}px;height:{h}px;transform:rotate({r}deg);z-index:{z}"><img src="{F}{img}.png"></div>'
feuille = lambda id, img, x, y, l, r, z=5: f'<img class="a" id="{id}" src="{F}{img}.png" style="left:{x}px;top:{y}px;width:{l}px;transform:rotate({r}deg);z-index:{z};border-radius:10px;box-shadow:0 22px 46px #000a">'
def saute(prefixe, n, t, pas): return f"for(let i=0;i<{n};i++){{tl.from('#{prefixe}'+i,{{y:'+=700',duration:.45,ease:'power2.out'}},{t}+i*{pas}).fromTo('#{prefixe}'+i,{{scaleY:.7,scaleX:1.22}},{{scaleY:1,scaleX:1,transformOrigin:'50% 100%',duration:.5,ease:'elastic.out(1.2,.4)'}},{t}+.4+i*{pas});for(let k=0;k<6;k++)tl.to('#{prefixe}'+i,{{y:'-=22',duration:.26,ease:'power1.out',yoyo:true,repeat:1}},{t}+1.6+i*.11+k*.95)}}"

# ---- la brochure : page 16, la cantine ; page 17, la liste de courses et le livre
plats = ''.join(f'<div class="a" id="d{k}" style="left:{100 + k * 218}px;top:556px;width:200px;text-align:center;font:800 32px/1 Baloo2;color:#fff"><div style="width:200px;height:200px;border-radius:50%;border:8px solid #FFC83D;background:url({C}r/{i}.webp) center/cover;box-shadow:0 14px 28px #0007;margin-bottom:14px"></div>{n}</div>' for k, (i, n) in enumerate(PLATS))
amis = ''.join(f'<img class="a" id="m{k}" src="{C}a/{a}.webp" style="left:{84 + k * 152}px;top:818px;width:168px;height:200px;object-fit:contain;object-position:50% 100%;z-index:9;filter:drop-shadow(0 9px 6px #0006)">' for k, a in enumerate(AMIS))
p16 = f'<img class="fd" src="{C}decor-cantine.webp" style="filter:blur(3px);transform:scale(1.03)"><div class="fd a" style="background:linear-gradient(90deg,#7A2E05F4 34%,#7A2E05c0 62%,#7A2E0530)"></div>{CADRE}{tt(100, 66, 104, "La cantine<br>FoodEatUp", "t16")}' \
    f'<div class="tx" id="x1" style="left:104px;top:308px;width:900px">Le menu du jour, la semaine équilibrée et la journée idéale. L\'enfant découvre les aliments, leurs calories et leurs vitamines, puis il cuisine avec un adulte.</div>' \
    f'<div class="a" id="x2" style="left:104px;top:486px;font:800 46px/1.1 Baloo2;color:#FFC83D">1 500 recettes, de Noël au bout du monde</div>{plats}{amis}{tel("a1", "e-cantine", 1040, 84, 420, 900, -4)}{tel("a2", "e-marmite", 1440, 150, 384, 822, 5, 6)}<img class="a" id="ca" src="{F}e-carte.png" style="left:1330px;top:520px;width:330px;z-index:12;filter:drop-shadow(0 20px 26px #000b)">'
p17 = f'<img class="fd" src="{C}decor-marche.webp" style="filter:blur(4px);transform:scale(1.03)"><div class="fd a" style="background:linear-gradient(90deg,#0F3B2AF4 34%,#0F3B2Ac0 62%,#0F3B2A48)"></div>{CADRE}{tt(100, 66, 98, "Le livre de recettes<br>de l’école de Riko", "t17")}' \
    f'<div class="tx" id="y1" style="left:104px;top:306px;width:800px">Des tomes à télécharger et à imprimer : une recette par page, avec les étapes « avec un adulte » et « à toi ».</div><div class="a" id="y2" style="left:104px;top:494px;font:800 46px/1.1 Baloo2;color:#FFC83D">La liste de courses en famille</div>' \
    f'<div class="tx" id="y3" style="left:104px;top:558px;width:800px">Elle se remplit avec les recettes choisies. Parents et enfants la cochent ensemble sur le même Wi‑Fi, ou on l\'imprime.</div>' \
    f'<img class="a" id="ri" src="{A}profs/riko.webp" style="left:120px;top:772px;height:250px;z-index:9;filter:drop-shadow(0 9px 6px #0006)">' + ''.join(f'<img class="a" id="n{k}" src="{A}eleves/{e}.webp" style="left:{300 + k * 170}px;top:790px;height:232px;z-index:9;filter:drop-shadow(0 9px 6px #0006)">' for k, e in enumerate(['mei', 'malik', 'lina'])) \
    + tel('b1', 'e-courses', 960, 92, 410, 880, -4) + feuille('b2', 'f-courses', 1330, 120, 480, 5, 6) + feuille('b3', 'f-couverture', 1390, 330, 420, -4, 8)
E.ecrire('p16', 159.5, DUREE, f'<div class="pg"><img class="fd" src="{F}brochure-3850.jpg"></div><div class="pg" id="p17">{p17}</div><div class="pg" id="p16">{p16}</div><div class="pg" id="av"><img class="fd" src="{F}brochure-3827.jpg"></div>',
    f"tourne('#av',.05);de('#t16',{w(1.0)}-.3,{{x:-260}});de('#a1',{w(1.9)},{{y:190}});de('#x1',{w(3.84)}-.2,{{x:-260}});de('#x2',{w(6.0)}-.1,{{scale:1.7}},.3);for(let i=0;i<4;i++)tl.from('#d'+i,{{scale:0,rotation:-160,duration:.6,ease:'back.out(1.5)'}},{w(6.7)}+i*.42);{saute('m', 6, w(10.2), .2)}"
    f"de('#a2',{w(14.4)},{{x:300}});tl.to('#a1',{{scale:.94,filter:'brightness(.75)',duration:.4}},{w(14.4)});tl.from('#ca',{{scale:0,rotationY:-540,transformPerspective:1400,duration:.9,ease:'back.out(1.3)'}},{w(19.3)});"
    f"tl.set('#p17',{{visibility:'hidden'}},0).set('#p17',{{visibility:'visible'}},{w(20.8)}-.1);tourne('#p16',{w(20.8)}-.05);de('#b1',{w(21.5)}-.1,{{y:190}});de('#y2',{w(21.5)},{{x:-260}});de('#y3',{w(22.3)},{{x:-260}});[0,1,2].forEach((k)=>de('#n'+k,{w(23.3)}+k*.18,{{y:260}}));de('#b2',{w(24.4)}-.1,{{x:300}});"
    f"de('#t17',{w(25.2)},{{x:-260}});tl.from('#b3',{{scale:0,rotation:40,duration:.6,ease:'back.out(1.4)'}},{w(25.4)});de('#y1',{w(27.1)},{{x:-260}});de('#ri',{w(26.6)},{{y:260}});tourne('#p17',30.3);")

# ---- la vidéo verticale
import eleves_vertical as V
V.MOTS[:] = MOTS
st = V.groupes(0, 40, w, 30.2)
dis = ''.join(f'<div class="a" id="d{k}" style="left:{[70, 640, 70, 640][k]}px;top:{[420, 420, 860, 860][k]}px;width:370px;text-align:center"><div style="width:370px;height:370px;border-radius:50%;border:12px solid #FFC83D;background:url({C}r/{i}.webp) center/cover;box-shadow:0 18px 34px #0008"></div></div>' for k, (i, _) in enumerate(PLATS))
ami = ''.join(f'<img class="a" id="m{k}" src="{C}a/{a}.webp" style="left:{[60, 390, 720][k % 3]}px;top:{[430, 900][k // 3]}px;width:300px;height:430px;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 12px 8px #0007)">' for k, a in enumerate(AMIS))
fond = lambda n, c: f'<img class="fd" src="{C}{n}.webp" style="filter:blur(5px);transform:scale(1.04)"><div class="fd a" style="background:{c};opacity:.62"></div>'
titre = lambda id, t, y=150, s=130, c='#FFC83D': f'<div class="t" id="{id}" style="top:{y}px;font-size:{s}px;color:{c}">{t}</div>'
S = [('s0', fond('decor-cantine', '#7A2E05') + titre('u0', 'La cantine<br>FoodEatUp', 110, 140) + tel('a1', 'e-cantine', 260, 440, 560, 960, -2)),
     ('s1', fond('decor-cuisine', '#7A2E05') + titre('u1', '1 500 recettes', 170, 140) + dis),
     ('s2', fond('decor-marche', '#0F3B2A') + titre('u2', 'Les aliments<br>se présentent !', 110, 124) + ami),
     ('s3', fond('decor-cuisine', '#231A66') + titre('u3', 'Le grand jeu', 170, 146) + tel('a2', 'e-marmite', 260, 400, 560, 1000, 2) + f'<img class="a" id="ca" src="{F}e-carte.png" style="left:270px;top:560px;width:540px;z-index:12;filter:drop-shadow(0 24px 30px #000c)">'),
     ('s4', fond('decor-marche', '#0F3B2A') + titre('u4', 'La liste<br>de courses', 110, 136) + tel('b1', 'e-courses', 80, 440, 540, 960, -3) + feuille('b2', 'f-courses', 480, 520, 540, 5, 7)),
     ('s5', fond('decor-couverture', '#7A2E05') + titre('u5', 'Le livre<br>de recettes', 110, 146) + feuille('b3', 'f-couverture', 250, 440, 580, -3, 7) + f'<img class="a" id="ri" src="{A}profs/riko.webp" style="left:40px;top:960px;height:440px;z-index:9"><img class="a" id="n0" src="{A}eleves/mei.webp" style="left:760px;top:970px;height:430px;z-index:9">')]
quand = [.12, w(5.95) - .15, w(10.1) - .15, w(14.25) - .15, w(20.92) - .15, w(25.1) - .15]
V.ecrire('v16', 159.5, DUREE, V.im('presentation-3850', 'ap') + ''.join(f'<div class="pg" id="{i}">{h}</div>' for i, h in reversed(S)) + V.im('presentation-3827', 'av'), st,
    ''.join(f"tl.to('#{a}',{{xPercent:-100,duration:.32,ease:'power2.inOut'}},{t});" for a, t in zip(['av', 's0', 's1', 's2', 's3', 's4', 's5'], quand + [30.3]))
    + ''.join(f"tl.from('#u{k}',{{scale:1.6,opacity:0,duration:.3,ease:'power4.in'}},{t}+.25);" for k, t in enumerate(quand))
    + f"tl.from('#a1',{{y:1300,rotation:-9,duration:.6,ease:'back.out(1.2)'}},{w(1.9)}-.2);for(let i=0;i<4;i++)tl.from('#d'+i,{{scale:0,rotation:-160,duration:.55,ease:'back.out(1.5)'}},{w(6.3)}+i*.4);{saute('m', 6, w(10.2), .17)}"
      f"tl.from('#a2',{{y:1300,duration:.55,ease:'back.out(1.2)'}},{w(14.4)});tl.from('#ca',{{scale:0,rotationY:-540,transformPerspective:1600,duration:.9,ease:'back.out(1.3)'}},{w(19.2)});tl.from('#b1',{{y:1300,duration:.55,ease:'back.out(1.2)'}},{w(21.1)});tl.from('#b2',{{x:900,rotation:30,duration:.5,ease:'back.out(1.2)'}},{w(24.2)});"
      f"tl.from('#b3',{{scale:0,rotation:40,duration:.6,ease:'back.out(1.4)'}},{w(25.3)});tl.from('#ri',{{y:700,duration:.5,ease:'back.out(1.3)'}},{w(27.2)});tl.from('#n0',{{y:700,duration:.5,ease:'back.out(1.3)'}},{w(28.1)});")
