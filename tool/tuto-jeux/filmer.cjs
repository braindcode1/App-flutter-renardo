// Filme le vrai jeu pour sa vidéo tutoriel : node tool/tuto-jeux/filmer.cjs <id> [secondes]
// Les gestes sont ceux de la partie de contrôle (jeux-src/jeux/<id>.test.js, ou tool/tuto-jeux/parties/<id>.js). Le temps du jeu
// est virtuel (une image = 1/20 s) : la vidéo est fluide même sur une machine lente. Une main montre où toucher.
// Les jeux de la récré (recre-foot, recre-basket…) : ELEVES=<dossier> contient les élèves habillés par l'application, <id>.glb
// (ELEVES=<dossier> flutter test test/habiller_test.dart) ; la partie est dans parties/recre.js.
// Sortie : build/tuto-jeux/<id>/f-00001.jpg… et film.json (sons à mixer, avec leur instant).
const path = require('node:path'), fs = require('node:fs'), os = require('node:os'), http = require('node:http');
const R = path.join(__dirname, '..', '..');
const { chromium } = require('playwright');
const esbuild = require(path.join(R, 'jeux-src', 'node_modules', 'esbuild'));
// seulement un jeu du catalogue : ce nom sert de dossier, effacé puis recréé
const catalogue = [...fs.readFileSync(path.join(R, 'lib/jeux/catalogue.dart'), 'utf8').matchAll(/^ {2}Jeu\(id: '([a-z0-9-]+)'/gm)].map((m) => m[1]);
// les jeux de la récré : l'avatar et son copain
const RECRE = { foot: ['ibrahim', 'Ibrahim', 'chloe', 'Chloé'], basket: ['priya', 'Priya', 'arjun', 'Arjun'], pingpong: ['mei', 'Mei', 'ibrahim', 'Ibrahim'], tennis: ['chloe', 'Chloé', 'arjun', 'Arjun'], billes: ['yuki', 'Yuki', 'priya', 'Priya'] };
const id = [...catalogue, ...Object.keys(RECRE).map((x) => `recre-${x}`)].find((x) => x === process.argv[2]), recre = id?.startsWith('recre-') ? id.slice(6) : null;
if (!id) { console.error('Jeu inconnu du catalogue :', process.argv[2]); process.exit(2); }
const DUREE = Number(process.argv[3] || 18), IPS = 20, PAS = 1000 / IPS, AVANT = 5;
const sortie = path.join(R, 'build', 'tuto-jeux', id), racine = path.join(R, 'assets');
fs.rmSync(sortie, { recursive: true, force: true }); fs.mkdirSync(sortie, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `tuto-${id}-`));
fs.writeFileSync(path.join(tmp, 'e.js'), recre ? `import ${JSON.stringify(path.join(R, 'jeux-src/scene-recre.js'))};\n` : `import jeu from ${JSON.stringify(path.join(R, 'jeux-src/jeux', id + '.js'))};\nimport { lancer } from ${JSON.stringify(path.join(R, 'jeux-src/moteur.js'))};\nlancer([jeu]);\n`);
// leur état est montré à la partie filmée (parties/<id>.js ou celle de contrôle), sans toucher à leur source
const REGARD = {
  course: ['hud.temps(1 - temps / DUREE);', 'window.__course = { couloir, choses: choses.map((c) => [COULOIRS.indexOf(c.o.position.x), c.o.position.z, c.etoile]) };'],
  suite: ["if (!new URLSearchParams(location.search).has('vite')) return;", 'if (false) '],
  panier: ["if (new URLSearchParams(location.search).has('vite')) window.__panier", 'window.__panier = { tombent, total, colonne: () => colonne };'],
  portes: ['api.defiler(dz);', 'window.__portes = { vrai: questions[n].vrai, z, n, couloir };'],
};
const regard = { name: 'regard', setup(b) { if (REGARD[id]) b.onLoad({ filter: new RegExp(`jeux/${id}\\.js$`) }, (a) => { const s = fs.readFileSync(a.path, 'utf8'); if (!s.includes(REGARD[id][0])) throw new Error('source changée'); return { contents: s.replace(REGARD[id][0], REGARD[id][1] + REGARD[id][0]), resolveDir: path.dirname(a.path) }; }); } };
// la récré fabrique ses sons : ils sont notés, monter.py les refait ; la portée de la raquette et le tir servent à la main
const recreVue = { name: 'recre', setup(b) { b.onLoad({ filter: /scene-recre\.js$/ }, (a) => {
  let s = fs.readFileSync(a.path, 'utf8');
  for (const [avant, apres] of [["audio ||= new AudioContext();", "(window.__sons ||= []).push({ f, d, type, vol, vers, t: performance.now() / 1000 }); return;"], ["etape = 'elan'; if (ici", "window.__tir = tir; etape = 'elan'; if (ici"], ["etat: () => ({ etape, sert,", "etat: () => ({ portee: t.portee, etape, sert,"]]) { if (s.split(avant).length !== 2) throw new Error(`source changée : ${avant}`); s = s.replace(avant, apres); }
  return { contents: s, resolveDir: path.dirname(a.path), loader: 'js' };
}); } };
const pret = esbuild.build({ plugins: recre ? [recreVue] : [regard], entryPoints: [path.join(tmp, 'e.js')], bundle: true, format: 'iife', target: 'es2019', outfile: path.join(tmp, 'jeu.bundle.js'), nodePaths: [path.join(R, 'jeux-src/node_modules')], logLevel: 'error' });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json', '.ttf': 'font/ttf', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
// la liste fermée des fichiers servis : l'adresse demandée y est cherchée, elle ne forme jamais un chemin
const servis = new Map([['/', path.join(racine, 'jeux/index.html')], ['/jeu.bundle.js', path.join(tmp, 'jeu.bundle.js')], ['/config.json', path.join(R, 'jeux-src/config-test.json')], ['/cartes/cartes.json', path.join(racine, 'data/cartes.json')]]);
for (const [dossier, adresse] of [['3d', '/3d/'], ['jeux/images', '/images/'], ['musique', '/musique/'], ['cartes', '/cartes/']]) {
  for (const f of fs.readdirSync(path.join(racine, dossier), { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue;
    const complet = path.join(f.parentPath, f.name);
    servis.set(adresse + path.relative(path.join(racine, dossier), complet), complet);
  }
}
// Riko joue : son fichier, puis les gestes communs à tous les personnages (comme lib/jeux/serveur.dart)
fs.writeFileSync(path.join(tmp, 'riko.glb'), Buffer.concat(['riko', 'gestes'].map((n) => fs.readFileSync(path.join(racine, '3d/profs', `${n}.bin`)))));
servis.set('/3d/renardeau.glb', path.join(tmp, 'riko.glb'));
if (recre) { servis.set('/recre', path.join(racine, 'jeux/recre.html')); servis.set('/scene-recre.bundle.js', path.join(tmp, 'jeu.bundle.js')); }
const eleve = recre && new Map([0, 2].map((i) => [RECRE[recre][i], path.join(process.env.ELEVES || '', `${RECRE[recre][i]}.glb`)]));
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  const f = recre && p === '/3d/renardeau.glb' ? eleve.get(new URL(q.url, 'http://x').searchParams.get('perso')) : p.startsWith('/polices/') ? path.join(racine, 'fonts/Baloo2-800.ttf') : servis.get(p);
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});

