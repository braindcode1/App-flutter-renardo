// Une partie complète : huit objets, puis la frise de trois évènements.
// Le 2e objet est d'abord posé sur une mauvaise table (pour voir l'indice) ; le 3e est posé en touchant la table elle-même.
// Dans la frise, la 2e réponse est d'abord fausse. CAPTURES=1 node tester.js scribe → captures en plus.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `scribe-${nom}.png`) }) : null);
  let coup = 0;
  const attendre = async (phase) => {
    await page.waitForFunction(([p, c]) => window.__scribe && window.__scribe.phase === p && window.__scribe.ouvert && window.__scribe.coup > c, [phase, coup], { timeout: 30000 });
    await page.waitForTimeout(250);
    const d = await page.evaluate(() => window.__scribe);
    coup = d.coup;
    return d;
  };
  const appuyer = (i) => page.locator('#bas button').nth(i).dispatchEvent('pointerdown');
  for (let m = 0; m < 8; m++) {
    let d = await attendre('objets');
    if (m === 0) await photo('objet');
    if (m === 1) {
      await appuyer((d.bon + 1) % 3);
      await page.waitForTimeout(400);
      await photo('erreur');
      d = await attendre('objets');
    }
    if (m === 2) {
      const [x, y] = d.tables[d.bon];
      await page.mouse.click(x, y);
    } else {
      await appuyer(d.bon);
    }
    if (m === 2) { await page.waitForTimeout(1500); await photo('pose'); }
  }
  for (let k = 0; k < 2; k++) {
    let d = await attendre('ordre');
    if (k === 0) await photo('ordre');
    if (k === 1) {
      await appuyer(1 - d.bon);
      d = await attendre('ordre');
    }
    await appuyer(d.bon);
  }
};
