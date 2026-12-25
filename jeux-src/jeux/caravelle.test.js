// Une partie complète : cinq caps. Pour chacun, on tourne le bateau avec ↺ / ↻ par le plus court chemin, puis ⛵.
// Au 2e cap, on appuie une fois sur ⛵ avec un mauvais cap (pour voir l'explication), puis on corrige.
const path = require('path');
module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__caravelle && window.__caravelle());
  const boutons = await page.$$('#bas button'); // ↺ ⛵ ↻
  const appuyer = async (i) => {
    const b = await boutons[i].boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  const pret = async () => {
    for (let k = 0; k < 400; k++) {
      const e = await etat();
      if (e && (e.attend || e.fini)) return e;
      await page.waitForTimeout(50);
    }
    throw new Error('le jeu n’attend jamais de geste');
  };
  for (let m = 0; m < 5; m++) {
    let e = await pret();
    if (e.fini) break;
    if (e.manche !== m) throw new Error(`manche ${e.manche} au lieu de ${m}`);
    if (m === 1) { // erreur volontaire : on tourne d'un cran de trop, puis ⛵
      await appuyer(2);
      e = await pret();
      if (e.indice === e.bon) { await appuyer(2); e = await pret(); }
      await appuyer(1);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'caravelle-erreur.png') });
      e = await pret();
    }
    for (let k = 0; k < 8 && e.indice !== e.bon; k++) {
      const d = (e.bon - e.indice + 8) % 8;
      await appuyer(d <= 4 ? 2 : 0);
      e = await pret();
    }
    if (m === 2) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'caravelle-cap.png') });
    await appuyer(1);
    if (m === 2) { await page.waitForTimeout(600); await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'caravelle-ile.png') }); }
    await page.waitForTimeout(200);
  }
  await page.waitForFunction(() => window.__caravelle().fini, null, { timeout: 30000 });
  const e = await etat();
  if(e.sillage!==12 || !e.capActuel) throw Error('sillage et cap lisible');
  if (e.score !== 5 || e.erreurs !== 1) throw new Error(`score ${e.score}, erreurs ${e.erreurs} (attendu : 5 et 1)`);
};
