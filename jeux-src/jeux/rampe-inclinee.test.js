const H=require('../lot56-65.aide.cjs');
// jeux/rampe-inclinee.test.js
// Une partie complète : huit manches ; la 3e est ratée exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__rampe && window.__rampe.ouvert && window.__rampe.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    const d = await page.evaluate(() => window.__rampe);
    const i = m === 2 ? (d.bon + 1) % d.nb : d.bon;
    const b = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    if (m === 0) {
      await page.waitForTimeout(700);
      await H.capturer(page,'rampe-inclinee','montee');
    }
    if(m===2){
      await page.waitForFunction(([k,n])=>window[k]?.ouvert&&window[k].manche===n&&window[k].erreur,['__rampe',m],{timeout:60000});
      const r=await page.evaluate(k=>window[k],'__rampe');
      await page.locator('#bas button').nth(r.bon).click();
    }
  }
  await H.fin(page,'rampe-inclinee',7);
};
