// jeux/champ-assiette.test.js
// Une partie complète : on touche les étapes dans l'ordre ; la 1re étape des voyages 2 et 4 est ratée exprès
// (pour voir l'explication), puis corrigée.
module.exports = async (page) => {
  const rates = new Set();
  for (let n = 0; n < 80; n++) {
    await page.waitForFunction(() => window.__champ && (window.__champ.ouvert || window.__champ.fini), null, { timeout: 30000 });
    const d = await page.evaluate(() => window.__champ);
    if (d.fini) break;
    let i = d.bon;
    if ((d.manche === 1 || d.manche === 3) && d.etape === 0 && !rates.has(d.manche) && d.nb > 1) {
      i = (d.bon + 1) % d.nb;
      rates.add(d.manche);
    }
    await page.locator('#bas button').nth(i).click();
    if (d.manche === 1 && rates.has(1) && d.etape === 0 && i !== d.bon) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'champ-assiette-erreur.png') });
    }
    await page.waitForFunction((c) => window.__champ.coup > c || window.__champ.fini, d.coup, { timeout: 30000 });
  }
};
