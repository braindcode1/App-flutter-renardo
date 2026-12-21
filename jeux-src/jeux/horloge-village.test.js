// jeux/horloge-village.test.js
// Une partie complète : huit manches. À la 2e, l'enfant touche « Vérifier » trop tôt (pour voir l'explication),
// puis règle l'horloge. Les réglages sont calculés à partir de l'état exposé dans window.__horloge.
const path = require('path');

module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__horloge);
  const cliquer = async (nom) => {
    const r = await page.evaluate((n) => {
      const i = window.__horloge.boutons.indexOf(n);
      const b = document.querySelectorAll('#bas button')[i].getBoundingClientRect();
      return [b.x + b.width / 2, b.y + b.height / 2];
    }, nom);
    await page.mouse.click(r[0], r[1]);
    await page.waitForTimeout(60);
  };
  const regler = async () => {
    const d = await etat();
    const delta = (((d.cible - d.t) % 720) + 720) % 720;
    const min = delta % 60;
    if (min && d.pas) for (let k = 0; k < min / d.pas; k++) await cliquer('min');
    const h = (delta - min) / 60;
    if (h > 6) for (let k = 0; k < 12 - h; k++) await cliquer('moins');
    else for (let k = 0; k < h; k++) await cliquer('plus');
    await page.waitForTimeout(150);
    await cliquer('ok');
  };

  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__horloge && window.__horloge.ouvert && window.__horloge.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(200);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'horloge-village-question.png') });
    if (m === 1) {
      await cliquer('ok');
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'horloge-village-erreur.png') });
      await page.waitForFunction(() => window.__horloge.ouvert && window.__horloge.essai === 1, null, { timeout: 30000 });
      await page.waitForTimeout(200);
    }
    await regler();
  }
};