// les jeux faits avec musique.js : leurs sons sont notés (avec l'heure du film) au lieu d'être joués ; monter.py les mélange
const source = recre ? '' : fs.readFileSync(path.join(R, 'jeux-src/jeux', `${id}.js`), 'utf8'), enMusique = /from '\.\.\/(musique|panneau)\.js'/.test(source);
function carnetDeSons() {
  const noms = new WeakMap(), lire = Response.prototype.arrayBuffer, sons = (window.__sons = []);
  Response.prototype.arrayBuffer = async function arrayBuffer() { const d = await lire.call(this); if (this.url.startsWith('http')) noms.set(d, new URL(this.url).pathname); return d; };
  const heure = () => performance.now() / 1000;
  const noeud = () => ({ connect(x) { this.vers = x; return x; }, disconnect() {} });
  window.AudioContext = window.webkitAudioContext = class {
    constructor() { this.state = 'running'; this.destination = noeud(); }
    get currentTime() { return heure(); }
    resume() { this.state = 'running'; return Promise.resolve(); }
    suspend() { return Promise.resolve(); }
    createDynamicsCompressor() { return noeud(); }
    async decodeAudioData(d) { const nom = noms.get(d), son = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(d); return { nom, duration: son.duration }; }
    createGain() { const points = []; return { ...noeud(), points, gain: { set value(v) { points.push([heure(), v]); }, get value() { return points.at(-1)?.[1] ?? 1; }, setTargetAtTime(v, t) { points.push([Math.max(t, heure()), v]); } } }; }
    createBufferSource() {
      let son = null;
      return { ...noeud(), playbackRate: { value: 1 }, loop: false,
        start(t = 0) { son = { nom: this.buffer.nom, t: Math.max(t, heure()), taux: this.playbackRate.value, boucle: this.loop, gains: this.vers.points }; sons.push(son); },
        stop(t = 0) { if (son) son.arret = Math.max(t, heure()); } };
    }
  };
}

