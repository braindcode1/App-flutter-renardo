// jeux/pyramide-pharaon.test.js
// Une partie complète : huit questions ; à la 3e, on se trompe d'abord exprès (pour voir l'explication), puis on réessaie.
module.exports = async (page) => {
  const path = require('path');
  const lire = () => page.evaluate(() => window['__pyramide-pharaon']);
  const cliquer = async (i) => {
    const b = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  const attendreOuvert = (m) => page.waitForFunction((n) => {
    const e = window['__pyramide-pharaon'];
    return e && e.ouvert && e.manche === n;
  }, m, { timeout: 30000 });

  for (let m = 0; m < 8; m++) {
    await attendreOuvert(m);
    await page.waitForTimeout(200);
    let d = await lire();
    if (m === 2) {
      await cliquer((d.bon + 1) % d.n);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'pyramide-pharaon-erreur.png') });
      await attendreOuvert(m);
      await page.waitForTimeout(150);
      d = await lire();
    }
    await cliquer(d.bon);
  }
};
