// jeux/juste-prix.test.js
// Une partie complète : huit manches ; la 3e (même quantité) et la 6e (quantités différentes) sont ratées exprès.
// La 1re réponse se fait en touchant le stand, les autres avec les gros boutons.
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__justePrix && window.__justePrix.ouvert && window.__justePrix.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(250);
    if (m === 3) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'juste-prix-aide.png') });
    const d = await page.evaluate(() => window.__justePrix);
    const i = m === 2 || m === 5 ? 1 - d.bon : d.bon;
    if (m === 0) await page.mouse.click(d.points[i][0], d.points[i][1]);
    else await page.locator('#bas button').nth(i).click();
    if (m === 5) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'juste-prix-erreur.png') });
    }
  }
};
