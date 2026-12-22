// jeux/detective-pub.test.js
// Une partie complète : 6 affiches (4 pubs avec 2 questions, 2 informations). La 2e et la 5e question sont
// ratées exprès pour voir l'explication.
const path = require('path');
module.exports = async (page) => {
  const CLE = '__detective-pub';
  let derniere = -1;
  for (let tour = 0; tour < 30; tour++) {
    await page.waitForFunction(([cle, n]) => {
      const d = window[cle];
      return d && (d.fini || (d.ouvert && d.q > n));
    }, [CLE, derniere], { timeout: 30000 });
    const d = await page.evaluate((cle) => window[cle], CLE);
    if (d.fini) break;
    derniere = d.q;
    await page.waitForTimeout(250);
    if (d.q === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'detective-pub-question.png') });
    const i = d.q === 1 || d.q === 4 ? (d.bon + 1) % d.n : d.bon;
    const box = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    if (d.q === 1) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'detective-pub-erreur.png') });
    }
  }
};
