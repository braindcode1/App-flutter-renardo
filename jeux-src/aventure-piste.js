// Les pistes de l'aventure : l'anneau autour de chaque monde, et la piste que l'enfant dessine lui-même sur son île.
// Une piste sait dire où est le mètre `s` (`sur`) et où l'on est sur elle (`lire`). Aucun dessin ici. Testé par aventure-course.test.mjs.
import { surAnneau, lireAnneau } from './aventure-kart.js';

/** L'anneau d'un monde ; la ligne de départ est un peu plus loin que l'arrivée dans le monde. */
export function pisteAnneau(R) {
  const L = Math.PI * 2 * R, ligne = R * 0.62;
  return { L, large: 3, sur: (s, cote = 0) => surAnneau(R, s + ligne, cote), lire(x, z) { const { s, ecart } = lireAnneau(R, x, z); return { s: (s - ligne + L) % L, ecart }; } };
}

export const COINS = 8, MIN = 17, MAX = 34;
/** Les pistes toutes prêtes, pour commencer : la distance au centre dans huit directions. */
export const MODELES = [
  { id: 'galet', nom: 'Le galet', r: [27, 27, 27, 27, 27, 27, 27, 27] },
  { id: 'haricot', nom: 'Le haricot', r: [32, 28, 20, 27, 33, 30, 26, 30] },
  { id: 'fleur', nom: 'La fleur', r: [33, 20, 33, 20, 33, 20, 33, 20] },
  { id: 'goutte', nom: 'La goutte', r: [34, 26, 19, 18, 21, 18, 19, 26] },
];
export const THEMES = { terre: 'La prairie', feu: 'Le volcan', eau: 'La plage', vent: 'Les collines dorées' };

/** Ce que la scène reçoit peut être abîmé : on le remet toujours dans les limites. */
export function reparer(p) {
  const r = Array.isArray(p?.r) && p.r.length === COINS ? p.r.map((v) => Math.min(MAX, Math.max(MIN, Number(v) || 27))) : [...MODELES[1].r];
  for (let k = 0; k < COINS; k++) r.forEach((v, i) => { r[i] = Math.min(v, r[(i + 1) % COINS] + 13, r[(i + COINS - 1) % COINS] + 13); }); // pas de virage impossible
  const poses = {}; for (const [k, v] of Object.entries(p?.poses || {})) if (Number(k) >= 0 && Number(k) < PLACES && typeof v === 'string') poses[Number(k)] = v;
  return { r, theme: THEMES[p?.theme] ? p.theme : 'terre', poses };
}

/** La boucle fermée et douce qui passe par les huit points. */
export function pisteLibre(rayons) {
  const P = rayons.map((r, i) => { const a = i / COINS * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r]; }), pts = [], PAS = 28;
  for (let i = 0; i < COINS; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => P[(i + k + COINS) % COINS]);
    for (let j = 0; j < PAS; j++) { const t = j / PAS, u = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); pts.push([u(0), u(1)]); }
  }
  const N = pts.length, cumul = [0]; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; cumul.push(cumul[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = cumul[N];
  const segment = (s) => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (cumul[m] <= s) a = m; else b = m; } return a; };
  return {
    L, pts, large: 3,
    sur(s, cote = 0) {
      s = ((s % L) + L) % L; const i = segment(s), a = pts[i], b = pts[(i + 1) % N], c = pts[(i + 2) % N], t = (s - cumul[i]) / (cumul[i + 1] - cumul[i] || 1);
      const c1 = Math.atan2(b[0] - a[0], b[1] - a[1]); let dc = Math.atan2(c[0] - b[0], c[1] - b[1]) - c1; dc = Math.atan2(Math.sin(dc), Math.cos(dc)); const cap = c1 + dc * t;
      // `cote` positif : vers l'intérieur, comme sur l'anneau
      return { x: a[0] + (b[0] - a[0]) * t + Math.cos(cap) * cote, z: a[1] + (b[1] - a[1]) * t - Math.sin(cap) * cote, cap };
    },
    lire(x, z) {
      let mieux = null;
      for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l)), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = ex * ex + ez * ez; if (!mieux || d < mieux.d) mieux = { d, i, t, c: ex * dz - ez * dx }; }
      return { s: cumul[mieux.i] + (cumul[mieux.i + 1] - cumul[mieux.i]) * mieux.t, ecart: Math.sqrt(mieux.d) * (mieux.c > 0 ? 1 : -1) };
    },
  };
}

/** Les emplacements où poser un décor : huit dehors le long de la piste, quatre au milieu. */
export const PLACES = 12;
export function emplacements(rayons) {
  return Array.from({ length: PLACES }, (_, i) => {
    if (i < 8) { const a = (i + 0.5) / 8 * Math.PI * 2, r = Math.min(43, (rayons[i] + rayons[(i + 1) % 8]) / 2 + 8.6); return { x: Math.sin(a) * r, z: Math.cos(a) * r, cap: a + Math.PI, dehors: true, a }; }
    const a = (i - 8) / 4 * Math.PI * 2 + Math.PI / 4; return { x: Math.sin(a) * 7.4, z: Math.cos(a) * 7.4, cap: a, dehors: false, a };
  });
}

/** Les artefacts de la boutique. `sur` : posé par-dessus la piste (on passe dessous). `e` : place prise au sol, `h` : hauteur. */
export const ARTEFACTS = [
  { id: 'arc-ballons', nom: "L'arc de ballons", mot: 'Une arche de fête au-dessus de ta piste.', pieces: 40, etoiles: 3, h: 7.5, sur: true },
  { id: 'fontaine', nom: "La fontaine à l'étoile", mot: 'Elle rend un cœur quand on la touche.', pieces: 60, etoiles: 4, h: 5.5 },
  { id: 'tribune', nom: 'La tribune', mot: 'Tes amis viennent t\'encourager.', pieces: 80, etoiles: 5, h: 5 },
  { id: 'tunnel-tronc', nom: 'Le tunnel du vieux tronc', mot: 'On roule à travers !', pieces: 100, etoiles: 6, h: 7.5, sur: true },
  { id: 'maison-citrouille', nom: 'La maison citrouille', mot: 'Un Végéfruité y habite.', pieces: 120, etoiles: 7, h: 6.5 },
  { id: 'carrousel', nom: 'Le grand manège', mot: 'Il tourne en musique.', pieces: 150, etoiles: 9, h: 7, tourne: 0.35 },
  { id: 'phare', nom: 'Le phare', mot: 'Il guide les karts, la nuit.', pieces: 180, etoiles: 10, h: 11 },
  { id: 'dragon-bois', nom: 'Le dragon de bois', mot: 'Un dragon gentil, qui garde la piste.', pieces: 220, etoiles: 12, h: 6 },
  { id: 'fusee-jeu', nom: 'La fusée de jeu', mot: 'Prête pour les étoiles.', pieces: 260, etoiles: 14, h: 10 },
  { id: 'grande-roue', nom: 'La grande roue', mot: 'On la voit de toute l\'île.', pieces: 320, etoiles: 16, h: 13 },
  { id: 'chateau', nom: 'Le château', mot: 'Le plus beau des décors.', pieces: 400, etoiles: 20, h: 13 },
];
