// Une partie complète : une erreur à la première manche (la suite est remontrée), puis les cinq manches réussies.
module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__memoire());
  const attendreTour = () => page.waitForFunction(() => window.__memoire().phase === 'joue', null, { timeout: 60000 });
  const toucher = async (i) => { const e = await etat(); await page.mouse.click(e.points[i][0], e.points[i][1]); await page.waitForTimeout(160); };
  // un toucher pendant la démonstration doit être ignoré
  await page.waitForFunction(() => window.__memoire().phase === 'montre' || window.__memoire().phase === 'joue', null, { timeout: 60000 });
  if((await etat()).phase==='montre')await toucher(0);
  await attendreTour();
  let e = await etat();
  if (e.pos !== 0) throw new Error('un toucher pendant la démonstration a compté');
  await toucher((e.suite[0] + 1) % 4); // erreur volontaire
  for (let manche = 0; manche < 5; manche++) {
    await attendreTour();
    e = await etat();
    if (e.suite.length !== manche + 2) throw new Error(`suite de ${e.suite.length} à la manche ${manche + 1}`);
    for (const i of e.suite) await toucher(i);
  }
};
