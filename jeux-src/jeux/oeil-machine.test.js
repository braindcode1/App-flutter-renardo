// jeux/oeil-machine.test.js
// Une partie complète : huit images ; on répond après 1 à 4 cases ouvertes, la 3e image est ratée exprès.
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    const n = 1 + (m % 4);
    await page.waitForFunction(([mm, nn]) => {
      const d = window['__oeil-machine'];
      return d && d.ouvert && d.manche === mm && d.ouverts >= nn;
    }, [m, n], { timeout: 30000 });
    await page.waitForTimeout(150);
    if (m === 1) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'oeil-machine-question.png') });
    const d = await page.evaluate(() => window['__oeil-machine']);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    const b = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'oeil-machine-erreur.png') });
    }
  }
};
