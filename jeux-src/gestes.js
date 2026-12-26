// Les gestes ajoutés à Renardeau. Le modèle officiel (renardeau.glb) garde ses quinze animations d'origine et n'est
// jamais modifié ; ici, chaque nouveau geste est décrit par ce que font les mains, la tête et le corps, puis calculé
// sur le squelette du modèle (bras et jambes par cinématique inverse, doigts compris) à sa première utilisation.
//
// Repères : ceux du squelette au repos, en centimètres. x : vers l'extérieur du corps, du côté de la main décrite (les
// deux côtés se décrivent pareil) ; y : vers le haut ; z : vers l'avant. Bouche ≈ (0, 76, 27), épaule ≈ (14, 64, 6),
// yeux y ≈ 88, bras tendu ≈ 35. Main : `p` le creux de la paume, `f` où vont les doigts, `n` où regarde la paume,
// `d` les doigts pliés de 0 à 1 (un nombre, ou [pouce, index, majeur, annulaire, auriculaire]), `tete: true` si la main
// suit la tête, `c` où part le coude. Sans description, le bras garde la pose de repos.
import * as THREE from 'three';
import { gestesAvatar } from './gestes-avatar.js';
import { gestesStudio } from './gestes-studio.js';

const V = (a) => new THREE.Vector3(...a);
const { sin, cos, PI, max, min, abs } = Math;
const doux = (k) => { const x = min(1, max(0, k)); return x * x * (3 - 2 * x); };
/** Monte de 0 à 1 entre a et b. */
const monte = (t, a, b) => doux((t - a) / (b - a));
/** 1 entre b et c, 0 avant a et après d. */
const palier = (t, a, b, c, d) => monte(t, a, b) * (1 - monte(t, c, d));
const onde = (t, parSeconde, decalage = 0) => sin((t * parSeconde + decalage) * 2 * PI);
const mele = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
const liste = (d) => (Array.isArray(d) ? d : [d, d, d, d, d]);
/** D'une pose de main à une autre : chaque articulation tourne de l'une à l'autre, le poignet ne se retourne jamais. */
const vers = (de, a, k) => ({ de, a, k });
const COUDE = [0.6, -1, -0.5];

const HANCHE = { p: [19, 40, 13], f: [-0.6, -0.6, 0.45], n: [-0.8, 0, -0.5], d: 0.35, c: [1, 0.1, -0.5] };
const POING_HAUT = { p: [27, 88, 12], f: [0.05, 1, 0.1], n: [-0.4, 0, 1], d: 1, c: [1, -0.4, 0.1] };
const OUVERTE = { p: [38, 63, 17], f: [1, 0.1, 0.35], n: [-0.1, 0.75, 0.65], d: [0, 0.05, 0.1, 0.15, 0.2], c: [0.2, -1, -0.3] };
const VENTRE = { p: [7, 47, 23], f: [-1, 0.1, 0.1], n: [0, 0.1, -1], d: 0.2, c: [1, -0.3, 0.2] };
const DOIGTS = [[1, 0, 1, 1, 1], [1, 0, 0, 1, 1], [0, 0, 0, 1, 1], [1, 0, 0, 0, 0], [0, 0, 0, 0, 0]];

const RIRE = { sourire: 1, ouvert: 0.8, basG: 0.68, basD: 0.68, hautG: 0.36, hautD: 0.36, hausse: 0.4 };
const JOIE = { sourire: 1, ouvert: 0.65, hausse: 0.5 };

/**
 * duree (s) ; boucle : se répète sans raccord ; corps(t, duree) → { tete, dos (penché vers l'avant, tourné vers sa
 * gauche, incliné vers sa gauche, en degrés), bassin (déplacement), saut, tour (degrés), G, D, mains (les deux) } ;
 * visage : formes de tool/bouche.py, fixes ou selon t. G : sa gauche, à droite pour l'enfant.
 */
