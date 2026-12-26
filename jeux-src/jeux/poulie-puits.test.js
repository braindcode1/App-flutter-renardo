// jeux/poulie-puits.test.js
// Une partie complète : huit questions ; la 3e est ratée exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__poulie && window.__poulie.ouvert && window.__poulie.manche === n, m, { timeout: 60000 });
    await page.waitForTimeout(250);
    if (m === 0) if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(dossier, 'poulie-puits-question.png') });
    const d = await page.evaluate(() => window.__poulie);
    const i = m === 2 ? (d.bon + 1) % d.n : d.bon;
    await page.locator('#bas button').nth(i).dispatchEvent('pointerdown');
    if (m === 2 || m === 4) {
      await page.waitForTimeout(500);
      if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(dossier, m === 2 ? 'poulie-puits-erreur.png' : 'poulie-puits-palan.png') });
    }
  }
};
