// jeux/kermesse-ecole.test.js
// Une partie complète : neuf manches ; la 3e (prix juste) et la 6e (monnaie) sont ratées exprès (explication).
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 9; m++) {
    await page.waitForFunction((n) => window.__kermesse && window.__kermesse.ouvert && window.__kermesse.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 4) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'kermesse-ecole-question.png') });
    const d = await page.evaluate(() => window.__kermesse);
    const i = m === 2 || m === 5 ? (d.bon + 1) % d.n : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 5) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'kermesse-ecole-erreur.png') });
    }
  }
};
