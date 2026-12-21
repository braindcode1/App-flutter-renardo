// jeux/casa-pieces.test.js
// Une partie complète : huit objets à ranger ; le 2e et le 5e vont exprès dans une mauvaise pièce (explication).
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `casa-pieces-${nom}.png`) });
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__casa-pieces'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await capture('question');
    const d = await page.evaluate(() => window['__casa-pieces']);
    const i = (m === 1 || m === 4) && d.faux >= 0 ? d.faux : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 4) { await page.waitForTimeout(400); await capture('erreur'); }
  }
};
