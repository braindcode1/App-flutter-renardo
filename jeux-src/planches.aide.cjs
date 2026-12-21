// planches.aide.cjs — gestes Playwright d'une partie complète d'un jeu fait avec planches.js.
// Une réponse sur trois est ratée exprès (manche 2), pour voir l'explication d'une erreur.
const path = require('path');
module.exports = (id, manches) => async (page) => {
  for (let m = 0; m < manches; m++) {
    await page.waitForFunction(([i, n]) => {
      const d = window[`__${i}`];
      return d && d.ouvert && d.manche === n;
    }, [id, m], { timeout: 60000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, 'captures-test', `${id}-question.png`) });
    const d = await page.evaluate((i) => window[`__${i}`], id);
    const k = m === 2 ? (d.bon + 1) % d.points.length : d.bon;
    await page.mouse.click(d.points[k][0], d.points[k][1]);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, 'captures-test', `${id}-erreur.png`) });
    }
  }
};
