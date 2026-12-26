// jeux/recette-ordre.test.js
// Une partie complète : 9 choix (3 recettes) ; le 2e et le 7e sont d'abord ratés exprès (explication), puis réussis.
const path = require('path');
module.exports = async (page) => {
  let essai = 0;
  for (let m = 0; m < 9; m++) {
    for (let tour = 0; tour < 5; tour++) {
      await page.waitForFunction(([n, e]) => window.__recette && window.__recette.ouvert && window.__recette.manche === n && window.__recette.essai > e, [m, essai], { timeout: 90000 });
      await page.waitForTimeout(250);
      const d = await page.evaluate(() => window.__recette);
      essai = d.essai;
      if(m===0&&tour===0){await page.locator('#bas button',{hasText:'Indice'}).click();await page.waitForFunction(()=>window.__recette.indices===1);if(d.dessous!==12)throw Error('table');}
      if (m === 0 && tour === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'recette-ordre-question.png') });
      const faux = d.points.map((_, i) => i).filter((i) => !d.bons.includes(i));
      const rater = (m === 1 || m === 6) && tour === 0 && faux.length > 0;
      const i = rater ? faux[0] : d.bons[0];
      await page.mouse.click(d.points[i][0], d.points[i][1]);
      if (rater && m === 1) {
        await page.waitForTimeout(350);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'recette-ordre-erreur.png') });
      }
      if (!rater) break;
    }
  }
};
