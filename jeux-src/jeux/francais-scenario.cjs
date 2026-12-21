// Scénario de test commun aux jeux de français (voir francais.js : l'état de la partie est dans window.__fr).
// Joue une partie complète : à chaque question, appuie sur le bon bouton ; aux coups listés dans `erreurs`, se trompe
// d'abord exprès (pour voir l'explication) ; aux coups listés dans `touches`, touche l'objet 3D au lieu du bouton ;
// au coup `ecoute`, appuie d'abord sur le bouton 🔊 (s'il existe). CAPTURES=1 → une capture par question.
const path = require('path');

module.exports = (id, { erreurs = [], touches = [], ecoute = 0 } = {}) => async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `${id}-${nom}.png`) }) : null);
  const appuyer = (i) => page.locator('#bas button').nth(i).dispatchEvent('pointerdown');
  const fini = () => page.evaluate(() => (window.__messages || []).some((m) => m.includes('"type":"fin"')));
  let coup = 0;
  const attendre = async () => {
    await page.waitForFunction((c) => (window.__messages || []).some((m) => m.includes('"type":"fin"')) || (window.__fr && window.__fr.ouvert && window.__fr.coup > c), coup, { timeout: 60000 });
    await page.waitForTimeout(200);
    const d = await page.evaluate(() => window.__fr);
    coup = d.coup;
    return d;
  };
  for (let k = 0; k < 200; k++) {
    let d = await attendre();
    if (await fini()) break;
    await photo(`q${k + 1}`);
    if (k === ecoute && (await page.locator('#bas button').count()) > d.n) await appuyer(d.n);
    if (erreurs.includes(k) && d.n > 1) {
      await appuyer((d.bon + 1) % d.n);
      await page.waitForTimeout(400);
      await photo(`erreur${k + 1}`);
      d = await attendre();
    }
    if (touches.includes(k) && d.points && d.points[d.bon]) await page.mouse.click(...d.points[d.bon]);
    else await appuyer(d.bon);
  }
};
