// jeux/hola-amigos.test.js
// Une partie complète : huit animaux ; la 3e réponse est ratée exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__hola-amigos'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 40000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'hola-amigos-question.png') });
    const d = await page.evaluate(() => window['__hola-amigos']);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'hola-amigos-erreur.png') });
    }
  }
};
