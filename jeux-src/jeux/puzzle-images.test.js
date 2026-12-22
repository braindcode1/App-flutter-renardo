// jeux/puzzle-images.test.js
// Une partie complète : à chaque tour, on remet à sa place la première pièce mal placée (deux touchers).
// Au premier puzzle, on touche deux fois le même carré (le choix s'annule) pour vérifier ce cas.
const path = require('path');
module.exports = async (page) => {
  let dernier = -1, annule = false, capture = false;
  for (let k = 0; k < 80; k++) {
    await page.waitForFunction(
      (t) => window.__puzzle && (window.__puzzle.fini || (window.__puzzle.ouvert && window.__puzzle.tour > t)),
      dernier,
      { timeout: 30000 },
    );
    const d = await page.evaluate(() => window.__puzzle);
    if (d.fini) return;
    dernier = d.tour;
    await page.waitForTimeout(250);
    if (!capture && d.manche === 1) {
      capture = true;
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'puzzle-images-3x3.png') });
    }
    const a = d.ordre.findIndex((p, q) => p !== q);
    const b = d.ordre.indexOf(a);
    if (!annule) {
      annule = true;
      await page.mouse.click(d.points[a][0], d.points[a][1]);
      await page.waitForTimeout(200);
      await page.mouse.click(d.points[a][0], d.points[a][1]);
      await page.waitForTimeout(200);
    }
    await page.mouse.click(d.points[a][0], d.points[a][1]);
    await page.waitForTimeout(200);
    await page.mouse.click(d.points[b][0], d.points[b][1]);
  }
};
