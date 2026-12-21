// Une partie complète : huit devinettes ; la 3e et la 6e sont ratées exprès (pour voir l'explication).
module.exports = async (page) => {
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__devinette && window.__devinette.ouvert && window.__devinette.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(400);
    if (m === 0) await page.click('#bas button'); // 🔊 : Renardeau relit la phrase
    const d = await page.evaluate(() => window.__devinette);
    const i = m === 2 || m === 5 ? (d.bon + 1) % 3 : d.bon;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    if (m === 5) await page.waitForTimeout(350); // capture pendant l'explication d'une erreur
  }
};
