// jeux/mosaique-romaine.test.js
// Une partie complète : 4 motifs et 3 questions. La première case du 2e motif est ratée exprès (puis réussie),
// et la 2e question est ratée exprès (pour voir les explications).
const path = require('path');

module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__mosaique-romaine']);
  let derniere = -1;
  let coups = 0;
  let capture = false;
  for (;;) {
    await page.waitForFunction((e) => {
      const d = window['__mosaique-romaine'];
      return d && (d.fini || (d.ouvert && d.etape > e));
    }, derniere, { timeout: 30000 });
    const d = await lire();
    if (d.fini) break;
    derniere = d.etape;
    await page.waitForTimeout(250);
    let i = d.bon;
    const rater = (d.type === 'motif' && d.manche === 2 && d.case === 0 && !d.deja) || (d.type === 'question' && d.manche === 3);
    if (rater) i = (d.bon + 1) % d.n;
    const boutons = await page.$$('#bas button');
    if (!boutons[i]) throw new Error(`bouton ${i} absent (manche ${d.manche})`);
    const b = await boutons[i].boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    if (rater && !capture) {
      capture = true;
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'mosaique-romaine-erreur.png') });
    }
    if (++coups > 60) throw new Error('trop de coups');
  }
};
