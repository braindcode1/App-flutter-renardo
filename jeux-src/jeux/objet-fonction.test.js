// jeux/objet-fonction.test.js
// Une partie complète : huit objets ; le 3e est raté exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__objet-fonction'];
      return d && d.ouvert && d.manche === n && d.points.length === 4;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(dossier, 'objet-fonction-question.png') });
    const d = await page.evaluate(() => window['__objet-fonction']);
    const i = m === 2 ? (d.bon + 1) % d.points.length : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 2) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(dossier, 'objet-fonction-erreur.png') });
    }
  }
};
