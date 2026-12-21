// jeux/paquets-de-dix.test.js
// Une partie complète : 6 manches. À chaque manche, on fait les paquets de 10 jusqu'à ce qu'il ne reste que des
// unités, puis on choisit le nombre. La 3e réponse est ratée exprès (pour voir l'explication).
const path = require('path');

module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__paquetsDeDix);
  for (let m = 0; m < 6; m++) {
    // phase des paquets : on appuie tant que le jeu demande des paquets
    for (let k = 0; k < 12; k++) {
      await page.waitForFunction((n) => {
        const p = window.__paquetsDeDix;
        return p && p.manche === n && p.libre;
      }, m, { timeout: 30000 });
      const d = await etat();
      if (d.phase === 'nombre') break;
      if (m === 0 && k === 1) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'paquets-de-dix-paquets.png') });
      await page.locator('#bas button').first().click();
    }
    await page.waitForFunction((n) => {
      const p = window.__paquetsDeDix;
      return p && p.manche === n && p.libre && p.phase === 'nombre';
    }, m, { timeout: 30000 });
    await page.waitForTimeout(200);
    const d = await etat();
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'paquets-de-dix-nombre.png') });
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'paquets-de-dix-erreur.png') });
    }
  }
};
