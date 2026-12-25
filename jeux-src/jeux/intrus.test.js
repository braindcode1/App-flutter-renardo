// Une partie complète : huit manches ; l'intrus est touché à chaque fois, sauf à la dernière (une erreur, expliquée).
module.exports = async (page) => {
  for (let i = 1; i <= 8; i++) {
    await page.waitForFunction((m) => window.__intrus && window.__intrus.manche === m, i, { timeout: 20000 });
    const r = await page.evaluate(() => window.__intrus);
    const [x, y] = i === 8 ? r.autre : i===1 ? r.intrusCase : r.intrus;
    await page.mouse.click(x, y);
  }
  await page.waitForTimeout(500);
};
