// jeux/mercado-comida.test.js
// Une partie complète : huit clients ; le 3e est raté exprès (pour voir l'explication « No me gusta… »).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__mercado && window.__mercado.ouvert && window.__mercado.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'mercado-comida-question.png') });
    const d = await page.evaluate(() => window.__mercado);
    const i = m === 2 ? (d.bon + 1) % d.points.length : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'mercado-comida-erreur.png') });
    }
  }
};
