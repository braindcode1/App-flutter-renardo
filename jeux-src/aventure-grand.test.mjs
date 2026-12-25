import assert from 'node:assert/strict'; import fs from 'node:fs';
import { planifierGrand, clairieresDesMissions, PAYS, RAYON } from './aventure-grand.js';
const V = { terre: ['biologie', 'geographie', 'histoire', 'cuisine'], feu: ['techno', 'ia', 'art', 'sport', 'securite'], eau: ['chimie', 'maths', 'argent', 'emc'], vent: ['francais', 'anglais', 'espagnol', 'contes', 'musique'], air: ['terre', 'temps', 'logique', 'apprendre', 'monde', 'citoyennete', 'langues'], harmonie: ['cultures', 'evar'] };
const t0 = performance.now(), p = planifierGrand(V), t1 = performance.now();
console.log(`plan en ${Math.round(t1 - t0)} ms ; ${(p.longueur / 1000).toFixed(1)} km ; circuits ${p.circuits.map((c) => Math.round(c.L)).join(' ')} m ; clairières ${PAYS.map((k) => p.clairieres[k].length).join(' ')}`);
assert(p.longueur > 30000, 'au moins trente kilomètres de routes');
assert.equal(p.lieux.length, 27, 'une maison par matière'); assert.equal(new Set(p.lieux.map((l) => l.id)).size, 27);
for (const l of p.lieux) { assert.equal(p.pays(l.x, l.z), l.pays, l.id); assert(p.hauteur(l.x, l.z) > 1.5); assert(p.proche(l.x, l.z).d > 20 && p.proche(l.ex, l.ez).d < 7, `${l.id} touche la route`); for (const m of p.lieux) if (m !== l) assert(Math.hypot(l.x - m.x, l.z - m.z) > 100); }
const missions = JSON.parse(fs.readFileSync(new URL('../assets/data/missions.json', import.meta.url))).missions, c = clairieresDesMissions(p, missions);
assert.equal(c.size, missions.length, 'une clairière pour chaque épisode des douze saisons');
const L = [...c.values()]; for (let i = 0; i < L.length; i++) { assert(p.proche(L[i].x, L[i].z).d > 15); for (let j = 0; j < i; j++) assert(Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z) > 26, 'deux clairières se touchent'); }
// toutes les routes se roulent : au sec, sans marche, et reliées entre elles
let pire = 0; for (const r of p.routes) { let y = null; for (let s = 0; s < r.L; s += 1) for (const e of [0, r.large, -r.large]) { const q = r.sur(s, e), h = p.hauteur(q.x, q.z); assert(h > p.mer + 1, `${r.id} sous l'eau à ${s}`); if (!e) { if (y !== null) pire = Math.max(pire, Math.abs(h - y)); y = h; } assert(p.auChemin(q.x, q.z) < 2.6); } }
assert(pire < 0.3, `une marche de ${pire}`);
const vus = new Set([0]), pile = [0]; while (pile.length) { const a = p.routes[pile.pop()]; p.routes.forEach((b, k) => { if (!vus.has(k) && (a.P.some((q, i) => i % 2 === 0 && b.P.some((u) => Math.hypot(u[0] - q[0], u[1] - q[1]) < 9)))) { vus.add(k); pile.push(k); } }); } assert.equal(vus.size, p.routes.length, 'tout est relié');
for (const k of p.circuits) { assert(k.L > 550 && k.L < 1100, `${k.id} ${k.L}`); const q = k.lire(...k.P[10]); assert(Math.abs(q.ecart) < 0.1); const a = k.sur(50, 3), b = k.lire(a.x, a.z); assert(Math.abs(b.ecart - 3) < 0.4 && Math.abs(b.s - 50) < 2); }
assert(p.hauteur(RAYON + 60, 0) < 0, 'la mer tout autour');
let lac = 0; const t2 = performance.now(); for (let i = 0; i < 40000; i++) { const x = Math.sin(i * 1.7) * (i % 1800), z = Math.cos(i * 2.3) * (i % 1800); if (p.hauteur(x, z) < 0) lac++; } const us = (performance.now() - t2) / 40; console.log(`${us.toFixed(1)} µs par hauteur ; ${(lac / 400).toFixed(1)} % de lacs`); assert(us < 12);
// pour se promener : des coffres, des montgolfières et des pontons dans chaque pays
assert.equal(p.tresors.length, 36, `${p.tresors.length} coffres`); assert.equal(new Set(p.tresors.map((q) => q.id)).size, 36);
for (const q of p.tresors) { assert.equal(p.pays(q.x, q.z), q.pays, q.id); assert(p.hauteur(q.x, q.z) > 1.5 && p.proche(q.x, q.z).d > 14 && p.auChemin(q.x, q.z) > 2, q.id); for (const o of p.tresors) if (o !== q) assert(Math.hypot(o.x - q.x, o.z - q.z) > 60, 'deux coffres se touchent'); }
assert.equal(p.ballons.length, 6, `${p.ballons.length} montgolfières`); assert.equal(p.quais.length, 6, `${p.quais.length} pontons`);
for (const q of p.quais) assert(p.hauteur(q.x, q.z) > 0.8 && p.hauteur(...q.eau) < -1, `ponton ${q.pays}`);
const { QUESTIONS, HABITANTS, MAISONS } = await import('./grand-vie-donnees.js'); for (const k of PAYS) { assert.equal(QUESTIONS[k].length, 6); assert.equal(HABITANTS[k].length, 3); for (const q of QUESTIONS[k]) assert(q.length === 5 && new Set(q.slice(1, 4)).size === 3 && q.slice(1, 4).every((t) => t.length < 30), q[0]); }
for (const l of p.lieux) assert(MAISONS[l.id], l.id);
console.log('Le Grand Monde : tout est bon');
