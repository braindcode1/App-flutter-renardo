// jeux/facteur-quartier.test.js
// Une partie complète : à chaque carrefour on choisit un bon chemin ; à la 2e lettre, le premier choix est raté
// exprès (pour voir l'explication), puis on continue.
module.exports = async (page) => {
  let dernier = -1, erreurFaite = false;
  for (let k = 0; k < 120; k++) {
    await page.waitForFunction((p) => {
      const d = window.__facteurQuartier;
      return d && (d.fini || (d.ouvert && d.pas !== p));
    }, dernier, { timeout: 30000 });
    const d = await page.evaluate(() => window.__facteurQuartier);
    if (d.fini) return;
    dernier = d.pas;
    let i = d.bons[0];
    if (!erreurFaite && d.manche === 1) {
      const faux = [0, 1, 2].find((x) => !d.bons.includes(x));
      if (faux !== undefined) { i = faux; erreurFaite = true; }
    }
    await page.waitForTimeout(150);
    await page.locator('#bas button').nth(i).click();
  }
};
