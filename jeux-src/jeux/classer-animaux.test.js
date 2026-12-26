const H=require('../lot56-65.aide.cjs');
// jeux/classer-animaux.test.js
// Une partie complète : huit animaux ; le 3e est raté exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__classer-animaux'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await H.capturer(page,'classer-animaux','question');
    const d = await page.evaluate(() => window['__classer-animaux']);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await page.mouse.click(d.boutons[i][0], d.boutons[i][1]);
    if (m === 2) {
      await page.waitForTimeout(400);
      await H.capturer(page,'classer-animaux','erreur');
    }
    if(m===2){
      await page.waitForFunction(n=>window['__classer-animaux']?.ouvert&&window['__classer-animaux'].manche===n&&window['__classer-animaux'].erreur,m,{timeout:30000});
      const r=await page.evaluate(()=>window['__classer-animaux']);await page.locator('#bas button').nth(r.bon).click();
    }
  }
  await H.fin(page,'classer-animaux',7);
};
