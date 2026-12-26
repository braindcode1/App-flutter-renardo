// jeux/vote-classe.test.js
// Une partie complète : huit votes ; le 2e et le 5e sont ratés exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  page.setDefaultTimeout(120000);
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__vote-classe'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 120000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(dossier, 'vote-classe-question.png'),timeout:120000 });
    const d = await page.evaluate(() => window['__vote-classe']);
    if(m===0){await page.locator('#bas button').nth(d.nb).click();await page.waitForFunction(()=>window['__vote-classe'].indices===1);if(d.decor!=='salle-de-vote')throw Error('bureau');}
    const i = m === 1 || m === 4 ? (d.bon + 1) % d.nb : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 1) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(dossier, 'vote-classe-erreur.png'),timeout:120000 });
    }
  }
};
