// jeux/jardin-revisions.test.js
// Une partie complète : six plantes. À la 2e, tout est mis le même jour exprès (pour voir l'explication),
// puis l'enfant réessaie avec un arrosage par jour.
const path = require('path');

module.exports = async (page) => {
  const pret = (m, e) => page.waitForFunction(([m, e]) => {
    const j = window.__jardin;
    return j && j.ouvert && j.manche === m && j.essai === e;
  }, [m, e], { timeout: 90000 });
  const lire = () => page.evaluate(() => window.__jardin);
  const placer = async (jours) => {
    for (const d of jours) {
      const j = await lire();
      await page.mouse.click(j.tuiles[d][0], j.tuiles[d][1]);
      await page.waitForTimeout(150);
    }
  };
  const total = (n) => page.waitForFunction((n) => window.__jardin.places.reduce((a, b) => a + b, 0) === n, n, { timeout: 5000 });
  const arroser = () => page.locator('#bas button', { hasText: 'Arroser' }).click();

  for (let m = 0; m < 6; m++) {
    await pret(m, 0);
    await page.waitForTimeout(250);
    let j = await lire();
    if(m===0){await page.locator('#bas button',{hasText:'Indice'}).click();await page.waitForFunction(()=>window.__jardin.indices===1);if(j.galets!==8)throw Error('jardin');}
    if (m === 1) {
      // erreur volontaire : tous les arrosages le même jour
      await placer(new Array(j.n).fill(j.solution[0]));
      await total(j.n);
      await arroser();
      await pret(m, 1);
      await page.waitForTimeout(250);
      j = await lire();
    }
    await placer(j.solution);
    await total(j.n);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'jardin-revisions-calendrier.png') });
    await arroser();
  }
};
