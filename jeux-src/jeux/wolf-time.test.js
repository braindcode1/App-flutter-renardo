// jeux/wolf-time.test.js
// Une partie complète : huit heures ; la 3e manche est d'abord ratée exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const MANCHES = 8;
  const attendreManche = (m) => page.waitForFunction(
    (n) => window.__anglais && window.__anglais.ouvert && window.__anglais.manche === n, m, { timeout: 30000 });
  for (let m = 0; m < MANCHES; m++) {
    await attendreManche(m);
    await page.waitForTimeout(250);
    let d = await page.evaluate(() => window.__anglais);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'wolf-time-question.png') });
    if (m === 2) {
      const faux = (d.bon + 1) % 3;
      await page.mouse.click(d.points[faux][0], d.points[faux][1]);
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'wolf-time-erreur.png') });
      await attendreManche(m);
      await page.waitForTimeout(250);
      d = await page.evaluate(() => window.__anglais);
    }
    await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
  }
};
