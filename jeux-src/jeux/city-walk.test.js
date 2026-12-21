// jeux/city-walk.test.js
// Une partie complète : 8 carrefours ; au 3e, une mauvaise flèche est touchée exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__anglais && window.__anglais.ouvert && window.__anglais.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    let d = await page.evaluate(() => window.__anglais);
    if (m === 2) {
      const faux = (d.bon + 1) % 3;
      await page.mouse.click(d.points[faux][0], d.points[faux][1]);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'city-walk-erreur.png') });
      await page.waitForFunction((n) => window.__anglais.ouvert && window.__anglais.manche === n, m, { timeout: 30000 });
      await page.waitForTimeout(250);
      d = await page.evaluate(() => window.__anglais);
    }
    await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
  }
};
