// Test du plan du circuit (node circuit-plan.test.mjs) : disposition automatique pour 1, 45 et 90 stands, sans
// chevauchement, chemin continu, îles dans l'ordre, animation par défaut.
import assert from 'node:assert/strict';
import { planifier, surChemin, animationDuStand, ANIMATION_DEFAUT, COTE } from './circuit-plan.js';

const ILES = ['foret', 'ville', 'monde', 'temps', 'chateau', 'londres-imaginaire', 'bibliotheque', 'geometrie', 'atelier'];
const fabriquer = (n) => Array.from({ length: n }, (_, i) => ({ id: `jeu-${i}`, ile: ILES[Math.min(ILES.length - 1, Math.floor((i * ILES.length) / n))] }));
const ENCOMBREMENT = 1.7; // demi-largeur d'un stand (panneau de 3,2 m)
const DEMI_PISTE = 1.6;

for (const n of [1, 2, 45, 90]) {
  const plan = planifier(fabriquer(n));
  assert.equal(plan.stands.length, n, `${n} stands placés`);
  assert.deepEqual(plan.stands.map((s) => s.id), fabriquer(n).map((s) => s.id), 'ordre gardé');
  // aucun stand ne chevauche un autre stand
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      const A = plan.stands[a], B = plan.stands[b];
      const separes = Math.abs(A.x - B.x) >= 2 * ENCOMBREMENT || Math.abs(A.z - B.z) >= 2.2;
      assert.ok(separes, `stands ${A.id} et ${B.id} se chevauchent (${n})`);
    }
  }
  // aucun stand sur la piste
  for (const s of plan.stands) {
    for (const c of plan.cases) {
      const surPiste = Math.abs(s.x - c.x) < ENCOMBREMENT + DEMI_PISTE - 0.5 && Math.abs(s.z - c.z) < 1.1 + DEMI_PISTE;
      assert.ok(!surPiste, `stand ${s.id} sur la case ${c.i} (${c.type})`);
    }
  }
  // cases : pas deux au même endroit ; une case suit la précédente (côte à côte)
  const vues = new Set();
  plan.cases.forEach((c, i) => {
    const cle = `${c.x},${c.z}`;
    assert.ok(!vues.has(cle), `deux cases en ${cle}`);
    vues.add(cle);
    if (i) assert.equal(Math.hypot(c.x - plan.cases[i - 1].x, c.z - plan.cases[i - 1].z), COTE, `case ${i} détachée`);
  });
  assert.equal(plan.cases[0].type, 'depart');
  assert.equal(plan.cases[plan.cases.length - 1].type, 'arrivee');
  // chemin continu, toujours croissant, sans saut
  for (let i = 1; i < plan.chemin.length; i++) {
    const d = plan.chemin[i].s - plan.chemin[i - 1].s;
    assert.ok(d > 0 && d <= COTE + 1e-6, `pas du chemin ${i} : ${d}`);
  }
  // les îles se suivent dans l'ordre reçu, une seule zone chacune
  const ordre = [...new Set(fabriquer(n).map((s) => s.ile))];
  assert.deepEqual(plan.iles.map((i) => i.ile), ordre);
  // un pont entre deux îles
  assert.equal(plan.cases.filter((c) => c.type === 'pont').length, ordre.length - 1);
  // chaque stand est atteignable sur le chemin
  for (const s of plan.stands) {
    const p = surChemin(plan.chemin, s.s);
    assert.ok(Math.abs(p.x - s.x) < 0.01 && Math.abs(p.z - s.z) > 3, `stand ${s.id} au bord de la piste`);
  }
  console.log(`${n} stands : ${plan.cases.length} cases, ${Math.round(plan.chemin[plan.chemin.length - 1].s)} m de piste, profondeur ${Math.round(plan.bornes.maxZ - plan.bornes.minZ)} m`);
}

// la carte s'allonge avec les jeux
assert.ok(planifier(fabriquer(90)).bornes.minZ < planifier(fabriquer(45)).bornes.minZ);
// animation : celle du stand si le modèle la connaît, sinon la valeur par défaut
assert.equal(animationDuStand({ animation: 'Bubble_Dance' }, ['Bubble_Dance']), 'Bubble_Dance');
assert.equal(animationDuStand({ animation: 'Inconnue' }, ['Bubble_Dance']), ANIMATION_DEFAUT);
assert.equal(animationDuStand({}, []), ANIMATION_DEFAUT);
console.log('plan du circuit : OK');
