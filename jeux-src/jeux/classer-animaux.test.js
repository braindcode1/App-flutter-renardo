// jeux/classer-animaux.test.js
// Une partie complète : huit animaux ; le 3e est raté exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__classer-animaux'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'classer-animaux-question.png') });
    const d = await page.evaluate(() => window['__classer-animaux']);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await page.mouse.click(d.boutons[i][0], d.boutons[i][1]);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'classer-animaux-erreur.png') });
    }
  }
};
