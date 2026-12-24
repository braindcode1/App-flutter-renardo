// Vidéos des cartes à collectionner, avec Riko et les nouvelles cartes : node tool/riko/video-cartes.mjs <1|2|3> <ancienne.mp4> <sortie.mp4>
//
//   1 = Mes cartes, 2 = La règle du jeu, 3 = La carte du monde.
//
// La voix et la musique sont celles de l'ancienne vidéo (pour la 1, le son déjà coupé : voir cartes-video/couper-son.py).
// Toute l'image est redessinée, comme dans les vidéos de cours (style de tool/lecon-video/hf/style.css, animations GSAP) :
// à gauche les cartes de l'application, à droite Riko en 3D qui parle et fait ses gestes.
//
// Avant : flutter test --update-goldens tool/site_test.dart   (écrit build/cartes-video/*.jpg et build/site/*.png)
//         pdftoppm -r 110 -jpeg build/site/cartes.pdf build/cartes-video/feuille   (les deux feuilles à imprimer)
// Le déroulé (chapitres, mots datés, cartes, gestes) est dans tool/riko/cartes-video/<num>.json.
// PART=1/2 ne filme que la première moitié ; ESSAI=2,10.5 écrit seulement ces instants en images (relecture rapide).
// MODULES=<dossier> : un node_modules avec esbuild, three et talkinghead, si jeux-src/node_modules n'est pas installé ici.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const R = new URL('../../', import.meta.url).pathname, require = createRequire(import.meta.url);
const [num, son, sortie] = process.argv.slice(2);
const V = JSON.parse(readFileSync(join(R, `tool/riko/cartes-video/${num}.json`), 'utf8')), S = V.scenes, IPS = 24, T = V.images / IPS;
const MODULES = process.env.MODULES || join(R, 'jeux-src/node_modules');
const { chromium } = (() => { try { return require('playwright'); } catch { return require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright'); } })();
const { LipsyncFr } = await import(join(MODULES, '@met4citizen/talkinghead/modules/lipsync-fr.mjs'));
const r3 = (x) => Math.round(x * 1000) / 1000;

// ---------- les lèvres : une forme de bouche tous les 1/20 s, d'après le mot dit (mêmes règles que lecon-video-preparer.mjs)
const SR = 16000, SIGNES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const BOUCHES = { aa: [1, 0.5], E: [0.72, 0.68], I: [0.42, 0.95], O: [0.68, 0.12], U: [0.4, 0], PP: [0, 0.45], FF: [0.12, 0.55], TH: [0.3, 0.55],
  DD: [0.32, 0.6], kk: [0.38, 0.5], SS: [0.2, 0.7], CH: [0.28, 0.15], nn: [0.32, 0.55], RR: [0.4, 0.45], sil: [0, 0.45] };
const brut = execFileSync('ffmpeg', ['-v', 'error', '-i', son, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
const onde = new Float32Array(brut.buffer.slice(brut.byteOffset, brut.byteOffset + brut.length)), fr = new LipsyncFr();
const force = []; for (let i = 0; i < onde.length; i += SR / 20) { let s = 0; for (let k = i; k < i + SR / 20; k++) s += (onde[k] || 0) ** 2; force.push(Math.sqrt(s / (SR / 20))); }
const haut = [...force].sort((a, b) => a - b)[Math.floor(force.length * 0.95)];
const visemes = (mot) => fr.preProcessText(mot.replaceAll(/[’`]/g, "'").replace(/[\s!?:;,.]+$/g, '')).split(/\s+/).flatMap((m) => (m ? fr.wordsToVisemes(m).visemes : []));
for (const s of S) {
  const formes = s.mots.map(([m, a, b]) => ({ v: visemes(m), a, b }));
  s.bouche = Array.from({ length: Math.ceil(s.duree * 20) }, (_, i) => {
    const t = i / 20, vol = Math.min(1, (force[Math.round((s.debut + t) * 20)] || 0) / haut), m = formes.find((f) => t >= f.a && t < f.b && f.v.length);
    let [o, f] = BOUCHES.sil;
    if (m) {
      const nom = m.v[Math.min(m.v.length - 1, Math.floor(((t - m.a) / (m.b - m.a)) * m.v.length))];
      [o, f] = BOUCHES[nom] ?? BOUCHES.DD;
      if ('aa E I O U'.split(' ').includes(nom)) o *= 0.55 + 0.45 * vol;
      if (vol < 0.12) o = 0; // sous ce niveau, il ne reste que la musique
    }
    return SIGNES[Math.round(o * 7) * 8 + Math.round(f * 7)];
  }).join('');
}

// ---------- la page : décor, chapitres, cartes, sous-titres
const html = [], tl = [], tw = (s) => tl.push(s), echap = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sans = (m) => m.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9']/g, '');
const finScene = (i) => (i + 1 < S.length ? S[i + 1].debut - 0.45 : T);
/** L'instant où un mot est dit : « mot » ou « mot@2 » pour la deuxième fois. */
function quand(s, au) {
  const [mot, rang = '1'] = au.split('@');
  for (const pareil of [(t) => t === sans(mot), (t) => t.startsWith(sans(mot)), (t) => t.endsWith(`'${sans(mot)}`)]) {
    const m = s.mots.filter(([x]) => pareil(sans(x)))[Number(rang) - 1]; if (m) return s.debut + m[1];
  }
  throw new Error(`mot introuvable : ${au} (${s.chapitre})`);
}
for (const s of S) for (const g of s.gestes) quand(s, g.au); // un geste sur un mot absent serait perdu sans rien dire
let graine = 7; const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
const js = JSON.stringify;
function entree(sel, de, vers, a, duree = 0.5, ease = 'back.out(1.7)') { tw(`tl.fromTo("${sel}",${js(de)},${js({ ...vers, duration: duree, ease })},${r3(a)});`); }

html.push('<div id="fond">');
for (let i = 0; i < 9; i++) {
  const d = Math.round(120 + hasard() * 260), x = Math.round(hasard() * 1280), y = Math.round(hasard() * 720), p = Math.PI / (0.2 + hasard() * 0.5);
  html.push(`<i id="tache${i}" style="width:${d}px;height:${d}px;left:${x}px;top:${y}px;background:${['#FFD9A0', '#FFC6B4', '#BFE3D0', '#C9D9F7'][i % 4]}"></i>`);
  tw(`tl.fromTo("#tache${i}",{x:-60,y:-40},{x:60,y:40,duration:${r3(p)},ease:"sine.inOut",repeat:${Math.ceil(T / p)},yoyo:true},0);`);
}
html.push('</div><div id="sol"></div><canvas id="scene3d" width="520" height="720" style="display:none"></canvas><canvas id="riko" width="520" height="720"></canvas>');
S.forEach((s, i) => {
  html.push(`<div class="chapitre" id="chap${i}">${echap(s.chapitre)}</div>`);
  entree(`#chap${i}`, { opacity: 0, x: -40 }, { opacity: 1, x: 0 }, i ? s.debut - 0.45 : 0.3, 0.55);
  if (i + 1 < S.length) tw(`tl.to("#chap${i}",{opacity:0,x:-40,duration:0.3,ease:"power2.inOut"},${r3(finScene(i) - 0.15)});`);
});
const nuit = V.fond === 'nuit' ? Array.from({ length: 90 }, () => { const r = 1 + hasard() * 1.6; return `<i class="astre" style="left:${(hasard() * 100).toFixed(1)}%;top:${(hasard() * 100).toFixed(1)}%;width:${r.toFixed(1)}px;height:${r.toFixed(1)}px"></i>`; }).join('') : '';
html.push('<div id="carte">');
let uid = 0;
S.forEach((s, i) => {
  const debut = i ? s.debut - 0.45 : 0, fin = finScene(i), sens = i % 2 ? 1 : -1;
  html.push(`<section class="couche" id="couche${i}"><div class="photo${nuit ? ' nuit' : ''}" id="photo${i}"${nuit ? '' : ` style="background-image:url('/fond.jpg')"`}>${nuit}</div>`);
  tw(`tl.set("#couche${i}",{visibility:"visible"},${r3(debut)});`);
  if (i + 1 < S.length) tw(`tl.set("#couche${i}",{visibility:"hidden"},${r3(fin)});`);
  tw(`tl.fromTo("#photo${i}",{scale:1.05,xPercent:${-1.2 * sens}},{scale:1.13,xPercent:${1.2 * sens},duration:${r3(fin - debut)},ease:"none"},${r3(debut)});`);
  for (const e of s.elements) {
    const n = `el${++uid}`, a = e.au ? quand(s, e.au) - 0.12 : i ? s.debut - 0.5 : 0;
    if (e.type === 'badge') {
      html.push(`<div class="badge simple" id="${n}" style="left:${e.x * 100}%;top:${e.y * 100}%;--c:${e.couleur}"><span>${echap(e.texte)}</span></div>`);
      entree(`#${n}`, { opacity: 0, y: 30, scale: 0.6 }, { opacity: 1, y: 0, scale: 1 }, a);
    } else if (e.type === 'confettis') {
      html.push(`<div class="confettis" id="${n}">`);
      for (let j = 0; j < 70; j++) {
        const x = 50 + (hasard() - 0.5) * 30, vx = Math.round((hasard() - 0.5) * 310), h = Math.round((25 + hasard() * 35) * 4.74), r = Math.round(hasard() * 360), vr = Math.round((hasard() - 0.5) * 1800);
        html.push(`<i id="${n}c${j}" style="left:${x.toFixed(1)}%;top:75%;background:${['#E8731A', '#FFD23F', '#2F9E6E', '#2B6CD4', '#7A4FC9', '#E8486B'][j % 6]}"></i>`);
        tw(`tl.fromTo("#${n}c${j}",{opacity:1,x:0,rotation:${r}},{x:${vx},rotation:${r + vr},duration:3.6,ease:"none",immediateRender:false},${r3(a)});`);
        tw(`tl.fromTo("#${n}c${j}",{y:0},{y:${-h},duration:0.7,ease:"power2.out",immediateRender:false},${r3(a)});`);
        tw(`tl.to("#${n}c${j}",{y:175,opacity:0,duration:2.9,ease:"power2.in"},${r3(a + 0.7)});`);
      }
      html.push('</div>');
    } else { // carte (avec son dos), téléphone, feuille à imprimer
      const h = { carte: e.forme === 'large' ? e.l * 953 / 1348 : e.l * 1056 / 756, telephone: 408, feuille: e.l * Math.SQRT2 }[e.type];
      const face = (img, c) => `<img class="${c}" src="/i/${img}">`;
      html.push(`<div class="objet ${e.type} ${e.forme || ''}" id="${n}" style="width:${e.l}px;height:${Math.round(h)}px;left:${Math.round(e.cx * 686 - e.l / 2)}px;top:${Math.round(e.cy * 474 - h / 2)}px;--l:${e.l}px">`
        + `<div class="flotte" id="${n}f"><div class="tourne" id="${n}t">${face(e.image, 'devant')}${e.verso ? face(e.verso, 'derriere') : ''}</div></div></div>`);
      const r = e.r || 0;
      if (e.type === 'carte' && (e.au || i)) entree(`#${n}`, { opacity: 0, y: 230, scale: 0.72, rotation: r + 12 }, { opacity: 1, y: 0, scale: 1, rotation: r }, a, 0.8, 'back.out(1.4)');
      else tw(`tl.set("#${n}",{rotation:${r}},0);`);
      if (e.type === 'telephone') tw(`tl.fromTo("#${n}f",{y:16,scale:0.97},{y:-6,scale:1.03,duration:${r3(fin - debut)},ease:"none"},${r3(debut)});`);
      else tw(`tl.fromTo("#${n}f",{scale:1,rotation:-0.5},{scale:1.03,rotation:0.5,duration:${r3(fin - a)},ease:"none"},${r3(a)});`);
      if (e.verso) { // la carte se retourne, en s'approchant un peu
        const q = quand(s, e.tourne) - 0.1;
        tw(`tl.set("#${n}t",{transformPerspective:1300,rotationY:0},0);`);
        tw(`tl.to("#${n}t",{rotationY:180,duration:0.8,ease:"power2.inOut"},${r3(q)});`);
        tw(`tl.to("#${n}t",{scale:1.07,duration:0.4,ease:"sine.out",yoyo:true,repeat:1},${r3(q)});`);
      }
    }
  }
  html.push('</section>');
});
html.push('<div id="volet"><div class="bande b1"></div><div class="bande b2"></div><div class="bande b3"></div></div></div>');
tw('tl.set("#volet .bande",{x:-1400,xPercent:0,skewX:-14},0);');
S.forEach((s, i) => { if (i) tw(`tl.fromTo("#volet .bande",{x:-1400,skewX:-14},{x:1400,skewX:-14,duration:0.95,ease:"power3.inOut",stagger:0.11,immediateRender:false},${r3(s.debut - 1)});`); });

// sous-titres : une phrase à la fois, le mot dit s'allume (mêmes coupes que les vidéos de cours)
html.push('<div id="sous-titres">');
const phrases = [];
for (const s of S) {
  let p = [];
  s.mots.forEach(([texte, a, b], j) => {
    p.push({ texte, a: s.debut + a, b: s.debut + b });
    const dit = p.reduce((t, m) => t + m.texte.length + 1, 0), reste = s.mots.slice(j + 1).findIndex(([m]) => /[.!?]$/.test(m)) + 1;
    if (/[.!?]$/.test(texte) || (reste > 2 && ((/[,;:]$/.test(texte) && dit > 38) || dit > 82)) || j === s.mots.length - 1) { phrases.push(p); p = []; }
  });
}
phrases.forEach((mots, i) => {
  let fin = mots.at(-1).b + 0.45; if (phrases[i + 1]) fin = Math.min(fin, Math.max(mots.at(-1).b, phrases[i + 1][0].a - 0.42));
  html.push(`<div class="phrase" id="ph${i}">${mots.map((m, j) => `<span id="ph${i}m${j}">${echap(m.texte)}</span>`).join(' ')}</div>`);
  const a = Math.max(mots[0].a - 0.25, i ? phrases[i - 1].fin + 0.12 : 0); mots.fin = fin;
  tw(`tl.fromTo("#ph${i}",{autoAlpha:0,y:16},{autoAlpha:1,y:0,duration:0.3,ease:"power2.out"},${r3(a)});`);
  tw(`tl.to("#ph${i}",{autoAlpha:0,duration:0.2},${r3(fin)});`);
  mots.forEach((m, j) => {
    tw(`tl.set("#ph${i}m${j}",{color:"#E8731A"},${r3(m.a)});`);
    tw(`tl.fromTo("#ph${i}m${j}",{y:0},{y:-3,duration:${r3(Math.max(0.12, m.b - m.a) / 2)},ease:"sine.out",yoyo:true,repeat:1},${r3(m.a)});`);
    tw(`tl.set("#ph${i}m${j}",{color:"#23324A"},${r3(m.b + 0.08)});`);
  });
});
html.push('</div>');

const css = readFileSync(join(R, 'tool/lecon-video/hf/style.css'), 'utf8').replace('--matiere: #2B6CD4', `--matiere: ${V.couleur}`).replaceAll('assets/fonts/', '/polices/');
const page0 = `<!doctype html><meta charset=utf-8><style>${css}
#riko{position:absolute;right:0;top:0}
.couche::after{display:none}
.nuit{background:radial-gradient(circle at 53% 50%,#2F7AC4 0,#2B70B8 22%,rgba(27,84,152,0) 48%),linear-gradient(#0B2A60,#17508F)}
.astre{position:absolute;border-radius:50%;background:#fff;opacity:.85}
.badge.simple{padding:9px 20px 7px}
.objet{position:absolute}.objet .flotte,.objet .tourne{position:absolute;inset:0}.tourne{transform-style:preserve-3d}
.objet img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;backface-visibility:hidden}
.objet .derriere{transform:rotateY(180deg)}
.carte img{border-radius:calc(var(--l)*.072);box-shadow:0 14px 26px rgba(15,25,45,.34)}
.carte.large img{border-radius:14px}
.telephone img{border-radius:26px;border:7px solid #1B2233;box-shadow:0 16px 30px rgba(15,25,45,.4);background:#fff}
.feuille img{border-radius:3px;box-shadow:0 14px 26px rgba(15,25,45,.34)}
</style><body><div id="root">${html.join('\n')}</div>
<script>window.LECON=${js({ total: T, scenes: S.map(({ debut, duree, mots, bouche, entree, presenter, gestes }) => ({ debut, duree, mots, bouche, entree, presenter, gestes })) }).replaceAll('<', '\\u003c')}</script>
<script src=/gsap.js></script><script src=/scene.js></script>
<script>var tl=gsap.timeline({paused:true});${tl.join('\n')}
tl.to({},{duration:${T}},0);
const riko=document.getElementById('riko').getContext('2d'),scene=document.getElementById('scene3d');
window.aller=(t)=>{tl.seek(t,false);window.__renardeau.rendre(t);riko.clearRect(0,0,520,720);riko.drawImage(scene,0,0);};</script>`;

const scene = execFileSync(join(MODULES, '.bin/esbuild'), ['scene-lecon-hf.js', '--bundle', '--minify', '--format=iife', '--target=es2020'], { cwd: join(R, 'jeux-src'), env: { ...process.env, NODE_PATH: MODULES }, maxBuffer: 1 << 28 });
const TYPES = { jpg: 'image/jpeg', png: 'image/png', ttf: 'font/ttf', json: 'application/json' };
const serveur = createServer((q, r) => {
  const u = q.url, nom = u.split('/').at(-1), rendre = (f) => { r.setHeader('content-type', TYPES[f.split('.').at(-1)] || 'text/plain'); r.end(readFileSync(f)); };
  if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end(page0); }
  if (u === '/scene.js') return r.end(scene);
  if (u === '/gsap.js') return rendre(join(R, 'tool/lecon-video/hf/gsap.min.js'));
  if (u === '/fond.jpg') return rendre(join(R, 'tool/riko/cartes-video', V.fond));
  if (u === '/assets/3d/renardeau.glb') return r.end(Buffer.concat(['riko', 'gestes'].map((f) => readFileSync(join(R, `assets/3d/profs/${f}.bin`)))));
  if (u === '/assets/3d/bouche.json') return rendre(join(R, 'assets/3d/bouche.json'));
  for (const f of [join(R, 'assets/fonts', nom), join(R, 'build/cartes-video', `${nom}.jpg`), join(R, 'build/site', `${nom}.png`)]) if (/^\/(polices|i)\//.test(u) && existsSync(f)) return rendre(f);
  if (u !== '/favicon.ico') console.error('absent :', u);
  r.statusCode = 404; r.end();
});
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await nav.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.error(String(e))); page.on('console', (m) => { if (m.type() === 'error' || /GSAP/.test(m.text())) console.error(m.text()); });
await page.goto(`http://127.0.0.1:${serveur.address().port}/`);
await page.waitForFunction(() => window.__renardeau, null, { timeout: 120000 });
await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
const photo = async (t) => { await page.evaluate((x) => window.aller(x), t); return page.screenshot({ type: 'jpeg', quality: 96 }); };
if (process.env.ESSAI) {
  for (const t of process.env.ESSAI.split(',')) writeFileSync(`${sortie}-${t.padStart(5, '0')}.jpg`, await photo(Number(t)));
} else {
  const [k, n] = (process.env.PART || '1/1').split('/').map(Number), a = Math.round(V.images * (k - 1) / n), b = Math.round(V.images * k / n), t0 = Date.now();
  // chaque part est gardée presque sans perte ; le montage final (avec le son) se fait une fois toutes les parts là : voir cartes-video/monter.sh
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(IPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=960:540:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', sortie], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fini = new Promise((ok, ko) => ff.on('exit', (c) => (c ? ko(new Error('ffmpeg ' + c)) : ok())));
  for (let i = a; i < b; i++) if (!ff.stdin.write(await photo(i / IPS))) await new Promise((ok) => ff.stdin.once('drain', ok));
  ff.stdin.end(); await fini; console.log(`cartes ${num} ${k}/${n} : ${b - a} images, ${Math.round((Date.now() - t0) / 1000)} s`);
}
await nav.close(); serveur.close();
