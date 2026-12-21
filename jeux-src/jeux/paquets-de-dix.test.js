// jeux/paquets-de-dix.test.js
// Une partie complète : 8 manches. On fait les paquets (une fois en touchant une pomme), puis on choisit le nombre.
// La 3e manche est ratée exprès pour voir l'explication.
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  const etat = () => page.evaluate(() => window.__paquets);
  const cliquerBouton = async (i) => {
    const r = await page.evaluate((k) => {
      const b = document.querySelectorAll('#bas button')[k];
      if (!b) return null;
      const q = b.getBoundingClientRect();
      return [q.left + q.width / 2, q.top + q.height / 2];
    }, i);
    if (r) await page.mouse.click(r[0], r[1]);
  };

  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__paquets && window.__paquets.manche === n
      && (window.__paquets.phase === 'paquet' || window.__paquets.phase === 'choix'), m, { timeout: 20000 });
    let touche = m === 0;
    for (let k = 0; k < 30; k++) {
      await page.waitForFunction((n) => {
        const p = window.__paquets;
        return p.manche === n && ((p.phase === 'paquet' && !p.occupe) || p.phase === 'choix');
      }, m, { timeout: 20000 });
      const d = await etat();
      if (d.phase === 'choix') break;
      if (touche && d.pomme) {
        touche = false;
        await page.mouse.click(d.pomme[0], d.pomme[1]);
        await page.waitForTimeout(400);
        continue;
      }
      if (m === 0 && k === 2) await capture('paquets-de-dix-paquets.png');
      await cliquerBouton(0);
      await page.waitForTimeout(120);
    }
    await page.waitForFunction((n) => window.__paquets.manche === n && window.__paquets.phase === 'choix', m, { timeout: 20000 });
    await page.waitForTimeout(250);
    if (m === 0) await capture('paquets-de-dix-choix.png');
    const d = await etat();
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await cliquerBouton(i);
    if (m === 2) { await page.waitForTimeout(400); await capture('paquets-de-dix-erreur.png'); }
  }
};
