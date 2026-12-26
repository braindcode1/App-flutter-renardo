// Les vrais panneaux au bord des routes du Grand Monde (SCENARIO=scene-panneaux-routes.test.js node tester.js aventure).
const path = require('path');
const { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `panneaux-${n}.png`) });
  const d = donnees({ monde: 'grand', films: [] }); if (!d.sac.contes.includes('grand')) d.sac.contes.push('grand'); await page.evaluate((x) => { void window.aventure.maj(x); }, d);
  await page.waitForFunction(() => window.aventure.etat().monde === 'grand' && !window.aventure.etat().transition, null, { timeout: 80000 });
  await page.waitForFunction(() => window.aventure.grand().lieuxDits('panneau-').length, null, { timeout: 60000 });
  const l = await page.evaluate(() => window.aventure.grand().lieuxDits('panneau-')); console.log('panneaux sur les routes', l.length, new Set(l.map((x) => x[2])).size, 'différents'); if (l.length < 60) throw new Error(`trop peu de panneaux : ${l.length}`);
  for (const code of ['b30', 'a15b']) { const q = l.find((x) => x[2] === code), pose = await page.evaluate(([x, z]) => { const P = window.aventure.grand().plan(), r = P.routes[P.proche(x, z).k], s = r.lire(x, z), k = s.ecart > 0 ? 1 : -1, a = r.sur(s.s + k * 8.5, k * 3.6); return [a.x, a.z, a.cap + (k > 0 ? Math.PI : 0)]; }, q); await page.evaluate((a) => window.aventure.placer(...a), pose); await page.waitForTimeout(5000); await photo(`route-${code}`); }
};
