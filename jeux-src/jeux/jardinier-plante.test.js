// jeux/jardinier-plante.test.js
// Une partie complète : huit jours ; au 3e jour, une mauvaise réponse exprès (de l'eau si possible : « trop d'eau
// n'aide pas »), puis la bonne après l'explication.
module.exports = async (page) => {
  const path = require('path');
  const bouton = (i) => page.locator('#bas button').nth(i).click();
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__jardinier && window.__jardinier.ouvert && window.__jardinier.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    let d = await page.evaluate(() => window.__jardinier);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'jardinier-plante-question.png') });
    if (m === 2) {
      const faux = d.bon === 0 ? 1 : 0;
      await bouton(faux);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'jardinier-plante-erreur.png') });
      await page.waitForFunction((e) => window.__jardinier.ouvert && window.__jardinier.essai > e, d.essai, { timeout: 30000 });
      await page.waitForTimeout(200);
      d = await page.evaluate(() => window.__jardinier);
    }
    await bouton(d.bon);
  }
};
