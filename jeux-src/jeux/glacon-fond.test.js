const H=require('../lot56-65.aide.cjs');
// jeux/glacon-fond.test.js
// Une partie complète : huit manches ; le premier appui des manches 2 et 6 est fait exprès dans le mauvais sens
// (pour voir l'explication), puis on corrige.
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__glacon-fond']);
  const appuyer = async (i) => {
    const b = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  let appuis = 0;
  for (let m = 0; m < 8; m++) {
    let premier = true;
    for (;;) {
      await page.waitForFunction((n) => {
        const d = window['__glacon-fond'];
        return !!d && (d.fini || d.manche > n || (d.ouvert && d.manche === n));
      }, m, { timeout: 30000 });
      const d = await lire();
      if (d.fini || d.manche !== m) break;
      await page.waitForTimeout(120);
      let dir = d.besoin;
      const exprès = premier && (m === 1 || m === 5);
      if (exprès) dir = -dir;
      premier = false;
      await appuyer(dir > 0 ? 0 : 1);
      await page.waitForFunction(() => !window['__glacon-fond'].ouvert, null, { timeout: 5000 });
      if (exprès && m === 1) {
        await page.waitForTimeout(500);
        await H.capturer(page,'glacon-fond','erreur');
      }
      if (++appuis > 40) throw new Error("trop d'appuis");
    }
  }
  await H.fin(page,'glacon-fond',6);
};
