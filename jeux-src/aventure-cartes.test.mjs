import assert from 'node:assert/strict';
import { ARTEFACTS, reparer } from './aventure-piste.js';
import { AFFINITES_CARTES, rangCarte, palierCartes, cadeauxIle, reclamerCadeauIle, imageCarte, cartesExposees } from './aventure-cartes.js';

assert.equal(AFFINITES_CARTES.length, 6);
assert.equal(new Set(AFFINITES_CARTES.map((a) => a.artefact)).size, 6);
for (const a of AFFINITES_CARTES) {
  assert(ARTEFACTS.some((x) => x.id === a.artefact), 'un vrai décor : ' + a.artefact);
}
const d = { artefacts: [], pieces: 20, depense: 3, cartesAventure: { affinites: { terre: { rang: 1, cartes: 5, familles: 1 }, vent: { rang: 2 }, air: { rang: 3 } }, galerie: [
  { id: 'ultra-42', monde: 'vent', image: 'assets/cartes/ultra/eleve-lina.webp' },
  { id: 'lecon-42', monde: 'vent', image: 'assets/cartes/carte-42.webp' },
  { id: 'devoir-4', monde: 'terre', image: 'assets/cartes/devoirs/fleur-marguerite.webp' },
] } };
assert.equal(rangCarte(d, 'vent'), 2);
assert.equal(rangCarte(d, 'air'), 3);
assert.equal(palierCartes(d, 'terre').titre, 'Éveil');
assert.equal(rangCarte({}, 'harmonie'), 0);
assert(!reclamerCadeauIle(d, 'terre'), 'pas de cadeau avant le rang 2');
assert(reclamerCadeauIle(d, 'vent'));
assert(!reclamerCadeauIle(d, 'vent'), 'pas de second cadeau');
assert.equal(d.pieces, 20);
assert.equal(d.depense, 3);
assert.deepEqual(d.artefacts, ['arc-ballons']);
assert(cadeauxIle(d).find((a) => a.id === 'vent').possede);
assert.equal(cartesExposees(d).length, 2);
assert.equal(cartesExposees(d).find((a) => a.id === 'vent').carte.id, 'ultra-42');
assert.equal(imageCarte(d.cartesAventure.galerie[0]), '/cartes/ultra/eleve-lina.webp');
assert.equal(imageCarte({ image: 'https://exemple.fr/carte.webp' }), '');
assert.equal(imageCarte({ image: 'assets/cartes/devoirs/../../test.webp' }), '');
assert.equal(reparer({ poses: { 3: 'carte:vent' } }).poses[3], 'carte:vent');
assert.equal(reparer(JSON.parse(JSON.stringify(reparer({ poses: { 7: 'carte:terre' } })))).poses[7], 'carte:terre');
console.log('Affinités, 6 cadeaux uniques, vitrine locale et sauvegarde des emplacements : OK');
