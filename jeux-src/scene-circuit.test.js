// Circuit des jeux (node tester.js circuit) : l'application envoie tous les jeux du catalogue, la carte se construit, toucher un stand
// envoie « stand », la séquence de présentation finit par « fiche » (ou se passe d'un toucher), un jeu qui s'ouvre
// déclenche « debloque ». Captures : portrait, séquence, paysage (captures-test/circuit-*.png, et CAPTURES si défini).
const path = require('path'), fs = require('fs');

const racine = path.join(__dirname, '..');
/** Les jeux du catalogue Flutter, rangés par île comme le fait l'application (lib/jeux/circuit.dart). */
function donneesTest() {
  const chap = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(racine, 'assets/data/ia-enfants.json'), 'utf8')).activites.map((a) => [a.num, a.chap]));
  const source = fs.readFileSync(path.join(racine, 'lib/jeux/catalogue.dart'), 'utf8');
  const ile = (c) => (c === undefined ? 'foret' : c <= 6 ? 'foret' : ({ 7: 'ville', 8: 'monde', 9: 'temps' })[c] || (c <= 15 ? 'chateau' : c <= 20 ? 'londres-imaginaire' : c <= 25 ? 'bibliotheque' : c <= 35 ? 'geometrie'
    : c <= 39 ? 'espagnol' : c <= 43 ? 'vivant' : c <= 47 ? 'laboratoire' : c <= 51 ? 'republique' : c <= 55 ? 'arts' : c <= 59 ? 'techno' : c <= 63 ? 'geographie' : c <= 67 ? 'espace' : c <= 69 ? 'stade' : c <= 71 ? 'logique' : c <= 73 ? 'apprendre' : c <= 75 ? 'securite' : c <= 77 ? 'argent' : c <= 79 ? 'cuisine' : c <= 81 ? 'contes' : 'atelier'));
  const ordre = ['foret', 'ville', 'monde', 'temps', 'chateau', 'londres-imaginaire', 'bibliotheque', 'geometrie', 'espagnol', 'vivant', 'laboratoire', 'republique', 'arts', 'techno', 'geographie', 'espace', 'stade', 'logique', 'apprendre', 'securite', 'argent', 'cuisine', 'contes', 'atelier'];
  const stands = [...source.matchAll(/Jeu\(id: '([^']+)', titre: (['"])(.*?)\2.*?pose: '([^']+)'.*?seuil: \d+(?:, activite: (\d+))?\)/g)].map((m, i) => ({
    id: m[1], titre: m[3].replace(/\\'/g, "'"), pose: m[4], ile: ile(m[5] ? chap[m[5]] : undefined), couleur: ['#E8731A', '#7754BC', '#2864B7', '#C0392B', '#2E8B57'][i % 5],
    ouvert: i % 3 !== 2, etoiles: i % 4, record: i, animation: i % 2 ? 'Bubble_Dance' : 'Inconnue',
    affiche: fs.existsSync(path.join(racine, `assets/jeux/affiches/affiche-${m[1]}.webp`)) ? `/affiches/affiche-${m[1]}.webp` : null,
  })).sort((a, b) => ordre.indexOf(a.ile) - ordre.indexOf(b.ile));
  const dossier = path.join(racine, 'assets/3d/circuit');
  const modeles = fs.existsSync(dossier) ? fs.readdirSync(dossier).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)) : [];
  return { iles: ordre.map((id) => ({ id, nom: `Île ${id}` })), stands, modeles, son: true, dernier: null };
}

module.exports = async (page) => {
  const captures = [path.join(__dirname, 'captures-test'), process.env.CAPTURES].filter(Boolean);
  const capture = async (nom) => { for (const d of captures) { fs.mkdirSync(d, { recursive: true }); await page.screenshot({ path: path.join(d, `circuit-${nom}.png`) }); } };
  const messages = () => page.evaluate(() => (window.__messages || []).map((m) => JSON.parse(m)));
  const attendre = (type, n = 1, timeout = 60000) => page.waitForFunction(([t, k]) => (window.__messages || []).filter((m) => m.includes(`"type":"${t}"`)).length >= k, [type, n], { timeout });

  const d = donneesTest();
  if (d.stands.length < 40) throw new Error(`catalogue mal lu : ${d.stands.length} jeux`);
  await page.evaluate((x) => window.circuit.donnees(x), d);
  await attendre('carte');
  const carte = (await messages()).find((m) => m.type === 'carte');
  if (carte.stands !== d.stands.length) throw new Error(`${carte.stands} stands construits sur ${d.stands.length}`);
  await page.waitForTimeout(1200);
  await capture('portrait');

  // toucher un stand visible : message « stand », trajet du kart, séquence, puis « fiche »
  const premier = d.stands[1];
  await page.evaluate((id) => window.circuit.centrer(id), premier.id);
  await page.waitForTimeout(300);
  const p = await page.evaluate((id) => window.circuit.ecran(id), premier.id);
  await page.mouse.click(p.x, p.y);
  await attendre('stand');
  const stand = (await messages()).find((m) => m.type === 'stand');
  const debutSequence = Date.now();
  if (stand.id !== premier.id) throw new Error(`stand touché : ${stand.id}, attendu ${premier.id}`);
  await page.waitForFunction(() => document.querySelector('#titre') && !document.querySelector('#titre').hidden, null, { timeout: 60000 });
  console.log(`séquence en ${Date.now() - debutSequence} ms`);
  await page.waitForTimeout(500);
  await capture('sequence');
  await attendre('fiche');
  await page.evaluate(() => window.circuit.fermer());

  // un jeu plus loin, séquence passée d'un toucher : la fiche arrive tout de suite
  const loin = d.stands[d.stands.length - 3];
  await page.evaluate((id) => window.circuit.choisir(id), loin.id);
  await page.waitForTimeout(250);
  await page.mouse.click(200, 400);
  await page.waitForTimeout(150);
  await page.mouse.click(200, 400);
  await attendre('fiche', 2, 5000);
  const fiches = (await messages()).filter((m) => m.type === 'fiche');
  if (fiches[1].id !== loin.id) throw new Error(`fiche ${fiches[1].id}, attendu ${loin.id}`);
  await page.waitForTimeout(400);
  await capture('fiche-passee');
  await page.evaluate(() => window.circuit.fermer());

  // progression : un jeu fermé s'ouvre → « debloque », sans reconstruire la carte
  const ferme = d.stands.find((s) => !s.ouvert);
  ferme.ouvert = true;
  await page.evaluate((x) => window.circuit.donnees(x), d);
  await attendre('debloque');
  if ((await messages()).filter((m) => m.type === 'carte').length !== 1) throw new Error('la carte a été reconstruite');

  // paysage et zoom
  await page.setViewportSize({ width: 870, height: 412 });
  await page.waitForTimeout(800);
  await capture('paysage');
  await page.setViewportSize({ width: 412, height: 870 });
  await page.mouse.move(200, 500);
  await page.mouse.wheel(0, -300);
  await page.waitForTimeout(300);
  await page.evaluate(() => window.circuit.son(false));
};
