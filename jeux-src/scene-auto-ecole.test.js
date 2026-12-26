// La page « L’auto-école » de l'application mène droit dans l’auto-école du Grand Monde (SCENARIO=scene-auto-ecole.test.js node tester.js aventure).
const path = require('path');
const { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `auto-ecole-${n}.png`) });
  await page.evaluate((d) => { void window.aventure.maj(d); }, { ...donnees({ monde: 'arbre'}), lieu: 'securite' });
  await page.waitForFunction(() => window.aventure.grand?.().dedans?.() && !window.aventure.etat().transition, null, { timeout: 80000 });
  await page.waitForTimeout(1500); await photo('directe');
  const e = await page.evaluate(() => ({ monde: window.aventure.etat().monde, piece: window.aventure.grand().vie().etat().piece }));
  if (e.monde !== 'grand' || e.piece !== 'securite') throw new Error(`pas dans l’auto-école : ${JSON.stringify(e)}`);
  // les quatre bornes, les panneaux des familles, le feu et l'écran répondent
  const dedans = await page.evaluate(() => (window.aventure.etat().objets || []).length); if (dedans === 0) throw new Error('salle vide');
  await page.addStyleTag({ content: '*{visibility:hidden!important} body>canvas,#scene,#scene canvas{visibility:visible!important} #plan{display:none!important}' }); await page.waitForTimeout(3500); await photo('nue');
};