export const GESTES = {
  LeverLesBras: {
    duree: 2.6, visage: JOIE,
    corps: (t) => {
      const k = palier(t, 0, 0.45, 2.1, 2.6), b = onde(t, 1.6);
      return { mains: vers(OUVERTE, { p: [27 + b * 2, 101, 9], f: [0.35 + b * 0.15, 1, 0.05], n: [-0.1, 0, 1], d: 0.05, c: [1, 0, -0.2] }, k), tete: [-8 * k, 0, b * 4], dos: [-5 * k, 0, b * 3], bassin: [0, -1.5 + abs(b) * 2, 0] };
    },
  },
  LeverLaMain: {
    duree: 2.8, visage: { sourire: 0.8, hausse: 0.8, ouvert: 0.25 },
    corps: (t) => {
      const k = palier(t, 0, 0.4, 2.3, 2.8), b = onde(t, 2.2) * k;
      return { D: vers(VENTRE, { p: [24 + b * 2.5, 99, 10], f: [0.05, 1, 0.1 + b * 0.1], n: [0, 0, 1], d: [0.3, 0, 0, 0.05, 0.1], c: [1, 0, 0] }, k), G: HANCHE, tete: [-6 * k, 0, 5 * k], dos: [-2, 0, 7 * k], bassin: [0, abs(b) * 1.2, 0] };
    },
  },
  Applaudir: {
    duree: 2.4, visage: (t) => ({ ...JOIE, basG: 0.3, basD: 0.3, ouvert: 0.5 + 0.2 * onde(t, 1.25) }),
    corps: (t) => {
      const e = (1 - cos(t * 2 * PI * 3.75)) / 2, b = onde(t, 1.25);
      return { mains: { p: [2.6 + e * 9, 60 + e * 1.5, 31], f: [0.1 + e * 0.25, 0.75, 0.65], n: [-1, 0, 0.12 * e], d: [0.05, 0.05, 0.05, 0.08, 0.1], c: [1, -0.7, 0] }, tete: [3, 0, b * 6], dos: [2, 0, b * 3], bassin: [b * 1.2, abs(b) * 0.8 - 0.8, 0] };
    },
  },
  Grimace: {
    duree: 3, visage: (t) => ({ ouvert: 0.55, langue: 0.85 + 0.15 * onde(t, 3), sourire: 0.5, hautG: 0.55, basD: 0.25, fronce: 0.3, hausse: 0.3 }),
    corps: (t) => {
      const k = palier(t, 0, 0.35, 2.6, 3), b = onde(t, 1.33);
      const d = [0, 1, 2, 3].map((i) => 0.25 + 0.25 * onde(t, 2.7, i * 0.17));
      return { mains: vers(VENTRE, { tete: true, p: [27, 90, 9], f: [0.55, 0.85, 0.15], n: [0.05, -0.1, 1], d: [0, ...d], c: [1, -0.3, 0] }, k), tete: [4, 0, b * 11 * k], dos: [6 * k, 0, -b * 4 * k], bassin: [b * 1.5, -1, 0] };
    },
  },
  GrimaceJoues: {
    duree: 2.8, visage: (t) => { const k = palier(t, 0.3, 0.7, 2.2, 2.6); return { etire: k, ouvert: 0.35 * k, langue: 0.7 * k, moue: 0.5 * onde(t, 1.4) * k, hautG: 0.75 * k, hautD: 0.75 * k, basG: 0.1 * k, basD: 0.1 * k, peine: 0.6 * k }; },
    corps: (t) => {
      const k = palier(t, 0, 0.5, 2.3, 2.8), b = onde(t, 1.4) * k, tire = monte(t, 0.4, 0.8) * (1 - monte(t, 2.1, 2.4));
      return { mains: vers(VENTRE, { tete: true, p: [17 + tire * 3, 72, 25 - tire * 3], f: [-0.45, 0.8, 0.1], n: [-0.6, 0.1, -0.8], d: [0.2, 0.25, 0.5, 0.8, 0.9], c: [1, -0.6, 0] }, k), tete: [5 * k, b * 6, b * 6], dos: [5 * k, 0, 0] };
    },
  },
  JouesGonflees: {
    duree: 2.6, visage: (t) => { const k = palier(t, 0.1, 0.9, 1.7, 1.85), p = palier(t, 1.75, 1.9, 2.2, 2.5); return { joues: k, hausse: k * 0.8, rond: p, ouvert: p * 0.4, basG: p * 0.5, basD: p * 0.5 }; },
    corps: (t) => { const k = palier(t, 0, 0.8, 1.7, 1.9); return { mains: HANCHE, tete: [-4 * k + 8 * palier(t, 1.75, 1.9, 2.1, 2.5), 0, 0], dos: [-5 * k, 0, 0], bassin: [0, 1.2 * k - 1, 0] }; },
  },
  PresenterAGauche: {
    duree: 3.2, boucle: true, visage: { sourire: 1, ouvert: 0.25, hausse: 0.4 },
    corps: (t) => presenter('G', 'D', onde(t, 1 / 3.2), onde(t, 1 / 1.6)),
  },
  PresenterADroite: {
    duree: 3.2, boucle: true, visage: { sourire: 1, ouvert: 0.25, hausse: 0.4 },
    corps: (t) => presenter('D', 'G', onde(t, 1 / 3.2), onde(t, 1 / 1.6)),
  },
  PresenterEcran: { // les deux bras vers un écran au-dessus de lui
    duree: 3, boucle: true, visage: { sourire: 1, ouvert: 0.3, hausse: 0.6 },
    corps: (t) => { const b = onde(t, 1 / 3); return { mains: { p: [35, 78 + b, 12], f: [0.75, 0.75, 0.1], n: [-0.55, 0.45, 0.7], d: [0, 0.03, 0.06, 0.1, 0.15], c: [0.6, -1, 0] }, tete: [-9 + b * 2, 0, b * 3], dos: [-4, 0, b * 1.5] }; },
  },
  MontrerEnHaut: {
    duree: 2.6, visage: { sourire: 0.8, hausse: 0.8, ouvert: 0.35 },
    corps: (t) => { const k = palier(t, 0, 0.4, 2.1, 2.6), b = onde(t, 2) * k; return { D: vers(VENTRE, { p: [28, 92 + b * 2, 13], f: [0.05, 1, 0.1], n: [-0.3, 0, 1], d: DOIGTS[0], c: [1, -0.3, 0] }, k), G: HANCHE, tete: [-12 * k, -8 * k, 0], dos: [-3 * k, 0, 0] }; },
  },
  MontrerEnBas: {
    duree: 2.6, visage: { sourire: 0.8, hausse: 0.3, ouvert: 0.3 },
    corps: (t) => { const k = palier(t, 0, 0.4, 2.1, 2.6), b = onde(t, 2) * k; return { D: vers(VENTRE, { p: [13, 45 - b * 2, 33], f: [-0.15, -0.75, 0.6], n: [-0.2, -0.6, -0.75], d: DOIGTS[0], c: [1, -0.1, -0.3] }, k), G: HANCHE, tete: [13 * k, 0, 4 * k], dos: [9 * k, 0, 0] }; },
  },
  PouceLeve: {
    duree: 2.4, visage: (t) => ({ sourire: 1, ouvert: 0.2, hautG: palier(t, 0.6, 0.72, 1.1, 1.25), basG: 0.3 * palier(t, 0.6, 0.72, 1.1, 1.25) }),
    corps: (t) => { const k = palier(t, 0, 0.4, 1.9, 2.4), r = sin(min(1, max(0, (t - 0.35) / 0.4)) * PI); return { D: vers(VENTRE, { p: [15, 64 + r * 2, 34 + r * 2], f: [-0.45, 0.05, 0.9], n: [-0.95, 0, -0.35], d: [0, 1, 1, 1, 1], c: [1, -0.8, -0.2] }, k), G: HANCHE, tete: [2, 0, 7 * k], dos: [3 * k, 0, 0] }; },
  },
  DeuxPouces: {
    duree: 2.4, visage: { ...RIRE, ouvert: 0.45 },
    corps: (t) => { const k = palier(t, 0, 0.4, 1.9, 2.4), b = abs(onde(t, 1)) * k; return { mains: vers(VENTRE, { p: [15, 63 + b * 3, 33], f: [-0.45, 0.05, 0.9], n: [-0.95, 0, -0.35], d: [0, 1, 1, 1, 1], c: [1, -0.8, -0.2] }, k), tete: [-3, 0, 0], bassin: [0, b * 2 - 1.5, 0] }; },
  },
  Compter: { // 1, 2, 3, 4, 5 sur les doigts
    duree: 4.4, visage: (t) => ({ sourire: 0.7, hausse: 0.4, ouvert: 0.15 + 0.4 * max(0, onde(t, 1 / 0.75, -0.1)) }),
    corps: (t) => {
      const k = palier(t, 0, 0.35, 3.95, 4.4), i = min(4, max(0, (t - 0.35) / 0.75)), a = Math.floor(i), d = mele(DOIGTS[max(0, a - 1)], DOIGTS[a], monte(i - a, 0, 0.22));
      return { D: vers(VENTRE, { p: [32, 77 + 1.6 * sin(min(1, (i - a) / 0.3) * PI), 24], f: [0.05, 1, 0.05], n: [-0.1, 0, 1], d, c: [1, -0.8, 0] }, k), G: HANCHE, tete: [0, -9 * k, 4 * k] };
    },
  },
  Idee: {
    duree: 2.6, visage: (t) => { const k = monte(t, 0.5, 0.7); return { moue: 0.5 * (1 - k), hausse: k, ouvert: 0.6 * k, sourire: 0.8 * k, fronce: 0.4 * (1 - k) }; },
    corps: (t) => { const k = monte(t, 0.4, 0.65) * (1 - monte(t, 2.2, 2.6)), r = sin(min(1, max(0, (t - 0.45) / 0.45)) * PI); return { D: vers({ tete: true, p: [5, 66, 30], f: [-0.5, 0.75, 0.1], n: [0, 0.4, -0.9], d: [0, 0.3, 0.8, 0.9, 0.9], c: [1, -1, 0] }, { p: [28, 90, 15], f: [0, 1, 0.1], n: [-0.3, 0, 1], d: DOIGTS[0], c: [1, -0.4, 0] }, k), G: HANCHE, tete: [-6 * k, -6, 6 - 6 * k], bassin: [0, 3 * r - 1, 0], saut: r * 5 }; },
  },
  Surpris: {
    duree: 2.4, visage: (t) => { const k = palier(t, 0.05, 0.25, 1.9, 2.3); return { rond: 0.9 * k, ouvert: 0.65 * k, hausse: k }; },
    corps: (t) => { const k = palier(t, 0, 0.3, 1.9, 2.4), r = sin(min(1, t / 0.4) * PI); return { mains: vers(VENTRE, { tete: true, p: [20.5, 73, 20], f: [-0.2, 0.95, 0.1], n: [-0.8, 0, -0.55], d: 0.12, c: [1, -0.8, 0] }, k), tete: [-5 * k, 0, 0], dos: [-7 * k, 0, 0], bassin: [0, r * 2 - 0.5, -1.5 * k], saut: r * 6 }; },
  },
  Rire: {
    duree: 2.8, visage: (t) => ({ ...RIRE, ouvert: 0.75 + 0.25 * onde(t, 5) }),
    corps: (t) => { const b = abs(onde(t, 2.5)), l = onde(t, 0.36); return { mains: { ...VENTRE, p: [6, 47 + b, 24] }, tete: [-10 + b * 5, 0, l * 8], dos: [-7 + b * 5, 0, l * 4], bassin: [0, b * 1.4 - 1.6, 0] }; },
  },
  Chatouilles: { // il se tortille en riant
    duree: 2.4, visage: (t) => ({ ...RIRE, ouvert: 0.8 + 0.2 * onde(t, 6), peine: 0.4 }),
    corps: (t) => { const k = palier(t, 0, 0.25, 2, 2.4), b = onde(t, 2.5) * k; return { mains: { p: [12, 52, 22], f: [-0.75, -0.35, 0.3], n: [-0.6, 0, -0.8], d: 0.6, c: [0.3, -1, 0.1] }, tete: [4 - 8 * k, 0, b * 12], dos: [7 * k, b * 8, -b * 9], bassin: [b * 2.5, -2 * k + abs(b), 0] }; },
  },
  Coeur: { // un cœur avec les deux mains
    duree: 2.8, visage: { sourire: 1, ouvert: 0.2, basG: 0.45, basD: 0.45, hausse: 0.3 },
    corps: (t) => { const k = palier(t, 0, 0.5, 2.3, 2.8), b = onde(t, 1.4); return { mains: vers(VENTRE, { p: [6, 59 + b * 0.8, 35], f: [-0.4, 0.88, 0.2], n: [-0.75, -0.55, 0], d: [0, 0.62, 0.66, 0.7, 0.75], c: [1, -0.5, 0] }, k), tete: [3, 0, b * 6], dos: [0, 0, b * 3] }; },
  },
  Bisou: {
    duree: 2.6, visage: (t) => { const k = palier(t, 0.3, 0.5, 0.95, 1.15), s = monte(t, 1.1, 1.4); return { rond: k, hautG: k, hautD: k, sourire: s, basG: 0.4 * s, basD: 0.4 * s }; },
    corps: (t) => { const k = palier(t, 0, 0.45, 2.2, 2.6), l = monte(t, 0.95, 1.75); return { D: vers(VENTRE, vers({ tete: true, p: [3, 71, 32], f: [-0.25, 0.95, 0.1], n: [0, 0, -1], d: 0.1, c: [1, -0.8, 0] }, { p: [20, 68, 36], f: [0.2, 0.35, 0.95], n: [-0.1, 1, -0.3], d: 0.05, c: [0.8, -1, 0] }, l), k), G: HANCHE, tete: [5 * (1 - l), 0, 6 * l], dos: [5 * l, 0, 0] }; },
  },
  Chut: {
    duree: 2.4, visage: { rond: 0.75, hausse: 0.5 },
    corps: (t) => { const k = palier(t, 0, 0.4, 1.9, 2.4); return { D: vers(VENTRE, { tete: true, p: [2.6, 67.5, 34.5], f: [-0.12, 1, -0.05], n: [-0.85, 0, -0.45], d: [0.7, 0, 1, 1, 1], c: [1, -0.9, 0] }, k), G: HANCHE, tete: [6 * k, 0, 5 * k], dos: [8 * k, 0, 0], bassin: [0, -1.5 * k, 0] }; },
  },
  Reflechir: {
    duree: 3.2, boucle: true, visage: (t) => ({ moue: 0.6, hausse: 0.35, fronce: 0.35, hautG: 0.15 + 0.1 * onde(t, 1 / 3.2), hautD: 0.15 }),
    corps: (t) => { const b = onde(t, 1 / 3.2); return { D: { tete: true, p: [4.5, 66, 30], f: [-0.5, 0.75, 0.1], n: [0, 0.45, -0.9], d: [0, 0.25 + 0.15 * max(0, onde(t, 1 / 0.8)), 0.8, 0.9, 0.9], c: [1, -1, 0] }, G: { p: [-2, 47, 22], f: [-1, 0.1, 0.1], n: [0, 0, -1], d: 0.3, c: [1, -0.6, 0] }, tete: [-7, 10 + b * 5, 8], dos: [-2, 0, 2 * b] }; },
  },
  Triste: {
    duree: 3.6, boucle: true, visage: { triste: 1, peine: 1, hautG: 0.35, hautD: 0.35 },
    corps: (t) => { const b = onde(t, 1 / 3.6); return { mains: { p: [15, 31, 19], f: [-0.1, -1, 0.1], n: [-1, 0, 0], d: 0.4 }, tete: [17 + b * 2, 0, onde(t, 1 / 3.6, 0.25) * 4], dos: [11 + b, 0, 0], bassin: [0, -1.5, 0] }; },
  },
  Fache: { // bras croisés, il tape du pied
    duree: 2, boucle: true, visage: { fronce: 1, triste: 0.7, hautG: 0.22, hautD: 0.22 },
    corps: (t) => { const b = max(0, onde(t, 1.5)); return { G: { p: [-6, 53, 25], f: [-1, 0.25, -0.1], n: [0, -0.2, -1], d: 0.3, c: [1, -0.7, 0.2] }, D: { p: [-6, 49, 29], f: [-1, 0.2, -0.2], n: [0, -0.2, -1], d: 0.3, c: [1, -0.8, 0.3] }, tete: [5, 14, 4], dos: [-4, 0, 0], piedD: b * 14 }; },
  },
  Fort: {
    duree: 2.6, visage: { sourire: 0.8, etire: 0.5, ouvert: 0.15, fronce: 0.5 },
    corps: (t) => { const k = palier(t, 0, 0.45, 2.1, 2.6), b = onde(t, 1.5) * k; return { mains: vers(HANCHE, { ...POING_HAUT, p: [30 - b * 1.5, 82 + b, 13], n: [-0.8, 0, 0.3], f: [-0.25, 1, 0] }, k), tete: [-3, onde(t, 0.4) * 14 * k, 0], dos: [-5 * k, 0, 0] }; },
  },
  Hourra: {
    duree: 2.4, visage: JOIE,
    corps: (t) => { const s = abs(onde(t, 0.83)), k = palier(t, 0, 0.3, 2, 2.4); return { G: vers(HANCHE, { ...POING_HAUT, p: [23, 95 + 7 * s, 9] }, k), D: vers(HANCHE, { ...POING_HAUT, p: [23, 102 - 5 * s, 9] }, k), tete: [-8 * k, 0, 0], dos: [-3 * k, 0, 0], bassin: [0, -3 * (1 - s) * k, 0], saut: s * 13 * k }; },
  },
  Reverence: {
    duree: 3, visage: (t) => { const k = palier(t, 0.5, 0.9, 1.7, 2.1); return { sourire: 1, hautG: k, hautD: k }; },
    corps: (t) => { const k = palier(t, 0.4, 1.05, 1.7, 2.4), a = palier(t, 0, 0.5, 2.4, 3); return { D: vers(OUVERTE, { p: [-3, 48, 24], f: [-1, 0.1, 0], n: [0, 0, -1], d: 0.15, c: [1, -0.5, 0] }, a), G: vers(HANCHE, { p: [33, 60, -3], f: [0.95, 0.2, -0.35], n: [-0.1, 0.8, 0.5], d: 0.1, c: [0.5, -1, -0.5] }, a), tete: [12 * k, 0, 0], dos: [38 * k, 0, 0], bassin: [0, -2 * k, -5 * k] }; },
  },
  Bailler: {
    duree: 3.4, visage: (t) => { const k = palier(t, 0.3, 1, 2.2, 2.8); return { ouvert: k, rond: 0.45 * k, hautG: k, hautD: k, peine: 0.5 * k, langue: 0 }; },
    corps: (t) => { const k = palier(t, 0.1, 1, 2.3, 3.2); return { G: vers(HANCHE, { ...POING_HAUT, p: [29, 92, 2], f: [0.3, 1, -0.2] }, k), D: vers(HANCHE, { tete: true, p: [6, 73, 36], f: [-0.75, 0.6, 0], n: [-0.1, 0, -1], d: 0.15, c: [1, -0.6, 0] }, k), tete: [-12 * k, 0, 5 * k], dos: [-8 * k, 0, 4 * k] }; },
  },
  Dormir: {
    duree: 4, boucle: true, visage: (t) => ({ hautG: 1, hautD: 1, sourire: 0.5, ouvert: 0.12 + 0.1 * onde(t, 0.25), rond: 0.3 }),
    corps: (t) => { const b = onde(t, 0.25); return { G: { tete: true, p: [21, 73, 16], f: [-0.15, 0.85, 0.35], n: [-0.95, 0.25, -0.1], d: 0.1, c: [1, -1, 0] }, D: { tete: true, p: [-23, 72, 17], f: [0.15, 0.85, 0.35], n: [-0.95, -0.2, 0.1], d: 0.1, c: [0.6, -1, 0.5] }, tete: [9 + b * 2, 0, 19 + b], dos: [5 + b * 1.5, 0, 6], bassin: [0, -1.5, 0] }; },
  },
  Lire: { // un livre ouvert dans les mains
    duree: 4, boucle: true, visage: (t) => ({ sourire: 0.6, hausse: 0.4, hautG: 0.18, hautD: 0.18, ouvert: 0.12 + 0.1 * onde(t, 1.25) }),
    corps: (t) => ({ mains: { p: [9.5, 54, 33], f: [-0.3, 0.5, 0.8], n: [-0.4, 0.8, -0.45], d: [0, 0.1, 0.1, 0.12, 0.15], c: [1, -1, -0.2] }, tete: [15, onde(t, 0.25) * 8, 0], dos: [3, 0, 0] }),
  },
  TopLa: { // « tape m'en cinq »
    duree: 2.6, visage: { ...JOIE, ouvert: 0.5 },
    corps: (t) => { const k = palier(t, 0, 0.45, 2.1, 2.6), r = palier(t, 0.9, 1.05, 1.05, 1.3); return { D: vers(HANCHE, { p: [15, 76, 32 + r * 5], f: [0, 1, 0.05], n: [0, 0, 1], d: 0.03, c: [1, -0.8, 0] }, k), G: HANCHE, tete: [0, -6, 5 * k], dos: [4 * k + 4 * r, 0, 0] }; },
  },
  Timide: {
    duree: 3.2, boucle: true, visage: (t) => ({ sourire: 0.8, peine: 0.5, hautG: 0.3 + 0.15 * onde(t, 1 / 1.6), hautD: 0.3 + 0.15 * onde(t, 1 / 1.6) }),
    corps: (t) => { const b = onde(t, 1 / 3.2); return { mains: { p: [2.8, 38, 27], f: [-0.45, -0.85, 0.2], n: [-0.85, 0.3, -0.3], d: 0.35, c: [1, -0.5, 0] }, tete: [11, b * 9, 8], dos: [3, b * 8, 0], bassin: [b * 1.5, -0.5, 0] }; },
  },
  Tourner: {
    duree: 1.8, visage: JOIE,
    corps: (t) => { const k = palier(t, 0, 0.3, 1.4, 1.8); return { mains: vers(HANCHE, { p: [41, 66, 7], f: [1, 0.25, 0], n: [0, -0.8, 0.6], d: 0.05 }, k), tour: 360 * monte(t, 0.15, 1.45), saut: sin(min(1, max(0, (t - 0.2) / 1.1)) * PI) * 7, tete: [-4, 0, 0] }; },
  },
};

