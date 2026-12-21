// jeux/theatre-ombres.test.js
// Une partie complète : huit ombres ; à la 2e, l'enfant valide d'abord sans bouger la lampe (erreur expliquée).
module.exports = async (page) => {
  const path = require('path');
  const etat = () => page.evaluate(() => window['__theatre-ombres']);
  const bouton = (i) => page.locator('#bas button').nth(i).click();
  const attendreOuvert = (m) => page.waitForFunction((n) => {
    const d = window['__theatre-ombres'];
    return d && d.ouvert && d.manche === n;
  }, m, { timeout: 30000 });

  for (let m = 0; m < 8; m++) {
    await attendreOuvert(m);
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'theatre-ombres-question.png') });
    if (m === 1) {
      // la lampe ne part jamais du bon cran : valider tout de suite est une erreur
      await bouton(2);
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'theatre-ombres-erreur.png') });
      await attendreOuvert(1);
    }
    let d = await etat();
    let essais = 0;
    while (d.cran !== d.cible && essais < 12) {
      await bouton(d.cran < d.cible ? 1 : 0); // Éloigner si la lampe est trop près, sinon Approcher
      await page.waitForTimeout(120);
      d = await etat();
      essais++;
    }
    await page.waitForTimeout(300);
    await bouton(2);
  }
};
