// jeux/mains-propres.test.js
// Une partie complète. On remet les 5 étapes dans l'ordre : la 2e est d'abord ratée exprès, pour voir l'explication.
// Puis on frotte les taches des 3 frottages.
const path = require('path');

module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__mainsPropres);
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `mains-propres-${nom}.png`) });

  for (let m = 0; m < 5; m++) {
    await page.waitForFunction((n) => {
      const d = window.__mainsPropres;
      return d && d.phase === 'ordre' && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(200);
    let d = await etat();
    if (m === 0) await capture('question');
    if (m === 1) {
      await page.locator('#bas button').nth((d.bon + 1) % 4).click();
      await page.waitForTimeout(300);
      await capture('erreur');
      await page.waitForFunction((n) => {
        const e = window.__mainsPropres;
        return e && e.phase === 'ordre' && e.ouvert && e.manche === n;
      }, m, { timeout: 30000 });
      d = await etat();
    }
    await page.locator('#bas button').nth(d.bon).click();
  }

  for (let m = 5; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window.__mainsPropres;
      return d && d.phase === 'frotter' && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(200);
    if (m === 5) await capture('frotter');
    for (let essai = 0; essai < 40; essai++) {
      const d = await etat();
      if (!d.ouvert || d.manche !== m || d.phase !== 'frotter' || !d.taches.length) break;
      const [x, y] = d.taches[0];
      await page.mouse.move(x, y);
      await page.mouse.down();
      for (let k = 0; k < 6; k++) {
        await page.mouse.move(x + 22, y + 4, { steps: 4 });
        await page.mouse.move(x - 22, y - 4, { steps: 4 });
      }
      await page.mouse.up();
      await page.waitForTimeout(100);
    }
  }
};
