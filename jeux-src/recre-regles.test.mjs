// node recre-regles.test.mjs
import assert from 'node:assert/strict';
import { arrete, balle, billesDepart, CERCLE, dedans, rouler, sortie, TERRAINS, trajet } from './recre-regles.js';
assert(arrete(1, 0.5, 1.4) && !arrete(-1.5, 0.5, 1.5) && !arrete(1, 1.8, 1.8));
assert(dedans(0.5) && dedans(0.44) && !dedans(0.3) && !dedans(0.65));
const tir = (vx, vz) => { const b = [...billesDepart(), { x: 0, z: CERCLE.depart, vx, vz, r: CERCLE.C, m: 2.4, la: true }]; let n = 0; while (rouler(b) && ++n < 5000); return { b, n }; };
const fort = tir(0.1, -CERCLE.vmax), mou = tir(0, -1);
assert(fort.n < 4000, 'les billes finissent par s’arrêter');
assert(fort.b.slice(0, 7).some(sortie), 'un tir fort sort au moins une bille');
assert(!mou.b.slice(0, 7).some(sortie));
assert.deepEqual(tir(0.3, -4).b, tir(0.3, -4).b, 'même tir, même résultat sur les deux téléphones');
for (const t of Object.values(TERRAINS)) for (const i of [0, 1]) for (const xa of [-t.l, 0, t.l]) for (const xb of [-t.l * 0.8, 0, t.l * 0.8]) {
  const { k, xc, zb } = trajet(t, i, xa, xb);
  assert(Math.abs(balle(t, i, xa, xb, k).y - t.y - t.balle) < 1e-9 && Math.abs(zb) < t.L, 'la balle rebondit sur le terrain');
  const h = (() => { for (let u = 0; u < 1; u += 0.001) { const p = balle(t, i, xa, xb, u); if (Math.sign(p.z) !== (i ? -1 : 1)) return p.y; } })();
  assert(h > t.y + t.filet + t.balle, `la balle passe au-dessus du filet (${h})`);
  assert(Math.abs(xc) < t.l * 2.6);
}
console.log('règles de la récré : tout va bien');
