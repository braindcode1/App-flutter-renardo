// jeux/ville-campagne.test.js
// Une partie complète : neuf éléments à ranger. Le 3e est rangé exprès au mauvais endroit (pour voir l'explication),
// le 5e est rangé en touchant le paysage au lieu du bouton.
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  await page.waitForFunction(() => window['__ville-campagne'] && window['__ville-campagne'].total > 0, null, { timeout: 20000 });
  const total = await page.evaluate(() => window['__ville-campagne'].total);
  for (let m = 0; m < total; m++) {
    await page.waitForFunction((n) => {
      const s = window['__ville-campagne'];
      return s && s.ouvert && s.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await capture('ville-campagne-question.png');
    const d = await page.evaluate(() => window['__ville-campagne']);
    if (m === 2) {
      await page.locator('#bas button').nth((d.bon + 1) % 3).click();
      await page.waitForTimeout(400);
      await capture('ville-campagne-erreur.png');
    } else if (m === 4) {
      await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
    } else {
      await page.locator('#bas button').nth(d.bon).click();
    }
  }
};
