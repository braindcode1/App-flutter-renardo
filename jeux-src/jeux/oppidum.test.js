// Une partie complète, niveaux 1 et 2 (sans liste d'activités dans la configuration de test, les deux sont joués).
// Athènes : le 1er panneau est d'abord posé sur une mauvaise place ; au vote, une mauvaise carte d'abord.
// Oppidum : la 2e question est d'abord ratée ; Massalia du premier coup. CAPTURES=1 node tester.js oppidum → captures.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `oppidum-${nom}.png`) }) : null);
  let coup = 0;
  const attendre = async (phase) => {
    await page.waitForFunction(([p, c]) => window.__oppidum && window.__oppidum.phase === p && window.__oppidum.ouvert && window.__oppidum.coup > c, [phase, coup], { timeout: 40000 });
    await page.waitForTimeout(300);
    const d = await page.evaluate(() => window.__oppidum);
    coup = d.coup;
    return d;
  };
  const toucher = ([x, y]) => page.mouse.click(x, y);
  // niveau 1 : trois panneaux à poser
  for (let n = 0; n < 3; n++) {
    let d = await attendre('athenes');
    if (n === 0) await photo('athenes');
    let i = d.cartes.findIndex((c) => !c.posee);
    await toucher(d.cartes[i].point);
    await page.waitForTimeout(300);
    d = await page.evaluate(() => window.__oppidum);
    if (d.choisie !== i) throw new Error('le panneau touché n\'est pas choisi');
    if (n === 0) {
      const fausse = (d.cartes[i].zone + 1) % 3;
      await toucher(d.zones[fausse].point);
      await page.waitForTimeout(400);
      await photo('erreur');
      d = await attendre('athenes');
      i = d.cartes.findIndex((c) => !c.posee);
      await toucher(d.cartes[i].point);
      await page.waitForTimeout(300);
      d = await page.evaluate(() => window.__oppidum);
    }
    await toucher(d.zones[d.cartes[i].zone].point);
  }
  // la question du vote
  let d = await attendre('vote');
  await photo('vote');
  await toucher(d.choix[(d.bon + 1) % 4]);
  d = await attendre('vote');
  await toucher(d.choix[d.bon]);
  // niveau 2 : trois questions
  for (let q = 0; q < 3; q++) {
    d = await attendre('celtes');
    if (q === 0) await photo('celtes');
    if (q === 1) {
      await toucher(d.cartes[(d.bon + 1) % 3].point);
      d = await attendre('celtes');
    }
    await toucher(d.cartes[d.bon].point);
  }
  d = await attendre('massalia');
  await photo('massalia');
  await page.locator('#bas button').nth(d.bon).dispatchEvent('pointerdown');
  await page.waitForFunction(() => window.__oppidum.phase === 'villes', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  await photo('villes');
};
