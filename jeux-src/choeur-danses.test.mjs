import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { battementDe, lignesDe, partDeChant, pas, placeDeRonde } from './choeur-danses.js';

for (const nom of ['un-pas-de-plus', 'noel-de-riko', 'joyeux-anniversaire', 'bonne-annee', 'vive-l-hiver', 'vive-le-printemps', 'plouf-c-est-l-ete', 'marche-dans-les-feuilles', 'c-est-la-rentree']) {
const c = JSON.parse(readFileSync(new URL(`../assets/musique/${nom}.json`, import.meta.url), 'utf8'));
assert.equal(lignesDe(c.lignes, 0), -1);
for (let t = 0, avant = -99; t < c.fin; t += 0.1) { const b = battementDe(c.battements, t); assert.ok(b > avant && b - avant < 99.5, 'les battements avancent'); avant = b; }
assert.equal(lignesDe(c.lignes, c.fin), c.lignes.length - 1);
assert.ok(c.lignes.every((l, i) => !i || l[0] > c.lignes[i - 1][0]), 'les phrases se suivent');
if (nom === 'un-pas-de-plus') assert.deepEqual(c.lignes.flatMap((l, i) => (l[1] === 'p' ? [partDeChant(c.lignes, i)] : [])), [0, 1, 2, 3], 'un prof par phrase');
assert.ok(Math.abs(c.bouche.length / 20 - c.fin) < 0.2, 'la bouche dure autant que la chanson');
}
const vues = new Set();
for (let d = 0; d < 6; d++) {
  let trace = '';
  for (let b = 0; b < 16; b += 0.25) for (let k = 0; k < 8; k++) {
    const p = pas(d, k, b, 1);
    assert.ok([p.x, p.y, p.z, p.tour, p.penche].every(Number.isFinite) && p.y >= 0 && p.y < 0.4 && Math.abs(p.x) < 0.5, `danse ${d}`);
    trace += p.x.toFixed(2) + p.y.toFixed(2) + p.tour.toFixed(2);
  }
  vues.add(trace);
}
assert.equal(vues.size, 6, 'six danses différentes');
assert.ok(Math.abs(placeDeRonde(1, 3, 0).x) < 1.5);
console.log('danses : tout va bien');
