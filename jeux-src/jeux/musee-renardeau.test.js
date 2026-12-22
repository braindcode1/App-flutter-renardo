// jeux/musee-renardeau.test.js
// Une partie complète : neuf tableaux ; le 3e est raté exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `musee-renardeau-${nom}.png`) });
  for (let m = 0; m < 9; m++) {
    await page.waitForFunction((n) => {
      const e = window['__musee-renardeau'];
      return e && e.ouvert && e.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await capture('question');
    const d = await page.evaluate(() => window['__musee-renardeau']);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 2) { await page.waitForTimeout(350); await capture('erreur'); }
  }
};
