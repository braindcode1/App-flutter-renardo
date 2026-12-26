// Le Grand Monde : une seule île ronde de près de quatre kilomètres, et plus de trente kilomètres de routes où l'on se promène
// en kart. Six pays (un par élément), un quartier par matière, six circuits, et une clairière par épisode de la série : elles
// apparaissent quand le film est publié, et le monde grandit. Calculs purs (sans three.js) : `node aventure-grand.test.mjs`.
import { graine } from './aventure-plan.js';

/** Les six pays, dans l'ordre où l'on tourne autour de l'Arbre-Livre. */
export const PAYS = ['terre', 'eau', 'vent', 'feu', 'air', 'harmonie'];
/** L'intérieur des maisons : une grande pièce, loin en mer, où l'on arrive par la porte. */
export const PIECE = { x: 6000, z: 0, sol: 6, large: 8, long: 6.4 };
export const RAYON = 1950, BORD = 1760, MILIEU = 940, PLACE = 62, PAS = 5;
/** La bibliothèque de Riko : sur la pelouse de l'Arbre-Livre, entre deux pays (grand-bibliotheque.js). */
export const BIBLIOTHEQUE = { x: Math.sin(2.42) * 40, z: Math.cos(2.42) * 40, cap: 2.42 };
/** Le rond-point (rayon du bord, rayon de l'île) et le parking (longueur le long de la route, profondeur). */
export const ROND = { r: 13, ile: 5.6 }, PARKING = { l: 34, p: 16 };
/** La place d'un point dans un parking : [le long de la route, vers la route]. */
export const dansParking = (o, x, z) => { const dx = x - o.x, dz = z - o.z, c = Math.cos(o.cap), s = Math.sin(o.cap); return [dx * c - dz * s, dx * s + dz * c]; };
export const surParking = (o, a, b) => [o.x + Math.cos(o.cap) * a + Math.sin(o.cap) * b, o.z - Math.sin(o.cap) * a + Math.cos(o.cap) * b];
const TAU = Math.PI * 2, borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lisse = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const hasard = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const hacher = hasard;
const bruit = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hasard(i, j), hasard(i + 1, j), a), mix(hasard(i, j + 1), hasard(i + 1, j + 1), a), b); };

/** Une boucle ou un chemin : ses points tous les cinq mètres environ, et de quoi s'y repérer. `cote` positif : à droite de la marche. */
export function ruban(points, ferme) {
  const P = points, N = P.length, M = ferme ? N : N - 1, cumul = [0]; for (let i = 0; i < M; i++) { const a = P[i], b = P[(i + 1) % N]; cumul.push(cumul[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = cumul[M], cherche = (s) => { let a = 0, b = M; while (b - a > 1) { const m = (a + b) >> 1; if (cumul[m] <= s) a = m; else b = m; } return a; };
  return {
    L, P, ferme, large: 4,
    sur(s, cote = 0) {
      s = ferme ? ((s % L) + L) % L : borne(s, 0, L - 0.001); const i = cherche(s), a = P[i], b = P[(i + 1) % N], c = ferme || i + 2 < N ? P[(i + 2) % N] : b, t = (s - cumul[i]) / (cumul[i + 1] - cumul[i] || 1);
      const c1 = Math.atan2(b[0] - a[0], b[1] - a[1]); let d = c === b ? 0 : Math.atan2(c[0] - b[0], c[1] - b[1]) - c1; d = Math.atan2(Math.sin(d), Math.cos(d)); const cap = c1 + d * t;
      return { x: mix(a[0], b[0], t) + Math.cos(cap) * cote, z: mix(a[1], b[1], t) - Math.sin(cap) * cote, cap };
    },
    lire(x, z) {
      let m = null; for (let i = 0; i < M; i++) { const a = P[i], b = P[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], t = borne(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = ex * ex + ez * ez; if (!m || d < m.d) m = { d, i, t, c: ex * dz - ez * dx }; }
      return { s: mix(cumul[m.i], cumul[m.i + 1], m.t), ecart: Math.sqrt(m.d) * (m.c > 0 ? 1 : -1) };
    },
  };
}
/** Une boucle douce par huit points ou plus (Catmull-Rom), découpée tous les cinq mètres. */
function boucle(coins) {
  const n = coins.length, fin = [];
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => coins[(i + k + n) % n]), pas = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / PAS)); for (let j = 0; j < pas; j++) { const t = j / pas, u = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); fin.push([u(0), u(1)]); } }
  return fin;
}
const polaire = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
const grande = (a) => BORD + 62 * Math.sin(a * 5 + 0.7) + 34 * Math.sin(a * 11), moyenne = (a) => MILIEU + 48 * Math.sin(a * 4 + 2) + 26 * Math.sin(a * 9);
const anneau = (r) => { const p = []; for (let a = 0; a < TAU;) { p.push(polaire(a, r(a))); a += PAS / r(a); } return p; };
/** L'angle du rayon d'un pays, à une distance donnée : la route serpente. */
const detour = (i, r) => i * TAU / 6 + 0.085 * Math.sin(r / 190 + i * 1.7) * lisse(80, 400, r);

