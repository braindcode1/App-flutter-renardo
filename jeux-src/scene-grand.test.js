// Le Grand Monde (SCENARIO=scene-grand.test.js node tester.js aventure) : l'arrivée et son film, la route en kart, une maison, une clairière,
// sa mission, un circuit et la carte. QUOI=arrivee,route,maison,clairiere,circuit,carte pour n'en voir que certains. Captures : captures-test/grand-*.png.
const path = require('path');
const { donnees } = require('./scene-aventure-donnees.cjs');
const FILMS = Array.from({ length: 18 }, (_, i) => ({ id: `s01e${String(i + 1).padStart(2, '0')}`, titre: `Épisode ${i + 1}` }));
module.exports = async (page) => {
  const photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `grand-${n}.png`) }), etat = () => page.evaluate(() => ({ ...window.aventure.etat(), objets: 0, ...window.aventure.grand().etat() }));
  const quoi = (process.env.QUOI || 'arrivee,route,maison,clairiere,circuit,carte').split(','), va = (x) => quoi.includes(x), calme = () => page.waitForFunction(() => { const e = window.aventure.etat(); return e.monde && !e.transition; }, null, { timeout: 60000 });
  const d = donnees({ monde: 'grand', films: FILMS }); d.sac.contes = d.sac.contes.filter((x) => x !== 'grand'); if (!va('arrivee')) d.sac.contes.push('grand');
  await page.evaluate((x) => { window.__t = performance.now(); void window.aventure.maj(x).then(() => { window.__pret = performance.now() - window.__t; }); }, d); await page.waitForFunction(() => document.querySelector('#attente').classList.contains('fini'), null, { timeout: 90000 });
  const fini = () => page.waitForFunction(() => !window.aventure.grand().attente(), null, { timeout: 60000 }), pose = async (n, x, z, cap) => { await page.evaluate(([a, b, c]) => window.aventure.placer(a, b, c), [x, z, cap]); await page.waitForTimeout(2500); await fini().catch(() => {}); await page.waitForTimeout(700); await photo(n); };
  if (va('arrivee')) {
    for (let i = 0; i < 4; i++) { await page.waitForFunction((k) => window.aventure.cinema().etat()?.plan >= k, i, { timeout: 60000 }); await page.evaluate(() => window.aventure.cinema().avancer(0.5)); await page.waitForTimeout(300); await photo(`film-${i}`); await page.evaluate(() => window.aventure.cinema().avancer(1)); }
    await page.waitForSelector('#parole.la', { timeout: 30000 }); await page.waitForTimeout(500); await photo('intro'); const t = await page.textContent('#phrase'); if (!t.includes('oubliait')) throw new Error(`le premier film attendu : ${t}`); await page.click('#choix button:last-child'); await page.waitForTimeout(1800);
  }
  const P = await page.evaluate(() => { const g = window.aventure.jeu(); return 0; });
  if (va('route')) { await page.evaluate(() => window.aventure.prendreKart()); await page.waitForTimeout(800); await photo('kart'); await page.keyboard.down('ArrowUp'); await page.waitForTimeout(6000); await photo('route'); const e = await etat(); console.log('route', JSON.stringify(e).slice(0, 700)); await page.keyboard.up('ArrowUp'); await page.evaluate(() => window.aventure.quitterKart()); }
  const lieu = (f) => page.evaluate(f);
  if (va('maison')) for (const id of (process.env.MAISONS || 'biologie,maths,contes').split(',')) { const l = await lieu(`(()=>{const l=window.aventure.grand().maison('${id}');return [l.x,l.z]})()`); await pose(`maison-${id}`, l[0], l[1] + 15, Math.PI); }
  if (va('vues')) for (const [n, f] of [['hameau', 'const h=g.hameau(9),q=g.hameau(9);return [h.x+Math.sin(h.cap)*24-8,h.z+Math.cos(h.cap)*24,h.cap+Math.PI]'], ['hameau2', 'const h=g.hameau(60);return [h.x+Math.sin(h.cap)*17,h.z+Math.cos(h.cap)*17,h.cap+Math.PI-.35]'], ['clairiere-large', "const c=g.clairiereDe('s01e06');return [c.x+Math.sin(c.cap)*21,c.z+Math.cos(c.cap)*21,c.cap+Math.PI]"], ['arbre', 'return [0,90,Math.PI]']]) await pose(n, ...(await lieu(`(()=>{const g=window.aventure.grand();${f}})()`)));
  if (va('lieux')) for (const id of process.env.EPISODES.split(',')) for (const [n, d, a] of [['face', 25, 0], ['gauche', 16, 0.75], ['droite', 16, -0.75]]) await pose(`lieu-${id}-${n}`, ...(await lieu(`(()=>{const c=window.aventure.grand().clairiereDe('${id}'),t=c.cap+(${a});return [c.x+Math.sin(t)*${d},c.z+Math.cos(t)*${d},t+Math.PI+(${a})*0.5]})()`)));
  if (va('clairiere')) {
    for (const id of (process.env.EPISODES || 's01e01,s01e05,s01e13').split(',')) { const c = await lieu(`(()=>{const c=window.aventure.grand().clairiereDe('${id}');return [c.x,c.z,c.cap]})()`); await pose(`clairiere-${id}`, c[0] + Math.sin(c[2]) * 12, c[1] + Math.cos(c[2]) * 12, c[2] + Math.PI); }
    const c = await lieu("(()=>{const c=window.aventure.grand().clairiereDe('s01e01');return [c.x,c.z,c.cap]})()"); await pose('x', c[0] + Math.sin(c[2]) * 4, c[1] + Math.cos(c[2]) * 4, c[2] + Math.PI); await page.waitForSelector('#agir.la', { timeout: 20000 }); console.log('bouton', await page.textContent('#aide')); await page.click('#agir');
    await page.waitForFunction(() => window.aventure.cinema().etat()?.plan === 0, null, { timeout: 20000 }); await page.waitForTimeout(900); await photo('decouvrir'); await page.evaluate(() => { const c = window.aventure.cinema(); c.passer(); });
    await page.waitForFunction(() => document.querySelectorAll('#choix button').length === 3 && document.querySelector('#parole.la'), null, { timeout: 20000 }); await page.waitForTimeout(400); await photo('choix'); await page.click('#choix button:nth-child(2)'); await page.waitForTimeout(2500); await photo('mission');
    const e = await page.evaluate(() => window.aventure.missions().etat()); console.log('mission', JSON.stringify(e)); if (e.id !== 's01e01' || e.etape !== 0 || !e.buts.length) throw new Error('la mission ne part pas');
  }
  if (va('mission')) { // une mission de bout en bout, lancée depuis sa clairière
    const id = process.env.MISSION || 's01e01', c = await lieu(`(()=>{const c=window.aventure.grand().clairiereDe('${id}');return [c.x,c.z,c.cap]})()`); await page.evaluate((x) => window.aventure.placer(x[0] + Math.sin(x[2]) * 9, x[1] + Math.cos(x[2]) * 9, x[2]), c); await page.evaluate((x) => { void window.aventure.missions().lancer(x); }, id);
    let vu = ''; const fin = Date.now() + 75000;
    while (Date.now() < fin) {
      const m = await page.evaluate(() => { const c = window.aventure.cinema(); if (c.actif()) c.passer(); const m = window.aventure.missions().etat(), b = m.buts[0], v = window.aventure.jeu().vilainProche(); if (document.querySelector('#parole.la')) document.querySelector('#choix button').click(); else if (m.g === 'calmer' && v) { window.aventure.placer(v.x, v.z); window.aventure.tomber(1.2); } else if (b) { window.aventure.placer(b.x, b.z); if (m.g === 'parler' && document.querySelector('#agir.la')) document.querySelector('#agir').click(); } return m; });
      const k = `${m.id} ${m.etape} ${m.g} ${m.compte}`; if (k !== vu) { vu = k; console.log('  ', k); } if (m.faites && m.id !== id) break; await page.waitForTimeout(350);
    }
    const f = await page.evaluate(() => window.aventure.missions().etat()); if (!f.faites) throw new Error('la mission ne finit pas');
  }
  if (va('circuit')) { const r = +(process.env.CIRCUIT || 0), c = await lieu(`(()=>{const p=window.aventure.grand().circuit(${r}).sur(-12);return [p.x,p.z,p.cap]})()`); await pose('circuit', ...c); await page.evaluate((n) => { void window.aventure.jeu().demarrerCourse({ monde: 'grand', niveau: 'doux', circuit: n }); }, r); await page.waitForFunction(() => window.aventure.course()?.partie, null, { timeout: 60000 }); await page.waitForTimeout(500); await photo('course'); const e = await page.evaluate(() => window.aventure.course()); console.log('course', JSON.stringify(e)); await page.evaluate(() => window.aventure.jeu().finirCourse(null)); }
  if (va('carte')) { await calme(); await page.click('#plan'); await page.waitForTimeout(900); await photo('carte'); await page.click('.gm >> nth=3'); await page.waitForSelector('#parole.la'); await page.click('#choix button'); await page.waitForTimeout(5000); await calme(); await page.waitForTimeout(1500); await photo('voyage'); }
  console.log(JSON.stringify(await etat()).slice(0, 900), 'prêt en', await page.evaluate(() => Math.round(window.__pret)));
};
