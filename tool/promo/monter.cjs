// La vidéo de présentation de L'école de Riko (1920 × 1080, pour YouTube puis Google Play), image par image.
//   python3 tool/promo/preparer.py ; node jeux-src/outils/lecon-video-preparer.mjs ../promo ; node tool/promo/monter.cjs [seconde de l'image d'essai]
// Tout est vrai : écrans de l'application (build/store/brut), parties filmées (build/tuto-jeux), vidéo de leçon (build/promo/lecon),
// Riko officiel (assets/3d/profs/riko.bin) animé par scene-lecon-hf.js, sa voix et la musique de l'application.
const fs = require('fs'), path = require('path'), http = require('http');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');
const R = path.join(__dirname, '../..'), T = JSON.parse(fs.readFileSync(path.join(R, 'build/promo/timeline.json')));
const IPS = 30, essai = process.argv.slice(2).map(Number), N = Math.floor(T.total * IPS), PAGES = 4;
const D = T.scenes.map((s, i) => (i ? s.debut - 0.45 : 0)); // début de chaque plan
const brut = (n) => `/build/store/brut/10h-${n}.png`;
const film = (jeu, x, de) => `<div class="tel" style="left:${x}px" data-film="/build/tuto-jeux/${jeu}/" data-de="${de}" data-n="${fs.readdirSync(path.join(R, 'build/tuto-jeux', jeu)).filter((f) => f.endsWith('.jpg')).length}"><img></div>`;
const tab = (...im) => `<div class="tab">${im.map((i) => (i === 'lecon' ? `<img class="v" data-film="/build/promo/lecon/" data-de="0" data-n="${fs.readdirSync(path.join(R, 'build/promo/lecon')).length}">` : `<img src="${brut(i)}">`)).join('')}</div>`;
const PLANS = [
  { fond: ['#2F9E6E', '#17694A'], titre: 'Coucou, moi, c’est Riko !', corps: tab('08-accueil', '03-ecole') },
  { fond: ['#F0852E', '#C9540A'], titre: 'Un prof rigolo pour chaque matière', corps: tab('10-personnages', 'lecon') },
  { fond: ['#3E86D8', '#1D4F9C'], titre: 'J’apprends, puis je joue !', corps: film('course-du-zodiaque', 90, 40) + film('kart', 480, 20) + film('voyage-planetes', 870, 60) },
  { fond: ['#7A57CC', '#472B8F'], titre: 'Six mondes à explorer', corps: tab('01-aventure', '02-course', '12-activite') },
  { fond: ['#E0A21B', '#A86A05'], titre: 'Une leçon réussie, une carte gagnée', corps: tab('05-cartes') },
  { fond: ['#2B4A6F', '#182C47'], titre: 'Parents, vous gardez la main', corps: tab('11-parents') + ['Sans publicité', 'Sans abonnement', 'Sans compte'].map((m, i) => `<div class="puce" data-au="${1.9 + i * 0.85}" style="left:${88 + i * 401}px">✓ ${m}</div>`).join('') },
  { fond: ['#2F9E6E', '#17694A'], titre: '', corps: '<div class="fin"><img src="/play/icone-512.png"><b>L’école de Riko</b><span>Apprendre en jouant, du CP à la sixième</span></div>' },
];
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:B;src:url(/assets/fonts/Baloo2-800.ttf)}
*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;overflow:hidden;position:relative;font:800 40px B;color:#fff;background:#17694A}
.plan{position:absolute;inset:0;overflow:hidden}
h1{position:absolute;left:76px;top:46px;font:800 86px/1 B;letter-spacing:-1px;white-space:nowrap;text-shadow:0 4px 0 rgba(0,0,0,.16)}
.tab{position:absolute;left:76px;top:196px;width:1200px;height:762px;padding:20px;background:#10151F;border-radius:46px;box-shadow:0 34px 80px rgba(0,0,0,.42)}
.tab img{position:absolute;left:20px;top:20px;width:1160px;height:722px;object-fit:cover;border-radius:28px;background:#FFF8EC}.tab img.v{object-fit:contain}
.tel{position:absolute;top:190px;width:372px;height:786px;padding:12px;background:#10151F;border-radius:52px;box-shadow:0 30px 70px rgba(0,0,0,.42);overflow:hidden}
.tel img{width:348px;height:762px;object-fit:cover;border-radius:40px;display:block}
.puce{position:absolute;top:896px;width:374px;white-space:nowrap;text-align:center;padding:16px 0 12px;border-radius:40px;background:#fff;color:#17694A;font-size:36px;line-height:1;box-shadow:0 12px 26px rgba(0,0,0,.35)}
.fin{position:absolute;left:120px;top:150px;width:1080px;text-align:center}.fin img{width:400px;border-radius:88px;box-shadow:0 26px 60px rgba(0,0,0,.35)}.fin b{display:block;font-size:136px;line-height:1.05;margin-top:46px}.fin span{font-size:50px}
#scene3d{position:absolute;left:1210px;top:90px;filter:drop-shadow(0 14px 16px rgba(0,0,0,.22))}
</style>${PLANS.map((p) => `<div class="plan" style="background:linear-gradient(115deg,${p.fond[0]},${p.fond[1]})"><h1>${p.titre}</h1>${p.corps}</div>`).join('')}
<canvas id="scene3d" width="740" height="990"></canvas>
<script>window.LECON=${JSON.stringify(T)};</script><script src="/build/lecon-video/renardeau-lecon.js"></script>
<script>
const D=${JSON.stringify([...D, T.total])},plans=[...document.querySelectorAll('.plan')],b=(x)=>Math.min(1,Math.max(0,x)),dos=(x)=>1+2.4*(x-1)**3+1.4*(x-1)**2,doux=(x)=>1-(1-x)**3;
const cache=new Map();const charge=(u)=>{if(!cache.has(u)){const i=new Image();i.src=u;cache.set(u,i.decode().then(()=>u));}return cache.get(u);};
window.image=async(t)=>{
  for(let i=0;i<plans.length;i++){const p=plans[i],u=t-D[i],vu=u>=0&&t<D[i+1]+.5;p.style.display=vu?'':'none';if(!vu)continue;
    p.style.clipPath=i?'circle('+doux(b(u/.5))*2300+'px at 1580px 700px)':'none';
    const h=p.querySelector('h1');h.style.transform='translateX('+(1-doux(b((u-.12)/.5)))*-900+'px)';
    const tab=p.querySelector('.tab');if(tab){tab.style.transform='translateY('+(1-dos(b((u-.05)/.6)))*600+'px) scale('+(1+u*.004)+')';
      const im=[...tab.children],d=(D[i+1]-D[i])/im.length;im.forEach((m,k)=>{m.style.opacity=k?b((u-k*d)/.35):1;});}
    p.querySelectorAll('.tel').forEach((m,k)=>{m.style.transform='translateY('+(1-dos(b((u-.05-k*.14)/.6)))*900+'px) rotate('+[-2.5,0,2.5][k]+'deg)';});
    p.querySelectorAll('.puce').forEach((m)=>{const x=b((u-m.dataset.au)/.4);m.style.transform='scale('+(x?dos(x):0)+')';});
    const f=p.querySelector('.fin');if(f)f.style.transform='scale('+(.6+.4*dos(b((u-.1)/.6)))+')';
    for(const m of p.querySelectorAll('[data-film]')){const im=m.tagName==='IMG'?m:m.querySelector('img'),n=1+(Number(m.dataset.de)+Math.max(0,Math.floor((u-(m.tagName==='IMG'?(D[i+1]-D[i])/2:0))*20)))%m.dataset.n;im.src=await charge(m.dataset.film+'f-'+String(n).padStart(5,'0')+'.jpg');await im.decode();}
  }
  window.__renardeau.rendre(t);
};
</script>`;
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(html); }
  if (p === '/assets/3d/renardeau.glb') return r.end(Buffer.concat(['riko', 'gestes'].map((x) => fs.readFileSync(path.join(R, `assets/3d/profs/${x}.bin`))))); // Riko et les gestes communs
  const f = path.join(R, p);
  if (!f.startsWith(R) || !fs.existsSync(f)) { console.error('absent', p); r.writeHead(404); return r.end(); }
  r.writeHead(200); fs.createReadStream(f).pipe(r);
});
srv.listen(0, '127.0.0.1', async () => {
  const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ouvrir = async () => {
    const p = await nav.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on('pageerror', (e) => console.error(String(e))); p.on('console', (m) => m.type() === 'error' && console.error(m.text()));
    await p.goto(`http://127.0.0.1:${srv.address().port}/`);
    await p.waitForFunction(() => window.__renardeau && [...document.images].every((i) => i.complete), null, { timeout: Number(process.env.ATTENTE || 180000) });
    return p;
  };
  const prendre = async (p, t, f) => { await p.evaluate((x) => window.image(x), t); await p.screenshot({ path: f, type: 'jpeg', quality: 93 }); };
  const dos = path.join(R, 'build/promo/images');
  if (essai.length) { const p = await ouvrir(); for (const t of essai) await prendre(p, t, path.join(R, `build/promo/essai-${t}.jpg`)); process.exit(0); }
  let suivant = 0;
  await Promise.all(Array.from({ length: PAGES }, async () => { const p = await ouvrir(); for (let i; (i = suivant++) < N;) { const f = path.join(dos, `${String(i).padStart(5, '0')}.jpg`); if (!fs.existsSync(f)) { await prendre(p, i / IPS, f + '.tmp'); fs.renameSync(f + '.tmp', f); } if (i % 100 === 0) console.log(i, '/', N); } }));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(IPS), '-i', path.join(dos, '%05d.jpg'), '-i', path.join(R, 'build/promo/bande-son.wav'), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(R, 'build/promo/ecole-de-riko.mp4')]);
  console.log('build/promo/ecole-de-riko.mp4'); process.exit(0);
});
