// jeux/ronde-des-mois.test.js
// Une partie complète : huit manches (4 mois à replacer, 4 « avant / après ») ; la 2e et la 6e sont ratées exprès.
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__rondeDesMois && window.__rondeDesMois.ouvert && window.__rondeDesMois.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'ronde-des-mois-question.png') });
    const d = await page.evaluate(() => window.__rondeDesMois);
    const pts = await page.evaluate(() => [...document.querySelectorAll('#bas button')].map((b) => {
      const r = b.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }));
    const i = m === 1 || m === 5 ? (d.bon + 1) % pts.length : d.bon;
    await page.mouse.click(pts[i][0], pts[i][1]);
    if (m === 5) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'ronde-des-mois-erreur.png') });
    }
  }
};