Object.assign(GESTES, gestesAvatar({ doux, monte, palier, onde, vers, HANCHE, OUVERTE, VENTRE, POING_HAUT, DOIGTS, JOIE, RIRE }));
Object.assign(GESTES, gestesStudio({doux,monte,palier,onde,vers,HANCHE,OUVERTE,VENTRE,DOIGTS,JOIE}));

/** Il montre un écran posé à côté de lui : le bras de ce côté tendu, paume ouverte, l'autre main sur la hanche. */
function presenter(cote, autre, b, vite) {
  const s = cote === 'G' ? 1 : -1;
  return { [cote]: { ...OUVERTE, p: [35, 66 + b * 1.5, 20 + vite * 0.6] }, [autre]: HANCHE, tete: [-2, s * (15 + b * 9), s * -4], dos: [0, s * 9, s * -3], bassin: [-s * 1.2, 0, 0] };
}

/** Retard (en secondes) d'un os sur le mouvement : la tête un peu, puis les doigts, du pouce au petit doigt. */
const RETARDS = { Head: 0.03, HandThumb: 0.03, HandIndex: 0.04, HandMiddle: 0.055, HandRing: 0.07, HandPinky: 0.085 };
const retard = (o) => { const c = Object.keys(RETARDS).find((x) => o.includes(x) && (x !== 'Head' || o === 'Head')); return c ? RETARDS[c] + (/[2-4]$/.test(o) ? 0.025 : 0) : 0; };
/** Les mêmes rotations, `d` images plus tard ; un geste qui se répète reste sans raccord. */
function suivre(v, n, d, boucle) {
  const r = new Float32Array(v.length), a = new THREE.Quaternion(), b = new THREE.Quaternion(), lire = (q, i) => q.fromArray(v, (boucle ? (i + n - 1) % (n - 1) : max(0, i)) * 4);
  for (let i = 0; i < n; i++) { const x = i - d, j = Math.floor(x); lire(a, j).slerp(lire(b, j + 1), x - j).toArray(r, i * 4); if (i) { let s = 0; for (let k = 0; k < 4; k++) s += r[i * 4 + k] * r[i * 4 - 4 + k]; if (s < 0) for (let k = 0; k < 4; k++) r[i * 4 + k] *= -1; } }
  return r;
}

