// Tous les jeux dans l'aventure : la tuile du menu, la porte de la forêt, celle d'un village, un jeu ouvert et un jeu fermé.
// SCENARIO=scene-aventure-jeux.test.js node tester.js aventure
const { donnees, JEUX } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const pause = (ms) => page.waitForTimeout(ms), etat = () => page.evaluate(() => window.aventure.etat()), photo = (n) => page.screenshot({ path: `captures-test/jeux-${n}.png` });
  const calme = async () => { await page.waitForFunction(() => window.aventure?.etat().monde && !window.aventure.etat().transition, null, { timeout: 90000 }); await pause(600); };
  const dit = (t) => page.waitForFunction((x) => window.__messages.some((m) => m.includes(x)), t, { timeout: 15000 });
  await page.waitForFunction(() => window.__messages?.some((m) => m.includes('"pret"')), null, { timeout: 90000 });
  await page.evaluate((d) => window.aventure.maj(d), donnees()); await calme();
  const porte = (await etat()).objets.find((o) => o.type === 'jeu'); if (porte?.texte[1] !== 'Tous les jeux') throw new Error('la porte des jeux manque dans la forêt');
  await page.evaluate((q) => { window.aventure.placer(q.x + 2, q.z + 1.2, 4.1); }, porte); await pause(1500); await photo('porte'); await page.waitForSelector('#agir.la'); await page.click('#agir'); await page.waitForSelector('#feuille.la .grille .jeu'); await pause(1200); await photo('foret');
  let vus = 0; for (const m of ['arbre', 'terre', 'feu', 'eau', 'vent', 'air']) { await page.click(`#corps .onglets [data-m=${m}]`); vus += await page.locator('#corps .jeu').count(); }
  if (vus !== JEUX.length) throw new Error(`${vus} jeux affichés sur ${JEUX.length}`); await pause(1200); await photo('air');
  const ferme = await page.locator('#corps .jeu.ferme').first(); await ferme.click(); await dit('"type":"pierre"');
  await page.evaluate(() => window.aventure.aller('terre')); await calme(); await pause(800);
  const v = (await etat()).objets.find((o) => o.type === 'jeu'); await page.evaluate((q) => window.aventure.placer(q.x, q.z + 1.2), v); await page.waitForSelector('#agir.la'); await pause(500); await photo('village-porte'); await page.click('#agir'); await page.waitForSelector('#feuille.la .jeu'); await pause(1200); await photo('village');
  await page.click('#corps .jeu:not(.ferme)'); await dit('"type":"jeu"'); if (await page.locator('#feuille.la').count()) throw new Error('la feuille reste ouverte');
  await page.evaluate(() => window.aventure.menus().menu()); await page.waitForSelector('#feuille.la .tuiles, #feuille.la #corps.tuiles'); await pause(500); await photo('menu');
};
