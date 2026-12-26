// jeux/potager-aires.test.js
// Une partie complète : six potagers. Au 1er, une aire fausse d'abord (pour voir l'explication) ;
// au 2e, une clôture mal comptée exprès. Tout le reste est juste.
module.exports = async (page) => {
  const path = require('path');
  const etat = () => page.evaluate(() => window['__potager-aires']);
  const attendre = (phase, m) => page.waitForFunction(([p, n]) => {
    const d = window['__potager-aires'];
    return d && d.ouvert && d.phase === p && d.manche === n;
  }, [phase, m], { timeout: 90000 });
  const valider = () => page.locator('#bas button').first().click();

  for (let m = 0; m < 6; m++) {
    await attendre('aire', m);
    await page.waitForTimeout(200);
    let d = await etat();
    if(m===0){await page.locator('#bas button').nth(1).click();await page.waitForFunction(()=>window['__potager-aires'].indices===1);if(d.pierres!==24)throw Error('bordure');}
    if (m === 0) {
      // un seul carreau : ce n'est jamais l'aire demandée (4 ou 6)
      await page.mouse.click(d.cases[0][0][0], d.cases[0][0][1]);
      await page.waitForTimeout(150);
      await valider();
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'potager-aires-erreur.png') });
      await attendre('aire', 0);
      d = await etat();
    }
    const [w, h] = d.solution;
    const p = d.cases[h - 1][w - 1];
    await page.mouse.click(p[0], p[1]);
    await page.waitForTimeout(200);
    await valider();
    await attendre('cloture', m);
    await page.waitForTimeout(200);
    d = await etat();
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'potager-aires-cloture.png') });
    const i = m === 1 ? (d.bon + 1) % d.nb : d.bon;
    await page.locator('#bas button').nth(i).click();
  }
};
