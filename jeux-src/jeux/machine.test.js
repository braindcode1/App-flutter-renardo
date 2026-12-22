// Une partie complète : huit évènements ; le 3e et le 6e sont ratés exprès (pour voir l'explication).
// CAPTURES=1 node tester.js machine → une capture par évènement dans captures-test/.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `machine-${nom}.png`) }) : null);
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__machine && window.__machine.ouvert && window.__machine.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(300);
    const d = await page.evaluate(() => window.__machine);
    await photo(`q${m + 1}`);
    const i = m === 2 || m === 5 ? (d.bon + 2) % 5 : d.bon;
    await page.click(`#bas button:nth-child(${i + 1})`);
    if (m === 2 || m === 4) { await page.waitForTimeout(150); await photo(`voyage${m + 1}`); await page.waitForTimeout(700); await photo(`reponse${m + 1}`); }
  }
};
