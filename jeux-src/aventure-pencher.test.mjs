// Le volant penché : node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON aventure-pencher.test.mjs
import assert from 'node:assert/strict';
import { leve, braquage } from './aventure-pencher.js';
const pres = (a, b, m) => assert.ok(Math.abs(a - b) < 0.02, `${m} : ${a} au lieu de ${b}`);
// à plat sur la table, puis bord droit levé de 30° (gamma négatif) : on tourne à gauche
pres(leve(0, 0), 0, 'à plat'); pres(leve(0, -30), 0.5, 'bord droit levé'); assert.ok(braquage(leve(0, -30)) < 0); assert.ok(braquage(leve(0, 30)) > 0);
// tenu à 45° devant soi : pencher à droite tourne toujours à droite
assert.ok(braquage(leve(45, 25)) > 0.3); assert.ok(braquage(leve(45, -25)) < -0.3);
// en paysage, dans les deux sens : l'écran droit ne tourne pas, puis penche à droite
pres(leve(0, -90, 90), 0, 'paysage droit'); pres(leve(0, 90, 270), 0, 'paysage inverse'); assert.ok(braquage(leve(-20, -90 + 1e-6, 90)) !== 0);
// une main qui tremble ne tourne pas ; la position de départ devient « tout droit » ; le braquage ne dépasse jamais 1
assert.equal(braquage(leve(30, 1)), 0); assert.equal(braquage(leve(30, 12), leve(30, 12)), 0); assert.equal(braquage(leve(0, 80)), 1); assert.equal(braquage(leve(0, -80)), -1);
assert.ok(braquage(leve(0, 15), 0, 1) > braquage(leve(0, 15), 0, 0), 'vif tourne plus que doux');
console.log('volant penché : ok');
