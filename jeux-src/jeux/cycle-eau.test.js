// jeux/cycle-eau.test.js
// Une partie complète : dix manches (deux tours du cycle) ; la 3e et la 8e sont ratées exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => window.__cycleEau && window.__cycleEau.ouvert && window.__cycleEau.manche === n, m, { timeout: 60000 });
    await page.waitForTimeout(250);
    if (m === 0) if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'cycle-eau-question.png') });
    const d = await page.evaluate(() => window.__cycleEau);
    const i = m === 2 || m === 7 ? (d.bon + 2) % 5 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 2) {
      await page.waitForTimeout(350);
      if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'cycle-eau-erreur.png') });
    }
  }
};
