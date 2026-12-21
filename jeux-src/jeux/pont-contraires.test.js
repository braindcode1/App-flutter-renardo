// jeux/pont-contraires.test.js
// Une partie complète : huit planches ; à la 3e, l'enfant touche d'abord un piège (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__pont-contraires']);
  const attendreOuvert = (m) => page.waitForFunction((n) => {
    const d = window['__pont-contraires'];
    return d && d.ouvert && d.manche === n;
  }, m, { timeout: 30000 });
  for (let m = 0; m < 8; m++) {
    await attendreOuvert(m);
    await page.waitForTimeout(200);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'pont-contraires-question.png') });
    let d = await lire();
    if (m === 2) {
      const faux = d.points.findIndex((p, i) => p && i !== d.bon);
      await page.mouse.click(d.points[faux][0], d.points[faux][1]);
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'pont-contraires-erreur.png') });
      await attendreOuvert(m);
      await page.waitForTimeout(200);
      d = await lire();
    }
    await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
  }
};
