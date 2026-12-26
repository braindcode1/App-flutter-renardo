const H=require('../lot56-65.aide.cjs');
// jeux/metamorphose.test.js
// Une partie complète : huit étapes ; la 2e (papillon) et la 6e (grenouille) sont d'abord ratées exprès.
const path = require('path');
module.exports = async (page) => {
  const ouverte = (n) => page.waitForFunction((m) => window.__metamorphose && window.__metamorphose.ouvert && window.__metamorphose.manche === m, n, { timeout: 30000 });
  for (let m = 0; m < 8; m++) {
    await ouverte(m);
    await page.waitForTimeout(450);
    if(m===0)await page.locator('#bas button').nth(1).click();
    if (m === 0) await H.capturer(page,'metamorphose','question');
    let d = await page.evaluate(() => window.__metamorphose);
    if ((m === 1 || m === 5) && d.faux >= 0) {
      await page.mouse.click(d.points[d.faux][0], d.points[d.faux][1]);
      await page.waitForTimeout(300);
      await H.capturer(page,'metamorphose','erreur');
      await ouverte(m);
      await page.waitForTimeout(450);
      d = await page.evaluate(() => window.__metamorphose);
    }
    await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
    await page.waitForTimeout(300);
  }
  await H.fin(page,'metamorphose',6);
};
