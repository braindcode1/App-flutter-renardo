// Les six danses du passage de classe (une par classe), et qui chante quelle phrase. Aucun dessin ici : tout se teste sans écran.
const { sin, cos, abs, PI, floor, max } = Math;

/** La phrase en cours à l'instant `t` ; -1 avant la première. */
export function lignesDe(lignes, t) { let i = -1; while (i + 1 < lignes.length && lignes[i + 1][0] <= t) i++; return i; }

/** L'heure `t` en battements : la chanson peut accélérer, la danse la suit. */
export function battementDe(l, t) {
  if (t <= l[0]) return (t - l[0]) / (l[1] - l[0]);
  let a = 0, b = l.length - 1; if (t >= l[b]) return b + (t - l[b]) / (l[b] - l[b - 1]);
  while (b - a > 1) { const m = (a + b) >> 1; if (l[m] <= t) a = m; else b = m; }
  return a + (t - l[a]) / (l[b] - l[a]);
}

/** Le rang du prof qui chante la phrase `i` : un prof par phrase, dans l'ordre. */
export function partDeChant(lignes, i) { return lignes.slice(0, i).filter((l) => l[1] === 'p').length % 4; }

const doux = (u) => u * u * (3 - 2 * u);

/** Le pas du danseur `k` au temps `b` (en battements), avec une force de 0 à 1. */
export function pas(danse, k, b, force) {
  const p = { x: 0, y: 0, z: 0, tour: 0, penche: 0, net: false }, u = b - floor(b), saut = (d = 0) => abs(sin((b - d) * PI));
  switch (danse) {
    case 0: p.y = 0.2 * saut() * force; break; // CP : on saute ensemble
    case 1: p.y = 0.26 * max(0, sin((b - k * 0.5) * PI / 2)) * force; break; // CE1 : la vague
    case 2: p.x = 0.24 * sin(b * PI / 2) * force; p.penche = -0.09 * sin(b * PI / 2) * force; p.y = 0.05 * saut() * force; break; // CE2 : on se balance
    case 3: { const m = ((b % 8) + 8) % 8; p.tour = m > 6 ? doux((m - 6) / 2) * 2 * PI * (force > 0.9 ? 1 : 0) : 0; p.net = true; p.y = 0.09 * saut() * force; break; } // CM1 : on tourne sur soi
    case 4: p.y = 0.12 * saut(k * 0.5) * force; p.penche = 0.05 * sin(b * PI) * force; break; // CM2 : la ronde des copains (placeDeRonde)
    default: p.x = 0.42 * (floor(b / 2) % 2 ? 1 - doux(((b % 2) + 2) % 2 / 2) * 2 : doux(((b % 2) + 2) % 2 / 2) * 2 - 1) * force * (k % 2 ? 1 : -1); p.y = 0.08 * saut() * force; p.tour = 0.3 * sin(b * PI / 2) * force; // 6e : le chassé-croisé
  }
  if (u < 0) p.y = 0;
  return p;
}

/** La ronde autour de Riko : la place du copain `k` (1 à n) et son cap. */
export function placeDeRonde(k, n, b) { const a = (k / n) * 2 * PI + b * PI / 8, r = 1.35; return { x: cos(a) * r, z: 0.75 + sin(a) * r * 0.62, cap: 0.6 * cos(a) }; }
