// jeux/orchestre-chef.test.js
// Une partie complète : huit morceaux joués dans l'ordre de la partition ; au 3e morceau, une erreur exprès
// (pour voir l'explication), puis le bon musicien.
module.exports = async (page) => {
  const path = require('path');
  const cap = (n) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', n) });
  const lire = () => page.evaluate(() => window.__orchestreChef);
  const attendre = (m, k) => page.waitForFunction(
    (a) => { const d = window.__orchestreChef; return d && d.ouvert && d.manche === a[0] && d.pas === a[1]; },
    [m, k], { timeout: 30000 },
  );
  for (let m = 0; m < 8; m++) {
    await attendre(m, 0);
    await page.waitForTimeout(150);
    if (m === 0) await cap('orchestre-chef-question.png');
    let d = await lire();
    const n = d.seq.length;
    for (let k = 0; k < n; k++) {
      await attendre(m, k);
      d = await lire();
      if (m === 2 && k === 1) {
        const faux = (d.attendu + 1) % 4;
        await page.mouse.click(d.points[faux][0], d.points[faux][1]);
        await page.waitForTimeout(300);
        await cap('orchestre-chef-erreur.png');
        await attendre(m, k);
        d = await lire();
      }
      await page.mouse.click(d.points[d.attendu][0], d.points[d.attendu][1]);
      await page.waitForTimeout(60);
    }
  }
};
