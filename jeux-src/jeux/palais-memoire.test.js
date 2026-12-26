// jeux/palais-memoire.test.js
// Une partie complète : 3 objets, puis 5. La 5e question est ratée exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__palais-memoire']);
  let m = 0;
  for (const [r, n] of [[0, 3], [1, 5]]) {
    await page.waitForFunction((t) => { const s = window['__palais-memoire']; return s && s.phase === 'regarde' && s.tour === t; }, r, { timeout: 90000 });
    await page.waitForTimeout(300);
    if (r === 1) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'palais-memoire-regarde.png') });
    if(r===0){await page.locator('#bas button').nth(1).click();await page.waitForFunction(()=>window['__palais-memoire'].repetitions===1);const s=await lire();if(s.pasJardin!==5)throw Error('allée');}
    await page.locator('#bas button').first().click();
    for (let k = 0; k < n; k++, m++) {
      await page.waitForFunction((q) => { const s = window['__palais-memoire']; return s && s.ouvert && s.manche === q; }, m, { timeout: 90000 });
      await page.waitForTimeout(250);
      if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'palais-memoire-question.png') });
      const s = await lire();
      const i = m === 4 ? (s.bon + 1) % 4 : s.bon;
      await page.locator('#bas button').nth(i).click();
      if (m === 4) { await page.waitForTimeout(500); await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'palais-memoire-erreur.png') }); }
    }
  }
};
