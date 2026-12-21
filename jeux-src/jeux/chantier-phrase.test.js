// jeux/chantier-phrase.test.js
// Une partie complète : huit phrases. À la 2e, une brique fausse est touchée exprès (pour voir l'explication),
// puis chaque phrase est construite en touchant les briques dans un ordre correct.
const path = require('path');

module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__chantier);
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__chantier && window.__chantier.ouvert && window.__chantier.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(200);
    if (m === 1) {
      const d = await etat();
      if (d.mauvais >= 0) {
        const p = d.briques[d.mauvais];
        await page.mouse.click(p.x, p.y);
        await page.waitForFunction((e) => window.__chantier.erreurs > e, d.erreurs, { timeout: 10000 });
        await page.waitForTimeout(150);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'chantier-phrase-erreur.png') });
      }
    }
    for (;;) {
      await page.waitForFunction(
        (n) => window.__chantier.manche !== n || window.__chantier.complet || window.__chantier.ouvert,
        m, { timeout: 15000 },
      );
      const d = await etat();
      if (d.manche !== m || d.complet || d.attendu < 0) break;
      const p = d.briques[d.attendu];
      await page.mouse.click(p.x, p.y);
      await page.waitForFunction(
        ([n, k]) => window.__chantier.manche !== n || window.__chantier.pose > k,
        [m, d.pose], { timeout: 10000 },
      );
    }
  }
};
