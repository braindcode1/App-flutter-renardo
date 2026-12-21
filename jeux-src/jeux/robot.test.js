// Une partie complète : un essai raté au niveau 1 (programme trop court, puis corrigé), puis les cinq solutions.
const BOUTON = { G: 1, H: 2, B: 3, D: 4, effacer: 5, jouer: 6 };
module.exports = async (page) => {
  const appuyer = async (b) => { await page.click(`#bas button:nth-child(${BOUTON[b]})`); await page.waitForTimeout(60); };
  const niveau = (n) => page.waitForFunction((t) => document.querySelector('#consigne').textContent.includes(t), `Niveau ${n} /`, { timeout: 30000 });
  await niveau(1);
  await appuyer('H');
  await appuyer('jouer');
  await page.waitForFunction(() => document.querySelector('#question').textContent.includes('exactement'), null, { timeout: 30000 });
  await appuyer('D');
  await appuyer('effacer');
  await appuyer('H');
  await appuyer('jouer');
  const solutions = [null, 'HHDD', 'DHHHG', 'HHGGHG', 'HHDDDBB'];
  for (let n = 2; n <= 5; n++) {
    await niveau(n);
    for (const s of solutions[n - 1]) await appuyer(s);
    await appuyer('jouer');
  }
  await page.waitForTimeout(450);
};
