// jeux/derniere-etoile.test.js
// Une partie complète : pendant les deux manches d'essai, l'enfant prend 1 étoile à chaque fois ;
// ensuite il suit la stratégie calculée par le jeu (laisser un multiple de 4).
const path = require('path');
module.exports = async (page) => {
  let dernier = -1;
  for (let i = 0; i < 120; i++) {
    await page.waitForFunction(
      (c) => window.__derniere && (window.__derniere.fini || (window.__derniere.ouvert && window.__derniere.coup > c)),
      dernier,
      { timeout: 40000 },
    );
    const d = await page.evaluate(() => window.__derniere);
    if (d.fini) return;
    dernier = d.coup;
    await page.waitForTimeout(200);
    if (i === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'derniere-etoile-tour.png') });
    const k = d.manche < 2 ? 1 : d.conseil;
    await page.locator('#bas button', { hasText: `Prendre ${k}` }).click();
  }
};