const DOIGT = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
const RAD = PI / 180;
const HANCHES = [0.25, 35.42, 7.87]; // leur place dans la pose de départ du modèle

/**
 * Calcule les gestes sur le squelette de `racine`. `clip(nom)` → THREE.AnimationClip (gardé), ou null si ce geste
 * n'existe pas ou si le squelette n'est pas celui attendu. `repos` : l'animation de repos du modèle, qui sert de base.
 * `film` : pour une vidéo, { ips: 60, doux: 0.04 } calcule plus d'images et arrondit les à-coups ; l'application garde 24.
 */
export function creerGestes(racine, repos, film = {}) {
  const faits = {};
  let atelier = null;
  return {
    clip(nom) {
      if (!Object.hasOwn(GESTES, nom)) return null;
      atelier ??= preparer(racine, repos, film);
      faits[nom] ??= atelier(nom);
      return faits[nom];
    },
  };
}

/** Moyenne en cloche (`s` : sa largeur, en images) : les cassures et les tremblements disparaissent, la durée ne change pas. */
function arrondir(v, n, taille, s, boucle) {
  const l = Math.ceil(s * 2.5), r = new Float32Array(v.length), len = boucle ? n - 1 : n;
  for (let i = 0; i < n; i++) {
    let somme = 0;
    // près des bouts, la cloche rétrécit : la première et la dernière image restent exactes
    const portee = boucle ? l : min(l, i, n - 1 - i);
    for (let j = -portee; j <= portee; j++) {
      const w = Math.exp(-(j * j) / (2 * s * s)), o = (boucle ? (i + j + len * 8) % len : i + j) * taille;
      let signe = 1;
      if (taille === 4) { let d = 0; for (let k = 0; k < 4; k++) d += v[o + k] * v[i * 4 + k]; if (d < 0) signe = -1; }
      for (let k = 0; k < taille; k++) r[i * taille + k] += v[o + k] * w * signe;
      somme += w;
    }
    const div = taille === 4 ? Math.hypot(...r.subarray(i * 4, i * 4 + 4)) : somme;
    for (let k = 0; k < taille; k++) r[i * taille + k] /= div;
  }
  return r;
}

