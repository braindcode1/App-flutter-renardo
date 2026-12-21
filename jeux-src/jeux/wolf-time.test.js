// jeux/wolf-time.test.js
// Une partie complète : huit heures ; la 2e est d'abord ratée exprès (pour voir l'explication), puis réussie.
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__anglais && window.__anglais.ouvert && window.__anglais.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    let d = await page.evaluate(() => window.__anglais);
    if (m === 1) {
      const faux = (d.bon + 1) % 3;
      await page.mouse.click(d.points[faux][0], d.points[faux][1]);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'wolf-time-erreur.png') });
      await page.waitForFunction(() => window.__anglais && window.__anglais.ouvert && window.__anglais.manche === 1, null, { timeout: 30000 });
      await page.waitForTimeout(250);
      d = await page.evaluate(() => window.__anglais);
    }
    await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
    await page.waitForTimeout(300);
  }
};
