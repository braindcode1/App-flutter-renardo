// Photographie les décors de l'aventure et compte triangles et dessins : node photos-decor.cjs <monde,…> → build/photos-decor/
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright');
const { donnees } = require('../scene-aventure-donnees.cjs');
const mondes = ['arbre', 'terre', 'feu', 'eau', 'vent', 'air', 'harmonie'].filter((m) => (process.argv[2] || '').split(',').includes(m)), dossier = path.join(__dirname, '..', '..', 'build', 'photos-decor'), A = path.join(__dirname, '..', '..', 'assets');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
// seuls les fichiers de assets/, listés au départ, sont servis (et seulement à cette machine)
const FICHIERS = new Map(fs.readdirSync(A, { recursive: true }).map((f) => [f.split(path.sep).join('/'), path.join(A, f)]));
const demande = (p) => (p === '/' ? 'jeux/aventure.html' : p.startsWith('/polices/') ? 'fonts/Baloo2-800.ttf' : p.startsWith('/3d/') || p.startsWith('/renardeau/') || p.startsWith('/voix/') ? p.slice(1) : p.startsWith('/musique/') ? `musique/aventure${p.slice(8)}` : `jeux${p}`);
const srv = http.createServer((q, r) => { const f = FICHIERS.get(demande(decodeURI(q.url.split('?')[0]))); if (!f) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const SAC = { pieces: 0, depense: 0, karts: [], kart: 'renardeau', artefacts: [], coupes: [], vu: true, tuto: true, famille: [], moteurs: {}, baskets: 0, ressorts: 0, contes: ['arbre', 'terre', 'feu', 'eau', 'vent', 'air', 'ile', 'harmonie', 'famille'] };
void (async () => {
  fs.mkdirSync(dossier, { recursive: true }); await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await nav.newPage({ viewport: { width: 412, height: 732 } });
  page.on('pageerror', (e) => console.log('ERREUR', String(e).slice(0, 400))); page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning' && !/GPU stall|GL Driver/.test(m.text())) console.log(m.type(), m.text().slice(0, 400)); });
  await page.clock.install({ time: new Date('2026-12-23T10:00:00') }); await page.addInitScript(() => { window.__film = []; }); await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  const a = (f, x) => page.evaluate(f, x), avancer = async (ms, g) => { await page.clock.runFor(ms); return a(([d, k]) => window.aventure?.pas?.(d / 1000, k), [ms, g]); };
  const attendre = async (c, x) => { for (let i = 0; i < 1200; i++) { if (await a(c, x)) return; await avancer(50); await new Promise((ok) => setTimeout(ok, 15)); } throw new Error('attente trop longue'); };
  await attendre(() => !!window.aventure && (window.__messages || []).some((m) => m.includes('"pret"')));
  let premier = true;
  for (const m of mondes) {
    if (premier) { a((d) => { window.aventure.maj(d); }, donnees({ monde: m, sac: SAC, cristaux: ['terre', 'feu', 'eau', 'vent', 'air'] })); premier = false; } else a((x) => { window.aventure.aller(x); }, m);
    await attendre((x) => { const e = window.aventure.etat(); return e.monde === x && !e.transition; }, m); for (let i = 0; i < 30; i++) await avancer(50);
    const vues = m === 'air' ? [[0, 40, Math.PI], [52.5, 0, -2.2], [0, 52.5, 2.6]] : m === 'feu' ? [[0, 20, Math.PI], [30, -26, 3.6], [-36, -18, 2.8]] : [[0, 22, Math.PI], [18, 8, 0.8]]; let n = 0;
    for (const [x, z, c] of vues) { await a((p) => window.aventure.placer(...p), [x, z, c]); for (let i = 0; i < 12; i++) await avancer(33); const im = await avancer(33, true), e = await a(() => { const e = window.aventure.etat(); return [e.dessins, e.triangles]; }); fs.writeFileSync(path.join(dossier, `${m}-${++n}.jpg`), Buffer.from(im.split(',')[1], 'base64')); console.log(m, n, 'dessins', e[0], 'triangles', e[1]); }
  }
  await nav.close(); process.exit();
})().catch((e) => { console.log('ECHEC', String(e).slice(0, 400)); process.exit(1); });
