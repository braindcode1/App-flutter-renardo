// jeux/petit-paleontologue.test.js
// Une partie complète : six fouilles. On frotte chaque rangée de sable, puis on choisit le nom.
// La 3e réponse est ratée exprès (pour voir l'explication).
const path = require('path');
const CLE = '__petit-paleontologue';

module.exports = async (page) => {
  const etat = () => page.evaluate((k) => window[k], CLE);
  for (let m = 0; m < 6; m++) {
    await page.waitForFunction(([k, n]) => { const d = window[k]; return d && d.phase === 'fouille' && d.manche === n; }, [CLE, m], { timeout: 30000 });
    await page.waitForTimeout(200);
    for (let essai = 0; essai < 8; essai++) {
      const d = await etat();
      if (d.phase !== 'fouille') break;
      for (const rang of d.rangs) {
        await page.mouse.move(rang[0][0] - 30, rang[0][1]);
        await page.mouse.down();
        await page.mouse.move(rang[1][0] + 30, rang[1][1], { steps: 12 });
        await page.mouse.up();
        await page.waitForTimeout(60);
      }
      if (m === 0 && essai === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'petit-paleontologue-fouille.png') });
      await page.waitForTimeout(150);
    }
    await page.waitForFunction((k) => { const d = window[k]; return d && d.phase === 'nom' && d.ouvert; }, CLE, { timeout: 20000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'petit-paleontologue-nom.png') });
    const d = await etat();
    const i = m === 2 ? (d.bon + 1) % d.noms.length : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'petit-paleontologue-erreur.png') });
    }
  }
};