/** Temps virtuel de la page, à partir du message « pret ». */
function horloge() {
  const vrai = { raf: requestAnimationFrame.bind(window), st: setTimeout.bind(window), ct: clearTimeout.bind(window), si: setInterval.bind(window), now: performance.now.bind(performance), date: Date.now };
  let on = false, t = 0, ecart = 0, n = 1e6, rafs = [];
  const minuteries = new Map(), debut = new WeakMap();
  const actif = () => { if (!on && (window.__messages || []).some((m) => /"type":"pret"/.test(m))) { on = true; t = vrai.now(); ecart = vrai.date() - t; } return on; };
  performance.now = () => (on ? t : vrai.now());
  Date.now = () => (on ? Math.round(t + ecart) : vrai.date());
  window.requestAnimationFrame = (f) => { if (!actif()) return vrai.raf(f); rafs.push([++n, f]); return n; };
  const cr = cancelAnimationFrame.bind(window);
  window.cancelAnimationFrame = (i) => { rafs = rafs.filter((x) => x[0] !== i); cr(i); };
  window.setTimeout = (f, d = 0, ...a) => { if (!actif()) return vrai.st(f, d, ...a); minuteries.set(++n, { q: t + (d || 0), f: () => f(...a) }); return n; };
  window.setInterval = (f, d = 0, ...a) => { if (!actif()) return vrai.si(f, d, ...a); minuteries.set(++n, { q: t + d, r: Math.max(d, 1), f: () => f(...a) }); return n; };
  window.clearTimeout = window.clearInterval = (i) => { minuteries.delete(i) || vrai.ct(i); };
  window.__pas = (ms) => {
    if (!actif()) return -1;
    t += ms;
    for (const [i, m] of [...minuteries].sort((a, b) => a[1].q - b[1].q)) if (m.q <= t && minuteries.has(i)) { if (m.r) m.q += m.r; else minuteries.delete(i); m.f(); }
    const l = rafs; rafs = [];
    for (const [, f] of l) f(t);
    for (const a of document.getAnimations()) { if (!debut.has(a)) { debut.set(a, t); a.pause(); } a.currentTime = t - debut.get(a); if (a.currentTime >= (a.effect.getComputedTiming().endTime || 0)) a.finish(); }
    return document.querySelector('#compte') ? 0 : 1;
  };
  addEventListener('DOMContentLoaded', () => {
    const m = document.createElement('div');
    m.id = 'main-tuto'; m.textContent = '👆';
    m.style.cssText = 'position:fixed;left:0;top:0;font-size:64px;line-height:1;z-index:99;pointer-events:none;filter:drop-shadow(0 4px 4px rgba(0,0,0,.45));opacity:0';
    document.body.appendChild(m);
    window.__main = (x, y, o, e = 1) => { m.style.opacity = o; m.style.transformOrigin = '45% 5%'; m.style.transform = `translate(${x - 29}px, ${y - 4}px) scale(${e})`; };
  });
}

