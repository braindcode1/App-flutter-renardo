// jeux/marche-saisons.test.js
// Une partie complète : huit produits. Le 3e est raté exprès (pour voir l'explication),
// le 6e est rangé en touchant le panier 3D (le bouton sert de secours si le toucher n'a pas pris).
const path = require('path');
module.exports = async (page) => {
  const TOTAL = 8;
  for (let m = 0; m < TOTAL; m++) {
    await page.waitForFunction((n) => {
      const d = window.__marcheSaisons;
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 90000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'marche-saisons-question.png') });
    const d = await page.evaluate(() => window.__marcheSaisons);
    if (m === 5) {
      const k = d.bonnes[d.bonnes.length - 1];
      await page.mouse.click(d.points[k][0], d.points[k][1]);
      await page.waitForTimeout(400);
      const encore = await page.evaluate((n) => window.__marcheSaisons.ouvert && window.__marcheSaisons.manche === n, m);
      if (!encore) continue;
    }
    const i = m === 2 ? [0, 1, 2, 3].find((k) => !d.bonnes.includes(k)) : d.bonnes[0];
    await page.locator('#bas button').nth(i).click();
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'marche-saisons-erreur.png') });
      await page.waitForFunction(()=>window.__marcheSaisons.ouvert&&window.__marcheSaisons.reprise,null,{timeout:90000});const r=await page.evaluate(()=>window.__marcheSaisons);if(r.fanions!==8)throw Error('marché');await page.locator('#bas button').nth(r.bonnes[0]).click();
    }
  }
};
