// jeux/filtre-eau.test.js
// Une partie complète : on touche la bonne couche à chaque fois, sauf au 2e et au 8e choix (ratés exprès
// pour voir l'explication), puis on répond « Non » à « Peut-on la boire ? ».
module.exports = async (page) => {
  const path = require('path');
  const cap = (n) => process.env.CAPTURE_INIT==='0'?Promise.resolve():page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `filtre-eau-${n}.png`) });
  let derniere = -1;
  let coups = 0;
  for (let k = 0; k < 40; k++) {
    await page.waitForFunction((e) => {
      const s = window['__filtre-eau'];
      return s && (s.fini || (s.ouvert && s.etape > e));
    }, derniere, { timeout: 60000 });
    const s = await page.evaluate(() => window['__filtre-eau']);
    if (s.fini) break;
    derniere = s.etape;
    await page.waitForTimeout(200);
    if (coups === 0) await cap('question');
    const rater = coups === 1 || coups === 7;
    const i = rater ? (s.attendu + 1) % s.nb : s.attendu;
    const boite = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2);
    if (coups === 1) { await page.waitForTimeout(400); await cap('erreur'); }
    if (s.type === 'boire') { await page.waitForTimeout(300); await cap('boire'); }
    coups++;
  }
};
