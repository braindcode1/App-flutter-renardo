// jeux/marche-monnaie.test.js
// Une partie complète : 8 manches. À la 3e, on pose exprès trop d'argent (deux billets de 10 €) pour voir
// l'explication ; ensuite on paye avec les plus grosses pièces possibles.
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__marche-monnaie']);
  const boutons = page.locator('#bas button');
  const attendreManche = (m) => page.waitForFunction((n) => {
    const d = window['__marche-monnaie'];
    return d && ((d.ouvert && d.manche === n) || d.manche > n || d.fini);
  }, m, { timeout: 90000 });

  for (let m = 0; m < 8; m++) {
    await attendreManche(m);
    await page.waitForTimeout(200);
    if(m===0){const d=await lire();if(d.cible>1){await boutons.nth(0).click();await page.waitForFunction(()=>window['__marche-monnaie'].pose===1);await boutons.nth(4).click();await page.waitForFunction(()=>window['__marche-monnaie'].pose===0&&window['__marche-monnaie'].annulations===1);}if(d.fanions!==8)throw Error('marché');}
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'marche-monnaie-question.png') });
    if (m === 2) {
      for (let k = 0; k < 4; k++) {
        const d = await lire();
        if (!d.ouvert || d.manche !== m) break;
        await boutons.nth(3).click();
        await page.waitForTimeout(80);
      }
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'marche-monnaie-erreur.png') });
      await attendreManche(m);
      await page.waitForTimeout(150);
    }
    for (let k = 0; k < 30; k++) {
      const d = await lire();
      if (!d || !d.ouvert || d.manche !== m) break;
      const reste = d.cible - d.pose;
      let i = d.valeurs.length - 1;
      while (i > 0 && d.valeurs[i] > reste) i--;
      await boutons.nth(i).click();
      await page.waitForTimeout(80);
    }
    if (m === 6) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'marche-monnaie-rendre.png') });
  }
};
