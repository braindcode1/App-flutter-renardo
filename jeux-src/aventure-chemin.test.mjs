// Le chemin jusqu'au but suit les routes, dans tous les mondes : node --test aventure-chemin.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { reseau, versLeBut, filDevant } from './aventure-chemin.js';
import { planifierGrand, ruban } from './aventure-grand.js';
const src = fs.readFileSync(new URL('./aventure-grand.test.mjs', import.meta.url), 'utf8');
const villages = Function(`return ${/planifierGrand\((\{[\s\S]*?\})\)/.exec(src)?.[1] || 'null'}`)() || { terre: ['biologie'], eau: ['maths'], vent: ['contes'], feu: ['histoire'], air: ['musique'], harmonie: ['monde'] };
const P = planifierGrand(villages), R = reseau(P);
test('toutes les routes sont reliées', () => { const C = versLeBut(R, { x: 0, z: 40 }); assert.equal([...C.D].filter((d) => !Number.isFinite(d)).length, 0); });
test('en suivant le fil, on arrive, sur la route et sans traverser une île', () => {
  let n = 0; for (const l of P.lieux.slice(0, 12)) {
    const C = versLeBut(R, l); let [x, z] = [0, 60], hors = 0, pas = 0, tour = 0;
    while (Math.hypot(l.x - x, l.z - z) > 6 && pas++ < 1500) { const f = filDevant(C, x, z, 30, 1.6), q = f.points[Math.min(2, f.points.length - 1)]; tour += Math.hypot(q[0] - x, q[1] - z); [x, z] = q; if (P.auChemin(x, z) > 3) hors++; assert(P.ronds.every((o) => Math.hypot(o.x - x, o.z - z) > 6), 'le fil traverse une île'); assert(P.hauteur(x, z) > P.mer, 'le fil va dans la mer'); }
    assert(Math.hypot(l.x - x, l.z - z) <= 6, `${l.id} : pas arrivé`); assert(hors < pas * 0.12, `${l.id} : ${hors} pas sur ${pas} hors de la route`); n++;
  } assert(n >= 6);
});
test('au rond-point, l\'île reste à gauche', () => {
  const o = P.ronds[0], C = versLeBut(R, { x: o.x * 1.6 + 1, z: o.z * 1.6 + 1 }), k = Math.hypot(o.x, o.z), f = filDevant(C, o.x - o.x / k * 25, o.z - o.z / k * 25, 70, 1.6).points.filter((p) => Math.hypot(p[0] - o.x, p[1] - o.z) < 11);
  assert(f.length > 2); let t = 0; for (let i = 1; i < f.length; i++) { const a = Math.atan2(f[i][0] - o.x, f[i][1] - o.z) - Math.atan2(f[i - 1][0] - o.x, f[i - 1][1] - o.z); t += Math.atan2(Math.sin(a), Math.cos(a)); } assert(t > 0.5, `tour ${t}`);
});
test('tout près, tout droit ; sans route aussi', () => {
  const C = versLeBut(R, { x: 5, z: 60 }); assert.equal(filDevant(C, 0, 60).loin, 5);
  const V = reseau({ chemins: [], routes: [] }); assert.equal(filDevant(versLeBut(V, { x: 30, z: 0 }), 0, 0).loin, 30);
});
test('un but se calcule vite', () => { const t = performance.now(); for (let i = 0; i < 10; i++) versLeBut(R, P.lieux[i % P.lieux.length]); const d = (performance.now() - t) / 10; console.log(R.P.length, 'points,', d.toFixed(1), 'ms'); assert(d < 80); });
