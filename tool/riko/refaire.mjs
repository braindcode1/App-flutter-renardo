// Change le personnage d'une vidéo de cours : node tool/riko/refaire.mjs <num> <prof> [fichier.mp4]
//
// La carte, les images, les textes, la voix et la musique ne changent pas : seule la bande de droite, où se tient le personnage,
// est redessinée avec le prof (assets/3d/profs/<prof>.bin), aux mêmes instants (gestes et lèvres recalculés depuis le storyboard).
// Sortie : build/riko/lecon-<num>.mp4 et build/riko/lecon-<num>.jpg (planche de relecture : avant en haut, après en bas).
import { execFileSync, spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const R = new URL('../../', import.meta.url).pathname, require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require(join(R, 'jeux-src/node_modules/playwright')); } })();
const [num, prof, fourni] = process.argv.slice(2);
if (!/^\d+$/.test(num || '') || !/^[a-z]+$/.test(prof || '') || !existsSync(join(R, `assets/3d/profs/${prof}.bin`))) { console.error('node tool/riko/refaire.mjs <num> <prof>'); process.exit(2); }
const S = join(R, 'build/riko'), B = join(R, 'build/lecon-video', num); mkdirSync(S, { recursive: true });
const run = (c, a, o = {}) => execFileSync(c, a, { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28, ...o }).toString();

let avant = fourni;
if (!avant) {
  avant = join(S, `avant-${num}.mp4`);
  const d = JSON.parse(readFileSync(join(R, 'tool/riko/videos-avant.json'))), v = d.videos[num];
  if (!existsSync(avant)) run('curl', ['-sSf', '--retry', '4', '-o', avant, d.site + v.chemin]);
}
if (!existsSync(join(B, 'timeline.json'))) run('node', [join(R, 'jeux-src/outils/lecon-video-preparer.mjs'), num]);
const T = JSON.parse(readFileSync(join(B, 'timeline.json')));
const info = JSON.parse(run('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate,nb_frames', '-of', 'json', avant])).streams[0];
const ips = info.r_frame_rate.split('/').reduce((a, b) => a / b), n = Number(info.nb_frames), duree = n / ips;
if (Math.abs(duree - T.total) > 3) { console.error(`lecon ${num} : la vidéo dure ${duree.toFixed(2)} s et le storyboard ${T.total} s : à revoir`); process.exit(3); }

// Chaque scène est recalée sur la voix de la vidéo : d'une version de ffmpeg à l'autre, les durées des MP3 changent un peu.
const SR = 4000, son = (f) => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const piste = son(avant); let glisse = 0;
for (const s of T.scenes) {
  const v = son(join(R, 'tool/lecon-video', num, 'voix', `${s.clip}.mp3`)).subarray(0, SR * (s.calage || 5)), centre = s.debut + glisse;
  let mieux = -1, ou = centre, ev = 0; for (const x of v) ev += x * x;
  for (let d = Math.round((centre - 0.7) * SR); d <= (centre + 0.7) * SR; d++) {
    if (d < 0 || d + v.length > piste.length) continue;
    let c = 0, e = 1e-9; for (let i = 0; i < v.length; i++) { const y = piste[d + i]; c += v[i] * y; e += y * y; }
    c /= Math.sqrt(ev * e); if (c > mieux) { mieux = c; ou = d / SR; }
  }
  if (mieux < 0.5) { console.error(`lecon ${num} : la voix de ${s.clip} n'est pas celle de la vidéo (${mieux.toFixed(2)}), à revoir`); process.exit(3); }
  glisse = ou - s.debut; s.debut = Math.round(ou * 1000) / 1000;
}
if (process.env.SANS_OBJETS) for (const s of T.scenes) delete s.objet; // la vidéo d'origine n'a pas d'objet 3D (leçon 34)
T.total = Math.round(duree * 1000) / 1000;
console.log(`lecon ${num} : décalage final ${glisse.toFixed(3)} s`);

