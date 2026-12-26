// jeux/pizzeria-fractions.test.js
// Une partie complète : huit pizzas ; la 3e est d'abord ratée exprès (une part de trop ou de moins), puis réussie.
const path = require('path');
module.exports = async (page) => {
  const dossier = path.join(__dirname, '..', 'captures-test');
  const etat = () => page.evaluate(() => window.__pizzeria);
  const servir = () => page.locator('#bas button', { hasText: 'Servir' }).click();
  const choisir = async (nb) => {
    for (let j = 0; j < nb; j++) {
      const d = await etat();
      const i = d.etats.findIndex((x) => !x);
      await page.mouse.click(d.points[i][0], d.points[i][1]);
      await page.waitForFunction((c) => window.__pizzeria.choisies === c, j + 1, { timeout: 5000 });
      await page.waitForTimeout(120);
    }
  };
  const attendreManche = (m) => page.waitForFunction(
    (n) => window.__pizzeria && window.__pizzeria.ouvert && window.__pizzeria.manche === n && window.__pizzeria.choisies === 0,
    m, { timeout: 90000 });

  for (let m = 0; m < 8; m++) {
    await attendreManche(m);
    await page.waitForTimeout(400);
    let d = await etat();
    if(m===0){await page.locator('#bas button',{hasText:'Indice'}).click();await page.waitForFunction(()=>window.__pizzeria.indices===1);if(d.mosaique!==10)throw Error('atelier');}
    if (m === 2) {
      const faux = d.attendu < d.n ? d.attendu + 1 : d.attendu - 1;
      await choisir(faux);
      await page.screenshot({ path: path.join(dossier, 'pizzeria-fractions-choix.png') });
      await servir();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(dossier, 'pizzeria-fractions-erreur.png') });
      await attendreManche(2);
      await page.waitForTimeout(1800);
      d = await etat();
    }
    await choisir(d.attendu);
    await servir();
  }
};
