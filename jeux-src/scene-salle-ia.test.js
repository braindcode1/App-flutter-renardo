// La page « La salle IA » de l'application mène droit dans la salle du Grand Monde (SCENARIO=scene-salle-ia.test.js node tester.js aventure).
const path = require('path');
const { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `salle-ia-${n}.png`) });
  await page.evaluate((d) => { void window.aventure.maj(d); }, { ...donnees({ monde: 'arbre', films: [{ id: 'ia01', titre: 'C’est quoi, une IA ?' }] }), lieu: 'ia' });
  await page.waitForFunction(() => window.aventure.grand?.().dedans?.() && !window.aventure.etat().transition, null, { timeout: 80000 });
  await page.waitForTimeout(1500); await photo('directe');
  const e = await page.evaluate(() => ({ monde: window.aventure.etat().monde, piece: window.aventure.grand().vie().etat().piece }));
  if (e.monde !== 'grand' || e.piece !== 'ia') throw new Error(`pas dans la salle IA : ${JSON.stringify(e)}`);
  await page.addStyleTag({ content: '*{visibility:hidden!important} body>canvas,#scene,#scene canvas{visibility:visible!important} #plan{display:none!important}' }); await page.waitForTimeout(3500); await photo('nue');
};
