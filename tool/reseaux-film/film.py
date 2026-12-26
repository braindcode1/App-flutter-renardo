"""Le film court de « Riko chaque jour » (GSAP, vrais écrans, voix de la visite guidée) : debout et couché.
VUES=build/store/brut RATIO=3 flutter test test/reseaux_test.dart --plain-name store
python3 tool/reseaux-film/film.py <dossier de travail> <gsap.min.js> <couverture du jour.webp> [v h] → <dossier>/chaque-jour-<v|h>.mp4
PLANCHE=1 : seulement une planche d'images à regarder. SON=1 : seulement refaire le son."""
import json, os, subprocess, sys
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[2]; D, GSAP, COUV = (Path(x).resolve() for x in sys.argv[1:4]); D.mkdir(exist_ok=True)
B, V = R / 'build/store/brut', R / 'assets/voix'
T = [1.1, 7.0, 11.2, 17.6, 22.8, 27.7]; FIN = 37.2
SOUS = [(1.1, 'Bienvenue dans « Riko chaque jour » !'), (3.3, 'Un nouveau sujet s’ouvre tous les matins, à 7 h.'), (7.0, 'Voici le sujet du jour.'), (8.55, 'Touche-le pour lire et regarder la vidéo.'),
        (11.2, 'Choisis une page : TikTok, YouTube, Instagram ou Facebook.'), (15.7, 'Touche un logo pour changer.'), (17.6, 'Les cartes avec un cadenas ne sont pas encore ouvertes.'), (20.35, 'Glisse ton doigt pour voir les prochains jours.'),
        (22.8, 'Glisse vers le haut pour revoir toutes les publications.'), (25.7, 'Touche une image pour l’ouvrir.'), (27.7, 'Pour aller sur le vrai réseau, demande à un adulte.'), (30.45, 'C’est lui qui ouvre la porte.'), (32.2, 'À demain matin !')]
TITRES = [(1.0, 'Chaque matin,|une surprise !', 'applaudit'), (6.9, 'Touche, lis|et regarde', 'eleve-tablette'), (11.1, 'Quatre pages,|une seule école', 'eleve-marche'), (17.5, 'Un cadenas|s’ouvre à 7 h', 'reflechit'), (22.7, 'Revois tout,|quand tu veux', 'lecture'), (27.6, 'Un adulte|ouvre la porte', 'famille')]
FONDS = ['#5A3FB5,#1B2A63', '#F0852E,#B8480A', '#3E86D8,#1D4F9C', '#E8487F,#8F1645', '#2F9E6E,#17694A', '#1593A5,#0A5866']
u = lambda f: Path(f).resolve().as_uri()


def page(v):
    L, H = (1080, 1920) if v else (1920, 1080)
    w, h = (660, 1290) if v else (478, 960); x, y = (210, 372) if v else (1180, 60); e = w / 390
    def ecran(n):
        s = D / f'{n}-{w}.webp'
        if not s.exists():
            i = Image.open(B / f'store-long-{n}.png').convert('RGB'); i.resize((w, round(i.height * w / i.width)), Image.LANCZOS).save(s, quality=92)
        return u(s)
    titres = ''.join(f'<div class="ti" id="ti{i}">' + ''.join(f'<span>{m}</span>' for m in t.split('|')) + '</div>' for i, (_, t, _p) in enumerate(TITRES))
    rikos = ''.join(f'<img class="ri" id="ri{i}" src="{u(R / f"assets/renardeau/renardeau-{p}.webp")}">' for i, (_, _t, p) in enumerate(TITRES))
    sous = ''.join(f'<div class="so" id="so{i}"><b>{t}</b></div>' for i, (_, t) in enumerate(SOUS))
    ecrans = ''.join(f'<div class="ec" id="{n}"><img class="lo" src="{ecran(n)}"><div class="ba"><img src="{ecran(n)}"></div></div>' for n in ['tiktok', 'youtube', 'instagram', 'facebook', 'publication'])
    logos = ''.join(f'<div class="lg" style="background:{c}"><img src="{u(R / f"assets/reseaux/{n}.webp")}"></div>' for n, c in [('tiktok', '#111'), ('youtube', '#E6002E'), ('instagram', 'linear-gradient(45deg,#F58529,#DD2A7B,#7A36C9)'), ('facebook', '#1469DB')])
    return f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:B;src:url({u(R / "assets/fonts/Baloo2-800.ttf")})}}
