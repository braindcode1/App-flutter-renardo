// jeux/rythme-tambour.test.js
// Une partie complète : huit rythmes. Le test tape à son propre tempo (le jeu ne regarde que les sons longs et
// courts). Au 3e rythme il oublie un coup, au 6e il tape tout régulier : on voit les explications.
module.exports = async (page) => {
  const path = require('path');
  const C = 300, L = 600;
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__rythme && window.__rythme.ouvert && window.__rythme.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(150);
    const d = await page.evaluate(() => window.__rythme);
    let ecarts = [...d.motif].map((c) => (c === 'l' ? L : C));
    let n = d.coups;
    if (m === 2) n = n - 1;
    if (m === 5) ecarts = ecarts.map(() => C);
    for (let i = 0; i < n; i++) {
      await page.mouse.click(d.bouton[0], d.bouton[1]);
      if (i < n - 1) await page.waitForTimeout(ecarts[i]);
    }
    if (m === 0) {
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'rythme-tambour-bravo.png') });
    }
    if (m === 2) {
      await page.waitForTimeout(1400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'rythme-tambour-erreur.png') });
    }
  }
};
