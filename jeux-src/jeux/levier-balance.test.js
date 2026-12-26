// jeux/levier-balance.test.js
// Une partie complète : huit manches. À la 2e, on fait sauter sans bouger le point d'appui (erreur expliquée),
// puis on le place au bon endroit. Les autres manches sont réussies du premier coup.
const path = require('path');
module.exports = async (page) => {
  const cap = (n) => process.env.CAPTURE_INIT==='0'?Promise.resolve():page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `levier-balance-${n}.png`) });
  const attendreOuvert = (m) => page.waitForFunction(
    (n) => window.__levier && window.__levier.ouvert && window.__levier.manche === n, m, { timeout: 60000 });
  for (let m = 0; m < 8; m++) {
    await attendreOuvert(m);
    await page.waitForTimeout(200);
    if (m === 1) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(600);
      await cap('erreur');
      await attendreOuvert(m);
      await page.waitForTimeout(200);
    }
    const d = await page.evaluate(() => window.__levier);
    const touche = d.bonIdx > d.idx ? 'ArrowRight' : 'ArrowLeft';
    for (let i = 0; i < Math.abs(d.bonIdx - d.idx); i++) {
      await page.keyboard.press(touche);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(250);
    if (m === 0) await cap('reglage');
    await page.keyboard.press('Enter');
    if (m === 0) { await page.waitForTimeout(900); await cap('bascule'); }
  }
};
