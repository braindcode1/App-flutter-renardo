// jeux/semana-train.test.js
// Une partie complète : huit wagons ; le 3e et le 6e sont ratés exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__semanaTrain && window.__semanaTrain.ouvert && window.__semanaTrain.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(200);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'semana-train-question.png') });
    const d = await page.evaluate(() => window.__semanaTrain);
    const i = m === 2 || m === 5 ? (d.bon + 1) % 3 : d.bon;
    const b = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'semana-train-erreur.png') });
    }
  }
};
