// jeux/trois-sources.test.js
// Une partie complète : sept enquêtes ; on interroge les trois sources, puis on choisit. La 3e est ratée exprès.
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 7; m++) {
    await page.waitForFunction((n) => window.__troisSources && window.__troisSources.ouvert && window.__troisSources.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    for (let s = 0; s < 3; s++) {
      const d = await page.evaluate(() => window.__troisSources);
      await page.mouse.click(d.points[s][0], d.points[s][1]);
      await page.waitForFunction((k) => window.__troisSources.demandes[k], s, { timeout: 10000 });
      await page.waitForTimeout(150);
    }
    await page.waitForFunction(() => window.__troisSources.choix, null, { timeout: 10000 });
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'trois-sources-sources.png') });
    const d = await page.evaluate(() => window.__troisSources);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 2) { await page.waitForTimeout(400); await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'trois-sources-erreur.png') }); }
  }
};
