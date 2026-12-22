// jeux/cuerpo-renardeau.test.js
// Une partie complète : huit mots ; le 3e est raté exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__cuerpo && window.__cuerpo.ouvert && window.__cuerpo.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(dossier, 'cuerpo-renardeau-question.png') });
    const d = await page.evaluate(() => window.__cuerpo);
    const i = m === 2 ? (d.bon + 1) % d.choix.length : d.bon;
    await page.locator('#bas button').nth(i).dispatchEvent('pointerdown');
    if (m === 2) { await page.waitForTimeout(350); await page.screenshot({ path: path.join(dossier, 'cuerpo-renardeau-erreur.png') }); }
  }
};
