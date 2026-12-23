// Le kart de l'aventure : l'anneau de course autour de chaque monde, les pièces, les turbos, et les boîtes
// surprises. Aucun dessin ici : seulement des calculs (testés). La course elle-même est dans aventure-course.js.
import { graine } from './aventure-plan.js';

/** Les karts du garage : le premier est offert, les autres s'ouvrent avec des pièces. `v` : vitesse, `t` : tenue de route. */
export const KARTS = [
  { id: 'renardeau', nom: 'Le kart de Renardeau', prix: 0, ch: 60, v: 11, t: 2.5, fichier: 'circuit/kart-renardeau' },
  { id: 'foret', nom: 'Le kart de la forêt', prix: 60, ch: 70, v: 11.5, t: 2.8, fichier: 'aventure/kart-foret' },
  { id: 'feu', nom: 'Le bolide de feu', prix: 120, ch: 110, v: 13, t: 2.2, fichier: 'aventure/kart-feu' },
  { id: 'eau', nom: 'Le kart des vagues', prix: 180, ch: 85, v: 12, t: 2.8, fichier: 'aventure/kart-eau' },
  { id: 'vent', nom: 'Le kart du vent', prix: 240, ch: 100, v: 12.8, t: 2.6, fichier: 'aventure/kart-vent' },
  { id: 'nuage', nom: 'Le kart des nuages', prix: 320, ch: 120, v: 13.4, t: 3, fichier: 'aventure/kart-nuage' },
];
/** Le moteur se renforce trois fois : 20 chevaux de plus à chaque fois. */
export const MOTEUR = { prix: [40, 80, 140], ch: 20, v: 0.8 };
export const chevaux = (k, n = 0) => k.ch + MOTEUR.ch * n;
export const vitesseDe = (k, n = 0) => k.v + MOTEUR.v * n;
/** L'équipement de Renardeau : courir plus vite, sauter plus haut. */
export const EQUIPEMENT = {
  baskets: { nom: 'Les baskets de vent', mots: ['Pour courir plus vite', 'Encore plus vite', 'Plus vite que le lièvre'], prix: [30, 70, 130], gain: 0.9 },
  ressorts: { nom: 'Les semelles à ressorts', mots: ['Pour sauter plus haut, et une deuxième fois en l\'air', 'Encore plus haut', 'Jusqu\'aux nuages'], prix: [30, 70, 130], gain: 0.95 },
};
export const PRIX = [25, 15, 10, 5]; // pièces gagnées selon la place : personne ne repart les mains vides

/** Un point de l'anneau : `s` en mètres depuis la ligne de départ (au sud), dans le sens de la course ; `cote` : écart à droite. */
export function surAnneau(R, s, cote = 0) { const a = s / R, r = R - cote; return { x: Math.sin(a) * r, z: Math.cos(a) * r, cap: a + Math.PI / 2 }; }
/** Où l'on est sur l'anneau : la distance depuis le départ, et l'écart au milieu de la piste. */
export function lireAnneau(R, x, z) { const a = Math.atan2(x, z); return { s: (a < 0 ? a + Math.PI * 2 : a) * R, ecart: R - Math.hypot(x, z) }; }

/** Tout ce qui est posé sur la route : pièces, plaques turbo, boîtes surprises. */
export function objetsDeRoute(plan, piste) {
  const r = graine(plan.rayon * 13 + plan.monde.length * 7), pieces = [], turbos = [], boites = [], tremplins = [];
  const ajouter = (x, z) => { if (plan.hauteur(x, z) > plan.mer + 0.5) pieces.push([x, z]); };
  if (piste) {
    const L = piste.L, sur = piste.sur;
    // des lignes et des vagues de cinq pièces
    for (let s = 14, k = 0; s < L - 14; s += 17, k++) for (let i = 0; i < 5; i++) { const p = sur(s + i * 1.7, [0, -1.1, 1.1, Math.sin(i * 1.25) * 1.2][k % 4]); ajouter(p.x, p.z); }
    for (const f of [0.1, 0.34, 0.6, 0.85]) turbos.push(sur(L * f, 0));
    for (const f of [0.38, 0.91]) tremplins.push(L * f);
    for (const f of [0.2, 0.46, 0.73]) for (const c of [-1.5, 0, 1.5]) boites.push(sur(L * f, c));
  }
  for (const [a, b] of plan.chemins) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 9) continue; const d = 0.3 + r() * 0.25; for (let i = 0; i < 4; i++) { const t = d + i * 1.6 / l; ajouter(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); } }
  return { pieces, turbos, boites, tremplins };
}
