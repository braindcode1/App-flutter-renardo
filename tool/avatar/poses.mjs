// Les vignettes des mots de l'avatar : chaque élève prend la pose du geste. node tool/avatar/poses.mjs <dossier des élèves habillés .glb> <sortie> [--planche]
// Les élèves : ELEVES=<dossier> flutter test test/habiller_test.dart. Avec --planche : quatre instants de chaque geste, pour le relire.
// Sortie : <sortie>/<geste>.png (320 × 320, fond transparent), puis tool/avatar/poses.py → assets/jeux/images/geste-<geste>.webp.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
const ici = path.dirname(new URL(import.meta.url).pathname), J = path.join(ici, '../../jeux-src'), { chromium } = createRequire(J + '/x.js')('playwright');
const [dossier, sortie] = process.argv.slice(2), planche = process.argv.includes('--planche'), src = path.join(J, 'poses-tmp.js'), out = path.join(J, 'poses-tmp.out.js');
// l'instant où le geste se reconnaît le mieux (part de sa durée) ; sinon, le milieu
const INSTANT = { CoucouCache: 0.55, Gateau: 0.56, Manger: 0.5, JaiCompris: 0.23, Sauter: 0.42, TirBasket: 0.42, Depart: 0.45, Grenouille: 0.62, Magicien: 0.68, Batterie: 0.4, Nager: 0.5, Karate: 0.55, Elephant: 0.46, CacheYeux: 0.3, Respirer: 0.45, TirAuBut: 0.42, CoupDeRaquette: 0.38, Courir: 0.38, Danser: 0.42, Tourner: 0.3, Bailler: 0.5, Reverence: 0.5, Merci: 0.35, Poule: 0.5, Lapin: 0.5 };
fs.writeFileSync(src, `import * as THREE from 'three'; import { charger, REPOS } from './commun.js'; import { GESTES, creerGestes } from './gestes.js'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(320, 320); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; document.body.append(r.domElement);
const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture, faits = {};
async function eleve(id) { if (faits[id]) return faits[id]; const gltf = await charger('/' + id + '.glb'), s = new THREE.Scene(); s.environment = env; s.environmentIntensity = 0.55; s.add(new THREE.HemisphereLight('#fff', '#ffe2c4', 1.1)); const d = new THREE.DirectionalLight('#fff4e0', 2); d.position.set(1.5, 3, 4); s.add(d, gltf.scene);
  gltf.scene.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(gltf.scene); return (faits[id] = { s, racine: gltf.scene, g: creerGestes(gltf.scene, gltf.animations.find((a) => a.name === REPOS)), h: b.max.y - b.min.y, y0: b.min.y, visages: (() => { const l = []; gltf.scene.traverse((o) => { if (o.morphTargetDictionary) l.push(o); }); return l; })() }); }
window.duree = (g) => GESTES[g].duree;
window.poser = async (id, geste, part) => { const e = await eleve(id), clip = e.g.clip(geste), m = new THREE.AnimationMixer(e.racine), t = part * clip.duration; m.clipAction(clip).play(); m.setTime(t); const v = GESTES[geste].visage, f = typeof v === 'function' ? v(t) : v || {};
  for (const o of e.visages) for (const [n, i] of Object.entries(o.morphTargetDictionary)) o.morphTargetInfluences[i] = f[n] || 0;
  const h = e.h * 1.27, c = new THREE.PerspectiveCamera(20, 1, 0.1, 5000), z = h / 2 / Math.tan((10 * Math.PI) / 180), y = e.y0 + h * 0.47; c.position.set(z * 0.2, y + h * 0.04, z * 0.98); c.lookAt(0, y, 0); r.render(e.s, c); const u = r.domElement.toDataURL('image/png'); m.stopAllAction(); m.uncacheRoot(e.racine); return u; };
window.gestes = Object.keys(GESTES); window.pret = true;`);
execFileSync('npx', ['esbuild', src, '--bundle', '--outfile=' + out, '--log-level=error'], { cwd: J });
const srv = http.createServer((q, s) => { if (q.url.endsWith('.glb')) s.end(fs.readFileSync(path.join(dossier, path.basename(q.url)))); else if (q.url === '/x.js') s.end(fs.readFileSync(out)); else { s.setHeader('content-type', 'text/html'); s.end('<body><script src="/x.js"></script>'); } }).listen(0);
const mots = fs.readFileSync(path.join(ici, '../../lib/data/avatar.dart'), 'utf8'), voulus = [...new Set([...mots.matchAll(/Mot\('[^']+', (?:'[^']*'|"[^"]*"), '(\w+)'/g)].map((m) => m[1]))], seuls = process.env.GESTES?.split(',');
const ELEVES = ['lina', 'noe', 'awa', 'kenji', 'zoe', 'malik', 'mei', 'lucas'], faire = seuls || voulus; fs.mkdirSync(sortie, { recursive: true });
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
await Promise.all([0, 1].map(async (k) => { const p = await nav.newPage(); p.on('pageerror', (e) => console.log(e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.pret);
  // un même élève d'affilée : son modèle n'est lu qu'une fois
  for (const [i, g] of [...faire.entries()].sort((a, b) => a[0] % 8 - b[0] % 8).filter(([i]) => i % 2 === k)) for (const [n, part] of (planche ? [0.2, 0.4, 0.6, 0.8] : [INSTANT[g] ?? 0.45]).entries()) { const u = await p.evaluate(([a, b, c]) => window.poser(a, b, c), [ELEVES[i % 8], g, part]); fs.writeFileSync(path.join(sortie, planche ? `${g}-${n}.png` : `${g}.png`), Buffer.from(u.split(',')[1], 'base64')); } }));
await nav.close(); srv.close(); fs.rmSync(src); fs.rmSync(out); console.log(faire.length, 'gestes');
