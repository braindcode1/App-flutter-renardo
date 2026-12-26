// jeux/capteurs-robot.test.js
// Une partie complète : neuf situations ; la 3e et la 7e sont ratées exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => process.env.CAPTURE_INIT==='0'?Promise.resolve():page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  for (let m = 0; m < 9; m++) {
    await page.waitForFunction((n) => {
      const e = window['__capteurs-robot'];
      return e && e.ouvert && e.manche === n;
    }, m, { timeout: 60000 });
    await page.waitForTimeout(250);
    if (m === 0) await capture('capteurs-robot-question.png');
    const d = await page.evaluate(() => window['__capteurs-robot']);
    const i = m === 2 || m === 6 ? (d.bon + 1) % 3 : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 2) { await page.waitForTimeout(500); await capture('capteurs-robot-erreur.png'); }
    if (m === 4) { await page.waitForTimeout(700); await capture('capteurs-robot-demo.png'); }
  }
};
