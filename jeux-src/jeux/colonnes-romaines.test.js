// jeux/colonnes-romaines.test.js
// Une partie complète : huit siècles. Le 2e est raté exprès (pour voir l'explication) ;
// au 3e, un bloc en trop est posé puis enlevé en le touchant.
const path = require('path');

module.exports = async (page) => {
  const KEY = '__colonnes-romaines';
  const etat = () => page.evaluate((k) => window[k], KEY);
  const bouton = (i) => page.locator('#bas button').nth(i).click();
  const lettre = (l) => bouton({ I: 0, V: 1, X: 2 }[l]);

  for (let m = 0; m < 8; m++) {
    await page.waitForFunction(([k, n]) => window[k] && window[k].ouvert && window[k].manche === n, [KEY, m], { timeout: 30000 });
    await page.waitForTimeout(200);
    const d = await etat();
    let mot = d.attendu;
    if (m === 1) mot = mot.length < 5 ? mot + 'I' : mot.slice(0, -1);
    for (const l of mot) { await lettre(l); await page.waitForTimeout(150); }
    if (m === 2 && mot.length < 5) {
      await lettre('I');
      await page.waitForTimeout(450);
      const e = await etat();
      const p = e.points[e.points.length - 1];
      await page.mouse.click(p[0], p[1]);
      await page.waitForFunction(([k, n]) => window[k].blocs.length === n, [KEY, mot.length], { timeout: 5000 });
      await page.waitForTimeout(300);
    }
    if (m === 0) {
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'colonnes-romaines-question.png') });
    }
    await bouton(3);
    if (m === 1) {
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'colonnes-romaines-erreur.png') });
    }
  }
};