/** Les formes des six circuits : distance de chaque coin au centre. */
const CIRCUITS = [
  { nom: 'Le circuit des Racines', r: [120, 88, 132, 96, 118, 72, 128, 92] }, { nom: 'Le circuit des Vagues', r: [98, 130, 78, 124, 86, 132, 74, 122] },
  { nom: 'Le circuit des Nuages', r: [134, 100, 84, 122, 134, 90, 82, 118] }, { nom: 'Le circuit du Volcan', r: [90, 126, 112, 70, 130, 104, 128, 76] },
  { nom: 'Le circuit des Étoiles', r: [130, 80, 126, 82, 128, 78, 130, 84] }, { nom: 'Le circuit des Cœurs', r: [104, 134, 118, 92, 74, 96, 122, 132] },
];

let garde = null;
/** `villages` = { terre: ['biologie', …], … } ; `episodes` = le nombre de missions par pays (combien de clairières garder libres). */
export function planifierGrand(villages) {
  const cle = JSON.stringify(villages); if (garde?.cle === cle) return garde.plan;
  const routes = [], ajouter = (id, points, ferme, plus = {}) => { const r = Object.assign(ruban(points, ferme), { id, ...plus }); routes.push(r); return r; };
  ajouter('place', anneau(() => PLACE), true, { nom: "Le tour de l'Arbre-Livre" });
  ajouter('milieu', anneau(moyenne), true, { nom: 'La boucle des Pays' }); ajouter('bord', anneau(grande), true, { nom: 'La grande boucle du bord de mer' });
  const rayons = PAYS.map((p, i) => { const pts = []; for (let r = PLACE; r < BORD + 120; r += PAS) { const a = detour(i, r); if (r >= grande(a)) break; pts.push(polaire(a, r)); } return ajouter(`rayon-${p}`, pts, false, { pays: p }); });
  const circuits = PAYS.map((p, i) => {
    const a = (i + 0.5) * TAU / 6, C = polaire(a, 1345), k = CIRCUITS[i], coins = k.r.map((r, j) => { const q = polaire(a + j / 8 * TAU, r); return [C[0] + q[0], C[1] + q[1]]; });
    const c = ajouter(`circuit-${p}`, boucle(coins), true, { nom: k.nom, pays: p, circuit: true, centre: C, large: 5 }), lien = (de, vers) => { const L = Math.hypot(vers[0] - de[0], vers[1] - de[1]), n = Math.ceil(L / PAS), o = [Math.cos(a) * 18, -Math.sin(a) * 18]; return Array.from({ length: n + 1 }, (_, j) => { const t = j / n, s = Math.sin(t * TAU) ; return [mix(de[0], vers[0], t) + o[0] * s, mix(de[1], vers[1], t) + o[1] * s]; }); };
    ajouter(`lien-${p}-1`, lien(polaire(a, moyenne(a)), coins[4]), false); ajouter(`lien-${p}-2`, lien(coins[0], polaire(a, grande(a))), false); return c;
  });

  // ---- la recherche rapide : dans quelle case passe quelle route
  const CASE = 32, cases = new Map(), num = (i, j) => (i + 200) * 1000 + j + 200, segs = [];
  routes.forEach((r, k) => { const M = r.ferme ? r.P.length : r.P.length - 1; for (let i = 0; i < M; i++) { const a = r.P[i], b = r.P[(i + 1) % r.P.length], n = segs.push([a[0], a[1], b[0] - a[0], b[1] - a[1], k]) - 1; for (let x = Math.floor((Math.min(a[0], b[0]) - 34) / CASE); x <= Math.floor((Math.max(a[0], b[0]) + 34) / CASE); x++) for (let z = Math.floor((Math.min(a[1], b[1]) - 34) / CASE); z <= Math.floor((Math.max(a[1], b[1]) + 34) / CASE); z++) { const c = num(x, z); (cases.get(c) || cases.set(c, []).get(c)).push(n); } } });
  /** Jusqu'à 34 m : la distance au milieu de la route la plus proche, et son numéro. */
  const proche = (x, z) => { let d = 1e9, k = -1; for (const n of cases.get(num(Math.floor(x / CASE), Math.floor(z / CASE))) || []) { const [ax, az, dx, dz, r] = segs[n], t = borne(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), e = (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2; if (e < d) { d = e; k = r; } } return { d: Math.sqrt(d), k }; };

  // ---- les pays : à qui est ce coin de terre, et la part de chacun près des frontières
  const pays = (x, z) => PAYS[((Math.round(Math.atan2(x, z) / (TAU / 6)) % 6) + 6) % 6];
  const parts = (x, z) => { const a = ((Math.atan2(x, z) / (TAU / 6)) + 6) % 6, r = Math.hypot(x, z), i = Math.round(a) % 6, e = a - Math.round(a), w = lisse(0.5 - 30 / Math.max(60, r), 0.5, Math.abs(e)) * 0.5, o = Array(6).fill(0); o[i] = 1 - w; o[(i + (e > 0 ? 1 : 5)) % 6] += w; const c = lisse(230, 90, r); return { o, foret: c }; };

  // ---- le relief : de grandes collines douces ; la route les suit, et tout s'aplanit autour d'elle
  const doux = (x, z) => 7.5 + 9 * (bruit(x / 230 + 9, z / 230 + 4) - 0.35), socle = (x, z) => { const r = Math.hypot(x, z); return Math.max(2.6, mix(6, doux(x, z), lisse(60, 220, r))); };
  const plats = [], grille = new Map(), aplanir = (x, z, r) => { const p = { x, z, r, h: socle(x, z) }; plats.push(p); for (let i = Math.floor((x - r - 16) / 48); i <= Math.floor((x + r + 16) / 48); i++) for (let j = Math.floor((z - r - 16) / 48); j <= Math.floor((z + r + 16) / 48); j++) { const c = num(i, j); (grille.get(c) || grille.set(c, []).get(c)).push(p); } return p; };
  const platsPres = (x, z) => grille.get(num(Math.floor(x / 48), Math.floor(z / 48))) || [];
  function hauteur(x, z) {
    const r = Math.hypot(x, z); if (r > RAYON + 90) return Math.abs(x - PIECE.x) < 60 && Math.abs(z - PIECE.z) < 60 ? PIECE.sol : -9;
    const { o } = parts(x, z), s = socle(x, z), n = bruit(x / 74 + 31, z / 74) - 0.5, f = bruit(x / 27, z / 27 + 7) - 0.5;
    let h = doux(x, z) + n * (9 + 9 * o[3] + 5 * o[2] - 2 * o[5]) + f * 2.4 - 2.6 * o[1] * lisse(120, 300, r); h = mix(s, h, lisse(70, 170, r));
    const d = proche(x, z).d, w = lisse(30, 7.5, d), bord = lisse(5, 8.2, d); h = mix(h, s, w);
    for (const p of platsPres(x, z)) h = mix(h, p.h, lisse(p.r + 14, p.r, Math.hypot(x - p.x, z - p.z)) * bord); // la route, elle, ne penche pas
    return h - lisse(RAYON - 75, RAYON + 60, r) * 22;
  }

  // ---- les quartiers des matières, puis les clairières des épisodes, le long des routes
  const loin = (x, z, l, d) => l.every((p) => Math.hypot(p.x - x, p.z - z) > d), lieux = [], entrees = [];
  const secteur = (r, i) => { const [p] = [r.P], out = []; for (let s = 0; s < r.L; s += 7) { const q = r.sur(s); if (pays(q.x, q.z) === PAYS[i] && Math.hypot(q.x, q.z) > 200) out.push(s); } return out; };
  // ---- les grandes portes rondes : une au début de chaque pays, trois au pied de l'Arbre-Livre
  const portes = [...PAYS.map((id, i) => { const q = rayons[i].sur(66, 14), e = rayons[i].sur(38, 0); return { id, x: q.x, z: q.z, cap: Math.atan2(e.x - q.x, e.z - q.z) }; }), ...[['arbre', 0], ['famille', -0.95], ['ile', 0.95], ['gourmand', -1.9]].map(([id, a]) => { const [x, z] = polaire(a, 31); return { id, x, z, cap: a, centre: true }; })];
  for (const q of portes) aplanir(q.x, q.z, 6.5);
  aplanir(BIBLIOTHEQUE.x, BIBLIOTHEQUE.z, 15);

  const candidats = (i, cote) => [rayons[i], routes[1], routes[2]].flatMap((r) => secteur(r, i).flatMap((s) => [1, -1].map((c) => { const q = r.sur(s, c * cote), e = r.sur(s, c * r.large); return { x: q.x, z: q.z, cote: c, ex: e.x, ez: e.z, r: Math.hypot(q.x, q.z) }; }))).filter((c) => pays(c.x, c.z) === PAYS[i]);
  const libre = (c, marge) => { if (proche(c.x, c.z).d < marge) return false; for (let k = 0; k < 8; k++) if (proche(c.x + Math.sin(k * TAU / 8) * marge, c.z + Math.cos(k * TAU / 8) * marge).d < 5) return false; return circuits.every((x) => Math.hypot(x.centre[0] - c.x, x.centre[1] - c.z) > 175) && c.r < RAYON - 95; };
  PAYS.forEach((p, i) => {
    const V = villages[p] || [], C = candidats(i, 36).filter((c) => libre(c, 25)); // bien répartis : chaque maison est la plus loin possible des autres
    V.forEach((id, k) => { const l = lieux.filter((q) => q.pays === p); let m = null; for (const c of C) { if (!loin(c.x, c.z, lieux, 110)) continue; const d = l.length ? Math.min(...l.map((q) => Math.hypot(q.x - c.x, q.z - c.z))) : 900 - Math.abs(c.r - 430); if (!m || d > m.d) m = { ...c, d }; } if (!m) return; const { x, z, cote, ex, ez } = m; lieux.push({ x, z, cote, id, pays: p, rang: k, ex, ez }); aplanir(x, z, 21); entrees.push([[ex, ez], [x, z]]); });
  });
  const toutes = [], clairieres = Object.fromEntries(PAYS.map((p, i) => {
    const l = []; for (const c of candidats(i, 23).filter((q) => libre(q, 14)).sort((a, b) => a.r - b.r)) { if (!loin(c.x, c.z, toutes, 48) || !loin(c.x, c.z, lieux, 58)) continue; l.push({ x: c.x, z: c.z, cap: Math.atan2(c.ex - c.x, c.ez - c.z), pays: p }); toutes.push(l.at(-1)); }
    return [p, l];
  }));
  for (const l of Object.values(clairieres)) for (const c of l) aplanir(c.x, c.z, 15);
  /** Une entrée de terre battue relie la route à chaque maison. */
  const caseEntree = new Map(), ranger = () => { caseEntree.clear(); for (const e of entrees) for (let t = 0; t <= 1; t += Math.min(0.12, 14 / Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]))) { const c = num(Math.floor(mix(e[0][0], e[1][0], t) / CASE), Math.floor(mix(e[0][1], e[1][1], t) / CASE)); for (const d of [-1000, -1, 0, 1, 1000]) { const l = caseEntree.get(c + d) || caseEntree.set(c + d, new Set()).get(c + d); l.add(e); } } }; ranger();
  const terre = (x, z) => { let d = 99; for (const [a, b] of caseEntree.get(num(Math.floor(x / CASE), Math.floor(z / CASE))) || []) { const dx = b[0] - a[0], dz = b[1] - a[1], t = borne(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return d; };

  // ---- le restaurant de chaque pays : la place libre la plus proche de l'Arbre-Livre, sur la route du pays
  const restos = PAYS.map((p, i) => { let m = null; for (const r of [rayons[i], routes[1]]) for (let s = 0; s < r.L; s += 7) for (const c of [1, -1]) for (const co of [21, 25, 30]) {
    const q = r.sur(s, c * co), R = Math.hypot(q.x, q.z); if (R < 150 || (m && R >= m.r) || pays(q.x, q.z) !== p || proche(q.x, q.z).d < co - 3 || !loin(q.x, q.z, toutes, 46) || !loin(q.x, q.z, lieux, 50) || Array.from({ length: 8 }).some((_, k) => proche(q.x + Math.sin(k * TAU / 8) * 14, q.z + Math.cos(k * TAU / 8) * 14).d < 5)) continue; const e = r.sur(s, 0); m = { x: q.x, z: q.z, cap: Math.atan2(e.x - q.x, e.z - q.z), pays: p, r: R };
  } if (m) aplanir(m.x, m.z, 15); return m; }).filter(Boolean);
  // ---- pour voyager autrement : une montgolfière et un ponton par pays
  const ballons = PAYS.map((p, i) => { let m = null; for (const c of candidats(i, 25)) { if (!libre(c, 13) || c.r < 330 || !plats.every((q) => Math.hypot(q.x - c.x, q.z - c.z) > q.r + 17)) continue; const d = Math.abs(c.r - 560); if (!m || d < m.d) m = { x: c.x, z: c.z, cap: Math.atan2(c.ex - c.x, c.ez - c.z), pays: p, d, ex: c.ex, ez: c.ez }; } if (!m) return null; aplanir(m.x, m.z, 9); entrees.push([[m.ex, m.ez], [m.x, m.z]]); return m; }).filter(Boolean);
  const quais = PAYS.map((p, i) => { for (const e of [0.16, -0.16, 0.24, -0.24, 0.08, -0.08]) { const a = i * TAU / 6 + e; let q = 0; for (let d = RAYON - 110; d < RAYON + 60; d += 1) if (hauteur(...polaire(a, d)) < 1.1) { q = d; break; } if (!q) continue; const [ex, ez] = polaire(a, grande(a)), [x, z] = polaire(a, q - 3); if (proche(ex, ez).d > 7 || hauteur(x, z) < 1) continue; let sec = true; for (let t = 0; t <= 1; t += 0.05) if (hauteur(mix(ex, x, t), mix(ez, z, t)) < 1) sec = false; if (!sec) continue; let f = q + 8; while (f < RAYON + 60 && hauteur(...polaire(a, f)) > -1.7) f++; entrees.push([[ex, ez], [x, z]]); return { x, z, cap: a, pays: p, long: f - q + 3, eau: polaire(a, f + 3) }; } return null; }).filter(Boolean);
  ranger();

  // ---- un arrêt de bus et un banc au bord de la route, près de chaque quartier
  const arrets = []; for (const l of lieux) { const r = routes[proche(l.ex, l.ez).k], { s, ecart } = r.lire(l.ex, l.ez); for (const d of [17, -17, 24, -24, 31, -31]) { if (!r.ferme && (s + d < 12 || s + d > r.L - 12)) continue; const q = r.sur(s + d, Math.sign(ecart) * 9), e = r.sur(s + d, 0); if (proche(q.x, q.z).d < 8 || terre(q.x, q.z) < 7 || plats.some((p) => Math.hypot(p.x - q.x, p.z - q.z) < p.r + 3.5)) continue; arrets.push({ x: q.x, z: q.z, cap: Math.atan2(e.x - q.x, e.z - q.z), id: l.id }); aplanir(q.x, q.z, 3.4); break; } }

  // ---- le bord des routes : un petit ensemble (tente, mare, potager, cristaux…) de temps en temps, d'un côté puis de l'autre
  const bords = [], pasDeCircuit = routes.filter((r) => !r.circuit);
  pasDeCircuit.forEach((r, k) => { for (let s = 30, n = k; s < r.L - 20; s += 44, n++) for (const c of n % 2 ? [1, -1] : [-1, 1]) {
    const q = r.sur(s, c * 9.6), e = r.sur(s, 0), d = Math.hypot(q.x, q.z), loinDesPlats = plats.every((p) => Math.hypot(p.x - q.x, p.z - q.z) > p.r + (p.r > 5 ? 5 : 26)); if (d < 60 || d > RAYON - 60 || !loinDesPlats || proche(q.x, q.z).d < 8.4 || terre(q.x, q.z) < 9 || hauteur(q.x, q.z) < 1.6 || circuits.some((x) => Math.abs(x.lire(q.x, q.z).ecart) < 14)) continue;
    bords.push({ x: q.x, z: q.z, cap: Math.atan2(e.x - q.x, e.z - q.z), pays: d < 190 ? 'terre' : pays(q.x, q.z), sorte: (n + Math.floor(n / 6)) % 6 }); aplanir(q.x, q.z, 3.6); break;
  } });

  // ---- six coffres cachés par pays : un peu à l'écart des routes, sur un sol presque plat, loin les uns des autres
  const tousTresors = [], tresors = PAYS.flatMap((p, i) => {
    const C = candidats(i, 19).filter((c) => { const h = hauteur(c.x, c.z); return h > 2 && proche(c.x, c.z).d > 15 && terre(c.x, c.z) > 8 && c.r < RAYON - 90 && Math.abs(hauteur(c.x + 1.2, c.z) - h) + Math.abs(hauteur(c.x, c.z + 1.2) - h) < 0.55 && plats.every((q) => Math.hypot(q.x - c.x, q.z - c.z) > q.r + 5) && circuits.every((x) => Math.abs(x.lire(c.x, c.z).ecart) > 16); }), l = [];
    for (let k = 0; k < 6 && C.length; k++) { let m = null; C.forEach((c, j) => { if (tousTresors.some((q) => Math.hypot(q.x - c.x, q.z - c.z) < 90)) return; const d = (l.length ? Math.min(...l.map((q) => Math.hypot(q.x - c.x, q.z - c.z))) : 700 - Math.abs(c.r - 420)) * (0.75 + hasard(j, i * 7 + k) * 0.5); if (!m || d > m.d) m = { ...c, d }; }); if (!m) break; const q = { x: m.x, z: m.z, cap: Math.atan2(m.ex - m.x, m.ez - m.z), pays: p, k, id: `tresor-${p}-${k + 1}` }; l.push(q); tousTresors.push(q); }
    return l;
  });

  // ---- les ronds-points : là où la route d'un pays croise la boucle des Pays, puis celle du bord de mer. Placés en dernier : rien d'autre ne bouge.
  const ronds = PAYS.flatMap((p, i) => [routes[1], routes[2]].map((b, n) => {
    const r = rayons[i]; let m = null; for (let s = r.L; s > 200; s -= 1.5) { const q = r.sur(s), e = Math.abs(b.lire(q.x, q.z).ecart); if (!m || e < m.e) m = { x: q.x, z: q.z, e, s }; else if (m.e < 6 && e > 40) break; }
    const o = { x: m.x, z: m.z, pays: p, id: `rond-${p}-${n + 1}`, s: m.s, rayon: r, boucle: b, sb: b.lire(m.x, m.z).s, bout: r.L - m.s < 25 }; (r.ronds ??= []).push(o.s); (b.ronds ??= []).push(o.sb); return o;
  }));
  for (const o of ronds) aplanir(o.x, o.z, ROND.r + 1);
  for (const l of [bords, arrets]) for (let i = l.length - 1; i >= 0; i--) if (ronds.some((o) => Math.hypot(o.x - l[i].x, o.z - l[i].z) < ROND.r + 7)) l.splice(i, 1);
  // ---- un parking par pays : la place libre au bord d'une route, la plus proche du premier rond-point
  const parkings = PAYS.map((p, i) => {
    const o = ronds[i * 2]; let m = null; for (const r of [rayons[i], routes[1], routes[2]]) for (let s = 90; s < r.L - 60; s += 9) for (const c of [-1, 1]) {
      const q = r.sur(s, c * 17), d = Math.hypot(q.x - o.x, q.z - o.z) + (c > 0 ? 60 : 0); if (d < 45 || (m && d >= m.d) || pays(q.x, q.z) !== p || Math.hypot(q.x, q.z) > RAYON - 110) continue;
      const coin = (a, b) => r.sur(s + a, c * b); if (![[-20, 26], [0, 26], [20, 26], [-20, 13], [20, 13]].every(([a, b]) => { const k = coin(a, b); return proche(k.x, k.z).d > b - 3.5 && hauteur(k.x, k.z) > 1.8; })) continue;
      if (plats.some((k) => Math.hypot(k.x - q.x, k.z - q.z) < k.r + 21) || circuits.some((x) => Math.abs(x.lire(q.x, q.z).ecart) < 30) || tousTresors.some((k) => Math.hypot(k.x - q.x, k.z - q.z) < 34) || terre(q.x, q.z) < 20 || Math.abs(Math.sin(r.sur(s + 18).cap - r.sur(s - 18).cap)) > 0.16) continue; const e = r.sur(s); m = { x: q.x, z: q.z, cap: Math.atan2(e.x - q.x, e.z - q.z), pays: p, id: `parking-${p}`, d, route: r, s, cote: c };
    } if (m) aplanir(m.x, m.z, 19); return m;
  }).filter(Boolean);
  /** Le bitume des ronds-points et des parkings : 1 dessus, 0 ailleurs. */
  const bitume = (x, z) => { for (const o of ronds) if (Math.abs(o.x - x) < 16 && Math.abs(o.z - z) < 16) { const d = Math.hypot(o.x - x, o.z - z); if (d < ROND.r + 1.4) return borne((ROND.r + 1.4 - d) / 1.2); } for (const o of parkings) if (Math.abs(o.x - x) < 26 && Math.abs(o.z - z) < 26) { const [a, b] = dansParking(o, x, z); if (Math.abs(a) < PARKING.l / 2 + 1 && b < 13 && b > -PARKING.p / 2 - 1 && (b < PARKING.p / 2 + 1 || Math.abs(a) < 6)) return 1; } return 0; };

  // ---- ce qu'on trouve sur la route
  const pieces = [], turbos = [], boites = [], r = graine(77);
  for (const k of routes) { const c = k.circuit; for (let s = 40, n = 0; s < k.L - 30; s += c ? 62 : 128, n++) { const cote = [0, -1.8, 1.8][n % 3]; if (n % 4 === 2) boites.push(...(c ? [-2.2, 0, 2.2] : [0]).map((e) => k.sur(s, e))); else if (n % (c ? 5 : 9) === 4) turbos.push(k.sur(s, cote)); else for (let i = 0; i < 5; i++) { const q = k.sur(s + i * 3.2, cote + (r() - 0.5) * 0.2); pieces.push([q.x, q.z]); } } }
  const horsRond = (x, z) => ronds.every((o) => Math.hypot(o.x - x, o.z - z) > ROND.r + 2);
  const plan = {
    ronds, parkings, bitume, monde: 'terre', grand: true, nom: 'Le Grand Monde', rayon: RAYON, rayonFilm: 52, base: 6, mer: 0, vite: 2.5, depart: [0, PLACE + 9], cap: 0, place: [0, 17.5], temple: null, chemins: [], lieux, plats, platsPres, bords, tresors, portes, ballons, quais, ilots: [], entrees,
    routes, circuits, clairieres, arrets, restos, proche, pays, parts, hauteur, terre, objets: { pieces: pieces.filter((q) => horsRond(...q)), turbos: turbos.filter((q) => horsRond(q.x, q.z)), boites: boites.filter((q) => horsRond(q.x, q.z)), tremplins: [] }, longueur: routes.reduce((t, k) => t + k.L, 0),
    /** Comme dans les autres mondes : moins de 2,6 veut dire « sur la route ». */
    auChemin: (x, z) => bitume(x, z) ? 0 : Math.min(terre(x, z), Math.max(0, proche(x, z).d - 2.6)),
  };
  garde = { cle, plan }; return plan;
}

/** La clairière de chaque mission : la première mission du pays prend la première clairière. Elle ne changera plus jamais de place. */
export function clairieresDesMissions(plan, missions) { const n = {}, out = new Map(); for (const m of missions) { const k = n[m.w] = (n[m.w] ?? -1) + 1, c = plan.clairieres[m.w]?.[k]; if (c) out.set(m.id, c); } return out; }
