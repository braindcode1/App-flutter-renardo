// Lance UN jeu dans un vrai navigateur (Chromium sans écran) pour vérifier qu'il démarre, se joue et se termine.
//   node tester.js <id>            → capture dans captures-test/<id>.png, messages et erreurs affichés
//   node tester.js scene           → la scène de Renardeau (scene-renardeau.js) ; scénario : scene-renardeau.test.js
//   node tester.js circuit         → le circuit des jeux (scene-circuit.js) ; scénario : scene-circuit.test.js
//   node tester.js aventure        → le grand monde (scene-aventure.js) ; scénario : scene-aventure.test.js
//   node tester.js carte           → la carte « Mon école » (scene-carte.js) ; scénario : scene-carte.test.js
// Réglages : LARGEUR, HAUTEUR, ECHELLE (écran), ADRESSE (page), SCENARIO (autre fichier de gestes : captures-store.cjs).
// Si jeux/<id>.test.js existe, il exporte `async (page) => {…}` : les gestes d'une partie (clics, attentes).
// Le jeu tourne en accéléré (×4, paramètre ?vite) ; le test attend ensuite le message « fin ».
const { chromium } = require('playwright');
const esbuild = require('esbuild');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const id = process.argv[2];
if (!id) { console.error('usage : node tester.js <id>'); process.exit(2); }
const racine = path.join(__dirname, '..', 'assets');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `jeu-${id}-`));
// pages pilotées par l'application (pas des jeux) : source, page, adresse, scénario
const PAGES = {
  scene: { source: 'scene-renardeau.js', html: 'scene.html', adresse: '/?cadre=plein&entree', scenario: 'scene-renardeau.test.js' },
  circuit: { source: 'scene-circuit.js', html: 'circuit.html', adresse: '/', scenario: 'scene-circuit.test.js' },
  aventure: { source: 'scene-aventure.js', html: 'aventure.html', adresse: '/', scenario: 'scene-aventure.test.js' },
  carte: { source: 'scene-carte.js', html: 'carte.html', adresse: '/?vite', scenario: 'scene-carte.test.js' },
};
const pageApp = PAGES[id];
const scene = !!pageApp;
fs.writeFileSync(path.join(tmp, 'entree.js'), scene ? `import ${JSON.stringify(path.join(__dirname, pageApp.source))};\n` : `import jeu from ${JSON.stringify(path.join(__dirname, 'jeux', id + '.js'))};\nimport { lancer } from ${JSON.stringify(path.join(__dirname, 'moteur.js'))};\nlancer([jeu]);\n`);
esbuild.buildSync({ entryPoints: [path.join(tmp, 'entree.js')], bundle: true, format: 'iife', target: 'es2019', outfile: path.join(tmp, 'jeu.bundle.js'), nodePaths: [path.join(__dirname, 'node_modules')], alias: { three: path.join(__dirname, 'node_modules/three') }, logLevel: 'warning' });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json', '.ttf': 'font/ttf', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  // CLASSE=6 à 11 : l'âge de la classe, comme l'application (niveaux des jeux de langues, voir langues.js)
  if (p === '/config.json' && process.env.CLASSE) { r.writeHead(200, { 'content-type': 'application/json' }); return r.end(JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(__dirname, 'config-test.json'))), classe: Number(process.env.CLASSE) })); }
  if (p === '/3d/renardeau.glb') { const perso = new URLSearchParams(q.url.split('?')[1]).get('perso') || process.env.PERSO; // le personnage (PERSO=<id>, sinon Riko), puis les gestes communs à tous
    r.writeHead(200, { 'content-type': 'model/gltf-binary' });
    if (fs.existsSync(path.join(racine, '3d', 'eleves', `${perso}.bin`))) return r.end(Buffer.concat([perso, 'pull-0', 'commun'].map((n) => fs.readFileSync(path.join(racine, '3d', 'eleves', `${n}.bin`))))); // un élève, cheveux blancs : l'application les colore
    return r.end(Buffer.concat([perso || 'riko', 'gestes'].map((n) => fs.readFileSync(path.join(racine, '3d', 'profs', `${n}.bin`)))));
  }
  if (/^\/3d\/tenue\/pull-\d\.webp$/.test(p)) { r.writeHead(200, { 'content-type': 'image/webp' }); return r.end(fs.readFileSync(path.join(racine, '3d', 'eleves', p.slice(10, 16) + '.bin'))); }
  if (p === '/missions.json') { r.writeHead(200, { 'content-type': 'application/json' }); return r.end(fs.readFileSync(path.join(racine, 'data', 'missions.json'))); }
  if (p === '/3d/carte/liste.json') { // comme le serveur de l'application : les modèles de la carte présents
    r.writeHead(200, { 'content-type': 'application/json' });
    // CARTE_VIDE=1 : aucun modèle, pour vérifier les replis dessinés en code
    return r.end(process.env.CARTE_VIDE ? '[]' : JSON.stringify(fs.readdirSync(path.join(racine, '3d', 'carte')).filter((n) => n.endsWith('.glb')).map((n) => n.slice(0, -4))));
  }
  const f = p === '/' ? path.join(racine, 'jeux', scene ? pageApp.html : 'index.html') : /^\/(jeu|scene-renardeau|scene-circuit|scene-carte|scene-aventure)\.bundle\.js$/.test(p) ? path.join(tmp, 'jeu.bundle.js') : p === '/config.json' ? path.join(__dirname, 'config-test.json')
    : p.startsWith('/polices/') ? path.join(racine, 'fonts', 'Baloo2-800.ttf') : scene && /^\/musique\/[a-z]+\.ogg$/.test(p) ? path.join(racine, 'musique', 'aventure', p.slice(9)) : /^\/musique\/([a-z-]+\/)?[a-z0-9-]+\.(mp3|ogg|json)$/.test(p) ? path.join(racine, p) : p === '/cartes/cartes.json' ? path.join(racine, 'data', 'cartes.json') : /^\/cartes\/(carte|vege)-\d+\.webp$/.test(p) ? path.join(racine, p) : /^\/voix\/(contes\/)?[a-z0-9-]+\.mp3$/.test(p) ? path.join(racine, p) : p.startsWith('/3d/') ? path.join(racine, p) : /^\/images\/[a-z0-9-]+\.webp$/.test(p) ? path.join(racine, 'jeux', p) : p.startsWith('/fond/') ? path.join(racine, 'images', p.slice(6))
    : p === '/gsap.min.js' ? path.join(racine, 'jeux', p) : /^\/(profs|carnets|cantine\/[ar])\/[a-z0-9-]+\.webp$/.test(p) ? path.join(racine, p)
    : /^\/affiches\/affiche-[a-z0-9-]+\.webp$/.test(p) ? path.join(racine, 'jeux', p) : /^\/aventure\/(mat\/)?[a-z-]+\.webp$/.test(p) ? path.join(racine, 'jeux', p) : /^\/renardeau\/renardeau-[a-z-]+\.webp$/.test(p) ? path.join(racine, p) : null;
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(0, async () => {
  const base = `http://127.0.0.1:${srv.address().port}`;
  const nav = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await nav.newPage({ viewport: { width: Number(process.env.LARGEUR || 412), height: Number(process.env.HAUTEUR || 870) }, deviceScaleFactor: Number(process.env.ECHELLE || 1) });
  const erreurs = [], dehors = [], capturesEchouees=[];
  page.on('pageerror', (e) => erreurs.push(String(e.stack || e).slice(0, 700)));
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  page.on('request', (q) => { if (!q.url().startsWith(base) && !q.url().startsWith('blob:') && !q.url().startsWith('data:')) dehors.push(q.url()); });
  // contrôle des boutons du bas : un texte coupé est signalé (412 × 870)
  await page.addInitScript(() => {
    window.__debordements = [];
    if(location.search.includes('pas-test')){Object.defineProperty(document,'hidden',{get:()=>false});Object.defineProperty(document,'visibilityState',{get:()=> 'visible'});}
    const voir = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      for (const b of document.querySelectorAll('#bas button')) {
        const r = b.getBoundingClientRect();
        if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1 || r.right > innerWidth + 1 || r.left < -1) {
          const t = b.textContent.trim();
          if (!window.__debordements.includes(t)) window.__debordements.push(t);
        }
      }
    }));
    addEventListener('DOMContentLoaded', () => { const bas = document.querySelector('#bas'); if (bas) new MutationObserver(voir).observe(bas, { childList: true }); });
  });
  await page.goto(scene ? `${base}${process.env.ADRESSE || pageApp.adresse}` : `${base}/?jeu=${id}&vite${process.env.PAS_TEST?'&pas-test':''}`);
  const messages = () => page.evaluate(() => (window.__messages || []).map((m) => JSON.parse(m)));
  await page.waitForFunction(() => (window.__messages || []).some((m) => /"type":"(pret|erreur)"/.test(m)), null, { timeout: 60000 }).catch(() => erreurs.push('le jeu ne démarre pas'));
  if(process.env.PAS_TEST&&!scene)await page.waitForFunction(()=>typeof window.__captureJeu==="function",null,{timeout:60000}).catch(()=>{});
  else await page.waitForTimeout(1500);
  if (process.env.DEBUG_JEU) console.error({demarrage: await messages(), erreurs});
  fs.mkdirSync(path.join(__dirname, 'captures-test'), { recursive: true });
  const capturerCanvas=async(suffix='')=>{
    if(!process.env.PAS_TEST||scene)return;
    try{
      await page.evaluate(()=>window.dormir?.(true));
      const data=await page.evaluate(()=>window.__captureJeu());
      if(!data.startsWith('data:image/png;base64,')||data.length<100)throw Error('canvas vide');
      fs.writeFileSync(path.join(__dirname,'captures-test',`${id}${suffix}-canvas.png`),Buffer.from(data.split(',')[1],'base64'));
    }catch(e){capturesEchouees.push('canvas'+suffix+': '+e.message);}
    finally{await page.evaluate(()=>window.dormir?.(false)).catch(()=>{});}
  };
  if(process.env.CAPTURE_CANVAS==='1')await capturerCanvas();
  if(process.env.CAPTURE_INIT!=='0'){
    if(process.env.PAS_TEST)await page.evaluate(()=>window.dormir?.(true));
    await page.screenshot({path:path.join(__dirname,'captures-test',`${id}.png`),timeout:30000}).catch(e=>capturesEchouees.push('initiale: '+e.message));
    if(process.env.PAS_TEST)await page.evaluate(()=>window.dormir?.(false));
  }
  const scenario = process.env.SCENARIO ? path.resolve(process.env.SCENARIO) : scene ? path.join(__dirname, pageApp.scenario) : path.join(__dirname, 'jeux', `${id}.test.js`);
  let fin = null;
  if (fs.existsSync(scenario)&&!process.env.SMOKE_ONLY) {
    try { await require(scenario)(page); } catch (e) { erreurs.push(`scénario : ${e}`); }
    if (!scene) {
      await page.waitForFunction(() => (window.__messages || []).some((m) => m.includes('"type":"fin"')), null, { timeout: 120000 }).catch(() => erreurs.push('pas de message « fin »'));
      fin = (await messages()).find((m) => m.type === 'fin') || null;
    }
    if(process.env.CAPTURE_FIN!=='0'){await page.evaluate(()=>window.dormir?.(true)).catch(()=>{});await page.screenshot({path:path.join(__dirname,'captures-test',`${id}-partie.png`),timeout:30000}).catch(e=>capturesEchouees.push('partie: '+e.message));}
  }
  const ms = await messages();
  const debordements = scene ? [] : await page.evaluate(() => window.__debordements || []);
  for (const t of debordements) erreurs.push(`bouton coupé : ${t}`);
  for (const m of ms) if (m.type === 'erreur') erreurs.push(m.message);
  console.log(JSON.stringify({ jeu: id, pret: ms.some((m) => m.type === 'pret'), fin, phrasesLues: ms.filter((m) => m.type === 'dire').length, animations: ms.filter((m) => m.type === 'animation').map((m) => m.nom), erreurs, capturesEchouees, requetesExternes: dehors }, null, 1));
  await nav.close(); srv.close();
  process.exit(erreurs.length || dehors.length ? 1 : 0);
});
