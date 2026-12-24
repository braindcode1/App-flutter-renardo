// Écrit les gestes de l'avatar (jeux-src/gestes-avatar.js) en données, pour le fichier 3D que l'enfant emporte
// (lib/jeux/mon_avatar.dart) : node tool/avatar/gestes.mjs <un élève habillé.glb> → assets/3d/eleves/gestes-avatar.bin
// Fichier : longueur de l'en-tête (uint32), en-tête JSON { ips, gestes: [{ nom, mot, images, pistes: [[os, debut]] }] }, puis les rotations
// (quaternions, 4 × int16) image après image ; le bassin (« Hips.p ») a en plus sa position (3 × float32).
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
const ici = path.dirname(new URL(import.meta.url).pathname), J = path.join(ici, '../../jeux-src'), r = createRequire(J + '/x.js'), { chromium } = r('playwright');
const src = path.join(J, 'gestes-tmp.js'), out = path.join(J, 'gestes-tmp.out.js');
fs.writeFileSync(src, `import * as THREE from 'three'; import { charger, REPOS } from './commun.js'; import { GESTES, creerGestes } from './gestes.js';
window.pret = charger('/a.glb').then((gltf) => { const g = creerGestes(gltf.scene, gltf.animations.find((a) => a.name === REPOS)), IPS = 12;
return Object.entries(GESTES).filter(([, d]) => d.mot).map(([nom, d]) => { const c = g.clip(nom), n = Math.ceil(c.duration * IPS) + 1; return { nom, mot: d.mot, images: n, pistes: c.tracks.filter((t) => /quaternion$|position$/.test(t.name)).map((t) => { const i = t.createInterpolant ? t.createInterpolant() : t.InterpolantFactoryMethodLinear(), v = []; for (let k = 0; k < n; k++) v.push(...i.evaluate(Math.min(k / IPS, c.duration))); return [t.name, v]; }) }; }); });`);
execFileSync('npx', ['esbuild', src, '--bundle', '--outfile=' + out, '--log-level=error'], { cwd: J });
const srv = http.createServer((q, s) => { if (q.url === '/a.glb') s.end(fs.readFileSync(process.argv[2])); else if (q.url === '/x.js') s.end(fs.readFileSync(out)); else { s.setHeader('content-type', 'text/html'); s.end('<script src="/x.js"></script>'); } }).listen(0);
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage(); p.on('pageerror', (e) => console.log(e.stack)); await p.goto(`http://127.0.0.1:${srv.address().port}/`); const L = await p.evaluate(() => window.pret); await nav.close(); srv.close(); fs.rmSync(src); fs.rmSync(out);
const morceaux = []; let o = 0; const poser = (b) => { const d = o; morceaux.push(b); o += b.length; if (o % 4) { morceaux.push(Buffer.alloc(4 - o % 4)); o += 4 - o % 4; } return d; };
const gestes = L.map((g) => ({ nom: g.nom, mot: g.mot, images: g.images, pistes: g.pistes.filter(([, v]) => v.length).map(([n, v]) => { const [os, quoi] = n.split('.'); return quoi === 'quaternion' ? [os, poser(Buffer.from(Int16Array.from(v, (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)).buffer))] : [os + '.p', poser(Buffer.from(Float32Array.from(v).buffer))]; }) }));
let j = Buffer.from(JSON.stringify({ ips: 12, gestes })); while (j.length % 4) j = Buffer.concat([j, Buffer.from(' ')]);
const t = Buffer.alloc(4); t.writeUInt32LE(j.length); fs.writeFileSync(path.join(ici, '../../assets/3d/eleves/gestes-avatar.bin'), Buffer.concat([t, j, ...morceaux])); console.log(gestes.length, 'gestes', gestes[0].pistes.length, 'pistes', ((4 + j.length + o) / 1024).toFixed(0), 'Ko');
