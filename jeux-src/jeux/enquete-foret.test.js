// jeux/enquete-foret.test.js
// Une partie complète : six enquêtes. Au tout premier indice, on touche exprès un animal qui reste suspect
// (pour voir l'explication), puis on écarte chaque fois un animal qui ne va pas avec l'indice.
const path = require('path');
module.exports = async (page) => {
  let derniere = -1, erreurFaite = false, capture = false;
  for (let n = 0; n < 200; n++) {
    await page.waitForFunction((e) => {
      const d = window.__enqueteForet;
      return d && (d.fini || (d.ouvert && d.etape !== e));
    }, derniere, { timeout: 90000 });
    const d = await page.evaluate(() => window.__enqueteForet);
    if (d.fini) return;
    derniere = d.etape;
    if(n===0){await page.locator('#bas button').nth(1).click();await page.waitForFunction(()=>window.__enqueteForet.indices===1);if(d.carreaux!==12)throw Error('nappe');}
    await page.waitForTimeout(150);
    if (!capture) {
      capture = true;
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'enquete-foret-indice.png') });
    }
    let i = d.aEcarter[0];
    if (!erreurFaite && d.manche === 0 && d.garder.length) { i = d.garder[0]; erreurFaite = true; }
    if (i === undefined) continue;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (erreurFaite && n === 0) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'enquete-foret-erreur.png') });
    }
  }
};
