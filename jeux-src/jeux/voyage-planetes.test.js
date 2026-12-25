// jeux/voyage-planetes.test.js
// Une partie complète : dix manches (huit planètes à ranger, puis deux questions rocheuse / géante).
// La 3e et la 9e manche sont ratées exprès, pour voir l'explication.
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => {
      const d = window['__voyage-planetes'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(300);
    const d = await page.evaluate(() => window['__voyage-planetes']);
    if (d.visuels.orbites !== 8 || d.visuels.places !== Math.min(m,8)) throw new Error('Une orbite ou planète manque : ' + JSON.stringify(d.visuels));
    if(m===8) await page.screenshot({path:path.join(__dirname,'..','captures-test','voyage-planetes-scene.png')});
    const i = m === 2 || m === 8 ? (d.bon + 1) % d.n : d.bon;
    const centres = await page.$$eval('#bas button', (bs) => bs.map((b) => {
      const r = b.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }));
    await page.mouse.click(centres[i][0], centres[i][1]);
    if (m === 2) {
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'voyage-planetes-erreur.png') });
    }
  }
};
