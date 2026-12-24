// Joue de vraies parties de la récré dans Chromium : node recre.test.cjs <jeu|cour> [solo|deux|ligne] ; GLB=<dossier> : élèves habillés par
// l'application (ELEVES=<dossier> flutter test test/habiller_test.dart), sinon leurs fichiers bruts. Captures : captures-test/recre-*.png. SANS=1 : règles seules, sans dessiner. LARGEUR, HAUTEUR, ECHELLE : la taille de l'écran (fiche Google Play).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [jeu, mode = 'solo'] = process.argv.slice(2), A = path.join(__dirname, '../assets'), C = path.join(__dirname, 'captures-test'); fs.mkdirSync(C, { recursive: true });
const types = { js: 'text/javascript', html: 'text/html', json: 'application/json', ttf: 'font/ttf', glb: 'model/gltf-binary' };
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), id = u.searchParams.get('perso'), bin = (n) => fs.readFileSync(`${A}/3d/${n}.bin`); let o;
  try {
    if (u.pathname === '/3d/renardeau.glb') o = process.env.GLB ? fs.readFileSync(`${process.env.GLB}/${id}.glb`) : fs.existsSync(`${A}/3d/eleves/${id}.bin`) ? Buffer.concat([bin(`eleves/${id}`), bin('eleves/pull-2'), bin('eleves/commun')]) : Buffer.concat([bin(`profs/${id}`), bin('profs/gestes')]);
    else o = fs.readFileSync({ '/recre': `${A}/jeux/recre.html`, '/scene-recre.bundle.js': `${A}/jeux/scene-recre.bundle.js`, '/polices/Baloo2-ExtraBold.ttf': `${A}/fonts/Baloo2-800.ttf`, '/3d/bouche.json': `${A}/3d/bouche.json` }[u.pathname]);
  } catch { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', types[u.pathname === '/recre' ? 'html' : u.pathname.split('.').pop()]); r.end(o);
}).listen(0, async () => {
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), erreurs = [], base = `http://127.0.0.1:${srv.address().port}/recre`;
  const petit = Number(process.env.TAILLE || 1), W = Number(process.env.LARGEUR) || Math.round(412 * petit), H = Number(process.env.HAUTEUR) || Math.round(870 * petit);
  const ouvrir = async (cote, a, b) => {
    const p = await nav.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: Number(process.env.ECHELLE || 1) }); p.on('pageerror', (e) => erreurs.push(String(e.stack).slice(0, 400))); p.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
    if (process.env.SANS) await p.addInitScript(() => { for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced']) WebGL2RenderingContext.prototype[f] = () => {}; });
    await p.goto(`${base}?jeu=${jeu}&mode=${mode}&cote=${cote}&a=${a}&b=${b}&na=${cote ? 'Lina' : 'Lina'}&nb=Weï${process.env.LENT ? '' : '&vite'}`); await p.waitForFunction(() => (window.__messages || []).some((m) => /"type":"(pret|erreur)"/.test(m)), null, { timeout: 60000 }); return p;
  };
  const pages = [await ouvrir(0, 'lina', 'wei')]; if (mode === 'ligne') pages.push(await ouvrir(1, 'lina', 'wei'));
  const photo = async (n) => { for (const [i, p] of pages.entries()) await p.screenshot({ path: `${C}/recre-${jeu}-${mode}${pages.length > 1 ? `-${i}` : ''}-${n}.png` }); };
  // un pas de l'enfant : lit l'état, agit comme un doigt
  const jouer = async (p, moi) => p.evaluate(({ jeu, mode, moi }) => {
    const e = window.recre.etat(), c = document.querySelector('#scene'), W = innerWidth, H = innerHeight, ev = (t, x, y, id = 1) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true })), ici = (i) => mode === 'deux' || i === moi;
    window.__recus = (window.__recus || 0); if (e.fini) return e;
    if (jeu === 'foot') { const bs = [...document.querySelectorAll('#bas button')]; if (bs.length) bs[e.n % 3].click(); else { ev('pointerdown', W * (0.36 + 0.28 * Math.random()), H * (0.42 + 0.04 * Math.random())); ev('pointerup', 0, 0); } }
    if (jeu === 'basket' && e.etape === 'vise' && Math.abs(e.p - 0.5) < 0.12) document.querySelector('#bas button')?.click();
    if (jeu === 'billes' && e.etape === 'vise' && ici(e.tour % 2)) { const x = W / 2 + (Math.random() - 0.5) * 20; ev('pointerdown', x, H * 0.72); ev('pointermove', x + (Math.random() - 0.5) * 40, H * 0.95); ev('pointerup', x, H * 0.95); }
    if (jeu === 'tennis' || jeu === 'pingpong') for (const i of [0, 1]) if (ici(i)) { const y = mode === 'deux' && i ? H * 0.3 : H * 0.7, s = e.vol && e.vol.i !== i ? e.vol.xc : 0, sens = mode === 'ligne' && moi ? -1 : 1; window.__pose ||= {}; if (e.etape === 'service' || !window.__pose[i]) { window.__pose[i] = 1; ev('pointerdown', W / 2, y, i + 1); } const k = jeu === 'tennis' ? (i ? 30 : 60) : (mode === 'deux' ? (i ? 95 : 170) : 190); ev('pointermove', W / 2 + sens * s * k * W / 412 * (Math.random() < 0.16 ? -1 : 1), y, i + 1); }
    return e;
  }, { jeu, mode, moi });
  await photo('debut');
  if (jeu === 'cour') { const p = pages[0]; for (const [q, g] of [[0, 'Saluer'], [1, 'CopainCopain']]) { await p.evaluate(([q, g]) => window.recre.dire(q, g, 1), [q, g]); await p.waitForTimeout(900); await photo(g); } await p.evaluate(() => window.recre.photo()); const im = await p.evaluate(() => JSON.parse(window.__messages.find((m) => /"photo"/.test(m))).image); fs.writeFileSync(`${C}/recre-photo.png`, Buffer.from(im.split(',')[1], 'base64')); await p.evaluate(() => window.recre.inviter('yuki', 'Yuki')); await p.waitForTimeout(2500); await photo('yuki'); }
  else {
    const fin = Date.now() + Number(process.env.DUREE || 80) * 1000, lus = [0, 0]; let n = 0, etats = [], vus = new Set();
    while (Date.now() < fin) {
      etats = []; for (const [i, p] of pages.entries()) etats.push(await jouer(p, i));
      if (pages.length > 1) for (const [i, p] of pages.entries()) { const l = await p.evaluate((n) => { const l = window.__messages.slice(n); return { l: l.map((m) => JSON.parse(m)).filter((m) => m.type === 'envoi').map((m) => m.m), n: n + l.length }; }, lus[i]); lus[i] = l.n; if (l.l.length) await pages[1 - i].evaluate((l) => l.forEach((m) => window.recre.recevoir(m)), l.l); }
      const e = etats[0].etape; if (n++ > 2 && !vus.has(e)) { vus.add(e); await photo(e); }
      if (etats.every((e) => e.fini)) break; await pages[0].waitForTimeout(30);
    }
    await pages[0].waitForTimeout(400); await photo('fin'); console.log(jeu, mode, etats.every((e) => e.fini) ? 'partie finie' : 'PAS FINIE', JSON.stringify(etats.map((e) => e.points)), JSON.stringify(etats.map(({ points, ...e }) => e)).slice(0, 260));
    if (pages.length > 1 && JSON.stringify(etats[0].points) !== JSON.stringify(etats[1].points)) erreurs.push('les deux téléphones ne sont pas d’accord sur le score');
  }
  console.log(erreurs.length ? erreurs.slice(0, 5) : 'aucune erreur'); await nav.close(); srv.close(); process.exit(erreurs.length ? 1 : 0);
});