function preparer(racine, repos, { ips = 24, doux: rondeur = 0 } = {}) {
  const parImage = 24 / ips; // les limites de vitesse sont écrites pour 24 images par seconde
  // une copie des os seuls, dans leur pose de départ : la scène en cours n'est jamais touchée
  const vrai = racine.getObjectByName('mixamorigHips');
  const base = new THREE.Group();
  const bassin = vrai.clone(true);
  let squelette = null;
  racine.traverse((m) => { if (m.isSkinnedMesh) squelette ??= m.skeleton; });
  base.add(bassin);
  const os = {};
  bassin.traverse((o) => { os[o.name.replace('mixamorig', '')] = o; });
  // pose de départ du modèle : l'inverse des matrices de liaison, ramené à l'armature
  const unite = new THREE.Matrix4().copy(squelette.boneInverses[squelette.bones.indexOf(vrai)]).invert();
  const depart = {};
  squelette.bones.forEach((b, i) => { depart[b.name.replace('mixamorig', '')] = new THREE.Matrix4().copy(squelette.boneInverses[i]).invert(); });
  const echelle = 1 / new THREE.Vector3().setFromMatrixColumn(unite, 1).length();
  // la liaison a une autre unité et une autre origine que l'armature : on la ramène aux os, hanches à leur place
  const origine = V(HANCHES).sub(new THREE.Vector3().setFromMatrixPosition(unite).multiplyScalar(echelle));
  const pose = (nom) => {
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    depart[nom].decompose(p, q, s);
    return { p: p.multiplyScalar(echelle).add(origine), q };
  };
  const D0 = Object.fromEntries(Object.keys(os).filter((n) => depart[n]).map((n) => [n, pose(n)]));

  const melangeur = new THREE.AnimationMixer(base);
  melangeur.clipAction(repos).play();
  melangeur.setTime(0);
  // chaque image repart de cette pose de repos (le mélangeur, lui, ne réécrit pas une valeur qu'il croit inchangée)
  const debut = Object.values(os).map((o) => [o, o.position.clone(), o.quaternion.clone()]);
  const pistes = [...new Set(repos.tracks.map((t) => t.name.split('.')[0].replace('mixamorig', '')))].filter((n) => os[n]);
  const doigts = Object.keys(os).filter((n) => /Hand(Thumb|Index|Middle|Ring|Pinky)/.test(n));
  const fige = Object.fromEntries(Object.entries(os).map(([n, o]) => [n, o.quaternion.clone()]));
  const bassinRepos=bassin.position.clone();
  const noms = [...new Set([...pistes, ...doigts])];

  const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m = new THREE.Matrix4();
  const monde = (o) => o.getWorldQuaternion(new THREE.Quaternion());
  const lieu = (o) => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
  /** Donne à un os son orientation dans le repère du personnage. */
  const orienter = (o, voulu) => {
    o.quaternion.copy(monde(o.parent).invert().multiply(voulu));
    o.updateWorldMatrix(false, true);
  };
  const tourner = (o, [avant, gauche, incline], part = 1) => {
    q.setFromEuler(new THREE.Euler(avant * RAD * part, gauche * RAD * part, -incline * RAD * part, 'YXZ'));
    orienter(o, q.clone().multiply(monde(o)));
  };
  /** Deux os (longueurs a, b) de `haut` vers `cible`, le coude (ou genou) du côté `cote`. `q0` : leurs poses de départ. */
  function plier(haut, milieu, bout, cible, cote, q0) {
    const A = lieu(haut), a = lieu(milieu).distanceTo(A), b = lieu(bout).distanceTo(lieu(milieu));
    const dir = cible.clone().sub(A), d = min(dir.length(), (a + b) * 0.998);
    dir.normalize();
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(max(0, a * a - x * x));
    const lat = cote.clone().addScaledVector(dir, -cote.dot(dir)).normalize();
    const coude = A.clone().addScaledVector(dir, x).addScaledVector(lat, h), fin = A.clone().addScaledVector(dir, d);
    for (const [o, de, a2, dep] of [[haut, A, coude, q0[0]], [milieu, coude, fin, q0[1]]]) {
      const axe = new THREE.Vector3(0, 1, 0).applyQuaternion(dep);
      orienter(o, new THREE.Quaternion().setFromUnitVectors(axe, a2.clone().sub(de).normalize()).multiply(dep));
    }
  }

  // la main de chaque côté, dans la pose de départ : l'axe des doigts est +y ; la paume, à l'opposé du dos de la main
  const mains = {};
  for (const [cote, nom, s] of [['G', 'Left', 1], ['D', 'Right', -1]]) {
    const inv = D0[`${nom}Hand`].q.clone().invert();
    const travers = D0[`${nom}HandIndex1`].p.clone().sub(D0[`${nom}HandPinky1`].p).applyQuaternion(inv);
    const f = new THREE.Vector3(0, 1, 0);
    const paume = f.clone().cross(travers).multiplyScalar(s).normalize();
    const cadre = new THREE.Quaternion().setFromRotationMatrix(m.makeBasis(f.clone().cross(paume), f, paume));
    // l'épaule, le bras, la main et les doigts, avec leur pose de repos
    const chaine = ['Shoulder', 'Arm', 'ForeArm', 'Hand', ...DOIGT.flatMap((d) => [`Hand${d}1`, `Hand${d}2`])].map((n) => os[nom + n]).filter(Boolean).map((o) => ({ o, r: o.quaternion.clone() }));
    mains[cote] = { nom, s, paume, cadre, chaine, q0: [D0[`${nom}Arm`].q, D0[`${nom}ForeArm`].q] };
  }

  /** Pose le bras de ce côté : une description, ou le passage de l'une à l'autre (voir `vers`). */
  function bras(cote, h, reperes) {
    if (!h.de) { poser(cote, h, reperes); return; }
    if (h.k <= 0 || h.k >= 1) { bras(cote, h.k <= 0 ? h.de : h.a, reperes); return; }
    const { chaine } = mains[cote];
    bras(cote, h.de, reperes);
    const avant = chaine.map(({ o }) => o.quaternion.clone());
    bras(cote, h.a, reperes);
    chaine.forEach(({ o }, i) => o.quaternion.copy(avant[i].slerp(o.quaternion, h.k)));
    chaine[0].o.updateWorldMatrix(false, true);
  }

  const ancienneVrille={G:0,D:0},proposeVrille={G:0,D:0};
  function poser(cote, h, reperes) {
    const { nom, s, paume, cadre, q0, chaine } = mains[cote];
    for (const { o, r } of chaine) o.quaternion.copy(r);
    chaine[0].o.updateWorldMatrix(false, true);
    const { place, sens } = h.tete ? reperes.tete : reperes.torse;
    const pt = V([h.p[0] * s, h.p[1], h.p[2]]), f = V([h.f[0] * s, h.f[1], h.f[2]]).normalize(), n = V([h.n[0] * s, h.n[1], h.n[2]]);
    const cible = pt.applyMatrix4(place);
    f.applyQuaternion(sens); n.applyQuaternion(sens);
    n.addScaledVector(f, -n.dot(f));
    if(n.lengthSq()<1e-5){const secours=Math.abs(f.y)<.8?new THREE.Vector3(0,1,0):new THREE.Vector3(0,0,1);n.copy(secours.addScaledVector(f,-secours.dot(f)));}
    n.normalize();
    const c = V(h.c || COUDE); c.x *= s;
    const epaule = os[`${nom}Shoulder`], haut = os[`${nom}Arm`], avant = os[`${nom}ForeArm`], main = os[`${nom}Hand`];
    const poignet = cible.clone().addScaledVector(f, -7).addScaledVector(n, -2.2);
    // l'épaule accompagne un bras levé
    const leve = monte(poignet.y - lieu(haut).y, 0, 26);
    orienter(epaule, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), s * leve * 0.42).multiply(monde(epaule)));
    plier(haut, avant, main, poignet, c.applyQuaternion(sens).normalize(), q0);
    const voulu = new THREE.Quaternion().setFromRotationMatrix(m.makeBasis(f.clone().cross(n), f, n)).multiply(cadre.clone().invert());
    // l'avant-bras prend la moitié de la torsion du poignet
    const naturel = monde(avant).multiply(q0[1].clone().invert()).multiply(D0[`${nom}Hand`].q);
    const ecart = voulu.clone().multiply(naturel.invert()), axe = new THREE.Vector3(0, 1, 0).applyQuaternion(monde(avant));
    const vrille = 2 * Math.atan2(axe.dot(new THREE.Vector3(ecart.x, ecart.y, ecart.z)), ecart.w);
    let continu=Math.atan2(sin(vrille),cos(vrille));
    while(continu-ancienneVrille[cote]>PI)continu-=2*PI;
    while(continu-ancienneVrille[cote]<-PI)continu+=2*PI;
    continu=Math.max(-PI*.79,Math.min(PI*.79,continu));
    // La pronation ne peut pas se retourner d'un demi-tour en une image.
    continu=ancienneVrille[cote]+Math.max(-.37*parImage,Math.min(.37*parImage,continu-ancienneVrille[cote]));
    proposeVrille[cote]=continu;
    orienter(avant, q.setFromAxisAngle(axe, continu * .5).clone().multiply(monde(avant)));
    orienter(main, voulu);
    liste(h.d ?? 0.15).forEach((d, i) => {
      for (const k of [1, 2]) {
        const o = os[`${nom}Hand${DOIGT[i]}${k}`];
        if (!o) continue;
        o.quaternion.copy(fige[`${nom}Hand${DOIGT[i]}${k}`]);
        o.updateWorldMatrix(false, true);
        // plier : la pointe va vers la paume (le pouce se rabat en travers)
        const long = new THREE.Vector3(0, 1, 0).applyQuaternion(monde(o)), but = paume.clone().applyQuaternion(monde(main));
        const pivot = long.clone().cross(but).normalize();
        orienter(o, q.setFromAxisAngle(pivot, d * (i ? [1.5, 1.65] : [0.75, 0.9])[k - 1]).clone().multiply(monde(o)));
      }
    });
  }

  return (nom) => {
    const g = GESTES[nom], pas = 1 / ips, n = Math.round(g.duree / pas) + 1;
    const temps = new Float32Array(n), val = Object.fromEntries(noms.map((o) => [o, new Float32Array(n * 4)])), lieux = new Float32Array(n * 3);
    const positions = Object.fromEntries(pistes.filter((o) => o !== 'Hips').map((o) => [o, null]));
    ancienneVrille.G=ancienneVrille.D=proposeVrille.G=proposeVrille.D=0;
    for (let i = 0; i < n; i++) {
      const t = min(g.duree, i * pas), c = g.corps(t, g.duree);
      temps[i] = t;
      for (const [o, p, r] of debut) { o.position.copy(p); o.quaternion.copy(r); }
      base.updateWorldMatrix(true, true);
      const pieds = ['Left', 'Right'].map((p) => ({ p, ou: lieu(os[`${p}Foot`]), sens: monde(os[`${p}Foot`]) }));
      const [dx, dy, dz] = c.bassin || [0, 0, 0];
      const saut = c.saut || 0;
      bassin.position.add(V([dx, dy + saut + sin((t / g.duree) * 2 * PI * max(1, Math.round(g.duree / 3))) * 0.25, dz]));
      base.updateWorldMatrix(true, true);
      // le dos porte l'inclinaison en trois fois, la tête garde la sienne
      if (c.dos) { tourner(bassin, c.dos, 0.22); for (const o of ['Spine', 'Spine1', 'Spine2']) tourner(os[o], c.dos, 0.26); }
      // Respiration discrète et périodique du thorax, même pour les gestes muets.
      tourner(os.Spine1,[.65*sin(2*PI*t/g.duree),0,.22*sin(4*PI*t/g.duree)]);
      if (c.tete) { tourner(os.Neck, c.tete, 0.35); tourner(os.Head, c.tete, 0.65); }
      for (const { p, ou, sens } of pieds) {
        ou.y += saut;
        const [ex, ey, ez] = c[p === 'Left' ? 'tirG' : 'tirD'] || [0, 0, 0];
        ou.add(V([p === 'Left' ? ex : -ex, ey, ez]));
        const L = os[`${p}UpLeg`], G = os[`${p}Leg`], F = os[`${p}Foot`];
        plier(L, G, F, ou, new THREE.Vector3(p === 'Left' ? 0.35 : -0.35, 0, 1), [D0[`${p}UpLeg`].q, D0[`${p}Leg`].q]);
        const pointe = saut ? min(28, saut * 3) : -(p === 'Right' ? c.piedD || 0 : c.piedG || 0);
        orienter(F, q2.setFromAxisAngle(new THREE.Vector3(1, 0, 0), pointe * RAD).clone().multiply(sens));
      }
      const repere = (o) => {
        const sens = monde(os[o]).multiply(D0[o].q.clone().invert());
        return { sens, place: new THREE.Matrix4().compose(lieu(os[o]), sens, new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(D0[o].p.clone().negate())) };
      };
      const reperes = { tete: repere('Head'), torse: repere('Spine2') };
      if (c.G || c.mains) bras('G', c.G || c.mains, reperes);
      if (c.D || c.mains) bras('D', c.D || c.mains, reperes);
      ancienneVrille.G=proposeVrille.G;ancienneVrille.D=proposeVrille.D;
      if (c.tour) {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.tour * RAD);
        bassin.quaternion.premultiply(q);
        bassin.position.applyQuaternion(q);
      }
      for (const o of noms) {
        os[o].quaternion.toArray(val[o], i * 4);
        // toujours par le plus court chemin entre deux images
        if (i) { let s = 0; for (let k = 0; k < 4; k++) s += val[o][i * 4 + k] * val[o][i * 4 - 4 + k]; if (s < 0) for (let k = 0; k < 4; k++) val[o][i * 4 + k] *= -1; }
      }
      bassin.position.toArray(lieux, i * 3);
      if (!i) for (const o of Object.keys(positions)) positions[o] = os[o].position.toArray();
    }
    // la vie des mains et de la tête : elles suivent le corps avec un peu de retard, les petits doigts en dernier
    for (const o of noms) { const r = retard(o); if (r) val[o] = suivre(val[o], n, r / pas, g.boucle); }
    // Anticipation et retour progressif à la pose neutre : aucun changement de durée.
    // Les poses assises volontairement tenues et les boucles restent intactes.
    if(!g.boucle){
      const debutD=Math.min(.18,g.duree*.10),finD=Math.min(.24,g.duree*.13);
      for(let i=0;i<n;i++){
        const t=temps[i],k=(g.maintenirDebut?1:doux(t/debutD))*(g.maintenirFin?1:doux((g.duree-t)/finD));
        if(k>=.9999)continue;
        for(const o of noms){q.fromArray(val[o],i*4);q2.copy(fige[o]).slerp(q,k);if(i&&q2.dot(q.fromArray(val[o],(i-1)*4))<0)q2.set(-q2.x,-q2.y,-q2.z,-q2.w);q2.toArray(val[o],i*4);}
        lieux[i*3]=bassinRepos.x+(lieux[i*3]-bassinRepos.x)*k;lieux[i*3+1]=bassinRepos.y+(lieux[i*3+1]-bassinRepos.y)*k;lieux[i*3+2]=bassinRepos.z+(lieux[i*3+2]-bassinRepos.z)*k;
      }
    }
    // Limite la vitesse angulaire des retournements près des singularités IK.
    // Les trajectoires normales sont inchangées ; les pics se répartissent sur
    // plusieurs images, sans modifier la durée du geste ou les positions des pieds.
    for(const o of noms){
      if(!/Hand|ForeArm|Arm|Shoulder|Head|UpLeg|Leg|Foot|Neck/.test(o))continue;
      const v=val[o], cap=(/Hand|ForeArm/.test(o)?23:20)*RAD*parImage;
      const limiter=(de,a)=>{q.fromArray(v,de*4);q2.fromArray(v,a*4);const angle=q.angleTo(q2);if(angle>cap){q.slerp(q2,cap/angle).toArray(v,a*4);}};
      if(g.boucle){
        const len=n-1;
        for(let rep=0;rep<6;rep++){
          for(let i=0;i<len;i++)limiter((i+len-1)%len,i);
          for(let i=len-1;i>=0;i--)limiter((i+1)%len,i);
        }
        v.set(v.subarray(0,4),(n-1)*4);
      }else{
        for(let rep=0;rep<3;rep++){
          for(let i=1;i<n;i++)limiter(i-1,i);
          for(let i=n-2;i>=0;i--)limiter(i+1,i);
        }
      }
      for(let i=1;i<n;i++){q.fromArray(v,i*4);q2.fromArray(v,(i-1)*4);if(q.dot(q2)<0){for(let k=0;k<4;k++)v[i*4+k]*=-1;}}
    }
    if (rondeur) {
      // une boucle dont la fin ne tombe pas juste rejoint son début sur le dernier quart de seconde
      if (g.boucle) for (let i = 0; i < n; i++) {
        const k = doux(1 - (n - 1 - i) * pas / min(0.3, g.duree * 0.12));
        if (!k) continue;
        for (const o of noms) q.fromArray(val[o], i * 4).slerp(q2.fromArray(val[o], 0), k).toArray(val[o], i * 4);
        for (let a = 0; a < 3; a++) lieux[i * 3 + a] += (lieux[a] - lieux[i * 3 + a]) * k;
      }
      for (const o of noms) val[o] = arrondir(val[o], n, 4, rondeur / pas, g.boucle);
      lieux.set(arrondir(lieux, n, 3, rondeur / pas, g.boucle));
    }
    const tracks = noms.map((o) => new THREE.QuaternionKeyframeTrack(`${os[o].name}.quaternion`, temps, val[o]));
    tracks.push(new THREE.VectorKeyframeTrack(`${bassin.name}.position`, temps, lieux));
    for (const [o, p] of Object.entries(positions)) tracks.push(new THREE.VectorKeyframeTrack(`${os[o].name}.position`, [0], p));
    return new THREE.AnimationClip(nom, g.duree, tracks);
  };
}
