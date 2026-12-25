// jeux/labo-saveurs.test.js
// Une partie complète : huit aliments ; le 3e est raté exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window['__labo-saveurs'];
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 90000 });
    await page.waitForTimeout(250);
    if (m === 0) await capture('labo-saveurs-question.png');
    const d = await page.evaluate(() => window['__labo-saveurs']);
    const i = m === 2 ? (d.bon + 1) % 4 : d.bon;
    const p = await page.evaluate((k) => {
      const b = document.querySelectorAll('#bas button')[k].getBoundingClientRect();
      return [b.x + b.width / 2, b.y + b.height / 2];
    }, i);
    await page.mouse.click(p[0], p[1]);
    if(m===2){await page.waitForTimeout(400);await capture('labo-saveurs-erreur.png');await page.waitForFunction(()=>window['__labo-saveurs'].ouvert&&window['__labo-saveurs'].reprise,null,{timeout:90000});const r=await page.evaluate(()=>window['__labo-saveurs']);if(r.carreaux!==14)throw Error('carrelage');await page.locator('#bas button').nth(r.bon).click();}
  }
};
