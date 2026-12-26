const H=require('../lot56-65.aide.cjs');
// jeux/appel-112.test.js
// Une partie complète : dix questions ; la 2e et la 6e sont ratées exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const capture=(nom)=>H.capturer(page,'appel-112',nom.includes('erreur')?'erreur':'question');
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => window.__appel112 && window.__appel112.ouvert && window.__appel112.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(300);
    if (m === 0) await capture('appel-112-question.png');
    const d = await page.evaluate(() => window.__appel112);
    const i = m === 1 || m === 5 ? (d.bon + 1) % d.n : d.bon;
    const boutons = await page.$$('#bas button');
    const b = await boutons[i].boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    if (m === 1) { await page.waitForTimeout(400); await capture('appel-112-erreur.png'); }
    if(m===1||m===5){
      await page.waitForFunction(([k,n])=>window[k]?.ouvert&&window[k].manche===n&&window[k].erreur,['__appel112',m],{timeout:60000});
      const r=await page.evaluate(k=>window[k],'__appel112');
      await page.locator('#bas button').nth(r.bon).click();
    }
  }
  await page.waitForFunction(() => window.__appel112 && window.__appel112.fini, null, { timeout: 30000 });
  await H.fin(page,'appel-112',8);
};
