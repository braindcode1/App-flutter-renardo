// jeux/engrenages.test.js
// Une partie complète : huit manches ; la 2e et la 5e sont ratées exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__engrenages && window.__engrenages.ouvert && window.__engrenages.manche === n, m, { timeout: 60000 });
    await page.waitForTimeout(250);
    if (m === 0) if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'engrenages-question.png') });
    const d = await page.evaluate(() => window.__engrenages);
    const i = m === 1 || m === 4 ? d.faux : d.bon;
    const pos = await page.evaluate((k) => {
      const b = document.querySelectorAll('#bas button')[k].getBoundingClientRect();
      return [b.x + b.width / 2, b.y + b.height / 2];
    }, i);
    await page.mouse.click(pos[0], pos[1]);
    if (m === 4) {
      await page.waitForTimeout(400);
      if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'engrenages-erreur.png') });
    }
  }
};
