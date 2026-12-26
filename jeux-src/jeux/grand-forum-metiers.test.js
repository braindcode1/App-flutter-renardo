// jeux/grand-forum-metiers.test.js
// Une partie complète : six métiers puis trois numéros d'urgence. La 2e et la 8e manche sont ratées exprès,
// pour voir l'explication.
module.exports = async (page) => {
  const cle = '__grand-forum-metiers';
  for (let m = 0; m < 9; m++) {
    await page.waitForFunction(([k, n]) => window[k] && window[k].ouvert && window[k].manche === n, [cle, m], { timeout: 90000 });
    await page.waitForTimeout(250);
    const d = await page.evaluate((k) => window[k], cle);
    let i = d.bon;
    if (m === 1 || m === 7) i = [0, 1, 2, 3].find((j) => !d.bons.includes(j));
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if(m===1||m===7) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'grand-forum-metiers-erreur.png') });
      await page.waitForFunction(k=>window[k].ouvert&&window[k].reprise,cle,{timeout:90000});const r=await page.evaluate(k=>window[k],cle);if(r.dalles!==36)throw Error('forum');await page.mouse.click(...r.points[r.bon]);
    }
  }
};
