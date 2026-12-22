// jeux/numeros-urgence.test.js
// Une partie complète : neuf manches ; la 2e et la 6e sont ratées exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const etat = () => page.evaluate(() => window.__numerosUrgence);
  for (let m = 0; m < 9; m++) {
    await page.waitForFunction((n) => window.__numerosUrgence && window.__numerosUrgence.ouvert && window.__numerosUrgence.manche === n, m, { timeout: 25000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'numeros-urgence-question.png') });
    const d = await etat();
    let i = d.bons[0];
    if (m === 1 || m === 5) {
      for (let k = 0; k < d.nb; k++) if (!d.bons.includes(k)) { i = k; break; }
    }
    await page.locator('#bas button').nth(i).click();
    if (m === 1) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'numeros-urgence-erreur.png') });
    }
  }
};
