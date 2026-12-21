// Une partie complète : dix questions ; la 3e et la 7e sont ratées exprès (pour voir l'explication).
module.exports = async (page) => {
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => window.__republique && window.__republique.ouvert && window.__republique.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(300);
    if (m === 0) await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'republique-question.png') });
    const d = await page.evaluate(() => window.__republique);
    const i = m === 2 || m === 6 ? (d.bon + 1) % 4 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 6) { await page.waitForTimeout(350); await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'republique-erreur.png') }); } // l'explication d'une erreur
    if (m === 9) await page.waitForTimeout(300); // dernière capture : une bonne réponse commentée
  }
};
