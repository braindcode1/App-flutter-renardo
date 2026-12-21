// jeux/perdu-trouve.test.js
// Une partie complète : dix situations ; la 3e est d'abord ratée exprès (explication, puis on réessaie).
module.exports = async (page) => {
  const path = require('path');
  const lire = () => page.evaluate(() => window['__perdu-trouve']);
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => { const d = window['__perdu-trouve']; return d && d.ouvert && d.manche === n && d.essai === 0; }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    let d = await lire();
    if (m === 2) {
      await page.locator('#bas button').nth((d.bon + 1) % d.nombre).click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'perdu-trouve-erreur.png') });
      await page.waitForFunction((n) => { const e = window['__perdu-trouve']; return e && e.ouvert && e.manche === n && e.essai === 1; }, m, { timeout: 30000 });
      await page.waitForTimeout(250);
      d = await lire();
    }
    await page.locator('#bas button').nth(d.bon).click();
  }
  await page.waitForFunction(() => window['__perdu-trouve'] && window['__perdu-trouve'].fini, null, { timeout: 30000 });
};
