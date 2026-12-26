// jeux/horloge-village.test.js
// Une partie complète : huit manches ; la 4e est ratée exprès (une heure de trop) pour voir l'explication.
const path = require('path');
module.exports = async (page) => {
  const appuyer = async (i) => {
    const p = await page.evaluate((k) => {
      const r = document.querySelectorAll('#bas button')[k].getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }, i);
    await page.mouse.click(p[0], p[1]);
    await page.waitForTimeout(70);
  };
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__horloge && window.__horloge.ouvert && window.__horloge.manche === n, m, { timeout: 90000 });
    await page.waitForTimeout(200);
    const d = await page.evaluate(() => window.__horloge);
    const diff = (((d.cible - d.t) % 720) + 720) % 720;
    const grandes = (diff % 60) / 15;
    const petites = Math.floor(diff / 60);
    for (let k = 0; k < grandes; k++) await appuyer(2);
    if (petites <= 6) { for (let k = 0; k < petites; k++) await appuyer(1); }
    else { for (let k = 0; k < 12 - petites; k++) await appuyer(0); }
    if (m === 3) await appuyer(1); // erreur exprès
    if (m === 5) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'horloge-village-reglage.png') });
    }
    await appuyer(3);
    if (m === 3) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'horloge-village-erreur.png') });
      await page.waitForFunction(()=>window.__horloge.ouvert&&window.__horloge.reprise,null,{timeout:90000});const r=await page.evaluate(()=>window.__horloge);if(r.paves!==45)throw Error('place');await appuyer(0);await appuyer(3);
    }
  }
};
