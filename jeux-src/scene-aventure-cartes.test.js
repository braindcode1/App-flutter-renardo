// SCENARIO=scene-aventure-cartes.test.js node tester.js aventure
const assert = require('node:assert/strict');
const { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const calme = () => page.waitForFunction(() => window.aventure?.etat().monde && !window.aventure.etat().transition, null, { timeout: 90000 });
  await page.waitForFunction(() => window.__messages?.some((m) => m.includes('"pret"')), null, { timeout: 90000 });
  const d = donnees({ cartesAventure: {
    affinites: { terre: { rang: 0 }, vent: { rang: 2, cartes: 15, familles: 3, total: 40 } },
    totaux: { cartes: 15, familles: 3, magies: 0 },
    galerie: [{ id: 'lecon-1', nom: 'Hulotte', forme: '5/5 cartes', monde: 'vent', image: 'assets/cartes/carte-1.webp' }],
  } });
  await page.evaluate((x) => window.aventure.maj(x), d);
  await calme();
  await page.evaluate(() => window.aventure.menus().menu());
  await page.getByRole('button', { name: /Mes cartes/ }).click();
  assert(await page.getByRole('button', { name: 'À gagner' }).isDisabled());
  await page.getByRole('button', { name: 'Air · 2/3', exact: true }).click();
  assert(await page.getByText('Hulotte', { exact: true }).isVisible());
  await page.getByRole('button', { name: 'Recevoir', exact: true }).click();
  assert(await page.locator('#corps .palette [data-v="art:arc-ballons"]').isVisible());
  await page.locator('#corps .palette [data-v="carte:vent"]').click();
  await page.locator('#plan-ile .place[data-i="3"]').click();
  await page.waitForFunction(() => window.__messages.some((m) => m.includes('"carte:vent"')));
  await page.getByRole('button', { name: 'Rouler sur ma piste !' }).click();
  await calme();
  const vitrine = (await page.evaluate(() => window.aventure.etat())).objets.find((o) => o.type === 'carte');
  assert(vitrine, 'la carte est visible comme un objet interactif dans mon île');
  await page.evaluate((q) => window.aventure.placer(q.x, q.z), vitrine);
  await page.waitForSelector('#agir.la');
  await page.click('#agir');
  assert(await page.getByText('Hulotte', { exact: true }).isVisible());
  assert(await page.getByRole('button', { name: 'Poser', exact: true }).isVisible());
  await page.getByRole('button', { name: 'Ouvrir mon jeu de cartes', exact: true }).click();
  await page.waitForFunction(() => window.__messages.some((m) => m.includes('"album-cartes"')));
};
