// jeux/aimants-sujet.test.js
// Une partie complète : 8 phrases. À la 2e, on rate le verbe une fois ; à la 4e, on rate le sujet une fois
// (pour voir l'explication), puis on attrape la bonne étiquette.
const path = require('path');
module.exports = async (page) => {
  let dernier = -1;
  for (let k = 0; k < 60; k++) {
    await page.waitForFunction(
      (t) => window.__aimants && (window.__aimants.fini || (window.__aimants.ouvert && window.__aimants.tour > t)),
      dernier,
      { timeout: 30000 },
    );
    let d = await page.evaluate(() => window.__aimants);
    if (d.fini) return;
    dernier = d.tour;
    // laisse le bandeau disparaître et les étiquettes finir d'apparaître
    await page.waitForTimeout(900);
    d = await page.evaluate(() => window.__aimants);
    if (!d.ouvert) continue;
    if (d.manche === 0 && d.etape === 'verbe') {
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'aimants-sujet-phrase.png') });
    }
    let i = d.bon;
    const n = d.points.length;
    if (!d.rate && d.manche === 1 && d.etape === 'verbe') i = (d.bon + 1) % n;
    if (!d.rate && d.manche === 3 && d.etape === 'sujet') {
      for (let j = 0; j < n; j++) if (j !== d.bon && j !== d.verbe) { i = j; break; }
    }
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (i !== d.bon && d.manche === 3) {
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'aimants-sujet-erreur.png') });
    }
  }
};
