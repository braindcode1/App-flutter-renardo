// jeux/squelette-puzzle.test.js
// Une partie complète : sept os ; le 3e est placé au mauvais endroit exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 7; m++) {
    await page.waitForFunction((n) => {
      const d = window['__squelette-puzzle'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(dossier, 'squelette-puzzle-question.png') });
    const d = await page.evaluate(() => window['__squelette-puzzle']);
    let cible = d.points.find((p) => p.libre && p.kind === d.piece);
    if (m === 2) {
      const faux = d.points.find((p) => p.libre && p.kind !== d.piece);
      if (faux) cible = faux;
    }
    await page.mouse.click(cible.xy[0], cible.xy[1]);
    if (m === 2) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(dossier, 'squelette-puzzle-erreur.png') });
    }
  }
};
