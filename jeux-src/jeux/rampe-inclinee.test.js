// jeux/rampe-inclinee.test.js
// Une partie complète : huit rampes ; la 3e est ratée exprès (pour voir l'explication), la 5e se joue en touchant la rampe.
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__rampe-inclinee'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await capture('rampe-inclinee-question.png');
    const d = await page.evaluate(() => window['__rampe-inclinee']);
    const i = m === 2 ? 1 - d.bon : d.bon;
    if (m === 4) await page.mouse.click(d.points[i][0], d.points[i][1]);
    else await page.locator('#bas button').nth(i).click();
    if (m === 2) { await page.waitForTimeout(1400); await capture('rampe-inclinee-erreur.png'); }
  }
};
