// jeux/chaine-alimentaire.test.js
// Une partie complète : sept chaînes de trois êtres vivants, touchés dans l'ordre.
// Deux erreurs exprès (chaîne 2, première place ; chaîne 5, deuxième place) pour voir l'explication.
const path = require('path');
module.exports = async (page) => {
  let dernier = 0;
  const attendre = async () => {
    await page.waitForFunction((t) => window.__chaine && window.__chaine.ouvert && window.__chaine.tour > t, dernier, { timeout: 30000 });
    await page.waitForTimeout(150);
    const d = await page.evaluate(() => window.__chaine);
    dernier = d.tour;
    return d;
  };
  for (let m = 0; m < 7; m++) {
    for (let s = 0; s < 3; s++) {
      let d = await attendre();
      if (m === 0 && s === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'chaine-alimentaire-question.png') });
      if ((m === 1 && s === 0) || (m === 4 && s === 1)) {
        const faux = d.points.findIndex((p, i) => i !== d.bon && !d.places[i]);
        await page.mouse.click(d.points[faux][0], d.points[faux][1]);
        if (m === 1) {
          await page.waitForTimeout(300);
          await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'chaine-alimentaire-erreur.png') });
        }
        d = await attendre();
      }
      await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
    }
  }
};
