// jeux/vivant-ou-pas.test.js
// Une partie complète : huit éléments ; le 3e et le 6e sont mal rangés exprès (pour voir l'explication),
// le 7e est rangé en touchant le panier (si le toucher ne passe pas, on utilise le bouton).
const path = require('path');
module.exports = async (page) => {
  const N = 8;
  for (let m = 0; m < N; m++) {
    await page.waitForFunction((n) => {
      const d = window.__vivantOuPas;
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'vivant-ou-pas-question.png') });
    const d = await page.evaluate(() => window.__vivantOuPas);
    let vivant = d.vivant;
    if (m === 2 || m === 5) vivant = !vivant;
    const i = vivant ? 0 : 1;
    if (m === 6) {
      const p = d.paniers[i];
      await page.mouse.click(p[0], p[1]);
      await page.waitForTimeout(200);
      const encore = await page.evaluate((n) => window.__vivantOuPas.ouvert && window.__vivantOuPas.manche === n, m);
      if (encore) await page.locator('#bas button').nth(i).click();
    } else {
      await page.locator('#bas button').nth(i).click();
    }
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'vivant-ou-pas-erreur.png') });
    }
  }
};
