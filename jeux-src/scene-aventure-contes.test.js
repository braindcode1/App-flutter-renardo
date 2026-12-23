// Les contes : CONTE=terre SCENARIO=scene-aventure-contes.test.js node tester.js aventure → une image au milieu de chaque plan.
const path = require('path'); const { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const id = process.env.CONTE || 'arbre', photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `conte-${id}-${n}.png`) }), film = () => page.evaluate(() => window.aventure.cinema().etat());
  page.evaluate((d) => { window.aventure.maj(d); }, donnees({ monde: id, sac: { vu: true, tuto: true, famille: [], moteurs: {}, baskets: 0, ressorts: 0, contes: [] }, cristaux: id === 'harmonie' ? ['terre', 'feu', 'eau', 'vent', 'air'] : [] })); await page.waitForFunction(() => window.aventure.cinema()?.etat(), null, { timeout: 40000 }); await page.waitForTimeout(800); await photo('titre');
  const n = await page.evaluate(() => window.aventure.cinema().compter()); for (let i = 0; i < n; i++) { await page.evaluate((x) => window.aventure.cinema().aller(x), i); await page.waitForTimeout(700); await page.evaluate(() => window.aventure.cinema().avancer(0.55)); await page.waitForTimeout(700); await photo(i + 1); }
  await page.click('#passer'); await page.waitForTimeout(500); if (await film()) throw new Error('« Passer » ne marche pas'); const m = await page.evaluate(() => window.aventure.etat()); if (m.parle) throw new Error('le jeu reste bloqué après le conte');
};
