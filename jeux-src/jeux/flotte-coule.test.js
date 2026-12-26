// jeux/flotte-coule.test.js
// Une partie complète : huit objets ; la 3e prédiction est fausse exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__flotte-coule'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 60000 });
    await page.waitForTimeout(200);
    if (m === 0) if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(dossier, 'flotte-coule-question.png') });
    const d = await page.evaluate(() => window['__flotte-coule']);
    let i = d.flotte ? 0 : 1;
    if (m === 2) i = 1 - i;
    await page.locator('#bas button').nth(i).click();
    if (m === 2) {
      await page.waitForTimeout(1200);
      if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(dossier, 'flotte-coule-erreur.png') });
    }
  }
};
