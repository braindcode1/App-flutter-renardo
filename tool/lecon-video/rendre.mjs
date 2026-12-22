// Rend la vidéo d'une leçon : node tool/lecon-video/rendre.mjs 34 [--images 3,12.5,40] [--de 10 --a 20] [--ips 30]
// 1. node jeux-src/outils/lecon-video-preparer.mjs 34   (timeline et bande-son)
// 2. ce script : construit jeux-src/scene-lecon.js, ouvre tool/lecon-video/page.html dans Chromium sans écran, appelle
//    window.rendre(t) pour chaque image et envoie les images à ffmpeg avec la bande-son → build/lecon-video/34/lecon-34.mp4.
// Avec --images : seulement des captures PNG aux instants donnés (relecture), dans build/lecon-video/34/images-controle/.
// Rien ne sort de la machine : toutes les adresses de la page sont servies depuis le dépôt.
import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const num = args.find((a) => /^\d+$/.test(a)) || '34';
const option = (nom, defaut) => { const i = args.indexOf(`--${nom}`); return i >= 0 ? args[i + 1] : defaut; };
const racine = new URL('../../', import.meta.url).pathname;
const build = join(racine, 'build/lecon-video', num);
const ips = Number(option('ips', 30));

execFileSync(join(racine, 'jeux-src/node_modules/.bin/esbuild'), [join(racine, 'jeux-src/scene-lecon.js'), '--bundle', '--format=iife', '--target=es2020',
  `--outfile=${join(racine, 'build/lecon-video/scene-lecon.bundle.js')}`, '--log-level=warning'], { stdio: 'inherit' });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.ttf': 'font/ttf',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
function fichier(chemin) {
  if (chemin === '/') return join(racine, 'tool/lecon-video/page.html');
  if (chemin === '/scene-lecon.bundle.js') return join(racine, 'build/lecon-video/scene-lecon.bundle.js');
  if (chemin === '/timeline.json') return join(build, 'timeline.json');
  if (chemin.startsWith('/3d/')) return join(racine, 'assets', chemin);
  if (chemin.startsWith('/fonts/')) return join(racine, 'assets', chemin);
  if (chemin.startsWith('/assets/')) return join(racine, chemin);
  if (chemin.startsWith('/objets/')) return join(build, chemin);
  const banque = chemin.match(/^\/banque\/([a-z0-9-]+)$/);
  if (banque) {
    for (const ext of ['.webp', '.png', '.jpg']) if (existsSync(join(build, 'images', banque[1] + ext))) return join(build, 'images', banque[1] + ext);
    console.warn(`image absente de la banque : ${banque[1]} (image de la leçon à la place)`);
    return join(racine, 'assets/images/ia/cours-34.webp');
  }
  return null;
}

const navigateur = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await navigateur.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('console', (m) => { if (['warning', 'error'].includes(m.type())) console.log('page :', m.text()); });
page.on('pageerror', (e) => console.log('erreur de page :', e.message));
await page.route('**/*', async (route) => {
  const url = new URL(route.request().url());
  const f = url.hostname === 'lecon.local' ? fichier(decodeURIComponent(url.pathname)) : null;
  if (!f || !existsSync(f)) return route.fulfill({ status: 404, body: '' });
  return route.fulfill({ status: 200, body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' });
});
await page.goto('http://lecon.local/');
const infos = await page.evaluate(() => window.pret);
console.log(`leçon ${num} : ${infos.total} s, objets 3D : ${infos.objets.join(', ') || 'aucun'}`);

// rendu séquentiel depuis 0 (Renardeau et ses gestes avancent image par image)
async function jusqua(t, pas = 1 / ips) {
  let courant = await page.evaluate(() => window.__t || 0);
  while (courant + pas < t) { courant += pas; await page.evaluate((x) => { window.__t = x; window.rendre(x); }, courant); }
  await page.evaluate((x) => { window.__t = x; window.rendre(x); }, t);
}

const images = option('images');
if (images) {
  const dossier = join(build, 'images-controle');
  mkdirSync(dossier, { recursive: true });
  for (const t of images.split(',').map(Number).sort((a, b) => a - b)) {
    await jusqua(t);
    await page.screenshot({ path: join(dossier, `t-${String(t.toFixed(1)).padStart(5, '0')}.png`) });
  }
  console.log(`captures → ${dossier}`);
} else {
  const de = Number(option('de', 0)), a = Number(option('a', infos.total));
  const sortie = join(build, `lecon-${num}${de || a < infos.total ? `-${de}-${a}` : ''}.mp4`);
  const ffmpeg = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(ips), '-c:v', 'mjpeg', '-i', '-',
    '-ss', String(de), '-t', String(a - de), '-i', join(build, 'bande-son.wav'),
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest',
    '-movflags', '+faststart', sortie], { stdio: ['pipe', 'inherit', 'inherit'] });
  await jusqua(de);
  const n = Math.round((a - de) * ips);
  const debut = Date.now();
  for (let i = 0; i < n; i++) {
    const t = de + i / ips;
    await page.evaluate((x) => { window.__t = x; window.rendre(x); }, t);
    const img = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ffmpeg.stdin.write(img)) await new Promise((ok) => ffmpeg.stdin.once('drain', ok));
    if (i % (ips * 5) === 0) console.log(`${t.toFixed(1)} s / ${a} s  (${((Date.now() - debut) / 1000).toFixed(0)} s écoulées)`);
  }
  ffmpeg.stdin.end();
  await new Promise((ok) => ffmpeg.on('close', ok));
  console.log(`vidéo → ${sortie}`);
}
await navigateur.close();