srv.listen(0, '127.0.0.1', async () => {
  await pret;
  const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await nav.newPage({ viewport: { width: 412, height: 870 } });
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.addInitScript(horloge);
  if (enMusique) await page.addInitScript(carnetDeSons);
  // le hasard de la récré est toujours le même : la partie se refait à l'identique
  if (recre) await page.addInitScript((g) => { let a = g; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, Number(process.env.GRAINE || 7));
  const [a, na, b, nb] = RECRE[recre] || [];
  await page.goto(`http://127.0.0.1:${srv.address().port}/${recre ? `recre?${new URLSearchParams({ jeu: recre, mode: 'solo', a, na, b, nb })}` : `?jeu=${id}`}`);
  await page.waitForFunction(() => (window.__messages || []).some((m) => /"type":"(pret|erreur)"/.test(m)), null, { timeout: 90000, polling: 200 });
  const rate = await page.evaluate(() => window.__messages.find((m) => /"type":"erreur"/.test(m)));
  if (rate) { console.error(id, rate); process.exit(1); }
  for (let i = 0; i < 400 && (await page.evaluate(() => window.__pas(60))) < 1; i++);

  // ---- le temps avance image par image ; les gestes attendent ce temps-là
  let V = 0, n = 0, fini = false, main = null, dernier = 0;
  const attentes = [], sons = [], gestes = [];
  const zero = await page.evaluate(() => performance.now() / 1000);
  let vus = await page.evaluate(() => (window.__messages || []).length);
  const vattendre = (ms) => new Promise((ok) => attentes.push([V + ms, ok]));
  const LENT = 1500; // le temps de lire avant chaque geste
  const place = [206, 600];
  async function viser(x, y, lire = LENT) {
    if (V < dernier + lire) await vattendre(dernier + lire - V);
    main = { de: [...place], a: [x, y], t: V, d: 450 };
    await vattendre(500);
    place[0] = x; place[1] = y;
    gestes.push(V); dernier = V;
  }
  const enveloppeLoc = (l) => new Proxy(l, { get(o, k) {
    if (k === 'click' || k === 'tap') return async () => { let b; for (let i = 0; i < 200 && !fini; i++) { b = await o.first().boundingBox({ timeout: 300 }).catch(() => null); if (b) break; await vattendre(100); } if (!b) throw new Error('bouton absent'); await viser(b.x + b.width / 2, b.y + b.height / 2); const c = await o.first().boundingBox({ timeout: 300 }).catch(() => b) || b; await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2); };
    if (k === 'dispatchEvent') return async (type, ...a) => { if (type === 'pointerdown') { const b = await o.first().boundingBox({ timeout: 300 }).catch(() => null); if (b) await viser(b.x + b.width / 2, b.y + b.height / 2); } await o.dispatchEvent(type, ...a); };
    if (['nth', 'first', 'last', 'filter', 'locator', 'getByText'].includes(k)) return (...a) => enveloppeLoc(o[k](...a));
    const v = o[k]; return typeof v === 'function' ? v.bind(o) : v;
  } });
  let bas = false;
  const souris = new Proxy(page.mouse, { get(o, k) {
    if (k === 'click') return async (x, y) => { await viser(x, y); await o.click(x, y); };
    if (k === 'move') return async (x, y) => { if (!bas) await viser(x, y, 900); else { main = { de: [...place], a: [x, y], t: V, d: 250 }; for (let i = 1; i <= 5; i++) { await vattendre(PAS); await o.move(place[0] + ((x - place[0]) * i) / 5, place[1] + ((y - place[1]) * i) / 5); } place[0] = x; place[1] = y; } await o.move(x, y); };
    if (k === 'down') return async () => { bas = true; await o.down(); await vattendre(120); };
    if (k === 'up') return async () => { bas = false; await o.up(); dernier = V; };
    const v = o[k]; return typeof v === 'function' ? v.bind(o) : v;
  } });
  const clavier = new Proxy(page.keyboard, { get(o, k) {
    if (k === 'press' || k === 'down') return async (...a) => { gestes.push(V); await o[k](...a); };
    const v = o[k]; return typeof v === 'function' ? v.bind(o) : v;
  } });
  const fausse = new Proxy(page, { get(o, k) {
    if (k === 'viteTouche') return async (i) => { const b = await o.locator('#bas button').nth(i).boundingBox(); place[0] = b.x + b.width / 2; place[1] = b.y + b.height / 2; main = { de: [...place], a: [...place], t: V - 400, d: 400 }; await vattendre(80); await o.mouse.click(...place); gestes.push(V); await vattendre(260); };
    if (k === 'viteToucheEn') return async (x, y) => { place[0] = x; place[1] = y; main = { de: [x, y], a: [x, y], t: V - 400, d: 400 }; await o.mouse.click(x, y); gestes.push(V); dernier = V; };
    if (k === 'suivre') return async (x, y) => { place[0] = x; place[1] = y; main = { de: [x, y], a: [x, y], t: V - 400, d: 400 }; await o.mouse.move(x, y); await vattendre(PAS); };
    if (k === 'waitForTimeout') return (ms) => vattendre(ms);
    if (k === 'screenshot') return async () => Buffer.alloc(0);
    if (k === 'mouse') return souris;
    if (k === 'keyboard') return clavier;
    if (k === 'locator' || k === 'getByText' || k === 'getByRole') return (...a) => enveloppeLoc(o[k](...a));
    if (k === 'click') return (s) => enveloppeLoc(o.locator(s)).click();
    if (k === 'waitForFunction') return async (f, a) => { const s = typeof f === 'string' ? f : `(${f})(${JSON.stringify(a === undefined ? null : a)})`; while (!fini) { if (await o.evaluate(s)) return { jsonValue: () => o.evaluate(s) }; await vattendre(PAS); } throw new Error('fin du film'); };
    const v = o[k]; return typeof v === 'function' ? v.bind(o) : v;
  } });
  const perso = path.join(__dirname, 'parties', recre ? 'recre.js' : `${id}.js`);
  const controle = path.join(R, 'jeux-src/jeux', `${id}.test.js`);
  const aidee = fs.existsSync(controle) && fs.readFileSync(controle, 'utf8').includes('test-musique');
  const jouer = require(fs.existsSync(perso) ? perso : aidee ? path.join(__dirname, 'parties', '_aide.js') : controle);
  let scenario = null;
  Promise.resolve().then(() => jouer(fausse, recre)).catch((e) => { if (!fini) scenario = String(e).slice(0, 300); });

  const cdp = await page.context().newCDPSession(page);
  let fin = null;
  // une longue introduction : on filme jusqu'à voir jouer, puis on coupe le début
  const limite = () => (gestes.length ? Math.max(DUREE, Math.min(75, gestes[0] / 1000 + DUREE - AVANT)) : Math.max(DUREE, 45)) * 1000;
  while (V < limite()) {
    if (main) {
      const k = Math.min(1, (V - main.t) / main.d), e = 1 - (1 - k) ** 3, x = main.de[0] + (main.a[0] - main.de[0]) * e, y = main.de[1] + (main.a[1] - main.de[1]) * e;
      const repos = V - main.t - main.d;
      await page.evaluate((a) => window.__main(...a), [x, y, repos > 900 ? Math.max(0, 1 - (repos - 900) / 300) : Math.min(1, k * 3), repos > 0 && repos < 220 ? 0.82 : 1]);
    }
    await page.evaluate((p) => window.__pas(p), PAS);
    const im = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true });
    fs.writeFileSync(path.join(sortie, `f-${String(++n).padStart(5, '0')}.jpg`), Buffer.from(im.data, 'base64'));
    V += PAS;
    const neufs = await page.evaluate((d) => window.__messages.slice(d), vus);
    vus += neufs.length;
    for (const m of neufs.map((x) => JSON.parse(x))) {
      if (m.type === 'dire' || m.type === 'clip') sons.push({ t: V / 1000, type: m.type, texte: m.texte, nom: m.nom });
      if (m.type === 'erreur') erreurs.push(m.message);
      if (m.type === 'fin') fin = V;
    }
    for (let i = attentes.length - 1; i >= 0; i--) if (attentes[i][0] <= V) attentes.splice(i, 1)[0][1]();
    await new Promise((r) => setTimeout(r, 4)); // les gestes répondent
    if (fin && V > fin + 600) break;
  }
  fini = true;
  const saut = gestes.length && gestes[0] > 8000 ? Math.round(gestes[0] / PAS) - AVANT * IPS : 0, garde = Math.min(n - saut, DUREE * IPS);
  const image = (k) => path.join(sortie, `f-${String(k).padStart(5, '0')}.jpg`);
  for (let k = 1; k <= n; k++) { if (k <= saut || k > saut + garde) fs.rmSync(image(k)); else if (saut) fs.renameSync(image(k), image(k - saut)); }
  const decale = (t) => t - saut * PAS, dedans = (t) => t >= 0 && t < garde * PAS;
  sons.splice(0, sons.length, ...sons.map((s) => ({ ...s, t: decale(s.t * 1000) / 1000 })).filter((s) => dedans(s.t * 1000)));
  gestes.splice(0, gestes.length, ...gestes.map(decale).filter(dedans));
  if (fin) fin = decale(fin);
  n = garde; V = garde * PAS;
  const net = (t) => Math.round((t - zero - (saut * PAS) / 1000) * 1000) / 1000;
  const musique = (await page.evaluate(() => window.__sons || [])).map((s) => ({ ...s, t: net(s.t), arret: s.arret === undefined ? null : net(s.arret), gains: s.gains?.map(([t, g]) => [net(t), g]) }));
  fs.writeFileSync(path.join(sortie, 'film.json'), JSON.stringify({ id, musique, images: n, duree: V / 1000, fin: fin && fin / 1000, gestes: gestes.map((g) => g / 1000), sons, scenario, erreurs, saut: saut / IPS }, null, 1));
  console.log(id, n, 'images,', gestes.length, 'gestes', fin ? 'FINI' : '', scenario || '', erreurs.join(' | '));
  await nav.close(); srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(erreurs.length ? 1 : 0);
});
