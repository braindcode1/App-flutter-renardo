// jeux/gare-des-temps.test.js
// Une partie complète : huit trains ; le 3e est envoyé exprès sur un mauvais quai (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__gareDesTemps && window.__gareDesTemps.ouvert && window.__gareDesTemps.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'gare-des-temps-question.png') });
    const d = await page.evaluate(() => window.__gareDesTemps);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'gare-des-temps-erreur.png') });
    }
  }
};
