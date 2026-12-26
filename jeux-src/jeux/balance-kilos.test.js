// jeux/balance-kilos.test.js
// Une partie complète : à chaque manche, on pose les plus grosses masses qui tiennent (500 g + 200 g pour 700 g…).
// À la 3e manche, on pose exprès 1 kg de trop pour voir la balance pencher et l'explication.
const path = require('path');

module.exports = async (page) => {
  const lire = () => page.evaluate(() => window.__balanceKilos);
  const appuyer = async (i) => {
    const b = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__balanceKilos && window.__balanceKilos.ouvert && window.__balanceKilos.manche === n, m, { timeout: 90000 });
    await page.waitForTimeout(200);
    if(m===0){const d=await lire();if(d.cible>100){await appuyer(0);await page.waitForFunction(()=>window.__balanceKilos.total===100);await appuyer(4);await page.waitForFunction(()=>window.__balanceKilos.total===0&&window.__balanceKilos.annulations===1);}if(d.cagettes!==2)throw Error('étal');}
    const exprès = m === 2;
    let capture = false;
    for (let k = 0; k < 40; k++) {
      await page.waitForFunction(() => { const d = window.__balanceKilos; return d.ouvert || d.reussie || d.fini; }, null, { timeout: 90000 });
      const d = await lire();
      if (d.reussie || d.fini || d.manche !== m) break;
      const reste = d.cible - d.total;
      let i;
      if (exprès && d.erreurs === 0) i = 3; // 1 kg : finit par dépasser
      else { i = 3; while (i > 0 && d.masses[i] > reste) i--; }
      await appuyer(i);
      await page.waitForTimeout(150);
      if (exprès && !capture) {
        const e = await lire();
        if (e.erreurs > 0) {
          capture = true;
          await page.waitForTimeout(300);
          await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'balance-kilos-erreur.png') });
        }
      }
    }
  }
};
