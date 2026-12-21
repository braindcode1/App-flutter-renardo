// Scène de Renardeau (node tester.js scene) : entrée, fond de leçon, parole, réaction, changement d'animation
// sans recharger le modèle, et cadrage en portrait puis en paysage. Captures dans captures-test/scene-*.png.
const path = require('path');

module.exports = async (page) => {
  const dossier = path.join(__dirname, 'captures-test');
  const animations = () => page.evaluate(() => (window.__messages || []).map((m) => JSON.parse(m)).filter((m) => m.type === 'animation').map((m) => m.nom));
  const attendreAnim = (nom, timeout = 20000) => page.waitForFunction((n) => (window.__messages || []).some((m) => m.includes(`"nom":"${n}"`)), nom, { timeout });
  const requetesGlb = [];
  page.on('request', (q) => { if (q.url().endsWith('.glb')) requetesGlb.push(q.url()); });

  // entrée : il marche puis fait coucou
  await attendreAnim('Wave_One_Hand');
  await page.evaluate(() => window.renardeau.fond({ couleur: '#FFF8EC', image: '/fond/histoire/cours-42.webp' }));
  // parler : l'un des trois gestes de parole commence après le coucou
  await page.waitForFunction(() => (window.__messages || []).some((m) => m.includes('"bouche":true')), null, { timeout: 20000 });
  await page.evaluate(() => window.renardeau.parler(6, { bouche: 'D7/w4x'.repeat(20), debut: Date.now() - 500 }));
  await page.waitForFunction(() => (window.__messages || []).some((m) => /"nom":"Talk_with_/.test(m)), null, { timeout: 20000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(dossier, 'scene-parle.png') });
  // la parole s'arrête toute seule à la fin de la durée : retour au repos
  await page.evaluate(() => window.renardeau.parler(0.5));
  await page.waitForFunction(() => { const a = (window.__messages || []).filter((m) => m.includes('"animation"')); return a[a.length - 1].includes('Idle_11'); }, null, { timeout: 20000 });
  // réagir : bravo une fois, puis retour au repos
  await page.evaluate(() => window.renardeau.reagir(true));
  await page.waitForFunction(() => (window.__messages || []).some((m) => /"nom":"(Victory_Cheer|Applaudir|LeverLesBras|Hourra)"/.test(m)), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(dossier, 'scene-bravo.png') });
  await page.evaluate(() => window.renardeau.reagir(false));
  await page.waitForFunction(() => (window.__messages || []).some((m) => /"nom":"(Motivational_Cheer|PouceLeve|Fort)"/.test(m)), null, { timeout: 20000 });
  const avant = await animations();
  // toucher au repos : il répond par un geste ; le regard suit le doigt ; aucune valeur invalide n'est gardée
  await page.evaluate(() => { window.renardeau.jouer('Idle_11'); window.__messages.length = 0; window.renardeau.regarder(1, 0.5); window.renardeau.regarder('x', null); window.renardeau.toucher(); });
  await page.waitForFunction(() => (window.__messages || []).some((m) => m.includes('"animation"') && !m.includes('Idle_11')), null, { timeout: 20000 });
  // jouer en boucle, puis une animation inconnue (ignorée sans erreur)
  await page.evaluate(() => { window.renardeau.jouer('Bubble_Dance', { boucle: true }); window.renardeau.jouer('Inconnue'); });
  await attendreAnim('Bubble_Dance');
  // les gestes ajoutés : il lève les bras, applaudit, fait la grimace et présente un écran
  for (const g of ['LeverLesBras', 'Applaudir', 'Grimace', 'PresenterAGauche']) {
    await page.evaluate((n) => window.renardeau.jouer(n), g);
    await attendreAnim(g);
    await page.waitForTimeout(1100);
    await page.screenshot({ path: path.join(dossier, `scene-${g}.png`) });
  }
  // en parlant, il montre ce dont il parle
  await page.evaluate(() => { window.__messages.length = 0; window.renardeau.jouer('Idle_11'); window.renardeau.presenter('PresenterEcran'); window.renardeau.parler(3); });
  await attendreAnim('PresenterEcran');
  // paysage
  await page.setViewportSize({ width: 870, height: 412 });
  await page.evaluate(() => window.renardeau.jouer('Idle_11'));
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(dossier, 'scene-paysage.png') });
  await page.setViewportSize({ width: 412, height: 870 });
  await page.evaluate(() => window.renardeau.fond({ couleur: null, image: null }));
  const vues = [...avant, ...await animations()];
  for (const n of ['Walking', 'Wave_One_Hand', 'Idle_11']) {
    if (!vues.includes(n)) throw new Error(`animation jamais jouée : ${n}`);
  }
  if (requetesGlb.length) throw new Error(`le modèle a été rechargé : ${requetesGlb.join(', ')}`);
};
