// jeux/morale-fable.test.js
// Une partie complète : six fables ; la 3e est ratée exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 6; m++) {
    await page.waitForFunction((n) => {
      const d = window.__moraleFable;
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 90000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ timeout:120000, path: path.join(__dirname, '..', 'captures-test', 'morale-fable-question.png') });
    const d = await page.evaluate(() => window.__moraleFable);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ timeout:120000, path: path.join(__dirname, '..', 'captures-test', 'morale-fable-erreur.png') });
      await page.waitForFunction(()=>window.__moraleFable.ouvert&&window.__moraleFable.reprise,null,{timeout:90000});const r=await page.evaluate(()=>window.__moraleFable);if(r.lampions!==7)throw Error('théâtre');await page.mouse.click(...r.points[r.bon]);
    }
  }
};
