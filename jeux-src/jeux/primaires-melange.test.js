// jeux/primaires-melange.test.js
// Une partie complète : neuf manches ; la 3e et la 7e sont ratées exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const lire = () => page.evaluate(() => window['__primaires-melange']);
  for (let m = 0; m < 9; m++) {
    await page.waitForFunction((n) => {
      const d = window['__primaires-melange'];
      return d && d.ouvert && !d.occupe && d.manche === n && d.choix === 0;
    }, m, { timeout: 120000 });
    await page.waitForTimeout(200);
    let d = await lire();
    const rate = m === 2 || m === 6;
    const autre = [0, 1, 2].find((i) => !d.bons.includes(i));
    const premier = d.bons[0];
    const second = rate ? autre : d.bons[1];
    await page.mouse.click(d.points[premier][0], d.points[premier][1]);
    await page.waitForFunction(() => {
      const e = window['__primaires-melange'];
      return e && e.choix === 1 && !e.occupe;
    }, null, { timeout: 120000 });
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'primaires-melange-question.png') });
    d = await lire();
    await page.mouse.click(d.points[second][0], d.points[second][1]);
    if (rate) {
      await page.waitForFunction(() => {
        const e = window['__primaires-melange'];
        return e && e.choix === 2 && !e.occupe;
      }, null, { timeout: 120000 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'primaires-melange-erreur.png') });
      await page.waitForFunction(()=>{const d=window['__primaires-melange'];return d.ouvert&&d.reprise&&d.choix===0;},null,{timeout:60000});const r=await lire();if(r.pastilles!==6)throw Error('palette');await page.mouse.click(...r.points[r.bons[0]]);await page.waitForFunction(()=>{const d=window['__primaires-melange'];return d.choix===1&&!d.occupe;},null,{timeout:60000});await page.mouse.click(...r.points[r.bons[1]]);
    }
  }
};
