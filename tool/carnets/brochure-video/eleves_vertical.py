"""Les scènes refaites de la vidéo verticale (TikTok) : 719 leçons en vidéo, les 28 élèves un par un, l'avatar et la récré.
    python3 eleves_vertical.py <dossier>   -> <dossier>/{v5,v14}.html, à filmer avec filmer.cjs (1080 × 1920)
Le dossier contient p-004.jpg, v-av5, v-ap5, v-av14, v-ap14 (images de la vidéo d'avant), e-creer3 et e-recre."""
import json, sys
from eleves import A, D, DIT, EL, CO, ELEVES, F, J, JS, pol
CSS = pol + """*{box-sizing:border-box}body{margin:0;background:#101A3C;overflow:hidden}#s,.pg,.fd,#cv{position:absolute;left:0;top:0;width:1080px;height:1920px}#s,.pg{overflow:hidden}.fd{object-fit:cover}.a{position:absolute}
#cadre{position:absolute;inset:16px;border:8px solid #FFC83D;border-radius:52px;z-index:95}#cadre:after{content:'';position:absolute;inset:9px;border:3px solid #fffa;border-radius:38px}#cv{z-index:90}
.t{position:absolute;left:30px;right:30px;text-align:center;font:800 130px/1.02 Baloo2;color:#fff;-webkit-text-stroke:.2em #101A3C;stroke-linejoin:round;paint-order:stroke fill}.tel{position:absolute;overflow:hidden;border:13px solid #0c1128;border-radius:58px;box-shadow:0 34px 90px #0009;background:#0c1128}.tel img{display:block;width:100%}
.bu{position:absolute;font:800 62px/1 Baloo2;color:#fff;padding:26px 40px 18px;border-radius:60px;box-shadow:0 14px 34px #0005;white-space:nowrap;z-index:5}.st{position:absolute;left:50px;right:50px;top:1440px;text-align:center;font:800 80px/1.08 Baloo2;color:#fff;-webkit-text-stroke:16px #101A3C;paint-order:stroke fill;visibility:hidden;z-index:99}.st b.on{color:#FFC93C}
.he{position:absolute;left:0;top:0;width:1080px;height:1920px;visibility:hidden}.ha{position:absolute;left:110px;top:430px;width:860px;height:860px;border-radius:50%;box-shadow:inset 0 0 0 14px #FFC83D}.he img{position:absolute;left:285px;top:250px;width:510px}.he .t{top:120px;font-size:200px}
.el{position:absolute;width:240px;height:152px;border-radius:24px;border:6px solid #FFC83D;overflow:hidden;background:radial-gradient(circle at 50% 38%,#fff9,#fff0 62%),var(--c)}.el img{position:absolute;left:44px;top:-37px;width:142px}.el span{position:absolute;left:0;right:0;bottom:0;height:42px;background:#101A3Ce8;color:#fff;font:800 32px/47px Baloo2;text-align:center}
.jeu{position:absolute;width:190px;text-align:center;font:800 40px/1 Baloo2;color:#fff;-webkit-text-stroke:9px #101A3C;paint-order:stroke fill;z-index:6}.jeu img{display:block;width:190px;height:190px;border-radius:40px;border:7px solid #FFC83D;background:#fff;margin-bottom:16px;box-shadow:0 12px 24px #0007}"""
MOTS = [(t, a) for t, a in json.load(open(D + 'mots.json'))]
JST = JS.replace('1920,1080', '1080,1920').replace('1080-((al(i,1)*1120+t*(18+al(i,2)*40))%1120)', '1920-((al(i,1)*1960+t*(24+al(i,2)*50))%1960)').replace('al(i,3)*1920', 'al(i,3)*1080') + """
for(const g of ST){const e=document.createElement('div');e.className='st';e.innerHTML=g.m.map((x)=>`<b>${x[0]}</b>`).join(' ');document.getElementById('s').append(e);tl.set(e,{visibility:'visible'},g.a).fromTo(e,{scale:.86},{scale:1,duration:.16,ease:'back.out(2.5)'},g.a).set(e,{visibility:'hidden'},g.b);[...e.children].forEach((w,k)=>{tl.set(w,{className:'on'},Math.max(0,g.m[k][1]));if(k+1<g.m.length)tl.set(w,{className:''},g.m[k+1][1])})}"""
def groupes(de, a, inst, fin):
    """Les sous-titres d'un bout de voix : des groupes courts, le mot dit s'allume."""
    G = [[]]
    for t, x in MOTS:
        if not de <= x < a: continue
        if t in '!?:': G[-1][-1][0] += '\u00a0' + t; G.append([]); continue
        if G[-1] and len(' '.join(w for w, _ in G[-1])) + len(t) > 19: G.append([])
        G[-1].append([t, inst(x)])
        if t[-1] in '.,' and len(' '.join(w for w, _ in G[-1])) > 9: G.append([])
    G = [g for g in G if g]
    return [dict(m=g, a=round(max(0, g[0][1] - .05), 3), b=round(G[i + 1][0][1] - .05 if i + 1 < len(G) else fin, 3)) for i, g in enumerate(G)]
