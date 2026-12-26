// jeux/conte-en-ordre.test.js
// Une partie complète : 3 contes × 3 manches. À la 2e manche, un mauvais tableau est touché d'abord
// (pour voir l'explication), puis le bon.
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__conte-en-ordre']);
  for (let m = 0; m < 9; m++) {
    await page.waitForFunction((n) => {
      const d = window['__conte-en-ordre'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 90000 });
    await page.waitForTimeout(250);
    let d = await lire();
    if(m===0){await page.locator('#bas button').click();await page.waitForFunction(()=>window['__conte-en-ordre'].indices===1);if(d.fermoirs!==4)throw Error('livre');}
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'conte-en-ordre-question.png') });
    if (m === 1) {
      const faux = d.points.findIndex((p, i) => p && i !== d.bon);
      await page.mouse.click(d.points[faux][0], d.points[faux][1]);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'conte-en-ordre-erreur.png') });
      await page.waitForFunction((n) => {
        const e = window['__conte-en-ordre'];
        return e && e.ouvert && e.manche === n && e.erreurs === 1;
      }, m, { timeout: 90000 });
      await page.waitForTimeout(200);
      d = await lire();
    }
    await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
  }
};
