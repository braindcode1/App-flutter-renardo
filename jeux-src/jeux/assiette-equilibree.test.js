// jeux/assiette-equilibree.test.js
// Une partie complète : huit repas ; le 2e (choix parmi 4) et le 6e (le chocolat) sont ratés exprès.
module.exports = async (page) => {
  const path = require('path');
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__assiette-equilibree'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(dossier, 'assiette-equilibree-question.png') });
    const d = await page.evaluate(() => window['__assiette-equilibree']);
    const i = m === 1 || m === 5 ? (d.bon + 1) % d.nb : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 1) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(dossier, 'assiette-equilibree-erreur.png') });
    }
  }
};
