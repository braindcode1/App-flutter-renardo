// jeux/menu-animaux.test.js
// Une partie complète : huit animaux. La 3e et la 6e réponses sont fausses exprès (pour voir l'explication),
// la 4e se fait en touchant le bol dans la scène, les autres avec les gros boutons.
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__menu-animaux']);
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__menu-animaux'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'menu-animaux-question.png') });
    const d = await lire();
    const i = m === 2 || m === 5 ? (d.bon + 1) % 3 : d.bon;
    if (m === 3) {
      await page.mouse.click(d.points[i][0], d.points[i][1]);
      await page.waitForTimeout(300);
      const e = await lire();
      if (e.ouvert && e.manche === m) await page.locator('#bas button').nth(i).click();
    } else {
      await page.locator('#bas button').nth(i).click();
    }
    if (m === 2) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'menu-animaux-erreur.png') });
    }
  }
};
