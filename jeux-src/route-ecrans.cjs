// Les vrais écrans de la route pour la brochure et la vidéo : ECHELLE=2 SCENARIO=route-ecrans.cjs node tester.js aventure → captures-test/ecran-route-*.png
const path = require('path'), { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `ecran-route-${n}.png`) }), ev = (f, a) => page.evaluate(f, a), attendre = (ms) => page.waitForTimeout(ms), clic = (q) => ev((s) => document.querySelector(s).click(), q);
  const d = donnees({ monde: 'grand', films: [], niveauScolaire: 'CM2' });
  d.sac.contes.push('route-tuto', 'route-cp1', 'route-cp2', 'route-cp3', 'route-ce1-1', 'route-ce1-2', ...['a1a', 'a1b', 'a2a', 'a2b', 'a3', 'a4', 'a13a', 'a13b', 'a15b', 'a17', 'ab1', 'ab2', 'ab3a', 'b0', 'b1', 'b14', 'b21-1', 'b22a', 'c1a', 'c20a', 'c12'].map((x) => `panneau-${x}`));
  await ev((x) => { void window.aventure.maj(x); }, d);
  await page.waitForFunction(() => window.aventure.etat().monde === 'grand' && !window.aventure.etat().transition && window.aventure.grand().route(), null, { timeout: 80000 });
  await page.waitForFunction(() => window.aventure.grand().lieuxDits('panneau-').length, null, { timeout: 60000 }); await attendre(1500);
  await clic('#broute'); await attendre(500); await clic('#route [data-id=velo]'); await attendre(500); await photo('vehicules');
  await clic('[data-onglet=missions]'); await attendre(300); await ev(() => [...document.querySelectorAll('#route .classes button')][3].click()); await attendre(400); await photo('missions'); await clic('[data-onglet=panneaux]'); await attendre(700); await photo('carnet');
  await clic('[data-onglet=vehicules]'); await clic('#route [data-id=velo]'); await clic('#route .go'); await attendre(4500);
  const place = async (x, z, cap, ms = 6000) => { await ev((q) => window.aventure.placer(...q), [x, z, cap]); await attendre(ms); };
  const S = await ev(() => window.aventure.grand().lieuxDits('panneau-').map(([x, z, code]) => ({ x, z, code })).filter((l) => ['ab4', 'a13a', 'c20a'].includes(l.code)).slice(1, 4)); console.log(JSON.stringify(S));
  for (const [i, s] of S.entries()) { const a = await ev((q) => { const P = window.aventure.grand().plan(); let m = null; for (const r of P.routes) for (let s = 0; s < r.L; s += 4) { const p = r.sur(s, 0), d = Math.hypot(p.x - q.x, p.z - q.z); if (!m || d < m.d) m = { d, s, r }; } const L = []; for (const k of [-1, 1]) { const p = m.r.sur(m.s + k * 9, 0); L.push([p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z)]); } return L; }, s); for (const [k, q] of a.entries()) { await place(...q, 5200); await photo(`panneau-${i}${k}`); } }
  await clic('#broute'); await clic('#route [data-id=voiture]'); await clic('#route .go'); await attendre(1500);
  for (const i of [0, 3, 7]) { const q = await ev((i) => { const o = window.aventure.grand().plan().ronds[i], r = o.rayon, p = r.sur(o.s - 22, 2.4); return [p.x, p.z, Math.atan2(o.x - p.x, o.z - p.z), Math.hypot(o.x - p.x, o.z - p.z)]; }, i); console.log('rond', i, q.map((x) => x.toFixed(1)).join(' ')); await place(...q.slice(0, 3), 5000); await photo(`rond-${i}`); }
  const k = await ev(() => { const k = window.aventure.grand().plan().parkings[1]; return { x: k.x, z: k.z, cap: k.cap }; });
  await place(k.x + Math.sin(k.cap) * 13, k.z + Math.cos(k.cap) * 13, k.cap + Math.PI, 5000); await photo('parking');
};
