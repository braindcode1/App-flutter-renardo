// jeux/graine-plante.test.js
// Une partie complète : six manches de trois étapes ; à la 2e manche, on touche d'abord la fleur (erreur expliquée).
const path = require('path');
module.exports = async (page) => {
  const pret = (m, e) => page.waitForFunction(([m, e]) => {
    const d = window['__graine-plante'];
    return d && d.ouvert && d.manche === m && d.etape === e;
  }, [m, e], { timeout: 20000 });
  const etat = () => page.evaluate(() => window['__graine-plante']);
  for (let m = 0; m < 6; m++) {
    for (let e = 0; e < 3; e++) {
      await pret(m, e);
      await page.waitForTimeout(200);
      let d = await etat();
      if (m === 0 && e === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'graine-plante-question.png') });
      if (m === 1 && e === 0) {
        const faux = d.ordre.indexOf(3);
        await page.mouse.click(d.points[faux][0], d.points[faux][1]);
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'graine-plante-erreur.png') });
        await pret(m, e);
        await page.waitForTimeout(1600);
        d = await etat();
      }
      await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
    }
  }
};
