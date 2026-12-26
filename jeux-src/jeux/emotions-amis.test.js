// jeux/emotions-amis.test.js
// Une partie complète : huit manches ; la 3e est ratée exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__emotions-amis'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'emotions-amis-question.png') });
    const d = await page.evaluate(() => window['__emotions-amis']);
    const i = m === 2 ? (d.bon + 1) % 4 : d.bon;
    await page.mouse.click(d.boutons[i][0], d.boutons[i][1]);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'emotions-amis-erreur.png') });
      await page.waitForFunction(()=>window['__emotions-amis'].ouvert&&window['__emotions-amis'].reprise,null,{timeout:60000});const r=await page.evaluate(()=>window['__emotions-amis']);if(r.coussins!==4)throw Error('coin calme');await page.mouse.click(...r.boutons[r.bon]);
    }
  }
};
