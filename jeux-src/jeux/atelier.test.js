// Le jeu de l'atelier lit la config écrite par l'enfant. Ce scénario joue quatre parties, une par config :
//   0) la config de test par défaut (pas de modèle) → message gentil puis fin propre ;
//   1) « Vrai ou faux » ; 2) « Quiz à 3 réponses » ; 3) « Remets dans l'ordre » (la dernière : le testeur attend sa fin).
// Une erreur est faite exprès dans chaque modèle, pour voir l'explication. CAPTURES=1 node tester.js atelier → captures.
const path = require('path');

const CONFIGS = {
  vraifaux: {
    modele: 'vraifaux', titre: 'Les saisons', image: 'saison-hiver',
    questions: [
      { phrase: 'En hiver, il peut neiger.', vrai: true },
      { phrase: 'Les feuilles tombent au printemps.', vrai: false },
      { phrase: 'L\'été vient après le printemps.', vrai: true },
    ],
  },
  quiz: {
    modele: 'quiz', titre: 'La grotte', image: 'peinture-cheval',
    questions: [
      { question: 'Quel animal est peint sur la paroi ?', bonne: 'Un cheval', mauvaises: ['Une voiture', 'Un robot'] },
      { question: 'Avec quoi s\'éclairait-on dans une grotte, à la Préhistoire ?', bonne: 'Avec une lampe à graisse', mauvaises: ['Avec une ampoule', 'Avec un téléphone'] },
      { question: 'Combien de pattes a un cheval ?', bonne: '4', mauvaises: ['2', '6'] },
    ],
  },
  ordre: {
    modele: 'ordre', titre: 'Ma journée', image: 'saison-printemps',
    elements: ['Je me réveille', 'Je prends mon petit-déjeuner', 'Je vais à l\'école', 'Je goûte', 'Je me couche'],
  },
};

module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `atelier-${nom}.png`) }) : null);
  const messages = () => page.evaluate(() => (window.__messages || []).map((m) => JSON.parse(m)));
  const attendreFin = () => page.waitForFunction(() => (window.__messages || []).some((m) => m.includes('"type":"fin"')), null, { timeout: 60000 });
  const attendreCoup = (c) => page.waitForFunction((n) => window.__atelier && window.__atelier.ouvert && window.__atelier.coup > n, c, { timeout: 30000 });

  // 0) config sans modèle : message gentil, puis fin
  await page.waitForFunction(() => window.__atelier && window.__atelier.mode === 'vide', null, { timeout: 20000 });
  await photo('vide');
  await attendreFin();
  const fin0 = (await messages()).find((m) => m.type === 'fin');
  if (!fin0 || !/pas encore prêt/.test(fin0.phrase)) throw new Error('config vide : pas de fin propre');

  const url = page.url();
  const lancer = async (config) => {
    await page.unroute('**/config.json').catch(() => {});
    await page.route('**/config.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(config) }));
    await page.goto(url);
    await page.waitForFunction(() => (window.__messages || []).some((m) => /"type":"(pret|erreur)"/.test(m)), null, { timeout: 60000 });
    const erreur = (await messages()).find((m) => m.type === 'erreur');
    if (erreur) throw new Error(erreur.message);
  };

  // 1) vrai ou faux : la 2e réponse est fausse exprès
  await lancer(CONFIGS.vraifaux);
  await page.waitForTimeout(700);
  await photo('vraifaux-affiche');
  let coup = 0;
  for (let n = 0; n < 3; n++) {
    await attendreCoup(coup);
    const d = await page.evaluate(() => window.__atelier);
    coup = d.coup;
    await page.waitForTimeout(400);
    if (n === 0) await photo('vraifaux');
    const vrai = n === 1 ? !d.attendu : d.attendu;
    await page.locator('#bas button').nth(vrai ? 0 : 1).dispatchEvent('pointerdown');
  }
  await attendreFin();
  const fin1 = (await messages()).find((m) => m.type === 'fin');
  if (fin1.score !== 2) throw new Error(`vrai ou faux : score ${fin1.score} au lieu de 2`);

  // 2) quiz : la 1re réponse est fausse exprès
  await lancer(CONFIGS.quiz);
  await page.waitForTimeout(700);
  await photo('quiz-affiche');
  coup = 0;
  for (let n = 0; n < 3; n++) {
    await attendreCoup(coup);
    await page.waitForTimeout(300);
    const d = await page.evaluate(() => window.__atelier);
    coup = d.coup;
    if (n === 1) await photo('quiz');
    const k = n === 0 ? (d.bonne + 1) % 3 : d.bonne;
    await page.mouse.click(d.points[k][0], d.points[k][1]);
    if (n === 0) { await page.waitForTimeout(500); await photo('quiz-erreur'); }
  }
  await attendreFin();
  const fin2 = (await messages()).find((m) => m.type === 'fin');
  if (fin2.score !== 2) throw new Error(`quiz : score ${fin2.score} au lieu de 2`);

  // 3) remets dans l'ordre : une carte trop tardive est touchée d'abord, à la 2e étape
  await lancer(CONFIGS.ordre);
  await page.waitForTimeout(700);
  await photo('ordre-affiche');
  coup = 0;
  for (let etape = 0; etape < 4; etape++) {
    await attendreCoup(coup);
    await page.waitForTimeout(300);
    let d = await page.evaluate(() => window.__atelier);
    coup = d.coup;
    if (etape === 0) await photo('ordre');
    if (etape === 1) {
      const mauvaise = d.bonne + 1; // les cartes sont numérotées dans le bon ordre : celle-ci vient plus tard
      await page.mouse.click(d.points[mauvaise][0], d.points[mauvaise][1]);
      await page.waitForTimeout(400);
      await photo('ordre-erreur');
      d = await page.evaluate(() => window.__atelier);
    }
    await page.mouse.click(d.points[d.bonne][0], d.points[d.bonne][1]);
  }
  await page.waitForTimeout(1500);
  await photo('ordre-range');
};
