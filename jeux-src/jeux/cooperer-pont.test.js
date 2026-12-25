// jeux/cooperer-pont.test.js
// Une partie complète : huit planches ; la 3e est ratée exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__cooperer-pont'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 120000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(dossier, 'cooperer-pont-question.png') });
    const d = await page.evaluate(() => window['__cooperer-pont']);
    const i = m === 2 ? (d.bon + 1) % d.choix.length : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(dossier, 'cooperer-pont-erreur.png') });
      await page.waitForFunction(()=>window['__cooperer-pont'].ouvert&&window['__cooperer-pont'].reprise,null,{timeout:60000});const r=await page.evaluate(()=>window['__cooperer-pont']);if(r.roseaux!==40)throw Error('rive');await page.locator('#bas button').nth(r.bon).click();
    }
  }
};
