// Cadrage de la classe présentée (SCENARIO=scene-carte-cadrage.test.js node tester.js carte) : en portrait, elle reste
// sous l'en-tête et au-dessus de la feuille ou du bandeau de visite, pendant que Renardeau est à sa porte.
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
  await page.evaluate((s) => window.carte.maj(s), SALLES);
  await page.waitForTimeout(1000);
  for (const id of ['histoire', 'maths']) {
    await page.evaluate((i) => window.carte.choisir(i), id);
    await page.waitForFunction((i) => (window.__messages || []).some((m) => m.includes(`"type":"arrivee","id":"${i}"`)), id, { timeout: 40000 });
    await page.waitForTimeout(1500);
    const vue = await page.evaluate((i) => window.carte.ou(i).y / innerHeight, id);
    console.log(id, vue.toFixed(2));
    if (vue < 0.2 || vue > 0.5) throw new Error(`classe ${id} mal cadrée : ${vue.toFixed(2)} de la hauteur`);
  }
};
