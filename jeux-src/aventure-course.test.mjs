import assert from 'node:assert/strict';
import { pisteAnneau, pisteLibre, MODELES, reparer, emplacements, ARTEFACTS, MAX, MIN } from './aventure-piste.js';
import { creerCourse, tirage, OBJETS, classementCoupe } from './aventure-course.js';
import { creerVilain, VILAINS, CHEFS, PAR_MONDE } from './aventure-vilains.js';
import { graine } from './aventure-plan.js';

// les pistes : lire() est l'inverse de sur(), et l'intérieur est du même côté partout
const extremes = [[MAX, MIN, MAX, MIN, MAX, MIN, MAX, MIN], [MIN, MIN, MIN, MIN, MAX, MAX, MAX, MAX]].map((r) => reparer({ r }).r);
for (const [nom, p, R] of [['anneau', pisteAnneau(44)], ...[...MODELES.map((m) => m.r), ...extremes].map((r, i) => [`libre ${i}`, pisteLibre(r)])]) {
  for (let s = 0.5; s < p.L; s += 3.7) for (const c of [0, 1.2, -1.2]) {
    const q = p.sur(s, c), l = p.lire(q.x, q.z), e = Math.abs(l.s - s); assert(Math.min(e, p.L - e) < 0.9, `${nom} ${s} ${c} → ${l.s}`); assert(Math.abs(l.ecart - c) < 0.3, `${nom} côté ${c} → ${l.ecart}`);
    const u = p.sur(s + 0.5, c), cap = Math.atan2(u.x - q.x, u.z - q.z); assert(Math.cos(cap - q.cap) > 0.9, `${nom} cap`);
  }
  assert(Math.hypot(...Object.values(p.sur(10, 1)).slice(0, 2)) < Math.hypot(...Object.values(p.sur(10, -1)).slice(0, 2)), `${nom} : intérieur`);
}
for (const r of [...MODELES.map((m) => m.r), ...extremes]) { const p = pisteLibre(r); emplacements(r).forEach((e, i) => { const d = Math.abs(p.lire(e.x, e.z).ecart); assert(d > 5, `place ${i} trop près de la piste : ${d}`); assert(Math.hypot(e.x, e.z) < 44); }); }
assert.deepEqual(reparer(null).r.length, 8); assert.equal(reparer({ r: [1, 99, 27, 27, 27, 27, 27, 'x'], theme: 'lune', poses: { 3: 'phare', 77: 'x' } }).r[0], MIN); assert.deepEqual(reparer({ poses: { 3: 'phare', 77: 'x' } }).poses, { 3: 'phare' });
assert.equal(new Set(ARTEFACTS.map((a) => a.id)).size, ARTEFACTS.length);

// une course : un bon pilote gagne en « doux », il souffre en « champion », et personne ne reste bloqué
const courir = (niveau, v, cle) => { const c = creerCourse(280, 11, { niveau, hasard: graine(cle) }); let d = 0, t = 0, e, sonne = 0, touches = 0; while (t < 200) { e = c.avancer(1 / 30, { d, cote: 0, protege: false }); if (e.evenements.some((x) => x.type === 'touche' && x.qui === 'toi')) { sonne = 1.5; touches++; } sonne -= 1 / 30; d += (sonne > 0 ? 0.15 : 1) * v * Math.min(1, t / 1.6) / 30; t += 1 / 30; if (e.fini) break; } return { place: e.place, t, touches }; };
const moyenne = (n) => Array.from({ length: 12 }, (_, i) => courir(n, 11, i + 1).place).reduce((a, b) => a + b) / 12;
const M = { doux: moyenne('doux'), vif: moyenne('vif'), champion: moyenne('champion') }; console.log('place moyenne', M);
assert(M.doux < 1.5); assert(M.champion > M.doux); assert(courir('champion', 11, 5).t < 120);
// une pomme de pin lancée rattrape l'ami de devant ; un pot de miel colle celui de derrière ; la bulle protège
{ const c = creerCourse(280, 11, { niveau: 'doux', hasard: graine(9) }); c.lancer('pomme', { d: 0, cote: 0 }); let vu = null; for (let i = 0; i < 90 && !vu; i++) vu = c.avancer(1 / 30, { d: 0, cote: 0 }).evenements.find((x) => x.type === 'touche'); assert.equal(vu.objet, 'pomme'); assert.notEqual(vu.qui, 'toi'); assert(c.amis[vu.qui].etourdi > 0); }
{ const c = creerCourse(280, 11, { niveau: 'doux', hasard: graine(9) }); c.miels.push({ de: 0, d: 20, cote: 0, vie: 9, libre: 0 }); const e = c.avancer(1 / 30, { d: 20, cote: 0.2, protege: true }).evenements.find((x) => x.type === 'touche'); assert.deepEqual([e.qui, e.protege], ['toi', true]); }
for (let p = 1; p <= 4; p++) for (let i = 0; i < 40; i++) assert(OBJETS[tirage(p, graine(p * 100 + i))]);
assert.deepEqual(classementCoupe([['Renardeau', 'Lapin', 'Ours', 'Loup'], ['Lapin', 'Renardeau', 'Loup', 'Ours']])[0], { nom: 'Renardeau', points: 17 });

// les vilains : on saute dessus, on les évite, l'étoile les renvoie, la Piquante ne se laisse pas marcher dessus
const loin = { x: 50, z: 50, air: 0, vy: 0 };
for (const t of Object.keys(VILAINS)) { const v = creerVilain(t, [0, 0], [6, 0]); for (let i = 0; i < 900; i++) { v.maj(1 / 30, loin); assert(v.x > -1 && v.x < 7 && Math.abs(v.z) < 1); } }
{ const v = creerVilain('nuage', [0, 0], [6, 0]); v.maj(1 / 30, { x: 0, z: 0, air: 5, vy: 0 }); assert(Number.isFinite(v.x), 'pile au même endroit'); }
const sur = (v, plus) => v.maj(1 / 30, { x: v.x, z: v.z, air: 0, vy: 0, ...plus });
assert.equal(sur(creerVilain('nuage', [0, 0], [6, 0]), {}), 'choc'); assert.equal(sur(creerVilain('nuage', [0, 0], [6, 0]), { air: 0.8, vy: -2 }), 'vaincu'); assert.equal(sur(creerVilain('chataigne', [0, 0], [6, 0]), { air: 0.8, vy: -2 }), 'pique'); assert.equal(sur(creerVilain('chataigne', [0, 0], [6, 0]), { invincible: true }), 'vaincu');
{ const v = creerVilain('roi', [0, 0], [6, 0]); const r = []; for (let i = 0; i < 600 && r.length < 3; i++) { const e = sur(v, { air: 2, vy: -2 }); if (e) r.push(e); } assert.deepEqual(r, ['touche', 'touche', 'vaincu']); }
for (const [id, c] of Object.entries(CHEFS)) { const v = creerVilain('roi', [0, 0], [6, 0], c), r = []; for (let i = 0; i < 900 && r.length < c.vies; i++) { const e = sur(v, { air: 2, vy: -2 }); if (e) r.push(e); } assert.equal(r.at(-1), 'vaincu', id); assert.equal(r.length, c.vies, id); }
for (const l of Object.values(PAR_MONDE)) for (const t of l) assert(VILAINS[t]);
console.log('pistes, courses et vilains : tout est bon');
