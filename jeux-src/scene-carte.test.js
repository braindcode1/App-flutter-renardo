// Carte « Mon école » (node tester.js carte ; CARTE_VIDE=1 pour les replis dessinés en code) : neuf salles (dont
// une générique), toucher une salle → message « salle », Renardeau y marche et la présente, parole, salle
// terminée fêtée, glisser et zoomer, paysage. Captures dans captures-test/carte-*.png.
const path = require('path');

const salle = (id, titre, couleur, faites, total, etoiles, extra = {}) => ({
  id, titre, couleur, modele: `salle-${id}`, embleme: titre, faites, total, etoiles, etoilesMax: total * 3,
  note: faites ? `${Math.round((etoiles / (faites * 3)) * 40) / 2}/20`.replace('.', ',') : null,
  niveau: 1, niveaux: 3, jeuxOuverts: 0, jeuxTotal: 2, finie: faites === total, ...extra,
});
const SALLES = [
  salle('ia', "L'I.A.", '#E8731A', 6, 33, 15),
  salle('citoyennete', 'Citoyenneté', '#1F4E9C', 3, 3, 8),
  salle('monde', 'Le monde', '#B7791F', 1, 5, 3),
  salle('temps', 'Le temps', '#0F766E', 0, 3, 0),
  salle('histoire', "L'histoire", '#9A3412', 0, 33, 0),
  salle('anglais', "L'anglais", '#0891B2', 2, 22, 5),
  salle('francais', 'Le français', '#A21CAF', 0, 27, 0),
  salle('maths', 'Les maths', '#7754BC', 0, 50, 0),
  { ...salle('chapitre-36', 'Un chapitre nouveau', '#4D7C0F', 0, 4, 0), modele: 'salle-libre', embleme: '36' },
];

module.exports = async (page) => {
  const dossier = path.join(__dirname, 'captures-test');
  const vide = process.env.CARTE_VIDE ? '-replis' : '';
  const messages = () => page.evaluate(() => (window.__messages || []).map((m) => JSON.parse(m)));
  const attendre = (motif, timeout = 60000) => page.waitForFunction((m) => (window.__messages || []).some((x) => x.includes(m)), motif, { timeout }).catch(() => { throw new Error(`message attendu : ${motif}`); });
  // toutes les classes tiennent à l'écran, sous l'en-tête de l'application : neuf, dix-sept, puis en paysage
  const toutesVisibles = async (quand) => {
    const hors = await page.evaluate(() => window.__ids.filter((id) => { const p = window.carte.ou(id); return !p || p.x < 20 || p.x > innerWidth - 20 || p.y < 92 || p.y > innerHeight - 10; }));
    if (hors.length) throw new Error(`classes hors de l'écran (${quand}) : ${hors.join(', ')}`);
  };
  const donner = (s) => page.evaluate((x) => { window.__ids = x.map((y) => y.id); window.carte.maj(x); }, s);
  await donner(Array.from({ length: 17 }, (_, i) => ({ ...SALLES[i % 8], id: `classe-${i}` })));
  await page.waitForTimeout(1500);
  await toutesVisibles('17 classes');
  await page.screenshot({ path: path.join(dossier, `carte-17${vide}.png`) });
  await donner(SALLES);
  await page.waitForTimeout(2500);
  await toutesVisibles('9 classes');
  await page.screenshot({ path: path.join(dossier, `carte-portrait${vide}.png`) });
  // vue d'ensemble : on dézoome
  await page.mouse.move(206, 435);
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 100);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(dossier, `carte-ensemble${vide}.png`) });
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, -100);
  // toucher la salle du monde
  await page.evaluate(() => window.carte.choisir('monde'));
  await attendre('"type":"arrivee","id":"monde"');
  await page.waitForTimeout(1500);
  const ou = await page.evaluate(() => window.carte.ou('monde'));
  if (!ou) throw new Error('salle « monde » absente');
  await page.mouse.click(ou.x, ou.y);
  await attendre('"type":"salle","id":"monde"', 5000);
  await page.evaluate(() => { window.carte.presenter('MontrerEnHaut'); window.carte.parler(3, { bouche: 'D0D0D0D0', debut: Date.now() }); });
  await attendre('"nom":"MontrerEnHaut"');
  await attendre('"nom":"Wave_One_Hand"');
  await page.screenshot({ path: path.join(dossier, `carte-presente${vide}.png`) });
  // une salle terminée : Renardeau y court et l'acclame
  await page.evaluate(() => window.carte.choisir('citoyennete'));
  await attendre('"type":"arrivee","id":"citoyennete"');
  await attendre('"nom":"Victory_Cheer"');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(dossier, `carte-fete${vide}.png`) });
  // la progression change : même plan, panneau mis à jour ; puis une salle ajoutée : la carte s'agrandit
  await page.evaluate((s) => window.carte.maj(s.map((x) => (x.id === 'temps' ? { ...x, faites: 3, etoiles: 9, note: '20/20', finie: true } : x))), SALLES);
  await page.evaluate((s) => window.carte.maj([...s, { ...s[7], id: 'geometrie', titre: 'La géométrie', modele: 'salle-geometrie' }]), SALLES);
  await page.waitForTimeout(800);
  // glisser pour se déplacer
  await page.mouse.move(200, 600);
  await page.mouse.down();
  await page.mouse.move(260, 300, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  // paysage
  await page.setViewportSize({ width: 870, height: 412 });
  await page.evaluate(() => window.carte.ensemble());
  await page.waitForTimeout(2500);
  await toutesVisibles('paysage');
  await page.screenshot({ path: path.join(dossier, `carte-paysage-ensemble${vide}.png`) });
  await page.evaluate(() => window.carte.choisir('anglais'));
  await page.waitForTimeout(3500);
  await page.screenshot({ path: path.join(dossier, `carte-paysage${vide}.png`) });
  await page.setViewportSize({ width: 412, height: 870 });
  const ms = await messages();
  const pret = ms.find((m) => m.type === 'pret');
  console.log('modèles chargés :', pret.modeles.length, '— replis :', pret.replis.join(', ') || 'aucun');
};
