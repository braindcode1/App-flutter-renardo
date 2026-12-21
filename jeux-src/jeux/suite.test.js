// Une partie complète : une erreur à la première suite (pour voir l'explication), puis sept bonnes réponses.
module.exports = async (page) => {
  for (let i = 0; i < 8; i++) {
    await page.waitForFunction((n) => document.querySelector('#scene').dataset.manche === String(n), i, { timeout: 30000 });
    await page.waitForTimeout(150);
    const d = await page.evaluate(() => ({ ...document.querySelector('#scene').dataset }));
    const faute = i === 0;
    await page.mouse.click(Number(faute ? d.fauxX : d.bonX), Number(faute ? d.fauxY : d.bonY));
    if (faute) await page.waitForTimeout(1500);
  }
};
