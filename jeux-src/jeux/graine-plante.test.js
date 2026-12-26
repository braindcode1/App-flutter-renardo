const H=require('../lot56-65.aide.cjs');
// jeux/graine-plante.test.js
// Une partie complète : six manches de quatre étapes ; à la 2e manche, on touche d'abord la fleur (erreur expliquée).
const path = require('path');
module.exports = async (page) => {
  const pret = (m, e) => page.waitForFunction(([m, e]) => {
    const d = window['__graine-plante'];
    return d && d.ouvert && d.manche === m && d.etape === e;
  }, [m, e], { timeout: 20000 });
  const etat = () => page.evaluate(() => window['__graine-plante']);
  for (let m = 0; m < 6; m++) {
    for (let e = 0; e < 4; e++) {
      await pret(m, e);
      await page.waitForTimeout(200);
      let d = await etat();
      if (m === 0 && e === 0) await H.capturer(page,'graine-plante','question');
      if (m === 1 && e === 0) {
        const faux = d.ordre.indexOf(3);
        await page.mouse.click(d.points[faux][0], d.points[faux][1]);
        await page.waitForTimeout(300);
        await H.capturer(page,'graine-plante','erreur');
        await pret(m, e);
        await page.waitForTimeout(1600);
        d = await etat();
      }
      if(e===3)await page.locator('#bas button').nth(d.bon).click();else await page.mouse.click(...d.points[d.bon]);
    }
  }
  await H.fin(page,'graine-plante',23);
};
