// Une partie complète : dix questions ; la 2e et la 6e sont ratées exprès (pour voir l'explication).
module.exports = async (page) => {
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => window.__solides && window.__solides.ouvert && window.__solides.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'solides-question.png') });
    const d = await page.evaluate(() => window.__solides);
    const i = m === 1 || m === 5 ? (d.bon + 1) % 4 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 5) { await page.waitForTimeout(350); await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'solides-erreur.png') }); }
  }
};
