// Cadrage de la classe présentée (SCENARIO=scene-carte-cadrage.test.js node tester.js carte) : en portrait, elle reste
// sous l'en-tête et au-dessus de la feuille ou du bandeau de visite, pendant que Renardeau est à sa porte.
const SALLES = require('./scene-carte-salles.cjs');

module.exports = async (page) => {
  await page.evaluate((s) => window.carte.maj(s), SALLES);
  await page.waitForTimeout(1000);
  for (const id of ['histoire', 'maths']) {
    await page.evaluate((i) => window.carte.choisir(i), id);
    await page.waitForFunction((i) => (window.__messages || []).some((m) => m.includes(`"type":"arrivee","id":"${i}"`)), id, { timeout: 40000 });
    await page.waitForTimeout(1500);
    const vue = await page.evaluate((i) => window.carte.ou(i).y / innerHeight, id);
    console.log(id, vue.toFixed(2));
    if (vue < 0.2 || vue > 0.5) throw new Error(`classe ${id} mal cadrée : ${vue.toFixed(2)} de la hauteur`);
  }
};