if (process.env.SONDE) process.exit(0); // vérifier seulement le calage
const js = run(join(R, 'jeux-src/node_modules/.bin/esbuild'), ['scene-lecon-hf.js', '--bundle', '--minify', '--format=iife', '--target=es2020'], { cwd: join(R, 'jeux-src') });
const page0 = `<!doctype html><meta charset=utf-8><canvas id=scene3d width=520 height=720></canvas><script>window.LECON=${JSON.stringify(T).replaceAll('<', '\\u003c')}</script><script src=/scene.js></script><script src=/bande.js></script>`;
const serveur = createServer((q, r) => {
  const u = q.url;
  if (u === '/') return r.setHeader('content-type', 'text/html'), r.end(page0);
  if (u === '/scene.js') return r.end(js);
  if (u === '/bande.js') return r.end(readFileSync(join(R, 'jeux-src/scene-prof.js')));
  if (u === '/assets/3d/renardeau.glb') return r.end(Buffer.concat([prof, 'gestes'].map((f) => readFileSync(join(R, `assets/3d/profs/${f}.bin`)))));
  if (u === '/assets/3d/bouche.json') return createReadStream(join(R, 'assets/3d/bouche.json')).pipe(r);
  const objet = u.match(/^\/assets\/objets\/([\w-]+)\.glb$/)?.[1];
  for (const f of objet ? [join(B, 'objets', `${objet}.glb`), join(R, 'tool/riko/objets', `${objet}.glb`)] : []) if (existsSync(f)) return createReadStream(f).pipe(r);
  r.statusCode = 404; r.end();
});
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await nav.newPage();
page.on('pageerror', (e) => console.error(String(e)));
await page.goto(`http://127.0.0.1:${serveur.address().port}/`);
await page.waitForFunction(() => window.__renardeau || window.__hfTimelinesBuilding === false, null, { timeout: 120000 });
const manque = T.scenes.map((s) => s.objet).filter(Boolean).filter((o, i, t) => t.indexOf(o) === i);
const presents = await page.evaluate(() => window.__renardeau.objets);
if (manque.some((o) => !presents.includes(o))) { console.error(`lecon ${num} : objet 3D absent (${manque.filter((o) => !presents.includes(o))}), à revoir`); await nav.close(); process.exit(4); }
const [l, h] = await page.evaluate((h) => window.preparerBande(h), info.height);
const apres = join(S, `lecon-${num}.mp4`), x = info.width - l, f = Math.round(info.width / 80);
// raccord fondu sur quelques pixels, là où il n'y a que le fond
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-i', avant, '-f', 'image2pipe', '-framerate', String(ips), '-c:v', 'mjpeg', '-i', '-',
  '-filter_complex', `[1:v]format=yuva444p,geq=lum='p(X,Y)':cb='p(X,Y)':cr='p(X,Y)':a='min(255,X*255/${f})'[b];[0:v][b]overlay=${x}:0:eof_action=repeat,format=yuv420p[v]`,
  '-map', '[v]', '-map', '0:a', '-c:a', 'copy', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '27', '-r', String(ips), '-movflags', '+faststart', apres], { stdio: ['pipe', 'inherit', 'inherit'] });
const fini = new Promise((ok, ko) => ff.on('exit', (c) => (c ? ko(new Error('ffmpeg ' + c)) : ok())));
const t0 = Date.now(), LOT = 12;
for (let i = 0; i < n; i += LOT) {
  const lot = await page.evaluate(([a, b, ips]) => { const r = []; for (let j = a; j < b; j++) r.push(window.bande(j / ips)); return r; }, [i, Math.min(n, i + LOT), ips]);
  for (const j of lot) if (!ff.stdin.write(Buffer.from(j, 'base64'))) await new Promise((ok) => ff.stdin.once('drain', ok));
}
ff.stdin.end(); await fini; await nav.close(); serveur.close();
const pl = (v) => `fps=5/${duree},scale=384:-2,tile=5x1`;
run('ffmpeg', ['-v', 'error', '-y', '-i', avant, '-i', apres, '-filter_complex', `[0]${pl()}[a];[1]${pl()}[b];[a][b]vstack`, '-frames:v', '1', join(S, `lecon-${num}.jpg`)]);
console.log(`lecon ${num} ${prof} ok : ${n} images, ${Math.round((Date.now() - t0) / 1000)} s`);
