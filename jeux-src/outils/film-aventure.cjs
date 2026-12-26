// Tourne la bande-annonce de l'aventure, image par image (30 par seconde, horloge simulée) : aucune saccade, même sur une
// machine lente. usage : node film-aventure.cjs <scene> → build/film-aventure/<scene>/0001.jpg… et <scene>.json (les sons).
// Le montage (titres, musique, bruitages) : tool/musique-aventure/monter.py
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright');
const { donnees } = require('../scene-aventure-donnees.cjs');
const SCENES = ['arbre', 'lecon', 'vilains', 'roi', 'ami', 'roule', 'course', 'air', 'atelier', 'ile', 'conte', 'tunnel', 'chefs', 'tremplin', 'garage', 'fin', 'bibliotheque'], MONDES = ['terre', 'feu', 'eau', 'vent', 'air', 'harmonie'];
const nom = SCENES.find((s) => s === process.argv[2]), dossier = path.join(__dirname, '..', '..', 'build', 'film-aventure'), A = path.join(__dirname, '..', '..', 'assets'), IPS = 30;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
// seuls les fichiers de assets/, listés au départ, sont servis (et seulement à cette machine)
const FICHIERS = new Map(fs.readdirSync(A, { recursive: true }).map((f) => [f.split(path.sep).join('/'), path.join(A, f)]));
const demande = (p) => (p === '/' ? 'jeux/aventure.html' : p.startsWith('/polices/') ? 'fonts/Baloo2-800.ttf' : p.startsWith('/3d/') || p.startsWith('/renardeau/') || p.startsWith('/voix/') ? p.slice(1) : p.startsWith('/musique/') ? `musique/aventure${p.slice(8)}` : `jeux${p}`);
// Riko (PERSO=<id> pour un autre) : son fichier, puis les gestes communs, comme lib/jeux/serveur.dart
const RIKO = Buffer.concat([FICHIERS.get(`3d/profs/${process.env.PERSO || 'riko'}.bin`), FICHIERS.get('3d/profs/gestes.bin')].map((x) => fs.readFileSync(x)));
const srv = http.createServer((q, r) => { if (q.url.startsWith('/3d/renardeau.glb')) { r.writeHead(200, { 'content-type': T['.glb'] }); r.end(RIKO); return; } const f = FICHIERS.get(demande(decodeURI(q.url.split('?')[0]))); if (!f) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const ILE = { r: [32, 28, 20, 27, 33, 30, 26, 30], theme: 'terre', poses: { 0: 'art:chateau', 1: 'art:tunnel-tronc', 2: 'art:phare', 3: 'art:grande-roue', 4: 'art:arc-ballons', 5: 'art:maison-citrouille', 6: 'jeu:pont-anglais', 7: 'art:tribune', 8: 'art:carrousel', 9: 'art:fontaine', 10: 'art:dragon-bois', 11: 'art:fusee-jeu' } };
const SAC = { pieces: 460, depense: 0, karts: ['foret', 'feu', 'nuage'], kart: 'renardeau', artefacts: ['arc-ballons', 'fontaine', 'tunnel-tronc', 'carrousel', 'dragon-bois', 'grande-roue', 'tribune', 'phare', 'maison-citrouille', 'fusee-jeu'], coupes: [], vu: true, tuto: true, famille: [], moteurs: {}, baskets: 0, ressorts: 0, contes: ['arbre', 'terre', 'feu', 'eau', 'vent', 'air', 'ile', 'harmonie', 'famille'], piste: ILE };

void (async () => {
  if (!nom) { console.log('scènes :', SCENES.join(', ')); process.exit(1); }
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await nav.newPage({ viewport: { width: 412, height: 732 }, deviceScaleFactor: 720 / 412 });
  page.on('pageerror', (e) => console.log('ERREUR', String(e).slice(0, 300)));
  await page.clock.install({ time: new Date('2026-12-23T10:00:00') }); await page.addInitScript(() => { window.__film = []; });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  const dir = path.join(dossier, nom); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now(), dire = (x) => process.env.TEMPS && console.log(((Date.now() - t0) / 1000).toFixed(1), x);
  let n = 0; const sons = [], a = (f, x) => page.evaluate(f, x);
  // une image : l'horloge avance de 1/30 s, le jeu et les animations de la page aussi
  const avancer = async (ms, garder) => { await page.clock.runFor(ms); return a(([d, g]) => { for (const x of document.getAnimations()) { x.pause(); x.currentTime = Number(x.currentTime || 0) + d; if (x.effect && x.currentTime >= x.effect.getComputedTiming().endTime) x.finish(); } return window.aventure?.pas?.(d / 1000, g); }, [ms, garder]); };
  const attendre = async (cond, x) => { for (let i = 0; i < 900; i++) { if (await a(cond, x)) return; await avancer(50); await new Promise((ok) => setTimeout(ok, 15)); } throw new Error('attente trop longue'); };
  const calme = async () => { await attendre(() => { const e = window.aventure.etat(); return e.monde && !e.transition; }); };
  const laisser = async (s) => { for (let i = 0; i < s * 20; i++) await avancer(50); await a(() => { window.__film.length = 0; }); };
  const filmer = async (s, chaque) => {
    await page.addStyleTag({ content: 'html,body{background:transparent!important} #scene{visibility:hidden}' });
    for (let i = 0; i < Math.round(s * IPS); i++) {
      if (chaque) await chaque(i / IPS); const im = await avancer(1000 / IPS, true); for (const x of await a(() => window.__film.splice(0))) sons.push([n / IPS, ...x]);
      const f = path.join(dir, String(++n).padStart(4, '0')); fs.writeFileSync(f + '.jpg', Buffer.from(im.split(',')[1], 'base64')); if (n % 2 === 1) await page.screenshot({ path: f + '.png', omitBackground: true }); if (n < 4) dire('image');
    }
  };
  const debut = async (monde, plus = {}) => { await attendre(() => !!window.aventure && (window.__messages || []).some((m) => m.includes('"pret"'))); a((d) => { window.aventure.maj(d); }, donnees({ monde, sac: SAC, mesJeux: [{ id: 'pont-anglais', titre: 'Le pont des mots' }, { id: 'aigu-grave', titre: 'Aigu ou grave ?' }], cristaux: ['eau'], ...plus })); dire('page'); await calme(); dire('monde'); await laisser(5.5); };
  const bas = (k) => page.keyboard.down(k), haut = (k) => page.keyboard.up(k), placer = (x, z, c) => a((p) => window.aventure.placer(...p), [x, z, c ?? Math.PI]);
  const S = {
    async arbre() { await debut('arbre', { cristaux: ['terre', 'feu', 'eau', 'vent', 'air'] }); await placer(0, 26); await laisser(0.3); await bas('ArrowUp'); await filmer(4.6); },
    async lecon() { await debut('terre'); const p = await a(() => window.aventure.etat().objets.filter((o) => o.type === 'pierre')[3]); await placer(p.x - 0.6, p.z + 7); await bas('ArrowUp'); await filmer(1.5); await haut('ArrowUp'); await filmer(1.8); },
    async vilains() {
      await debut('terre'); await placer(0, 17); let v; await laisser(0.2); await bas('ArrowUp');
      const vise = () => a(() => { const e = window.aventure.etat(), m = e.vilains.filter((q) => !q.parti && q.type !== 'roi').map((q) => ({ ...q, d: Math.hypot(q.x - e.x, q.z - e.z) })).sort((x, y) => x.d - y.d)[0]; return m && { ...m, air: e.air }; });
      await filmer(6, async () => { v = await vise(); if (v && v.d < 2.6 && v.d > 1.4 && v.air === 0 && v.type !== 'chataigne') await a(() => window.aventure.jeu().sauter()); });
      await haut('ArrowUp');
    },
    async roi() { await debut('terre'); const r = await a(() => window.aventure.etat().vilains.find((v) => v.type === 'roi')); await placer(r.x, r.z + 9); await a(() => window.aventure.jeu().donner('fleur')); await filmer(4.5, async (t) => { if ([1, 2.1, 3.1].some((x) => Math.abs(t - x) < 0.01)) await a(() => window.aventure.jeu().lancerBoule()); }); },
    async ami() { await debut('vent'); await placer(0, 24); await a(() => window.aventure.jeu().donner('renardeau')); await bas('ArrowUp'); await filmer(3.6); },
    async roule() { await debut('feu'); a(() => { window.aventure.prendreKart('feu'); }); await laisser(1); const q = await a(() => { const P = window.aventure.piste(); return P.sur(P.L * 0.4); }); await placer(q.x, q.z, q.cap); await laisser(0.3); await piloter(3.6); },
    async course() { await debut('eau'); a(() => { window.aventure.jeu().demarrerCourse({ monde: 'eau', niveau: 'vif' }); }); await attendre(() => window.aventure.course()?.partie); await a(() => { window.__film.length = 0; }); let etape = 0; await piloter(9.5, async (t) => { const f = async (o) => { await a((x) => window.aventure.jeu().essai.tenir(x), o); }, u = () => a(() => window.aventure.jeu().utiliser()); if (etape === 0 && t > 1) { etape++; await f('pomme'); } if (etape === 1 && t > 1.9) { etape++; await u(); } if (etape === 2 && t > 3.6) { etape++; await f('renardeau'); } if (etape === 3 && t > 4.4) { etape++; await u(); } if (etape === 4 && t > 7) { etape++; await f('pomme'); } if (etape === 5 && t > 7.8) { etape++; await u(); } }); },
    async air() { await debut('air'); a(() => { window.aventure.prendreKart('nuage'); }); await laisser(1); const q = await a(() => { const P = window.aventure.piste(); return P.sur(P.L * 0.12); }); await placer(q.x, q.z, q.cap); await laisser(0.3); await piloter(3.4); },
    async atelier() {
      await debut('ile'); a(() => { window.aventure.menus().boutique(); }); await laisser(0.6); await page.evaluate(() => { document.querySelector('#feuille').scrollTop = 620; }); await filmer(1); await page.click('.article button.peut'); await filmer(1.2); a(() => { window.aventure.menus().atelier('art:chateau'); }); await laisser(0.4); await filmer(0.6);
      const b = await (await page.$('.poignee[data-p="4"]')).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await filmer(1.2, (t) => page.mouse.move(x, y + Math.sin(t / 1.2 * Math.PI / 2) * 30)); await page.mouse.up(); await filmer(0.3); await page.click('[data-i="0"]'); await filmer(1.1);
    },
    async ile() { await debut('ile'); a(() => { window.aventure.prendreKart('foret'); }); await laisser(1); const q = await a(() => { const P = window.aventure.piste(); return P.sur(P.L * 0.03); }); await placer(q.x, q.z, q.cap); await laisser(0.3); await piloter(8.5); },
    async conte() { await debut('terre'); a(() => { window.aventure.raconter('terre'); }); await attendre(() => window.aventure.cinema().etat()?.plan === -1); await laisser(1.4); await filmer(1.6); for (const [i, k, d] of [[0, 0.35, 2.2], [1, 0.2, 2], [3, 0.25, 3]]) { await a(([x, y]) => { const c = window.aventure.cinema(); c.aller(x); window.aventure.pas(0.001); c.avancer(y); }, [i, k]); await filmer(d); } },
    async tunnel() { await debut('ile'); a(() => { window.aventure.prendreKart('foret'); }); await laisser(1); const q = await a(() => { const P = window.aventure.piste(), l = P.lire(Math.sin(1.178) * 26, Math.cos(1.178) * 26).s; return P.sur(l - 19); }); await placer(q.x, q.z, q.cap); await laisser(0.3); await piloter(4.4); },
    /** La bibliothèque de Riko : dehors, puis une image au milieu de chaque plan de son petit film. */
    async bibliotheque() {
      await debut('grand'); await laisser(2); if (await a(() => !!window.aventure.cinema().etat())) { await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith('Passer'))?.click()); await attendre(() => !window.aventure.cinema().etat()); } await laisser(1); const l = await a(() => { const b = window.aventure.grand().bibliotheque().ou(0, 17); return [b[0], b[1]]; });
      await placer(...l, 2.42 + Math.PI); await laisser(1.5); await filmer(0.07); a(() => { window.aventure.grand().bibliotheque().presenter(true); });
      for (let i = 0; i < 5; i++) { await attendre((k) => window.aventure.cinema().etat()?.plan === k, i); await laisser(2.5); await filmer(0.07); }
    },
    /** Pas un film : chaque chef se bat vraiment (30 pas par seconde, sans affichage), en sautant du sol comme un enfant. */
    async chefs() {
      const choisis = MONDES.filter((m) => !process.env.MONDES || process.env.MONDES.split(',').includes(m)); for (const m of choisis) {
        if (m === choisis[0]) await debut(m, { cristaux: ['terre', 'feu', 'eau', 'vent', 'air'] }); else { a((x) => { window.aventure.aller(x); }, m); await attendre((x) => window.aventure.etat().monde === x, m); await calme(); await laisser(4); }
        const r = await a(() => window.aventure.etat().vilains.find((v) => v.type === 'roi')); if (!r) { console.log(m, 'PAS DE CHEF'); continue; } await placer(r.x, r.z + 7.5); await filmer(0.07); fs.copyFileSync(path.join(dir, String(n).padStart(4, '0') + '.jpg'), path.join(dossier, `chef-${m}.jpg`));
        const bilan = await a(() => { const J = window.aventure; let sauts = 0, chocs = 0, t = 0, c = J.etat().coeurs; for (; t < 60 * 30; t++) { const e = J.etat(), v = e.vilains.find((x) => x.type === 'roi'); if (v.parti) return { ok: true, sauts, chocs, s: Math.round(t / 30) }; if (e.coeurs < c) chocs++; c = e.coeurs; if (e.parle) { document.querySelector('#choix button')?.click(); } else if (e.air === 0 && t % 12 === 0) { const d = Math.hypot(v.x - e.x, v.z - e.z) || 1; if (d > 4) J.placer(v.x + (e.x - v.x) / d * 3.4, v.z + (e.z - v.z) / d * 3.4, Math.atan2(v.x - e.x, v.z - e.z)); J.jeu().sauter(); sauts++; } else if (e.air > 0) { const d = Math.hypot(v.x - e.x, v.z - e.z) || 1, p = Math.min(d, 5.4 / 30); J.glisser((v.x - e.x) / d * p, (v.z - e.z) / d * p); } J.pas(1 / 30); } return { ok: false, sauts, chocs }; }); console.log(m, JSON.stringify(bilan));
      }
    },
    async tremplin() { await debut('vent'); a(() => { window.aventure.prendreKart('vent'); }); await laisser(1); const q = await a(() => { const P = window.aventure.piste(); return P.sur(P.L * 0.38 - 15); }); await placer(q.x, q.z, q.cap); await laisser(0.3); await piloter(2.6); },
    async garage() { await debut('arbre'); a(() => { window.aventure.garage(); }); await laisser(0.7); await filmer(2); },
    async fin() { await debut('arbre', { cristaux: ['terre', 'feu', 'eau', 'vent', 'air'] }); await placer(0, 13); await laisser(0.3); await a(() => window.aventure.jeu().donner('etoile')); await filmer(4.5); },
  };
  // un petit pilote automatique, pour rester au milieu de la piste
  async function piloter(s, chaque) { await filmer(s, async (t) => { if (chaque) await chaque(t); const d = await a(() => { const e = window.aventure.etat(), P = window.aventure.piste(), l = P.lire(e.x, e.z), v = P.sur(l.s + 6, 0); return [v.x - e.x, v.z - e.z, window.aventure.cap()]; }); const c = Math.atan2(d[0], d[1]); let k = c - d[2]; k = Math.atan2(Math.sin(k), Math.cos(k)); await bas('ArrowUp'); if (k > 0.09) { await bas('ArrowLeft'); await haut('ArrowRight'); } else if (k < -0.09) { await bas('ArrowRight'); await haut('ArrowLeft'); } else { await haut('ArrowLeft'); await haut('ArrowRight'); } }); }
  try { await S[nom](); } catch (e) { console.log('ERREUR', nom, String(e).slice(0, 300)); }
  fs.writeFileSync(path.join(dossier, nom + '.json'), JSON.stringify(sons)); console.log(nom, n, 'images', sons.length, 'sons'); await nav.close(); srv.close(); process.exit();
})();
