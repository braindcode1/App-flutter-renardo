// jeux/trois-etats.test.js
// Une partie complète : neuf manches. On touche les bocaux une manche sur deux, les gros boutons les autres fois.
// La 3e manche est ratée exprès, pour voir l'explication.
module.exports = async (page) => {
  const path = require('path');
  const cle = '__trois-etats';
  for (let m = 0; m < 9; m++) {
    await page.waitForFunction(([c, n]) => window[c] && window[c].ouvert && window[c].manche === n, [cle, m], { timeout: 25000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'trois-etats-question.png') });
    const d = await page.evaluate((c) => window[c], cle);
    const k = m === 2 ? (d.bon + 1) % 3 : d.bon;
    if (m % 2 === 0) await page.mouse.click(d.points[k][0], d.points[k][1]);
    else await page.locator('#bas button').nth(k).click();
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'trois-etats-erreur.png') });
    }
  }
};