def ecrire(nom, t0, duree, corps, st, js):
    open(D + nom + '.html', 'w').write(f"<!doctype html><html lang=fr><meta charset=utf-8><style>{CSS}</style><div id=s>{corps}</div><canvas id=cv width=1080 height=1920></canvas><div id=cadre></div><script src='{A}jeux/gsap.min.js'></script><script>const T0={t0},DUREE={duree},ST={json.dumps(st)};{JST}{js}</script></html>")
im = lambda n, id: f'<div class="pg" id="{id}"><img class="fd" src="{F}{n}.jpg"></div>'

# 719 leçons en vidéo : 36,5 s à 45,2083 s, la voix à 36,69 (1,05 fois plus vite)
v = lambda t: round(t / 1.05 + .19, 3)
tel = f'<div class="a" id="tel" style="left:308px;top:585px;width:464px;height:918px;border-radius:52px;overflow:hidden;box-shadow:0 26px 60px #000a"><img class="a" src="{F}p-004.jpg" style="left:-1283px;top:-62px;width:1920px;height:1080px;transform-origin:1515px 521px;transform:rotate(-3.7deg)"></div>'
ecrire('v5', 36.5, 8.7083, im('v-av5', 'av') + f'<div class="pg" id="p5"><img class="fd" src="{A}jeux/affiches/affiche-voyage-planetes.webp"><div class="fd a" style="background:linear-gradient(#0c1436cc,#0c143666 40%,#0c1436cc)"></div><div class="t" id="n" style="top:140px;font-size:270px;color:#FFC83D">719</div><div class="t" id="l" style="top:410px;font-size:84px">leçons en vidéo</div>{tel}<div class="bu" id="b0" style="left:44px;top:700px;background:#EA5B1F">Il parle</div><div class="bu" id="b1" style="right:44px;top:860px;background:#2C8A4B">Il montre</div><div class="bu" id="b2" style="left:44px;top:1040px;background:#6B45C6">Il explique</div></div>' + im('v-ap5', 'ap'),
       groupes(0, 9, v, 8.3),
       f"tl.fromTo('#p5',{{clipPath:'circle(0px at 540px 760px)'}},{{clipPath:'circle(1300px at 540px 760px)',duration:.4,ease:'power2.in'}},.05);const N={{n:0}},nn=document.getElementById('n');tl.to(N,{{n:719,duration:.75,ease:'power2.out',onUpdate:()=>nn.textContent=Math.round(N.n)}},.1);de('#l',{v(1.84)}-.1,{{scale:.5}},.3);tl.fromTo('#tel',{{y:1300,rotation:9}},{{y:0,rotation:3,duration:.6,ease:'back.out(1.2)'}},.3).to('#tel',{{rotation:-4,duration:6.5,ease:'none'}},.95);[{v(3.36)},{v(4.08)},{v(4.64)}].forEach((t,i)=>{{tl.from('#b'+i,{{scale:0,rotation:i%2?14:-14,duration:.35,ease:'back.out(2)'}},t-.08).to('#b'+i,{{rotation:i%2?5:-5,duration:.1}},t+.3)}});tl.fromTo('#ap',{{y:1920}},{{y:0,duration:.3,ease:'power2.inOut'}},8.35);")

