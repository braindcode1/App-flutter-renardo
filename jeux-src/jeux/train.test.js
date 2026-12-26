// Une partie complète : trois voies posées (avec un morceau refusé et un morceau effacé), trois questions (une erreur).
const B = { gauche: 1, droit: 2, droite: 3, effacer: 4 };
module.exports = async (page) => {
  const appuyer = async (b) => { await page.click(`#bas button:nth-child(${B[b]})`); await page.waitForTimeout(120); };
  const etape = (n) => page.waitForFunction((t) => document.querySelector('#consigne').textContent.includes(t) && document.querySelectorAll('#bas button').length === 4, `Gare ${n} / 3 — Relie`, { timeout: 30000 });
  const question = () => page.waitForFunction(() => document.querySelector('#consigne').textContent.includes('question') && document.querySelectorAll('#bas button').length === 2, null, { timeout: 30000 });
  const repondre = async (n) => { await question(); await page.waitForTimeout(200); await page.click(`#bas button:nth-child(${n})`); };
  const voies = [
    ['droit', 'droite', 'droit', 'droit', 'droit', 'gauche', 'droit'],
    ['gauche', 'droit', 'droite', 'droit', 'droite', 'droit', 'gauche', 'droit'],
    ['droit', 'droit', 'droite', 'droit', 'gauche', 'droite', 'droit', 'droit'],
  ];
  await etape(1);
  // essai : un virage à gauche, puis tout droit → hors du plateau, refusé ; on efface le virage
  await appuyer('gauche');
  await appuyer('droit');
  await page.waitForFunction(() => document.querySelector('#bandeau').textContent.includes('hors du plateau'), null, { timeout: 5000 });
  await appuyer('effacer');
  for (const b of voies[0]) await appuyer(b);
  await repondre(1);
  await etape(2);
  for (const b of voies[1].slice(0, 2)) await appuyer(b);
  await appuyer('gauche'); // un virage de trop, effacé
  await appuyer('effacer');
  for (const b of voies[1].slice(2)) await appuyer(b);
  await repondre(1); // mauvaise réponse (Pasteur)
  await etape(3);
  await page.waitForTimeout(900);
  if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'train-etape3.png') });
  for (const b of voies[2]) await appuyer(b);
  await repondre(1);
  await page.waitForTimeout(500);
};
