// Une partie complète : 7 dalles posées par l'enfant (la 1re et la 4e en touchant le cadre orange sur la route,
// les autres avec le gros bouton), 7 questions dont la 2e ratée exprès (pour voir l'explication).
// CAPTURES=1 node tester.js voie → captures intermédiaires dans captures-test/.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `voie-${nom}.png`) }) : null);
  const etat = () => page.evaluate(() => window.__voie());
  const vus = new Set();
  for (let i = 0; i < 4000; i++) {
    const e = await etat();
    if (e.fini) break;
    const cle = `${e.attend}-${e.manche}`;
    if (!e.attend || vus.has(cle)) { await page.waitForTimeout(80); continue; }
    vus.add(cle);
    await page.waitForTimeout(250);
    await photo(cle);
    if (e.attend === 'dalle') {
      if (e.manche === 0 || e.manche === 3) await page.mouse.click(e.cible[0], e.cible[1]);
      else await page.click('#bas button');
    } else {
      const boutons = await page.$$('#bas button');
      const k = e.manche === 1 && e.attend!=="reprise" ? (e.bon + 1) % boutons.length : e.bon;
      await boutons[k].dispatchEvent('pointerdown');
      if (e.manche === 1) { await page.waitForTimeout(400); await photo('erreur'); }
    }
    await page.waitForTimeout(150);
    const apres = await etat();
    if (apres.attend === e.attend && apres.manche === e.manche) vus.delete(cle); // geste non pris : on recommence
  }
  const e = await etat();
  if (e.reprises!==1 || e.aidePosees!==7 || e.bornes!==5) throw Error('bornes / compteur de pose');
  if (e.score !== 6 || e.erreurs !== 1 || e.posees !== 14) throw new Error(`score ${e.score}, erreurs ${e.erreurs}, dalles ${e.posees} (attendu : 6, 1, 14)`);
};
