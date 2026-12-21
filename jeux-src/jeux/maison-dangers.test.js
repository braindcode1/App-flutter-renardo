// jeux/maison-dangers.test.js
// Une partie complète : 7 manches. À la 1re, on touche d'abord une chose sûre (explication),
// à la 2e on choisit d'abord un mauvais geste (explication), puis on répond juste.
const path = require('path');

module.exports = async (page) => {
  const lire = () => page.evaluate(() => window.__maisonDangers);
  const attendre = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 30000 });
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `maison-dangers-${nom}.png`) });

  for (let m = 0; m < 7; m++) {
    await attendre((n) => {
      const d = window.__maisonDangers;
      return d && d.manche === n && d.ouvert && (d.phase === 'toucher' || d.phase === 'choisir');
    }, m);
    await page.waitForTimeout(200);
    let d = await lire();

    if (d.phase === 'toucher') {
      if (m === 0) await capture('question');
      if (m === 0) {
        const faux = d.danger === 'produit' ? 'four' : 'produit';
        await page.mouse.click(d.points[faux][0], d.points[faux][1]);
        await attendre((e) => {
          const x = window.__maisonDangers;
          return x.essais > e && x.ouvert && x.phase === 'toucher';
        }, d.essais);
        await page.waitForTimeout(150);
        d = await lire();
      }
      await page.mouse.click(d.points[d.danger][0], d.points[d.danger][1]);
      await attendre((n) => {
        const x = window.__maisonDangers;
        return x.manche === n && x.phase === 'choisir' && x.ouvert;
      }, m);
      await page.waitForTimeout(200);
      d = await lire();
    }

    if (m === 1) {
      await page.locator('#bas button').nth((d.bonBouton + 1) % d.nbBoutons).click();
      await attendre(() => {
        const x = window.__maisonDangers;
        return x.erreursB > 0 && x.ouvert && x.phase === 'choisir';
      });
      await page.waitForTimeout(200);
      await capture('erreur');
      d = await lire();
    }

    await page.locator('#bas button').nth(d.bonBouton).click();
  }
};
