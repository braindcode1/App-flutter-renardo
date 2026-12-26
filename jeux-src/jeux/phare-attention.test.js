// jeux/phare-attention.test.js
// Une partie complète : huit manches ; dans la 2e et la 6e, une distraction est touchée exprès (explication).
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window.__phare);
  for (let m = 0; m < 8; m++) {
    let rater = m === 1 || m === 5;
    const photo = m === 5;
    for (let essai = 0; essai < 12; essai++) {
      await page.waitForFunction((n) => {
        const d = window.__phare;
        return d && (d.fini || d.manche > n || (d.ouvert && d.manche === n));
      }, m, { timeout: 90000 });
      await page.waitForTimeout(200);
      const d = await lire();
      if (d.fini || d.manche > m) break;
      if (!d.ouvert) continue;
      if(m===0&&essai===0){await page.locator('#bas button').click();await page.waitForFunction(()=>window.__phare.rappels===1);if(d.bouees!==4)throw Error('bouées');}
      if (m === 0 && essai === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'phare-attention-manche.png') });
      const liste = rater && d.distractions.length ? d.distractions : d.cibles;
      if (!liste.length) { await page.waitForTimeout(200); continue; }
      const [x, y] = d.points[liste[0]];
      await page.mouse.click(x, y);
      if (photo && rater) {
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'phare-attention-erreur.png') });
      }
      rater = false;
      await page.waitForFunction(() => !window.__phare.ouvert, null, { timeout: 5000 }).catch(() => {});
    }
  }
};
