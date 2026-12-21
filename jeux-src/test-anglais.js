// Scénario de test commun aux jeux d'anglais (voir anglais.js : window.__anglais).
// Une partie complète : à chaque manche, on touche la bonne cible ; aux manches de `rates`, on se trompe d'abord exprès
// (pour voir l'explication). CAPTURES=1 node tester.js <id> → une capture par manche dans captures-test/.
const path = require('path');
module.exports = (id, { manches, rates = [] }) => async (page) => {
  const etat = () => page.evaluate(() => window.__anglais);
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, 'captures-test', `${id}-${nom}.png`) }) : null);
  const attendre = (m) => page.waitForFunction((n) => { const a = window.__anglais; return a && (a.fini || a.manche > n || (a.ouvert && a.manche === n)); }, m, { timeout: 30000 });
  for (let m = 0; m < manches; m++) {
    await attendre(m);
    await page.waitForTimeout(400);
    await photo(`m${m + 1}`);
    if (m === 0) await page.click('#bas button'); // 🔊 : on réécoute
    if (rates.includes(m)) {
      const d = await etat();
      const faux = d.points.findIndex((p, i) => p && i !== d.bon);
      await page.mouse.click(d.points[faux][0], d.points[faux][1]);
      await page.waitForTimeout(500);
      await photo(`erreur${m + 1}`);
      await attendre(m);
    }
    // une ou plusieurs bonnes cibles (les wagons s'accrochent un par un)
    for (;;) {
      const d = await etat();
      if (d.fini || d.manche > m) break;
      await page.mouse.click(d.points[d.bon][0], d.points[d.bon][1]);
      await page.waitForTimeout(250);
      await attendre(m);
    }
  }
};
