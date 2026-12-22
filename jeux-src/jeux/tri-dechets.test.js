// jeux/tri-dechets.test.js
// Une partie complète : huit déchets ; le 3e et le 6e sont mal triés exprès (pour voir l'explication),
// le 4e est trié en touchant le bac (et non le bouton).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const e = window['__tri-dechets'];
      return e && e.ouvert && e.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'tri-dechets-question.png') });
    const d = await page.evaluate(() => window['__tri-dechets']);
    const i = m === 2 || m === 5 ? (d.bon + 1) % 4 : d.bon;
    if (m === 3) await page.mouse.click(d.points[i][0], d.points[i][1]);
    else await page.locator('#bas button').nth(i).click();
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'tri-dechets-erreur.png') });
    }
  }
};
