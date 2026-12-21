// jeux/coffre-secrets.test.js
// Une partie complète : huit cartes ; la 3e est ratée exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__coffreSecrets && window.__coffreSecrets.ouvert && window.__coffreSecrets.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'coffre-secrets-question.png') });
    const d = await page.evaluate(() => window.__coffreSecrets);
    const i = m === 2 ? 1 - d.bon : d.bon;
    await page.mouse.click(d.boutons[i][0], d.boutons[i][1]);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'coffre-secrets-erreur.png') });
    }
  }
};
