// jeux/voyage-pomme.test.js
// Une partie complète : dix manches ; la 3e et la 6e sont ratées exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => window.__voyagePomme && window.__voyagePomme.ouvert && window.__voyagePomme.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    const d = await page.evaluate(() => window.__voyagePomme);
    const i = m === 2 || m === 5 ? (d.bon + 1) % d.nb : d.bon;
    const b = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    if (m === 5) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'voyage-pomme-erreur.png') });
    }
  }
};
