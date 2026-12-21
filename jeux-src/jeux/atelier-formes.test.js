// jeux/atelier-formes.test.js
// Une partie complète : huit dessins ; le 2e et le 6e sont d'abord ratés exprès (pour voir l'explication),
// puis réussis. On photographie l'erreur et le premier tableau encadré.
const path = require('path');

module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__atelier-formes']);
  const attendre = (m) => page.waitForFunction((n) => {
    const s = window['__atelier-formes'];
    return s && s.ouvert && s.manche === n;
  }, m, { timeout: 30000 });

  for (let m = 0; m < 8; m++) {
    await attendre(m);
    await page.waitForTimeout(200);
    let d = await lire();
    if (m === 1 || m === 5) {
      await page.locator('#bas button').nth((d.bon + 1) % 4).click();
      await page.waitForTimeout(300);
      if (m === 1) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'atelier-formes-erreur.png') });
      await attendre(m);
      await page.waitForTimeout(150);
      d = await lire();
    }
    await page.locator('#bas button').nth(d.bon).click();
    if (m === 3) {
      await page.waitForFunction(() => window['__atelier-formes'] && window['__atelier-formes'].encadre, null, { timeout: 30000 });
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'atelier-formes-tableau.png') });
    }
  }
};
