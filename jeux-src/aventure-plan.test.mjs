// node aventure-plan.test.mjs : chaque monde est plat sur ses chemins, relié, au-dessus de l'eau, et ses énigmes existent.
import assert from 'node:assert/strict';
import { MONDES, ELEMENTS, MELANGES, EPREUVES, melanger, planifier, pierresDuVillage, auSegment } from './aventure-plan.js';
const V = { famille: [], gourmand: ['recettes', 'menus', 'courses', 'aliments', 'jeux'], arbre: [], harmonie: ['cultures', 'evar'], terre: ['biologie', 'geographie', 'histoire', 'cuisine'], feu: ['techno', 'ia', 'art', 'sport', 'securite'], eau: ['chimie', 'maths', 'argent', 'emc'], vent: ['francais', 'anglais', 'espagnol', 'contes', 'musique'], air: ['terre', 'temps', 'logique', 'apprendre', 'monde', 'citoyennete', 'langues'] };
for (const id of Object.keys(MONDES).filter((x) => x !== 'ile')) {
  const p = planifier(id, V[id]);
  assert.equal(p.lieux.length, V[id].length);
  for (const [a, b] of p.chemins) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); let avant = null;
    for (let s = 0; s <= l; s += 0.4) {
      const y = p.hauteur(a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l);
      assert(y > p.mer + 0.4, `${id} : chemin sous l'eau en ${a} → ${b}`);
      if (avant !== null) assert(Math.abs(y - avant) < 0.5, `${id} : marche trop haute (${Math.abs(y - avant)})`);
      avant = y;
    }
  }
  // tous les chemins se touchent
  const vus = new Set([0]); let bouge = true;
  while (bouge) { bouge = false; p.chemins.forEach((c, i) => { if (vus.has(i)) return; for (const j of vus) { const [e, f] = p.chemins[j]; if ([auSegment(...c[0], e, f)[0], auSegment(...c[1], e, f)[0], auSegment(...e, ...c)[0], auSegment(...f, ...c)[0]].some((d) => d < 0.6)) { vus.add(i); bouge = true; return; } } }); }
  assert.equal(vus.size, p.chemins.length, `${id} : un chemin est isolé`);
  for (const l of p.lieux) {
    for (const o of p.lieux) if (o !== l) assert(Math.hypot(l.x - o.x, l.z - o.z) > 16, `${id} : ${l.id} et ${o.id} se chevauchent`);
    for (const q of pierresDuVillage(l, 6)) assert(p.hauteur(q.x, q.z) > p.mer + 0.4, `${id} : pierre dans l'eau à ${l.id}`);
    assert(Math.hypot(l.x - p.temple[0], l.z - p.temple[1]) > 13, `${id} : ${l.id} trop près du temple`);
  }
  for (const i of p.ilots) assert(p.hauteur(i.x, i.z) > p.mer + 0.5 && p.hauteur((i.x + i.quai[0]) / 2, (i.z + i.quai[1]) / 2) < p.mer, `${id} : îlot mal séparé`);
}
assert.equal(Object.keys(MELANGES).length, 10);
for (const a of ELEMENTS) for (const b of ELEMENTS) assert.equal(!!melanger(a, b), a !== b);
for (const e of ELEMENTS) assert(MELANGES[EPREUVES[e]] && EPREUVES[e].split('+').length === 2);
// l'anneau de course est plat et au sec partout ; la course se finit et se gagne
const { pisteAnneau, pisteLibre, emplacements, MODELES } = await import('./aventure-piste.js');
const { surAnneau, lireAnneau, objetsDeRoute } = await import('./aventure-kart.js');
for (const id of ELEMENTS) {
  const p = planifier(id, V[id]), R = p.anneau, L = Math.PI * 2 * R; let avant = null;
  for (let s = 0; s < L; s += 0.5) for (const c of [-1.6, 0, 1.6]) { const q = surAnneau(R, s, c), y = p.hauteur(q.x, q.z); assert(y > p.mer + 0.4, `${id} : la route est sous l'eau à ${s.toFixed(0)} m`); if (!c) { if (avant !== null) assert(Math.abs(y - avant) < 0.4, `${id} : bosse sur la route`); avant = y; const l = lireAnneau(R, q.x, q.z); assert(Math.abs(l.s - s) < 0.01 || Math.abs(l.s - s) > L - 1); } }
  for (const l of p.lieux) assert(R - Math.hypot(l.x, l.z) > 9, `${id} : ${l.id} est sur la route`);
  const o = objetsDeRoute(p, pisteAnneau(p.anneau)); assert(o.pieces.length > 60 && o.turbos.length === 4 && o.boites.length === 9, `${id} : ${o.pieces.length} pièces`);
}
for (const m of MODELES) { const piste = pisteLibre(m.r), p = planifier('ile', [], { theme: 'terre', piste, places: emplacements(m.r) }); for (let s = 0; s < piste.L; s += 2) for (const c of [-2, 0, 2]) { const q = piste.sur(s, c), y = p.hauteur(q.x, q.z); assert(Math.abs(y - p.base) < 0.25, `île ${m.id} : la piste est plate (${y})`); } for (const e of emplacements(m.r)) assert(p.hauteur(e.x, e.z) > p.mer + 1, `île ${m.id} : place au sec`); }
console.log('plan des mondes : tout est relié et au sec');
