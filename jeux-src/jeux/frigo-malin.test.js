// jeux/frigo-malin.test.js
// Une partie complète : huit manches ; la 2e (dates, bouton) et la 5e (frigo, toucher un aliment) sont ratées exprès.
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => { const d = window.__frigoMalin; return d && d.ouvert && d.manche === n; }, m, { timeout: 90000 });
    await page.waitForTimeout(300);
    if (m === 0) await capture('frigo-malin-question.png');
    const d = await page.evaluate(() => window.__frigoMalin);
    const i = m === 1 || m === 4 ? (d.bon + 1) % d.nb : d.bon;
    if (d.type === 'A' && d.points[i]) await page.mouse.click(d.points[i][0], d.points[i][1]);
    else await page.locator('#bas button').nth(i).click();
    if(m===1||m===4){await page.waitForTimeout(400);await capture('frigo-malin-erreur.png');await page.waitForFunction(()=>window.__frigoMalin.ouvert&&window.__frigoMalin.reprise,null,{timeout:90000});const r=await page.evaluate(()=>window.__frigoMalin);if(r.mosaique!==12)throw Error('cuisine');await page.locator('#bas button').nth(r.bon).click();}
    if (m === 6) { await page.waitForTimeout(400); await capture('frigo-malin-restes.png'); }
  }
};
