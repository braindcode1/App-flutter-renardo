// jeux/melange-sucre.test.js
// Une partie complète : huit manches ; la 4e est ratée exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__melange-sucre'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 60000 });
    await page.waitForTimeout(200);
    const d = await page.evaluate(() => window['__melange-sucre']);
    if (m === 0) if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(dossier, 'melange-sucre-question.png') });
    const bon = d.dissout ? 0 : 1;
    const i = m === 3 ? 1 - bon : bon;
    await page.mouse.click(d.boutons[i][0], d.boutons[i][1]);
    if (m === 3) {
      await page.waitForTimeout(1300);
      if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(dossier, 'melange-sucre-erreur.png') });
    }
  }
};