*{{box-sizing:border-box;margin:0}}body{{width:{L}px;height:{H}px;overflow:hidden;background:#1B2A63;font-family:B}}.fo,.ec,#s{{position:absolute;inset:0}}
.ra{{position:absolute;left:50%;top:55%;width:3000px;height:3000px;margin:-1500px;background:repeating-conic-gradient(#ffffff14 0 11.25deg,transparent 0 22.5deg);will-change:transform}}
.ti{{position:absolute;color:#fff;{'left:0;right:0;top:78px;text-align:center;font-size:112px' if v else 'left:96px;top:120px;font-size:120px'};line-height:1;letter-spacing:-1px;opacity:0}}.ti span{{display:block;text-shadow:0 7px 0 #0003}}
.ri{{position:absolute;{'left:-6px;bottom:226px;height:470px' if v else 'left:250px;bottom:190px;height:480px'};filter:drop-shadow(0 14px 16px #0006);opacity:0;z-index:5}}
.so{{position:absolute;{'left:50px;right:50px;bottom:52px;height:150px' if v else 'left:60px;width:1040px;bottom:36px;height:130px'};display:flex;align-items:center;justify-content:center;text-align:center;opacity:0;z-index:9}}
.so b{{background:#101A3CE8;color:#fff;font:800 {46 if v else 40}px/1.12 B;padding:18px 34px 14px;border-radius:34px;text-wrap:balance}}
#ph{{position:absolute;left:{x - 18}px;top:{y - 18}px;width:{w + 36}px;height:{h + 36}px;background:#10151F;border-radius:{76 if v else 60}px;box-shadow:0 34px 80px #0009}}
#vu{{position:absolute;left:18px;top:18px;width:{w}px;height:{h}px;border-radius:{58 if v else 44}px;overflow:hidden;background:#FFF8EC}}.ec{{background:#fff}}.ec img{{position:absolute;left:0;top:0;width:{w}px}}.ba{{position:absolute;left:0;top:0;width:100%;height:{56 * e}px;overflow:hidden}}
#ma{{position:absolute;left:0;top:0;width:{150 if v else 120}px;z-index:8;opacity:0;filter:drop-shadow(0 8px 8px #0008)}}#on{{position:absolute;width:0;height:0;border-radius:50%;border:8px solid #fff;opacity:0;z-index:7}}
.ca{{position:absolute;{'left:300px;top:640px;width:480px;height:640px' if v else 'left:1239px;top:270px;width:360px;height:480px'};z-index:6;perspective:1800px;opacity:0}}.ca img{{position:absolute;inset:0;width:100%;height:100%;border-radius:36px;border:9px solid #fff;backface-visibility:hidden;box-shadow:0 26px 60px #000a}}#ca2{{transform:rotateY(180deg)}}
#fi{{position:absolute;inset:0;z-index:20;background:linear-gradient(160deg,#5A3FB5,#1B2A63);opacity:0;color:#fff;text-align:center;overflow:hidden}}#fi h1{{position:absolute;left:0;right:0;top:{230 if v else 70}px;font-size:{150 if v else 130}px;line-height:.95;color:#FFC83D;text-shadow:0 9px 0 #0004}}#fi p{{position:absolute;left:0;right:0;top:{560 if v else 350}px;font-size:{66 if v else 60}px;line-height:1.1}}
#lg{{position:absolute;left:0;right:0;top:{770 if v else 510}px;display:flex;justify-content:center;gap:34px}}.lg{{width:{150 if v else 120}px;height:{150 if v else 120}px;border-radius:28%;border:6px solid #fff;padding:32px}}.lg img{{width:100%}}#fr{{position:absolute;left:50%;bottom:-30px;height:{880 if v else 420}px;transform:translateX(-50%)}}
</style><div id=s>{''.join(f'<div class="fo" id="fo{i}" style="background:linear-gradient(165deg,{c});opacity:{int(i == 0)}"></div>' for i, c in enumerate(FONDS))}<div class=ra></div>{titres}
<div id=ph><div id=vu>{ecrans}</div></div><div class=ca id=ca><div id=ro style="position:absolute;inset:0;transform-style:preserve-3d"><img src="{u(B / 'store-cadenas.png')}"><img id=ca2 src="{u(COUV)}"></div></div>
{rikos}<div id=on></div><svg id=ma viewBox="0 0 24 24"><path fill="#fff" stroke="#23324A" stroke-width=".7" d="M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74c1.21-.81 2-2.18 2-3.74a4.5 4.5 0 0 0-9 0c0 1.56.79 2.93 2 3.74zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6a1.5 1.5 0 0 0-3 0v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z"/></svg>{sous}
<div id=fi><div class=ra></div><h1>L’école<br>de Riko</h1><p>Un nouveau sujet<br>tous les matins, à 7 h</p><div id=lg>{logos}</div><img id=fr src="{u(R / 'assets/renardeau/renardeau-applaudit.webp')}"></div></div>
<script src="{u(GSAP)}"></script><script>
const E={e};
// la rangée de cartes, posée à part pour pouvoir glisser
const cf=document.createElement('div');cf.style.cssText=`position:absolute;left:0;top:${{1062*E}}px;width:${{390*E}}px;height:${{184*E}}px;overflow:hidden;background:#fff`;
cf.innerHTML='<div id=cf style="position:absolute;white-space:nowrap">'+{json.dumps([u(D / f'f{i}.png') for i in range(6)])}.map((s)=>`<img src="${{s}}" style="position:static;width:${{132*E}}px;margin:${{4*E}}px 0 0 ${{8*E}}px;border-radius:${{16*E}}px">`).join('')+'</div>';
const lo=document.querySelector('#tiktok .lo'),bo=document.createElement('div');bo.className='lo';bo.style.cssText='position:absolute;left:0;top:0;width:100%';lo.replaceWith(bo);lo.className='';bo.append(lo,cf);
const tl=gsap.timeline({{paused:true}}),X={x},Y={y},T={json.dumps([t for t, *_ in TITRES])},S={json.dumps([t for t, _ in SOUS])},FIN={FIN};
tl.to('.ra',{{rotation:70,duration:FIN,ease:'none'}},0).from('#ph',{{y:1500,rotation:8,duration:1,ease:'back.out(1.1)'}},.1);
const fin=T.concat(33.55);
T.forEach((t,i)=>{{const f=fin[i+1];if(i)tl.to('#fo'+i,{{opacity:1,duration:.5}},t-.1);tl.set('#ti'+i,{{opacity:1}},t).from('#ti'+i+' span',{{y:-70,opacity:0,scale:.7,stagger:.13,duration:.55,ease:'back.out(1.8)'}},t).to('#ti'+i,{{opacity:0,y:-40,duration:.25}},f-.25);
tl.set('#ri'+i,{{opacity:1}},t+.1).from('#ri'+i,{{x:-620,rotation:-14,duration:.7,ease:'back.out(1.3)'}},t+.1).to('#ri'+i,{{y:-14,duration:.6,yoyo:true,repeat:Math.max(1,2*Math.floor((f-t-1.3)/1.2)-1),ease:'sine.inOut'}},t+.8).to('#ri'+i,{{opacity:0,x:-300,duration:.25}},f-.25)}});
S.forEach((t,i)=>{{const f=Math.min((S[i+1]||33.5)-.04,t+4.6);tl.fromTo('#so'+i,{{opacity:0,y:26}},{{opacity:1,y:0,duration:.22}},t).to('#so'+i,{{opacity:0,duration:.12}},f-.12)}});
// un endroit de l'écran, en points de l'application
const P=(x,y)=>[X+x*E,Y+y*E],va=(x,y,t,d=.45)=>{{const [a,b]=P(x,y);tl.to('#ma',{{x:a-{60 if v else 48},y:b-{22 if v else 18},opacity:1,duration:d,ease:'power2.inOut'}},t-d)}},
tape=(x,y,t)=>{{va(x,y,t);const [a,b]=P(x,y);tl.to('#ma',{{scale:.82,duration:.1,yoyo:true,repeat:1}},t).set('#on',{{x:a,y:b,xPercent:-50,yPercent:-50}},t+.05).fromTo('#on',{{width:0,height:0,opacity:1}},{{width:170,height:170,opacity:0,duration:.5,immediateRender:false}},t+.05)}},cache=(t)=>tl.to('#ma',{{opacity:0,duration:.2}},t),
defile=(id,y,t,d)=>tl.to(id+' .lo',{{y:-y*E,duration:d,ease:'power2.inOut'}},t),montre=(id,t,de)=>tl.set(id,{{zIndex:++z,visibility:'visible'}},t).fromTo(id,{{xPercent:de}},{{xPercent:0,duration:.35,ease:'power2.out',immediateRender:false}},t);let z=2;
gsap.set('.ec',{{visibility:'hidden'}});gsap.set('#tiktok',{{visibility:'visible',zIndex:1}});
// 1. la carte à cadenas s'ouvre
tl.fromTo('#ca',{{opacity:0,scale:.2,rotation:-20}},{{opacity:1,scale:1,rotation:0,duration:.6,ease:'back.out(1.6)'}},2.3).to('#ro',{{x:10,duration:.07,yoyo:true,repeat:7}},4.5).to('#ro',{{rotationY:-180,duration:.8,ease:'back.inOut(1.2)'}},5.15).to('#ca',{{scale:.24,x:{(-540 + x + 88 * e) if v else (-1419 + x + 88 * e)},y:{(-960 + y + 215 * e) if v else (-510 + y + 215 * e)},opacity:0,duration:.5,ease:'power2.in'}},6.35);
// 2. le sujet du jour
tape(210,215,8.75);montre('#publication',9.0,100);tape(195,612,10.3);cache(10.7);tl.to('#publication',{{xPercent:100,duration:.3}},10.95);
// 3. les quatre pages
defile('#tiktok',474,11.3,.8);['youtube','instagram','facebook'].forEach((n)=>gsap.set('#'+n+' .lo',{{y:-474*E}}));
tape(57,104,12.45);tape(149,104,13.2);montre('#youtube',13.3,30);tape(240,104,13.95);montre('#instagram',14.05,30);tape(332,104,14.85);montre('#facebook',14.95,30);tape(57,104,16.6);tl.set('#tiktok .lo',{{y:-474*E}},16.6);montre('#tiktok',16.7,-30);cache(17.2);
// 4. les cartes à cadenas glissent
defile('#tiktok',790,17.7,.9);va(330,400,20.6,.5);tl.to('#ma',{{x:'-='+200*E,duration:.8,ease:'power2.inOut'}},20.7).to('#cf',{{x:-272*E,duration:.8,ease:'power2.inOut'}},20.7);cache(21.6);
// 5. tout revoir
va(200,560,23.1,.4);tl.to('#ma',{{y:'-='+260*E,duration:.8,ease:'power2.inOut'}},23.2);defile('#tiktok',1480,23.2,2.2);cache(24.1);tape(195,330,26.2);cache(26.7);
// 6. avec un adulte
defile('#tiktok',600,27.4,.8);tape(195,236,30.0);cache(30.5);
// la fin
tl.to('#fi',{{opacity:1,duration:.4}},33.3).from('#fi h1',{{scale:.3,opacity:0,duration:.6,ease:'back.out(1.7)'}},33.5).from('#fi p',{{y:60,opacity:0,duration:.4}},33.9).from('.lg',{{scale:0,rotation:-180,stagger:.12,duration:.5,ease:'back.out(2)'}},34.2).from('#fr',{{y:900,duration:.7,ease:'back.out(1.1)'}},33.6);
window.aller=(t)=>{{tl.seek(t,false)}};window.pret=async()=>{{await document.fonts.ready;await Promise.all([...document.images].map((i)=>i.decode()));tl.set({{}},{{}},FIN);tl.seek(FIN).seek(0);return FIN}};</script>'''


# les six cartes fermées, prises dans l'écran couché où on les voit toutes
im = Image.open(B / 'store-10h-tiktok.png'); x0, y0, pas, w, h = json.loads(os.environ.get('CARTES', '[0,0,0,0,0]'))
if w:
    for i in range(6): im.crop((x0 + i * pas, y0, x0 + i * pas + w, y0 + h)).save(D / f'f{i}.png')
F = R / 'tool/carnets/brochure-video/filmer.cjs'
for f in sys.argv[4:] or ['v', 'h']:
    v = f == 'v'; html = D / f'{f}.html'; html.write_text(page(v)); L, H = ('1080', '1920') if v else ('1920', '1080')
    if os.environ.get('PLANCHE'):
        subprocess.run(['node', str(F), str(html), str(D / f'p{f}'), L, H, os.environ['PLANCHE']], check=True); continue
    muet = D / f'{f}.mp4'
    if not os.environ.get('SON'): subprocess.run(['node', str(F), str(html), str(muet), L, H], check=True)
    sons = [(V / f'reseau-0{i + 1}.mp3', t, 1) for i, t in enumerate(T)] + [(R / f'assets/sons/{n}.mp3', t, g) for n, t, g in [('son-carte', 2.3, .5), ('son-jeu-ouvre', 5.3, .45), ('son-page-1', 9.0, .5), ('son-etoile-1', 13.2, .3), ('son-etoile-2', 13.95, .3), ('son-etoile-3', 14.85, .3), ('son-page-2', 20.7, .4), ('son-or', 33.5, .5)]]
    e = [x for s, *_ in sons for x in ('-i', str(s))]
    g = ''.join(f'[{i + 1}]aresample=44100,aformat=channel_layouts=stereo,volume={k},adelay={int(t * 1000)}:all=1[a{i}];' for i, (_, t, k) in enumerate(sons))
    g += f'[{len(sons) + 1}]aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-29:TP=-3,aresample=44100,atrim=0:{FIN},afade=t=out:st={FIN - 1.6}:d=1.6[m];' + ''.join(f'[a{i}]' for i in range(len(sons))) + f'[m]amix=inputs={len(sons) + 1}:duration=longest:normalize=0,alimiter=limit=.9,atrim=0:{FIN}[o]'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(muet), *e, '-stream_loop', '-1', '-i', str(R / 'assets/musique/aventure.mp3'), '-filter_complex', g, '-map', '0:v', '-map', '[o]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-map_metadata', '-1', str(D / f'chaque-jour-{f}.mp4')], check=True)
    print('film', f)
