// Une partie complète : dix indices ; le 3e et le 6e sont ratés exprès (pour voir l'explication).
// CAPTURES=1 node tester.js paysages → une capture par question dans captures-test/.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `paysages-${nom}.png`) }) : null);
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => window.__paysages && window.__paysages.ouvert && window.__paysages.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(350);
    const d = await page.evaluate(() => window.__paysages);
    await photo(`q${m + 1}`);
    if (m === 0) {await page.locator('#bas button').first().click();await page.locator('#bas button').nth(1).click();} // 🔊 : Renardeau relit l'indice
    const i = m === 2 || m === 5 ? (d.bon + 1) % 3 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 2 || m === 5 || m === 6) { await page.waitForTimeout(500); await photo(`reponse${m + 1}`); }
  }
  const d=await page.evaluate(()=>window.__paysages);if(d.indicesUtilises!==1||d.decor!=='carnet-voyage'||d.visites<5)throw Error('carnet/indice non vérifié');
};
