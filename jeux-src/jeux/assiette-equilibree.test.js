const H=require('../lot56-65.aide.cjs');
// jeux/assiette-equilibree.test.js
// Une partie complète : huit repas ; le 2e (choix parmi 4) et le 6e (le chocolat) sont ratés exprès.
module.exports = async (page) => {
  const path = require('path');
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__assiette-equilibree'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await H.capturer(page,'assiette-equilibree','question');
    const d = await page.evaluate(() => window['__assiette-equilibree']);
    const i = m === 1 || m === 5 ? (d.bon + 1) % d.nb : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 1) {
      await page.waitForTimeout(400);
      await H.capturer(page,'assiette-equilibree','erreur');
    }
    if(m===1||m===5){
      await page.waitForFunction(n=>window['__assiette-equilibree']?.ouvert&&window['__assiette-equilibree'].manche===n&&window['__assiette-equilibree'].erreur,m,{timeout:30000});
      const r=await page.evaluate(()=>window['__assiette-equilibree']);await page.locator('#bas button').nth(r.bon).click();
    }
  }
  await H.fin(page,'assiette-equilibree',6);
};
