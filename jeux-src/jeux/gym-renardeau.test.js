// jeux/gym-renardeau.test.js
// Une partie complète : sept manches ; à la 3e, le 2e mouvement est raté exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__gym-renardeau']);
  for (let m = 0; m < 7; m++) {
    await page.waitForFunction((n) => { const d = window['__gym-renardeau']; return d && d.ouvert && d.manche === n; }, m, { timeout: 30000 });
    let d = await lire();
    const n = d.longueur;
    for (let k = 0; k < n; k++) {
      await page.waitForFunction(([mm, p]) => { const d = window['__gym-renardeau']; return d && d.ouvert && d.manche === mm && d.pos === p; }, [m, k], { timeout: 20000 });
      d = await lire();
      if (m === 0 && k === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'gym-renardeau-question.png') });
      const rate = m === 2 && k === 1;
      const i = rate ? (d.attendu + 1) % 4 : d.attendu;
      await page.mouse.click(d.boutons[i][0], d.boutons[i][1]);
      if (rate) {
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'gym-renardeau-erreur.png') });
        break;
      }
      await page.waitForTimeout(120);
    }
  }
};
