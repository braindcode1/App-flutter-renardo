// jeux/non-harcelement.test.js
// Une partie complète : sept situations. La 2e et la 5e sont ratées exprès, pour voir l'explication.
module.exports = async (page) => {
  const path = require('path');
  const etat = () => window['__non-harcelement'];
  for (let m = 0; m < 7; m++) {
    await page.waitForFunction(
      (n) => { const d = window['__non-harcelement']; return d && d.ouvert && d.manche === n; },
      m,
      { timeout: 20000 },
    );
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'non-harcelement-question.png') });
    const d = await page.evaluate(etat);
    const i = m === 1 || m === 4 ? (d.bon + 1) % 3 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 1 || m===4) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'non-harcelement-erreur.png') });
      await page.waitForFunction(()=>window['__non-harcelement'].ouvert&&window['__non-harcelement'].reprise,null,{timeout:60000});const r=await page.evaluate(etat);if(r.decor!=='mur-accueil')throw Error('décor');await page.mouse.click(...r.points[r.bon]);
    }
  }
};
