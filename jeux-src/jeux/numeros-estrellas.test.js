// jeux/numeros-estrellas.test.js
// Une partie complète de huit manches. La 2e et la 5e sont ratées exprès, pour voir l'explication.
module.exports = async (page) => {
  const cle = '__numeros-estrellas';
  const path = require('path');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction(([c, n]) => window[c] && window[c].ouvert && window[c].manche === n, [cle, m], { timeout: 20000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'numeros-estrellas-question.png') });
    const d = await page.evaluate((c) => window[c], cle);
    const i = m === 1 || m === 4 ? (d.bon + 1) % 3 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 1) { await page.waitForTimeout(350); await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'numeros-estrellas-erreur.png') }); }
  }
};
