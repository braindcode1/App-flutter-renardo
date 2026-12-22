// jeux/besoin-envie.test.js
// Une partie complète : huit cartes ; la 3e est rangée dans le mauvais bac exprès, pour voir l'explication.
// Si la 3e est une carte « ça dépend », les deux bacs sont justes et l'on garde le premier.
const path = require('path');

module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__besoin-envie'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'besoin-envie-carte.png') });
    const d = await page.evaluate(() => window['__besoin-envie']);
    let choix = d.bonne === 'envie' ? 1 : 0;
    if (m === 2 && d.bonne !== 'deux') choix = 1 - choix;
    await page.locator('#bas button').nth(choix).click();
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'besoin-envie-erreur.png') });
    }
  }
};
