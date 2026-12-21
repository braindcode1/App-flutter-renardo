// jeux/champ-assiette.test.js
// Une partie complète : six voyages de quatre étapes ; au 2e voyage, une erreur exprès à la 2e étape.
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window.__champAssiette);
  for (let m = 0; m < 6; m++) {
    for (let e = 0; e < 4; e++) {
      await page.waitForFunction(([mm, ee]) => {
        const d = window.__champAssiette;
        return d && d.ouvert && d.manche === mm && d.etape === ee && d.bon >= 0;
      }, [m, e], { timeout: 30000 });
      await page.waitForTimeout(150);
      let d = await lire();
      if (m === 0 && e === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'champ-assiette-question.png') });
      if (m === 1 && e === 1) {
        const faux = d.faits.findIndex((f, i) => !f && i !== d.bon);
        await page.mouse.click(d.points[faux][0], d.points[faux][1]);
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'champ-assiette-erreur.png') });
        await page.waitForFunction(() => window.__champAssiette.ouvert, null, { timeout: 30000 });
        await page.waitForTimeout(150);
        d = await lire();
      }
      await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
    }
  }
};
