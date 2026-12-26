// jeux/echec-et-mat.test.js
// Une partie complète : au premier problème, un coup qui ne fait pas mat (pour voir l'explication), puis le bon coup ;
// ensuite, le coup qui fait mat à chaque problème.
module.exports = async (page) => {
  const path = require('path');
  let etape = 0;
  const attendre = async () => {
    await page.waitForFunction((e) => window.__echec && window.__echec.ouvert && window.__echec.etape > e, etape, { timeout: 90000 });
    await page.waitForTimeout(200);
    const d = await page.evaluate(() => window.__echec);
    etape = d.etape;
    return d;
  };
  const jouer = async (coup) => {
    await page.mouse.click(coup[0][0], coup[0][1]);
    await page.waitForTimeout(200);
    await page.mouse.click(coup[1][0], coup[1][1]);
  };
  let d = await attendre();
  const total = d.total;
  for (let m = 0; m < total; m++) {
    if (m > 0) d = await attendre();
    if (m === 0) {
      await page.locator('#bas button').click();await page.waitForFunction(()=>window.__echec.indices===1);if(d.coins!==4)throw Error('échiquier');
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'echec-et-mat-question.png') });
      if (d.faux) {
        await jouer(d.faux);
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'echec-et-mat-erreur.png') });
        d = await attendre();
      }
    }
    await jouer(d.sol);
  }
};
