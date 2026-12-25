// jeux/kermesse-ecole.test.js
// Une partie complète : neuf manches ; la 3e (prix juste) et la 6e (monnaie) sont ratées exprès (explication).
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 9; m++) {
    await page.waitForFunction((n) => window.__kermesse && window.__kermesse.ouvert && window.__kermesse.manche === n, m, { timeout: 90000 });
    await page.waitForTimeout(250);
    if (m === 4) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'kermesse-ecole-question.png') });
    const d = await page.evaluate(() => window.__kermesse);
    const i = m === 2 || m === 5 ? (d.bon + 1) % d.n : d.bon;
    await page.locator('#bas button').nth(i).click();
    if(m===2||m===5) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'kermesse-ecole-erreur.png') });
      await page.waitForFunction(()=>window.__kermesse.ouvert&&window.__kermesse.reprise,null,{timeout:90000});const r=await page.evaluate(()=>window.__kermesse);if(r.fanions!==8)throw Error('stand');await page.locator('#bas button').nth(r.bon).click();
    }
  }
};