# Les élèves, l'avatar, la récré : 127,9167 s à 160,375 s ; les élèves parlent à 128,3 et la récré à 150,4
b = lambda t: round(t - 10.16 + .3833, 3); c = lambda t: round(t - 33.42 + 22.4833, 3)
he = ''.join(f'<div class="he" id="h{k}"><div class="ha" style="background:radial-gradient(circle,#fff,{CO.get(n, "#E0A21B")} 72%)"></div><img src="{A}eleves/{i}.webp"><div class="t">{n}</div></div>' for k, (i, n) in enumerate(ELEVES))
gr = ''.join(f'<div class="el" style="left:{48 + k % 4 * 248}px;top:{330 + k // 4 * 157}px;--c:{CO.get(n, "#C98A12")}"><img src="{A}eleves/{i}.webp"><span>{n}</span></div>' for k, (i, n) in enumerate(ELEVES))
P = [(50, 420), (840, 420), (50, 740), (840, 740), (445, 1130)]
jx = ''.join(f'<div class="jeu" id="j{k}" style="left:{x}px;top:{y}px"><img src="{A}jeux/images/icone-{i}.webp">{n}</div>' for k, ((i, n, _), (x, y)) in enumerate(zip(J, P)))
corps = f'<div class="pg" id="el"><img class="fd" src="{A}cartes/ultra/element-ether.webp" style="filter:blur(12px);transform:scale(1.05)"><div class="fd a" style="background:#231A66;opacity:.82"></div><div class="t" id="t0" style="top:560px;font-size:150px">Voici<br>les élèves !</div>{he}<div id="gr"><div class="t" style="top:110px;font-size:190px;color:#FFC83D">28 élèves</div>{gr}</div></div>'
corps = f'<div class="pg" id="re"><img class="fd" src="{A}jeux/images/recre-cour.webp"><div class="fd a" style="background:#0F3B2A;opacity:.45"></div><div class="t" id="t2" style="top:120px;font-size:170px;color:#FFC83D">La récré !</div><div class="tel" id="a2" style="left:290px;top:370px;width:500px"><img src="{F}e-recre.png"></div>{jx}</div><div class="pg" id="hab"><img class="fd" src="{A}cartes/ultra/fin-ciel.webp"><div class="t" id="t1" style="top:120px;font-size:150px">Son avatar</div><div class="tel" id="a1" style="left:270px;top:330px;width:540px"><img src="{F}e-creer3.png"></div></div>' + corps
ecrire('v14', 127.9167, 32.4583, im('v-ap14', 'ap') + corps + im('v-av14', 'av'), groupes(10.1, 31.65, b, c(33.4) - .15) + groupes(33.4, 43, c, 32.0),
       f"tl.to('#av',{{y:-1920,duration:.32,ease:'power2.inOut'}},.12);de('#t0',{b(10.24)},{{scale:1.7}},.3);tl.set('#t0',{{visibility:'hidden'}},{b(12.35)}-.1);const Q={json.dumps([b(DIT[i]) for i, _ in ELEVES])}.map((t)=>t-.1),fin={b(29.36)}-.05;Q.forEach((t,k)=>{{const h='#h'+k;tl.set(h,{{visibility:'visible'}},t).set(h,{{visibility:'hidden'}},Q[k+1]||fin).fromTo(h+' img',{{x:k%2?260:-260,rotation:k%2?10:-10,scale:.8}},{{x:0,rotation:0,scale:1,duration:.24,ease:'back.out(1.6)'}},t).fromTo(h+' .t',{{scale:1.5}},{{scale:1,duration:.18}},t)}});"
       f"tl.set('#gr',{{visibility:'hidden'}},0).set('#gr',{{visibility:'visible'}},fin).from($('.el'),{{scale:0,duration:.3,stagger:.016,ease:'back.out(1.7)'}},fin).from('#gr .t',{{scale:1.6,opacity:0,duration:.25}},{b(29.76)}-.1);"
       f"tl.fromTo('#el',{{xPercent:0}},{{xPercent:-100,duration:.3,ease:'power2.inOut'}},{c(33.42)}-.3);tl.fromTo('#a1',{{y:1300,rotation:-9}},{{y:0,rotation:-3,duration:.55,ease:'back.out(1.2)'}},{c(33.42)}-.1).to('#a1',{{rotation:4,duration:2.6,ease:'none'}},{c(33.42)}+.5);tl.to('#hab',{{y:-1920,duration:.3,ease:'power2.inOut'}},{c(36.76)}-.2);de('#t2',{c(37.04)}-.1,{{scale:1.7}},.3);de('#a2',{c(36.9)},{{y:900}});{json.dumps([c(t) for *_, t in J])}.forEach((t,k)=>tl.from('#j'+k,{{scale:0,rotation:-20,duration:.35,ease:'back.out(2)'}},t-.12));tl.to('#re',{{xPercent:-100,duration:.35,ease:'power2.inOut'}},32.05);")
