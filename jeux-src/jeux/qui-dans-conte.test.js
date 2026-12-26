// jeux/qui-dans-conte.test.js
// Une partie complète : huit contes ; l'objet de la 3e manche et le titre de la 5e sont ratés exprès.
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window.__quiDansConte);
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const e = window.__quiDansConte;
      return e && e.ouvert && e.etape === 'objet' && e.manche === n;
    }, m, { timeout: 90000 });
    await page.waitForTimeout(250);
    let d = await lire();
    const i = m === 2 ? (d.bon + 1) % 4 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if(m===2){await page.waitForFunction(()=>window.__quiDansConte.ouvert&&window.__quiDansConte.repriseObjet,null,{timeout:90000});const r=await lire();if(r.marquePages!==2)throw Error('livre');await page.mouse.click(...r.points[r.bon]);}

    await page.waitForFunction((n) => {
      const e = window.__quiDansConte;
      return e && e.ouvert && e.etape === 'titre' && e.manche === n;
    }, m, { timeout: 90000 });
    await page.waitForTimeout(300);
    d = await lire();
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'qui-dans-conte-titre.png') });
    const t = m === 4 ? (d.bonTitre + 1) % 4 : d.bonTitre;
    const xy = await page.evaluate((k) => {
      const r = document.querySelectorAll('#bas button')[k].getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }, t);
    await page.mouse.click(xy[0], xy[1]);
    if(m===4){await page.waitForFunction(()=>window.__quiDansConte.ouvert&&window.__quiDansConte.repriseTitre,null,{timeout:90000});const r=await lire();await page.locator('#bas button').nth(r.bonTitre).click();}
  }
};
