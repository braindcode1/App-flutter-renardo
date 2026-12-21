// jeux/jardinier-plante.test.js
// Une partie complète : huit plantes ; la 3e et la 6e sont ratées exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__jardinier && window.__jardinier.ouvert && window.__jardinier.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(dossier, 'jardinier-plante-question.png') });
    const d = await page.evaluate(() => window.__jardinier);
    const i = m === 2 || m === 5 ? (d.bon + 1) % 4 : d.bon;
    const bouton = page.locator('#bas button').nth(i);
    const boite = await bouton.boundingBox();
    await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2);
    if (m === 2) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(dossier, 'jardinier-plante-erreur.png') });
    }
  }
};
